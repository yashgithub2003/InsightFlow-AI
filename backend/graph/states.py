from typing import TypedDict, Literal, Any, Optional,List
from pydantic import BaseModel, Field


class IntentResponse(BaseModel):
    intent: list[str] = Field(default_factory=list)



class SQLQuery(BaseModel):
    intent: str
    sql: Optional[str] = None


class SQLQueriesResponse(BaseModel):
    queries: List[SQLQuery]

class RouteResponse(BaseModel):
    route: Literal["database", "web", "both"]
    reason: str


class WebSearchPlan(BaseModel):
    search_queries: list[str] = Field(default_factory=list)


class Visualization(BaseModel):
    type: Literal["bar", "pie", "line", "scatter"]
    title: str
    label_key: str
    value_key: str

class LLMResponse(BaseModel):
    summary: str
    visualizations: list[Visualization] = Field(default_factory=list)


class AgentState(TypedDict, total=False):

    query: str
    url: str
    schema: str
    intent: dict
    route: Literal["database", "web", "both"]
    route_reason: str
    sql_queries: dict
    queries_result: dict
    web_queries: list[str]
    web_results: list[dict]
    final_result: str
    summary: str
    visualizations: list[dict]