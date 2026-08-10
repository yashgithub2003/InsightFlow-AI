# InsightFlow AI

### Where Questions Become Insights

**InsightFlow AI** is an AI-powered analytics platform that lets users connect their SQL database and ask questions in natural language.

Instead of writing SQL queries and manually creating reports, users can simply ask:

> **"Why did last month's sales drop?"**

InsightFlow AI uses multiple AI agents to understand the question, get the required data, analyze it, and generate a report with charts.

---

## How It Works

```text
User
 │
 │ "Why did last month's sales drop?"
 ▼
┌─────────────────────┐
│  1. Intent Agent    │
│  Understands Query  │
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ 2. Data Agent       │
│ Generate SQL        │
│ Get Data from DB    │
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│  3. Report Agent    │
│ Analyze Data        │
│ Generate Insights   │
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ 4. Chart Agent      │
│ Create Visuals      │
└──────────┬──────────┘
           ▼
     Final Report
```

---

## 🤖 Agents

### 1. Intent Agent

**Job:** Understand what the user wants.

Example:

```text
User:
Why did last month's sales drop?

Intent Agent:
Goal → Find reason for sales decrease
Metric → Sales
Time → Last month
Comparison → Previous month
```

---

### 2. Data Retrieval Agent

**Job:** Get the required data from the SQL database.

It:

* Checks database tables and columns
* Understands which data is required
* Generates SQL automatically
* Uses one or multiple tables when needed
* Executes the SQL query
* Returns the required data

Example:

```text
User Question
      ↓
Database Schema
      ↓
AI generates SQL
      ↓
SQL Database
      ↓
Required Data
```

---

### 3. Report Agent

**Job:** Analyze the retrieved data and explain the result.

Example:

```text
Sales decreased by 18% compared
with the previous month.

Main reasons:
• Laptop sales decreased by 32%
• North region sales decreased by 27%
• Phone sales increased by 8%
```

It can also provide recommendations.

---

### 4. Chart Agent

**Job:** Convert the analysis into useful visualizations.

For example:

* Sales trend
* Product performance
* Regional sales
* Category comparison

The agent decides which type of chart is most useful for the data.

---

## 🔄 Example

### User asks:

```text
Why did last month's sales drop?
```

### InsightFlow AI:

**1. Understands the question**

```text
Sales analysis
Last month
Compare with previous month
Find the reason
```

**2. Gets the data**

The Data Agent checks the database and generates the required SQL.

**3. Analyzes the data**

```text
Previous Month: $100,000
Last Month:      $82,000

Sales Drop: 18%
```

**4. Finds important insights**

```text
Laptop Sales      ↓ 32%
North Region      ↓ 27%
Phone Sales       ↑ 8%
```

**5. Creates charts**

```text
Sales Trend
Product Performance
Regional Performance
```

**6. Generates the final report**

```text
Sales dropped by 18% last month.

The biggest contributor was the decline
in laptop sales, especially in the North region.

Recommendation:
Review laptop inventory and investigate
marketing performance in the North region.
```

---

## 🏗️ Tech Stack

```text
Python
   │
LangGraph
   │
LLM
   │
SQLAlchemy
   │
PostgreSQL / MySQL
   │
FastAPI
   │
React / Next.js
   │
Charts
```

### Main Technologies

* **Python** — Backend
* **LangGraph** — Agent workflow
* **LLM** — Understand questions and generate SQL
* **SQLAlchemy** — Database connection
* **PostgreSQL / MySQL** — Business data
* **FastAPI** — API
* **React / Next.js** — Frontend
* **Plotly / Recharts** — Charts

---

## 📁 Project Structure

```text
InsightFlow-AI/
│
├── agents/
│   ├── intent_agent.py
│   ├── data_agent.py
│   ├── report_agent.py
│   └── chart_agent.py
│
├── database/
│   ├── connection.py
│   └── schema.py
│
├── graph/
│   └── workflow.py
│
├── frontend/
│
├── main.py
├── requirements.txt
├── .env
└── README.md
```

---

## 🎯 Main Goal

The goal is simple:

### Traditional Analytics

```text
Question
   ↓
Find Table
   ↓
Write SQL
   ↓
Run Query
   ↓
Analyze Data
   ↓
Create Charts
   ↓
Write Report
```

### InsightFlow AI

```text
Ask a Question
      ↓
   AI Agents
      ↓
Data + Insights + Charts + Report
```

---

## 💬 Example Questions

You can ask questions like:

```text
Why did sales drop last month?

What are our top 10 products?

Which region has the highest sales?

Compare this month with last month.

Which products are losing sales?

Show me the monthly revenue trend.

Which category generated the most revenue?

Why are sales decreasing in the North region?
```

---

## 🔮 Future Improvements

* Web search for external business context
* Sales forecasting
* Anomaly detection
* Automatic alerts
* Multiple database connections
* Conversational follow-up questions
* Automatic dashboard generation
* Scheduled reports
* Data quality checking

---

## 🔐 Security

For production use:

* Use read-only database credentials
* Allow only safe SQL queries
* Validate AI-generated SQL
* Restrict access to sensitive tables and columns
* Add query limits and timeouts
* Never expose database credentials to the frontend

---

## 📌 Summary

**InsightFlow AI** connects your database with AI agents so users can ask business questions in natural language and receive **data, insights, charts, and reports automatically.**

> **InsightFlow AI — Where Questions Become Insights.**
