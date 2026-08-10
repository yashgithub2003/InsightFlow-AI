from typing import Literal

from langgraph.graph import (
    StateGraph,
    START,
    END,
)

from graph.states import AgentState

from graph.nodes import (
    get_schema,
    get_intent,
    query_router,
    sql_generator,
    web_search_node,
    database_and_web,
    generate_answer,
    generate_visualizations,
)


# =========================================================
# ROUTER
# =========================================================

def route_query(state: AgentState,) -> Literal["database", "web", "both"]:
    
    route = state.get("route")
    
    if route not in {"database", "web", "both"}:
        raise ValueError( f"Invalid route: {route}")

    return route



builder = StateGraph(AgentState)

# Nodes
builder.add_node( "get_schema", get_schema)
builder.add_node("get_intent", get_intent)
builder.add_node("query_router", query_router)
builder.add_node("sql_generator", sql_generator)
builder.add_node("web_search", web_search_node)
builder.add_node("database_and_web", database_and_web)
builder.add_node("generate_answer", generate_answer)
builder.add_node("generate_visualizations", generate_visualizations)

# Graph  
builder.add_edge(START, "get_schema")
builder.add_edge("get_schema", "get_intent")
builder.add_edge("get_intent", "query_router")
builder.add_conditional_edges(
    "query_router",
    route_query,
    {
        "database": "sql_generator",
        "web": "web_search",
        "both": "database_and_web",
    },
)
builder.add_edge("sql_generator", "generate_answer")
builder.add_edge("web_search", "generate_answer")
builder.add_edge("database_and_web", "generate_answer")
builder.add_edge("generate_answer", "generate_visualizations")
builder.add_edge("generate_visualizations", END)

graph = builder.compile()