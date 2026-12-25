from pydantic import BaseModel, Field


class requestData(BaseModel):
    question: str = Field(min_length=1)
    document_id: str
    conversation_id: str


class responseData(BaseModel):
    ai_msg: str
