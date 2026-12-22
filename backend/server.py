from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl

from chain import generate_answer, load_page_text

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    url: HttpUrl
    question: str
    page_text: str = ""
    history: list[dict] = []


@app.get("/")
def default():
    return {"name": "website extension"}


@app.post("/chat")
def chat(data: ChatRequest):
    try:
        url = str(data.url)
        text = data.page_text
        print("URL:", url, "| browser text length:", len(text), flush=True)

        if not text.strip():
            print("No browser text, downloading the page", flush=True)
            text = load_page_text(url)

        answer = generate_answer(
            url=url,
            text=text,
            history=data.history,
            question=data.question,
        )
        return {"url": url, "answer": answer}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
