from sqlalchemy import Column, Integer, String
from src.Utils.db import Base


class UserModel(Base):
    __tablename__ = "user_table"

    id = Column(Integer, primary_key=True)
    username = Column(String, nullable=False)
    hash_password = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone_number = Column(String, nullable=False)
 