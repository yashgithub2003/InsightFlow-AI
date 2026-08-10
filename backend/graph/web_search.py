import os

from tavily import AsyncTavilyClient


async def tavily_search(query: str):

    api_key = os.getenv("TAVILY_API_KEY")

    if not api_key:
        raise RuntimeError(
            "TAVILY_API_KEY is not configured."
        )

    client = AsyncTavilyClient(
        api_key=api_key
    )

    response = await client.search(
        query=query,
        search_depth="advanced",
        topic="general",
        max_results=5,
        include_answer=True,
        include_raw_content=False,
    )

    results = []

    for result in response.get(
        "results",
        []
    ):

        results.append({
            "title": result.get("title"),
            "url": result.get("url"),
            "content": result.get("content"),
            "score": result.get("score"),
            "published_date": result.get(
                "published_date"
            ),
        })

    return {
        "answer": response.get(
            "answer"
        ),
        "results": results,
    }