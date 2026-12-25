from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from fastapi.responses import StreamingResponse
from src.chatbot.dtos import requestData, ConversationRequest
from src.User.model import UserModel
from src.Utils.settings import settings
from src.chatbot.model import ChatsModel
from dotenv import load_dotenv

load_dotenv()

from langchain_groq import ChatGroq
from langchain_core.prompts import (
    ChatPromptTemplate,
    MessagesPlaceholder,
    PromptTemplate,
)
from langchain_core.messages import AIMessage, HumanMessage
from langchain_core.output_parsers import StrOutputParser

model = ChatGroq(model="openai/gpt-oss-120b")

questionprompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "You are a helpful, friendly, and concise AI assistant. "
            "Use the conversation history to answer follow-up questions.",
        ),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "{input}"),
    ]
)

generate_title_prompt = PromptTemplate(
    template="""
    You are an AI assistant that generates appropriate titles
    for user questions.

    Rules:
    - Generate a short, meaningful title.
    - Keep the title between 3 and 8 words.
    - Capture the main intent of the question.
    - Do not answer the question.
    - Do not include explanations or "Title:".
    - Return only the title.

    User Question: {question}
    """,
    input_variables=["question"],
)

parser = StrOutputParser()

chat_chain = questionprompt | model | parser
title_chain = generate_title_prompt | model | parser


def chat(body: requestData, db: Session, user: UserModel):
    try:
        exist_history = (
            db.query(ChatsModel)
            .filter(
                ChatsModel.conversation_id == body.conversation_id,
                ChatsModel.user_id == user.id,
            )
            .order_by(ChatsModel.id.asc())
            .all()
        )

        # Get title and previous messages
        if not exist_history:
            title = title_chain.invoke({"question": body.user_msg}).strip()
            chat_history = []
        else:
            title = exist_history[0].title

            chat_history = []

            for msg in exist_history:
                if msg.role == "human":
                    chat_history.append(HumanMessage(content=msg.content))
                elif msg.role == "ai":
                    chat_history.append(AIMessage(content=msg.content))

        # Save human message
        human_message = ChatsModel(
            user_id=user.id,
            conversation_id=body.conversation_id,
            role="human",
            title=title,
            content=body.user_msg,
        )

        db.add(human_message)
        db.commit()

        def generate_response():
            ai_response = ""

            try:
                # Stream AI response
                for chunk in chat_chain.stream(
                    {
                        "input": body.user_msg,
                        "chat_history": chat_history,
                    }
                ):
                    if chunk:
                        ai_response += chunk
                        yield chunk

                # Save complete AI response
                if ai_response:
                    ai_message = ChatsModel(
                        user_id=user.id,
                        conversation_id=body.conversation_id,
                        role="ai",
                        title=title,
                        content=ai_response,
                    )

                    db.add(ai_message)
                    db.commit()

            except Exception as e:
                db.rollback()
                print("Streaming error:", e)

        return StreamingResponse(
            generate_response(),
            media_type="text/plain",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
                "X-Conversation-Title": title,
            },
        )

    except Exception as e:
        db.rollback()
        print("Chat error:", e)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


def getAllConversations(db: Session, user: UserModel):
    try:
        allconversations = (
            db.query(ChatsModel)
            .filter(ChatsModel.user_id == user.id)
            .order_by(ChatsModel.id.desc())
            .all()
        )
        seen_id = set()
        unique_datas = []

        for conv in allconversations:
            if conv.conversation_id not in seen_id:
                seen_id.add(conv.conversation_id)
                unique_datas.append(
                    {
                        "id": conv.id,
                        "conversation_id": conv.conversation_id,
                        "title": conv.title,
                    }
                )
        return unique_datas

    except Exception as e:
        print(e)


def getOneConversation(body: ConversationRequest, db: Session, user: UserModel):
    try:
        FullConversation = (
            db.query(ChatsModel)
            .filter(
                ChatsModel.user_id == user.id,
                ChatsModel.conversation_id == body.conversation_id,
            )
            .order_by(ChatsModel.id.asc())
            .all()
        )
        print(FullConversation)
        data = []
        for conv in FullConversation:
            data.append(
                {
                    "role": conv.role,
                    "content": conv.content,
                }
            )
        print(data)
        return data

    except Exception as e:
        print(e)


def deleteConversation(
    body: ConversationRequest,
    db: Session,
    user: UserModel,
):
    try:
        result = (
            db.query(ChatsModel)
            .filter(
                ChatsModel.conversation_id == body.conversation_id,
                ChatsModel.user_id == user.id,
            )
            .delete(synchronize_session=False)
        )

        if result == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation ID not found",
            )

        db.commit()

        return {"message": "Successfully deleted"}

    except Exception as e:
        db.rollback()
        print(f"Delete conversation error: {e}")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete conversation",
        )
