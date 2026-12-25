from fastapi import APIRouter, status, Depends
from src.User.dtos import UserSchema, LoginSchema
from src.User.controller import register_user, login_user
from src.Utils.db import get_db
from sqlalchemy.orm import Session
from src.Utils.helper import is_authenticated
from src.User.model import UserModel

user_routes = APIRouter(prefix="/api/user")


@user_routes.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    body: UserSchema,
    db: Session = Depends(get_db),
):
    return register_user(body, db)


@user_routes.post("/login", status_code=status.HTTP_200_OK)
def login(
    body: LoginSchema,
    db: Session = Depends(get_db),
):
    return login_user(body, db)


@user_routes.get("/me", status_code=status.HTTP_200_OK)
def login(user: UserModel = Depends(is_authenticated)):
    return user
