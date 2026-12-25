from fastapi import APIRouter, status, Depends, HTTPException
from src.chatbot_RAG.controller import chatbot_conversation
from src.chatbot_RAG.dtos import requestData
from fastapi.responses import StreamingResponse
from src.Utils.helper import is_authenticated
from src.User.model import UserModel
from src.pdf.dtos import File_data
from src.Utils.helper import upload_pdf
from src.Utils.db import get_db
from sqlalchemy.orm import Session

chatbot_RAG_routes = APIRouter(prefix="/api/chatbot_RAG")


@chatbot_RAG_routes.post("/chats", status_code=status.HTTP_200_OK)
def chatbot_chats(
    body: requestData,
    db: Session = Depends(get_db),
    user: UserModel = Depends(is_authenticated),
):
    try:
        print(body)
        return StreamingResponse(
            chatbot_conversation(body, user, db),
            media_type="text/plain",
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


@chatbot_RAG_routes.post("/upload", status_code=status.HTTP_200_OK)
def upload_pdf_route(
    file_data: File_data = Depends(upload_pdf),
    user: UserModel = Depends(is_authenticated),
):
    return file_data
