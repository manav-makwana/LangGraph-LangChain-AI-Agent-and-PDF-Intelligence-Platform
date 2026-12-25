from sqlalchemy import ForeignKey, String, Integer, Text, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from src.Utils.db import Base


class ChatsModel(Base):
    __tablename__ = "chats_table"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)

    conversation_id: Mapped[str] = mapped_column(String, index=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("user_table.id", ondelete="CASCADE"), index=True
    )

    role: Mapped[str] = mapped_column(String)
    title: Mapped[str] = mapped_column(String)
    content: Mapped[str] = mapped_column(Text)

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
