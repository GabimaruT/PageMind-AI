const siteLabel = document.getElementById("website");
const chatBox = document.getElementById("chat-box");
const input = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

const API_URL = "http://127.0.0.1:8000/chat";
let history = [];
let historyUrl = "";

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function getPageText(tabId) {
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => document.body.innerText
    });
    return result || "";
  } catch (err) {
    console.warn("Could not read page:", err);
    return "";
  }
}

function addMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `message ${sender}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  return div;
}

async function sendMessage() {
  const question = input.value.trim();
  if (!question || sendBtn.disabled) return;

  addMessage(question, "user");
  input.value = "";
  sendBtn.disabled = true;
  const reply = addMessage("Thinking...", "bot");

  try {
    const tab = await getActiveTab();
    if (!tab?.url?.startsWith("http")) {
      throw new Error("Open a normal website first.");
    }

    // Start a new history when the page changes
    if (tab.url !== historyUrl) {
      history = [];
      historyUrl = tab.url;
    }

    console.log("Sending URL:", tab.url);

    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: tab.url,
        page_text: await getPageText(tab.id),
        question,
        history
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(JSON.stringify(data.detail));
    }

    reply.textContent = data.answer;
    history.push(
      { role: "user", content: question },
      { role: "assistant", content: data.answer }
    );
  } catch (err) {
    console.error(err);
    reply.textContent = "Error: " + err.message;
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
}

sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

getActiveTab().then((tab) => {
  if (tab?.url) {
    siteLabel.textContent = "Connected to: " + new URL(tab.url).hostname;
  }
});