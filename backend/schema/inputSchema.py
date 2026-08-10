from pydantic import BaseModel


class InputSchema(BaseModel):
    url : str
    query : str
    