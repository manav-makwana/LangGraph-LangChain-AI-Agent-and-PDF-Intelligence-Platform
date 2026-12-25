from pydantic import BaseModel


class requestData(BaseModel):
    conversation_id: str
    user_msg: str


class responseData(BaseModel):
    ai_msg: str
    title:str


class ConversationRequest(BaseModel):
    conversation_id: str
