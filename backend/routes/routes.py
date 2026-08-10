from fastapi import APIRouter
from pydantic import BaseModel

from graph.builder import graph


router = APIRouter()



class ChatRequest(BaseModel):
    query: str
    url: str


@router.post("/chat")
async def chat(payload: ChatRequest):

    try:

        if not payload.query.strip():

            return {
                "success": False,
                "status": "bad_request",
                "message": "Query cannot be empty.",
                "data": None,
                "meta": {},
                "error": {
                    "code": "EMPTY_QUERY"
                }
            }

        if not payload.url.strip():

            return {
                "success": False,
                "status": "bad_request",
                "message": "Database URL cannot be empty.",
                "data": None,
                "meta": {},
                "error": {
                    "code": "EMPTY_DATABASE_URL"
                }
            }

        result = await graph.ainvoke({"query": payload.query,"url": payload.url,})

        token_usage = result.get("token_usage",{})
        total_prompt_tokens = 0
        total_completion_tokens = 0
        total_tokens = 0

        if isinstance(token_usage, dict):
            for usage in token_usage.values():
                if not isinstance(usage, dict):
                    continue

                total_prompt_tokens += usage.get("prompt_tokens",0) or 0
                total_completion_tokens += usage.get("completion_tokens",0) or 0
                total_tokens += usage.get("total_tokens",0) or 0

        intent_data = result.get("intent",{})

        if not isinstance(intent_data, dict):
            intent_data = {}

        intents = intent_data.get("intent",[])

        if not isinstance(intents, list):
            intents = []

        queries_result = result.get("queries_result",{})

        if not isinstance(queries_result, dict):
            queries_result = {}

        visualizations = result.get("visualizations",[])

        if not isinstance(visualizations, list):
            visualizations = []

        return {

            "success": True,
            "status": "success",
            "message": (
                "Analysis completed successfully."
            ),
            "data": {
                "answer": result.get(
                    "final_result",
                    ""
                ),
                "summary": result.get(
                    "summary",
                    ""
                ),
                "visualizations": visualizations,
            },

            # "meta": {

            #     "route": result.get(
            #         "route"
            #     ),
            #     "intent_count": len(
            #         intents
            #     ),
            #     "intents": intents,
            #     "has_database_results": bool(
            #         queries_result
            #     ),
            #     "database_query_count": len(
            #         queries_result
            #     ),
            #     "has_web_results": bool(
            #         web_results
            #     ),
            #     "visualization_count": len(
            #         visualizations
            #     ),
            #     "token_usage": {

            #         "prompt_tokens": (
            #             total_prompt_tokens
            #         ),
            #         "completion_tokens": (
            #             total_completion_tokens
            #         ),
            #         "total_tokens": (
            #             total_tokens
            #         ),
            #         "by_node": token_usage,
            #     },

            # },

            # "error": None,

        }

    except Exception as e:

        return {
            "success": False,
            "status": "error",
            "message": (
                "Unable to complete the analysis."
            ),
            "data": None,
            "meta": {},
            "error": {
                "code": "ANALYSIS_FAILED",
                "details": str(e),
            },
        }