import os

from fastapi import HTTPException, status
from langchain_community.document_loaders import PyMuPDFLoader
from langchain_groq import ChatGroq
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import PromptTemplate
from sqlalchemy.orm import Session

from src.pdf.dtos import File_data
from src.User.model import UserModel
from src.chatbot_RAG.model import DocumentsModel


def summarize_pdf(file_data: File_data, user: UserModel, db: Session):

    filedata = (
        db.query(DocumentsModel)
        .filter(DocumentsModel.document_id == file_data.document_id)
        .first()
    )
    
    print(filedata)

    if not filedata:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="PDF document not found"
        )

    file_path = filedata.filepath

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404, detail="PDF file does not exist on the server"
        )

    loader = PyMuPDFLoader(file_path)
    documents = loader.load()

    text = "\n\n".join(document.page_content for document in documents)

    if not text.strip():
        raise HTTPException(status_code=400, detail="No readable text found in PDF")

    model = ChatGroq(model="openai/gpt-oss-120b", temperature=0, max_tokens=5000)

    parser = StrOutputParser()

    summary_prompt = PromptTemplate(
        input_variables=["text"],
        template="""
        You are an expert document summarization assistant.

        Summarize the following PDF accurately.

        Rules:
        1. Use only the provided PDF content.
        2. Do not invent facts.
        3. Preserve important names, dates and numbers.
        4. Remove unnecessary repetition.
        5. Preserve steps and procedures in the correct order.
        6. Mention unclear or missing information explicitly.

        Format:

        ## Overview
        Give a short overview.

        ## Key Points
        List the important points.

        ## Important Details
        Include names, dates, numbers, definitions and technical details.

        ## Main Findings / Conclusions
        Explain the main conclusions.

        ## Short Summary
        Give a concise final summary.

        PDF CONTENT:
        {text}
        """,
    )

    chain = summary_prompt | model | parser

    result = chain.invoke({"text": text})

    return result
