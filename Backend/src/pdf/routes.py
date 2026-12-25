from fastapi import APIRouter, Depends, status
from src.pdf.controller import summarize_pdf
from src.Utils.helper import upload_pdf
from src.pdf.dtos import File_data
from src.Utils.helper import is_authenticated
from src.User.model import UserModel
from sqlalchemy.orm import Session
from src.Utils.db import get_db

pdf_routes = APIRouter(prefix="/api/pdf")


@pdf_routes.post("/summarize", status_code=status.HTTP_200_OK)
def summarize_pdf_route(
    file_data: File_data = Depends(upload_pdf),
    user: UserModel = Depends(is_authenticated),
    db: Session = Depends(get_db),
):
    print(file_data)
    print(type(file_data))
    return summarize_pdf(file_data, user, db)
