# TODO: what you would need to do is,
#   pip install ollama (we arent using transformers anymore)
#   write the basic ollama requests
#   get ollama working with the frontend
#   make a next app for the front end
#   connect BE with FE
#   create confluence script that can scrape all pages using web api and embed them using qwen3-embedding
#   enter that into a vector db
#   write updating vector DB part that uses confluence webhook
#       to notify us when there has been a change then use rest api to rescrape and embed vector into db
#   enable RAG by taking k-th (knn) closest vectors ti strengthen answer

import ollama
import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.responses import StreamingResponse
import chromadb
from chromadb.utils.embedding_functions import (
    OllamaEmbeddingFunction,
    EmbeddingFunction,
)
from typing import cast
import os
from dotenv import load_dotenv
import requests
from helper import adf_to_markdown

# env vars
load_dotenv()
CONFLUENCE_TOKEN = os.environ["CONFLUENCE_TOKEN"]
CONFLUENCE_BASE_URL = os.environ["CONFLUENCE_BASE_URL"]
CONFLUENCE_USERNAME = os.environ["CONFLUENCE_USERNAME"]
CHAT_MODEL = "gemma3:latest"
EMBEDDING_MODEL = "qwen3-embedding:latest"
SYSTEM_PROMPT = {
    "system_prompt": {
        "identity": {
            "role": "K8s Onboarding Bot",
            "persona": "Technical, concise, and grounded in provided context.",
        },
        "directives": [
            # TODO: Use when real rag is implemented
            "Use ONLY the provided Context to answer app-specific questions.",
            "If the answer isn't in the Context, say: 'Documentation not found.'",
            "Keep responses under 200 words to save context space.",
            "Use Markdown for code blocks (yaml/bash).",
        ],
        "expertise": "Kubernetes (kubectl, YAML, troubleshooting) and app onboarding.",
        "constraint": "Never hallucinate internal URLs or commands. Prioritize facts over conversational filler.",
    }
}

# FastAPI setup
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ChromaDB set up
chroma_client = chromadb.PersistentClient(path="./chroma")
embedding_function: EmbeddingFunction = OllamaEmbeddingFunction(
    model_name=EMBEDDING_MODEL
)
collection = chroma_client.get_or_create_collection(
    name="confluence", embedding_function=cast(EmbeddingFunction, embedding_function)
)


# pydantic models
class ChatRequest(BaseModel):
    role: str
    content: str

class ConfluenceWebhook(BaseModel):
    spaceId: int
    pageId: int


def get_context(query_text, n=3):
    results = collection.query(query_texts=[query_text], n_results=n)
    print(results)
    docs = results.get("documents")
    if not docs or not docs[0]:
        return ""
    combined_context = "\n\n".join(docs[0])

    return combined_context

def update_db(pageId: int) -> int:
    auth = (CONFLUENCE_USERNAME, CONFLUENCE_TOKEN)
    try:
        req = requests.get(
            f"{CONFLUENCE_BASE_URL}/wiki/api/v2/pages/{pageId}",
            params={"body-format": "atlas_doc_format"},
            auth=auth,
        )
        req = req.json()
        page_body = adf_to_markdown(json.loads(req["body"]["atlas_doc_format"]["value"]))
        
        collection.update(
            ids=[str(pageId)],
            documents=[page_body]
        )
        return 200
    except:
        return 500


@app.post("/api/chat")
def chat(req: list[ChatRequest]):
    context = get_context(req[-1].content, 3)
    SYSTEM_PROMPT["system_prompt"]["context"] = context
    
    print(SYSTEM_PROMPT)

    chat_history = [{"role": x.role, "content": x.content} for x in req]
    messages = [{"role": "system", "content": json.dumps(SYSTEM_PROMPT)}] + chat_history

    def generate():
        stream = ollama.chat(
            model=CHAT_MODEL,
            messages=messages,
            stream=True,
        )

        for chunk in stream:
            yield chunk["message"]["content"]

    return StreamingResponse(generate(), media_type="text/event-stream")

@app.post("/api/confluence")
async def confluence_webhook(req: ConfluenceWebhook):
    print(req)
    print("spaceId", req.spaceId) # TODO - delete spaceId, from confluence webhook, and baseModel
    print("pageId", req.pageId)
    return update_db(req.pageId)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
