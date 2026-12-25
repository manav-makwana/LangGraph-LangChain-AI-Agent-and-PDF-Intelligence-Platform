from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.Utils.db import Base, engine
from src.chatbot_RAG.routes import chatbot_RAG_routes
from src.pdf.routes import pdf_routes
from src.User.routes import user_routes
from src.chatbot.routes import chatbot_routes

Base.metadata.create_all(bind=engine)


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Conversation-Title"],
)

app.include_router(chatbot_routes)
app.include_router(chatbot_RAG_routes)
app.include_router(pdf_routes)
app.include_router(user_routes)


@app.get("/")
def root():
    return {"message": "Hello from manav new project"}
