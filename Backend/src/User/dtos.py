from pydantic import BaseModel, EmailStr


class UserSchema(BaseModel):
    username: str
    password: str
    email: EmailStr
    phone_number: str


class UserResponseSchema(BaseModel):
    id: int
    username: str
    email: EmailStr
    phone_number: str


class LoginSchema(BaseModel):
    email: EmailStr
    password: str
