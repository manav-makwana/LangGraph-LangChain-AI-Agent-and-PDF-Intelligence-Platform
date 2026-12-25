import jwt
from fastapi import HTTPException, status
from pwdlib import PasswordHash
from sqlalchemy.orm import Session
from src.User.dtos import UserSchema, LoginSchema
from src.User.model import UserModel
from src.Utils.settings import settings
from datetime import datetime, timedelta

from dotenv import load_dotenv

load_dotenv()

password_hash = PasswordHash.recommended()


def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)


def get_password_hash(password):
    return password_hash.hash(password)


def register_user(body: UserSchema, db: Session):
    existing_username = (
        db.query(UserModel).filter(UserModel.username == body.username).first()
    )
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="username is already exist"
        )

    existing_email = db.query(UserModel).filter(UserModel.email == body.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="email is already exist"
        )

    existing_number = (
        db.query(UserModel).filter(UserModel.phone_number == body.phone_number).first()
    )
    if existing_number:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="phone number is already exist"
        )

    hashed_password = get_password_hash(body.password)

    new_user = UserModel(
        username=body.username,
        hash_password=hashed_password,
        email=body.email,
        phone_number=body.phone_number,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


def login_user(body: LoginSchema, db: Session):

    existing_user = db.query(UserModel).filter(UserModel.email == body.email).first()
    if not existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="user does not exist"
        )

    if not verify_password(body.password, existing_user.hash_password):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="password does not matched"
        )

    exp_time = datetime.now() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {"id": existing_user.id, "email": existing_user.email, "exp": exp_time}
    
    token = jwt.encode(
        payload=payload, key=settings.SECRET_KEY, algorithm=settings.ALGORITHM
    )
   
    return token

