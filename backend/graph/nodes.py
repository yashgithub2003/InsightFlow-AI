import json

from datetime import date, datetime
from decimal import Decimal
from sqlalchemy import create_engine, inspect, text
from llm.groq_client import llm, llm2
from graph.states import (AgentState,IntentResponse,SQLQueriesResponse,RouteResponse,WebSearchPlan,LLMResponse)
from graph.web_search import tavily_search

def structured_llm(model, schema):
    return model.with_structured_output(
        schema,
        method="json_schema",
    )

def convert_value(value):
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()

    return value


def convert_row(row):
    return {
        key: convert_value(value)
        for key, value in row.items()
    }


# db schema

async def get_schema(state: AgentState):

    engine = create_engine(state["url"])
    inspector = inspect(engine)
    schema = ""

    for table in inspector.get_table_names():
        columns = inspector.get_columns(table)
        column_names = [column["name"] for column in columns]
        schema += f"\n{table}({', '.join(column_names)})"

        fks = inspector.get_foreign_keys(table)

        for fk in fks:
            if fk.get("constrained_columns") and fk.get("referred_columns"):
                local_cols = ", ".join(fk["constrained_columns"])
                remote_cols = ", ".join(fk["referred_columns"])
                schema += (
                    f"\n  FK: {table}.{local_cols}"
                    f" -> {fk['referred_table']}.{remote_cols}"
                )
        schema += "\n"
    state["schema"] = schema
    return state

# get intent
async def get_intent(state: AgentState):

    prompt = f"""
You are a business analytics intent extractor.

SCHEMA:
{state["schema"]}

USER QUERY:
{state["query"]}

Your task:
Extract the DISTINCT analytical questions explicitly requested by the user.

Rules:
- Do NOT paraphrase the user's question.
- Do NOT generate synonyms.
- Do NOT generate alternative versions of the same question.
- Do NOT add questions that the user did not ask.
- Remove duplicate or semantically equivalent intents.
- Each intent must represent one distinct analytical task.
- Each intent must be executable as ONE SQL query.
- Preserve the exact metric, filters, dimensions, periods, and direction.
- Use only tables, columns, and dimensions available in the schema.
- Never invent database fields or facts.

For WHY/DRIVER questions:
- Add only measurable database comparisons.
- Use relevant dimensions that actually exist in the schema.
- Possible dimensions include product, category, region, customer,
  segment, channel, quantity, order count, AOV, discounts,
  returns, cancellations, and time.
- Do not investigate external causes such as competition,
  sentiment, economy, weather, or marketing.

IMPORTANT:
For a query such as:
"What are the least revenue products?"

Return exactly ONE intent:
"What are the products with the lowest revenue?"

Do not return multiple rephrasings of the same question.

Return only the structured output.
"""

    structured_model = structured_llm(llm, IntentResponse)

    result = await structured_model.ainvoke(prompt)

    state["intent"] = result.model_dump()

    return state

# Query router
async def query_router(state: AgentState):

    prompt = f"""
You are a BI query router.

QUESTION:
{state["query"]}

ROUTE:
- database = internal company data
- web = current/external information
- both = both internal and external information

Database includes sales, revenue, orders, customers, products,
KPIs, historical records, and company calculations.

Web includes current market/industry information, competitors,
news, regulations, economic conditions, external prices, and
information unavailable in the database.

Choose database if the question is fully answerable internally.
Choose web if external/current information is required.
Choose both if both are required.

Return only structured output.
"""

    structured_model = structured_llm(llm, RouteResponse)

    result = await structured_model.ainvoke(prompt)

    state["route"] = result.route
    state["route_reason"] = result.reason

    return state


# Sql query generator
async def sql_generator(state: AgentState):

    engine = create_engine(state["url"])

    schema = state["schema"]
    intents = state["intent"]

    if not isinstance(intents, dict):
        raise ValueError("state['intent'] must be a dictionary.")

    intent_list = intents.get("intent", [])

    if not intent_list:
        state["sql_queries"] = {}
        state["queries_result"] = {}
        return state

        
    prompt = f"""
You are a PostgreSQL SQL generator for a BI system.

USER QUESTION:
{state["query"]}

SCHEMA:
{schema}

INTENTS:
{json.dumps(intent_list)}

Generate exactly ONE read-only SELECT query for each intent.

RULES:

1. SCHEMA
- Use only tables and columns present in SCHEMA.
- Never invent tables, columns, joins, or values.
- Use the relationships/foreign keys provided by SCHEMA.

2. SQL SAFETY
- Generate SELECT statements only.
- Never generate INSERT, UPDATE, DELETE, DROP, ALTER, CREATE, or TRUNCATE.

3. JOINS
- Always assign aliases to tables when using multiple tables.
- Always qualify columns with their table alias.
- Never use unqualified columns when joins are present.
- This applies to SELECT, JOIN, WHERE, GROUP BY, HAVING, and ORDER BY.
- Every non-aggregated SELECT column must appear in GROUP BY.

Example:
SELECT
    p.product_id,
    p.product_name,
    SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items AS oi
JOIN products AS p
    ON oi.product_id = p.product_id
GROUP BY
    p.product_id,
    p.product_name
ORDER BY revenue ASC;

4. METRICS
- Revenue = SUM(actual_quantity_column * actual_unit_price_column).
- Quantity = SUM(actual_quantity_column).
- Orders = COUNT(DISTINCT actual_order_id_column).
- Determine the actual columns from SCHEMA.
- Do not assume column names unless they exist in SCHEMA.
- Use clear aliases such as revenue, total_quantity, and order_count.

5. DIMENSIONS
- "by product" means all matching products.
- "by category" means all matching categories.
- "by region" means all matching regions.
- "by customer" means all matching customers.
- Include the requested dimension and GROUP BY it.

6. RANKING
- Lowest → ORDER BY metric ASC.
- Highest → ORDER BY metric DESC.
- ORDER BY does not imply LIMIT.
- Only use LIMIT when the user explicitly requests a number of results.
- Never invent a top-N limit.

7. TIME
- Preserve the user's requested date/period exactly.
- Do not invent or change date ranges.

8. VALIDATE BEFORE RETURNING
Check that:
- all tables and columns exist in SCHEMA;
- all joins use valid columns;
- joined columns are qualified;
- GROUP BY is correct;
- aggregate columns are valid;
- the query answers the intent;
- there is no unnecessary LIMIT.

Return only the structured response.
"""
    structured_model = structured_llm(llm, SQLQueriesResponse)

    response = await structured_model.ainvoke(prompt)


    sql_queries = {}
    queries_result = {}

    with engine.connect() as conn:

        for item in response.queries:

            intent = item.intent
            sql = item.sql

            sql_queries[intent] = sql

            # -------------------------------------
            # SQL could not be generated
            # -------------------------------------

            if sql is None:

                queries_result[intent] = {
                    "sql": None,
                    "data": None,
                    "error": (
                        "Cannot answer using "
                        "available schema."
                    ),
                }

                continue

            normalized_sql = sql.strip().lower()

            if not normalized_sql.startswith("select"):
                queries_result[intent] = {
                    "sql": sql,
                    "data": None,
                    "error": (
                        "Generated SQL is not a "
                        "read-only SELECT statement."
                    ),
                }

                continue

            try:
                result = conn.execute(text(sql))

                rows = [
                    convert_row(dict(row._mapping))
                    for row in result.fetchall()
                ]

                queries_result[intent] = {
                    "sql": sql,
                    "data": rows,
                }

            except Exception as e:
   
                queries_result[intent] = {
                    "sql": sql,
                    "data": None,
                    "error": str(e),
                }
    state["sql_queries"] = sql_queries
    state["queries_result"] = queries_result

    return state


async def web_search_node(state: AgentState):

    planner_prompt = f"""
You are a web research planner for a BI system.

USER QUESTION:
{state["query"]}

Generate exactly ONE web search query.

Purpose:
Use external/current market information to understand possible market
context behind the user's internal business result.

For WHY, DROP, DECLINE, DECREASE, INCREASE, or GROWTH questions,
search for:
- industry sales trends
- market demand
- consumer sentiment and buying behavior
- pricing and affordability
- competitor activity
- relevant market events
- current industry conditions

The search must relate directly to the product, industry, market,
and time period mentioned in the user question.

Do not search for internal company data such as internal sales,
revenue, orders, customers, or products.

Do not assume or claim the cause. Search for external evidence
that may help explain the observed business change.

Prefer recent information relevant to the requested period.

Return exactly ONE precise search query and nothing else.
"""
    planner = structured_llm(llm, WebSearchPlan)

    plan = await planner.ainvoke(
        planner_prompt
    )

    state["web_queries"] = plan.search_queries

    web_results = []

    for query in plan.search_queries:

        try:

            results = await tavily_search(
                query
            )

            web_results.append({
                "query": query,
                "results": results,
            })

        except Exception as e:

            web_results.append({
                "query": query,
                "results": [],
                "error": str(e),
            })

    state["web_results"] = web_results

    return state



async def database_and_web(state: AgentState):

    state = await sql_generator(state)
    state = await web_search_node(state)

    return state



async def generate_answer(state: AgentState):

    analysis_data = {}

    for intent, result in state.get("queries_result", {}).items():

        if not isinstance(result, dict):
            continue
        data = result.get("data")

        if data is not None:
            analysis_data[intent] = data

    query_results = json.dumps(
        analysis_data,
        separators=(",", ":"),
        default=str,
    )

    compact_web_results = []

    for item in state.get("web_results", []):

        if not isinstance(item, dict):
            continue

        raw_results = item.get("results", [])

        if isinstance(raw_results, list):
            result_list = raw_results[:5]

        elif isinstance(raw_results, dict):
            result_list = [raw_results]

        else:
            result_list = []

        compact_results = []

        for result in result_list:

            if not isinstance(result, dict):
                continue

            compact_results.append({
                "title": str(result.get("title", "")),
                "content": str(
                    result.get("content", "")
                )[:600],
                "url": str(result.get("url", "")),
            })

        if compact_results:
            compact_web_results.append({
                "query": str(item.get("query", "")),
                "results": compact_results,
            })

    web_results = json.dumps(
        compact_web_results,
        separators=(",", ":"),
        default=str,
    )

    prompt = f"""
You are a senior BI analyst. Turn the available data into a concise, natural business story answering the user's question.

QUESTION:
{state["query"]}

INTERNAL DATA:
{query_results}

EXTERNAL DATA:
{web_results}

Analyze the data and write 3–5 connected paragraphs in plain text.

Rules:
- Answer the question directly and lead with the most important finding.
- Internal data is authoritative for company facts and numbers.
- Use only supported facts and numbers. Never invent products, values, percentages, dates, trends, causes, or explanations.
- Preserve the user's requested metric, dimension, filters, dates, and comparisons.
- For rankings, identify the most important highest or lowest performers.
- For "by product", category, region, customer, or similar questions, explain the important distribution and patterns rather than listing every row.
- Use meaningful comparisons, percentages, contributions, rankings, and changes when supported by the data.
- For WHY, DROP, DECLINE, DECREASE, INCREASE, or GROWTH questions, separate observed facts from possible explanations and never present correlation as causation.
- Use external data only when relevant and never let it override internal data.
- Explain what the findings mean for the business and finish with a practical, evidence-based implication or recommendation.
- Focus on the few findings that materially answer the question; do not repeat or overload the story with raw data.

Writing:
- Write like an experienced analyst speaking to an executive.
- Make the paragraphs flow naturally from finding → drivers/patterns → meaning → implication.
- Use actual numbers naturally within sentences.
- Interpret the data instead of merely repeating it.
- Use complete sentences and short paragraphs.

Output restrictions:
- Plain text paragraphs only.
- No Markdown, headings, labels, bullets, numbered lists, tables, JSON, *, **, #, or ---.
- Do not mention SQL, databases, prompts, AI, models, LangChain, or implementation details.
- Return only the business story.
"""

    response = await llm2.ainvoke(prompt)

    return {
        "final_result": response.content.strip()
    }

# visualization
async def generate_visualizations(state: AgentState):

    structured_model = structured_llm(llm, LLMResponse)

    query_results = state.get("queries_result", {})

    prompt = f"""
You are a BI visualization planner.

QUESTION:
{state["query"]}

DATA:
{json.dumps(query_results, indent=2, default=str)}

Select only the charts that help answer the user's question.

Rules:

- Use ONLY the SQL data provided.
- Create the minimum number of charts necessary.
- For a simple comparison or ranking, create exactly one chart.
- Do not create duplicate or alternative charts.
- bar = category comparison or ranking.
- line = time trend.
- pie = part-to-whole composition.
- scatter = relationship between two numeric values.

For each chart:
- type must be bar, pie, line, or scatter.
- title must clearly describe the chart.
- label_key must exactly match a column in the SQL result.
- value_key must exactly match a numeric column in the SQL result.
- Never invent columns or values.
- Do not return chart data.
- The application will populate the chart data.

Return only the structured visualization response.
"""

    response = await structured_model.ainvoke(prompt)

    visualizations = []

    for visualization in response.visualizations:

        label_key = visualization.label_key
        value_key = visualization.value_key

        chart_rows = []

        for intent, result in query_results.items():

            if not isinstance(result, dict):
                continue

            rows = result.get("data")

            if not isinstance(rows, list):
                continue

            if not rows:
                continue

            if label_key not in rows[0]:
                continue

            if value_key not in rows[0]:
                continue

            for row in rows:

                label = row.get(label_key)
                value = row.get(value_key)

                if label is None or value is None:
                    continue

                try:
                    value = float(value)

                    if value.is_integer():
                        value = int(value)

                    chart_rows.append({
                        "label": str(label),
                        "value": value
                    })

                except (ValueError, TypeError):
                    continue

            if chart_rows:
                break

        visualizations.append({
            "type": visualization.type,
            "title": visualization.title,
            "data": chart_rows
        })

    return {
        "visualizations": visualizations
    }