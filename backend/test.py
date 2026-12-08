from llm.groq_client import llm
from graph.states import IntentResponse

structured_llm = llm.with_structured_output(IntentResponse)

result = structured_llm.invoke(
    """
    Extract the intent from:
    What are the sales by each product?
    """
)

print(result)