from dotenv import load_dotenv
from langchain_groq import ChatGroq
load_dotenv()

llm = ChatGroq(
    model = "llama-3.1-8b-instant",
    temperature=0
)
llm2 = ChatGroq(
    model = "llama-3.3-70b-versatile",
    temperature=0
)

# llama-3.3-70b-versatile
# llama-3.1-8b-instant