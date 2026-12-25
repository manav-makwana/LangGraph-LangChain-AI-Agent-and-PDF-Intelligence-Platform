import os
from uuid import uuid4
from fastapi import UploadFile, File, HTTPException, Request, status, Depends
from src.User.model import UserModel
from src.Utils.settings import settings
from sqlalchemy.orm import Session
from jwt.exceptions import InvalidTokenError
import jwt
from src.Utils.db import get_db
from src.chatbot_RAG.model import DocumentsModel
import hashlib
import os
import re
from pathlib import Path
from src.Utils.db import get_db
from src.pdf.dtos import File_data

UPLOAD_DIR = "uploaded_files"

os.makedirs(UPLOAD_DIR, exist_ok=True)


def get_collection_name(filename: str, filepath: str) -> str:
    """Generate a valid, unique document ID."""

    base_name = Path(filename).stem.lower()
    base_name = re.sub(r"[^a-z0-9_-]+", "_", base_name)
    base_name = base_name.strip("_-") or "pdf"

    file_hash = hashlib.sha256(os.path.abspath(filepath).encode("utf-8")).hexdigest()[
        :12
    ]

    return f"{base_name[:40]}_{file_hash}"


async def upload_pdf(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    filename = f"{Path(file.filename).stem}_{uuid4()}.pdf"

    destination_file_path = os.path.join(UPLOAD_DIR, filename)

    try:
        content = await file.read()

        if not content:
            raise HTTPException(status_code=400, detail="Uploaded PDF is empty")

        with open(destination_file_path, "wb") as buffer:
            buffer.write(content)

        document_id = get_collection_name(
            filename=filename, filepath=destination_file_path
        )

        document = DocumentsModel(
            document_id=document_id,
            filename=filename,
            filepath=os.path.abspath(destination_file_path),
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        return File_data(document_id=document_id)

    except Exception:
        db.rollback()

        if os.path.exists(destination_file_path):
            os.remove(destination_file_path)

        raise

    finally:
        await file.close()


async def is_authenticated(
    request: Request,
    db: Session = Depends(get_db),
):
    try:
        token = request.headers.get("authorization")
        if not token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="you are unathorized"
            )
        token = token.split(" ")[-1]

        data = jwt.decode(token, settings.SECRET_KEY, settings.ALGORITHM)
        print(data)
        user_id = data.get("id")

        user = db.query(UserModel).filter(UserModel.id == user_id).first()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="you are unathorized"
            )

        return user
    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="you are unathorized"
        )
