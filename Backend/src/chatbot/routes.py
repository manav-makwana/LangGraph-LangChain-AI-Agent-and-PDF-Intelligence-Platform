from fastapi import APIRouter, status, Depends
from src.chatbot.dtos import responseData, requestData, ConversationRequest
from src.chatbot.controller import (
    chat,
    getAllConversations,
    getOneConversation,
    deleteConversation,
)
from src.Utils.db import get_db
from sqlalchemy.orm import Session
from src.Utils.helper import is_authenticated
from src.User.model import UserModel

chatbot_routes = APIRouter(prefix="/api/chatbot")


@chatbot_routes.post("/", response_model=responseData, status_code=status.HTTP_200_OK)
def chats(
    body: requestData,
    db: Session = Depends(get_db),
    user: UserModel = Depends(is_authenticated),
):
    print(body)
    return chat(body, db, user)


@chatbot_routes.get("/getOldConvList", status_code=status.HTTP_200_OK)
def get_all_conversations(
    db: Session = Depends(get_db),
    user: UserModel = Depends(is_authenticated),
):
    return getAllConversations(db, user)


@chatbot_routes.post("/getOldConv", status_code=status.HTTP_200_OK)
def get_one_conversation(
    body: ConversationRequest,
    db: Session = Depends(get_db),
    user: UserModel = Depends(is_authenticated),
):
    return getOneConversation(body, db, user)


@chatbot_routes.post("/deleteConv", status_code=status.HTTP_200_OK)
def delete_conversation(
    body: ConversationRequest,
    db: Session = Depends(get_db),
    user: UserModel = Depends(is_authenticated),
):
    return deleteConversation(body, db, user)
