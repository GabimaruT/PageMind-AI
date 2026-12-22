# PageMind-AI

A Chrome extension paired with a FastAPI + LangChain backend that lets you ask questions about the active webpage using an AI assistant powered by Groq.

## Features

- **In-browser page extraction**: Reads `document.body.innerText` from the active tab via Chrome's `scripting` API (`Frontend/app.js`).
- **Fallback page loader**: If browser text is empty, `load_page_text` downloads and parses the page using LangChain's `WebBaseLoader` (`backend/chain.py`).
- **Context-aware Q&A**: Maintains per-URL conversation history (last 10 messages) and answers questions based on the page content (up to 10,000 normalized characters).
- **Groq LLM integration**: Uses `ChatGroq` (`openai/gpt-oss-120b`) via `langchain-groq` in `backend/chain.py`.

## Project Structure

```text
.
├── backend/
│   ├── server.py          # FastAPI server with / and /chat endpoints
│   ├── chain.py           # LangChain prompt, Groq LLM chain, and page loader
│   └── .env               # Local environment variables (not committed)
└── Frontend/
    ├── manifest.json      # Chrome Extension Manifest V3
    ├── popup.html         # Extension popup UI
    ├── app.js             # Active tab scraping & chat logic
    └── style.css          # Popup styling
```

## Prerequisites

- Python 3.10+
- Google Chrome (or any Chromium-based browser)
- A [Groq API key](https://console.groq.com/)

## Setup & Usage

### 1. Backend

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. (Recommended) Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   # Windows
   .venv\Scripts\activate
   # macOS/Linux
   source .venv/bin/activate
   ```

3. Install the required Python packages:
   ```bash
   pip install fastapi uvicorn pydantic langchain-community langchain-core langchain-groq python-dotenv beautifulsoup4
   ```

4. Create a `.env` file inside `backend/` with your Groq API key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

5. Start the FastAPI server on port `8000`:
   ```bash
   uvicorn server:app --reload --host 127.0.0.1 --port 8000
   ```

### 2. Chrome Extension (Frontend)

1. Open Chrome and go to `chrome://extensions/`.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the `Frontend/` folder.
4. Open any `http://` or `https://` webpage, click the **Page Scraper AI** extension icon, and start chatting.

## API Endpoints

- `GET /` — Health/status check returning `{"name": "website extension"}`.
- `POST /chat` — Accepts JSON `{ "url": "<page-url>", "question": "<user-question>", "page_text": "<optional-text>", "history": [] }` and returns `{ "url": "<page-url>", "answer": "<model-response>" }`.
