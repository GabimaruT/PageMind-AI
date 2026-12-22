from dotenv import load_dotenv
from langchain_community.document_loaders import WebBaseLoader
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import PromptTemplate
from langchain_groq import ChatGroq

load_dotenv()

model = ChatGroq(model="openai/gpt-oss-120b", temperature=0.7)

prompt = PromptTemplate.from_template("""
You are a helpful website AI assistant.
Reply to greetings naturally. For questions about the page, use the website content.
If the answer is not there, say you could not find it on the page.
Reply in plain text without Markdown.

Current page URL: {url}

Website content:
{text}

Previous conversation:
{history}

User question:
{question}

Answer:
""")

chain = prompt | model | StrOutputParser()


def load_page_text(url: str) -> str:
    """Download and extract text content from the given URL."""
    return " ".join(d.page_content for d in WebBaseLoader(url).load())


def generate_answer(url: str, text: str, history: list[dict], question: str) -> str:
    """Invoke the GenAI chain with normalized page text and recent chat history."""
    history_text = "\n".join(
        f"{m['role']}: {m['content']}"
        for m in history[-10:]
        if m.get("role") in ["user", "assistant"]
        and isinstance(m.get("content"), str)
    )

    return chain.invoke({
        "url": url,
        "text": " ".join(text.split())[:10000],
        "history": history_text,
        "question": question,
    })
