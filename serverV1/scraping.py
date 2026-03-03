import chromadb
from chromadb.utils.embedding_functions import OllamaEmbeddingFunction, EmbeddingFunction
import helper
import requests
import os
from dotenv import load_dotenv
import json
from typing import cast

# env vars
load_dotenv()
CONFLUENCE_TOKEN = os.environ["CONFLUENCE_TOKEN"]
CONFLUENCE_BASE_URL = os.environ["CONFLUENCE_BASE_URL"]
CONFLUENCE_USERNAME = os.environ["CONFLUENCE_USERNAME"]
MODEL = "qwen3-embedding:latest"

# ChromaDB set up
chroma_client = chromadb.PersistentClient(path="./chroma")
embedding_function: EmbeddingFunction = OllamaEmbeddingFunction(model_name=MODEL)
collection = chroma_client.get_or_create_collection(name="confluence", embedding_function=cast(EmbeddingFunction, embedding_function))

# request
auth = (CONFLUENCE_USERNAME, CONFLUENCE_TOKEN)
req = requests.get(
    f"{CONFLUENCE_BASE_URL}/wiki/api/v2/spaces/98311/pages",
    params={"body-format": "atlas_doc_format"},
    auth=auth,
)
req = req.json()
req = req["results"]


pages = []  # [{id, title, body, createdAt}]

for page in req:
    body = f'SOURCE: {page["title"]} | SECTION: {helper.adf_to_markdown(json.loads(page["body"]["atlas_doc_format"]["value"]))}'
    # chunks = helper.manual_chunker(page_content=body, page_title=page["title"])
    pages.append(
        {
            "id": page["id"],
            "title": page["title"],
            "body": body,
            "createdAt": page["createdAt"],
        }
    )


collection.add(
    ids=[page["id"] for page in pages],
    documents=[page["body"] for page in pages],
)
