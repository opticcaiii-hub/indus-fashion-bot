"use client";

import { useEffect, useRef, useState } from "react";

const WELCOME =
  "Assalam-o-Alaikum! 👋 Welcome to Indus Fashion — I'm your 24/7 assistant. Aap order track kar sakte hain, sizes/return policy pooch sakte hain, ya koi complaint darj kara sakte hain. Kaise madad karoon?";

const QUICK_REPLIES = ["Track my order", "Size guide", "Return policy", "I have a complaint"];

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function getSessionId() {
  let id = localStorage.getItem("if_session_id_v1");
  if (!id) {
    id = "cust_" + Math.random().toString(36).slice(2, 9);
    localStorage.setItem("if_session_id_v1", id);
  }
  return id;
}

export default function ChatPage() {
  const [sessionId, setSessionId] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [ready, setReady] = useState(false);
  const scrollRef = useRef(null);
  const pollRef = useRef(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    const id = getSessionId();
    const name = "Customer " + id.slice(-4).toUpperCase();
    setSessionId(id);
    setCustomerName(name);
    init(id, name);

    pollRef.current = setInterval(() => refreshConversation(id), 4000);
    return () => clearInterval(pollRef.current);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  async function init(id, name) {
    const res = await fetch(`/api/conversations/${id}`);
    const data = await res.json();
    if (!data.messages || data.messages.length === 0) {
      const msgRes = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: id, name, role: "assistant", content: WELCOME }),
      });
      const { message } = await msgRes.json();
      setMessages([message]);
    } else {
      setMessages(data.messages);
    }
    setReady(true);
  }

  async function refreshConversation(id) {
    if (sendingRef.current) return; // don't clobber an in-flight send
    try {
      const res = await fetch(`/api/conversations/${id}`);
      const data = await res.json();
      if (data.messages) setMessages(data.messages);
    } catch {
      // ignore transient poll errors
    }
  }

  async function sendMessage(text) {
    if (!text.trim() || !sessionId || sendingRef.current) return;
    sendingRef.current = true;
    setInput("");
    setTyping(true);

    const userRes = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: sessionId,
        name: customerName,
        role: "user",
        content: text.trim(),
      }),
    });
    const { message: userMsg } = await userRes.json();
    setMessages((prev) => [...prev, userMsg]);

    try {
      const chatRes = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.trim(),
          history: [...messages, userMsg].slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await chatRes.json();

      if (data.isComplaint && data.ticketId) {
        await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId: sessionId, id: data.ticketId, issue: text.trim() }),
        });
      }

      const botRes = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: sessionId,
          name: customerName,
          role: "assistant",
          content: data.reply,
        }),
      });
      const { message: botMsg } = await botRes.json();
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const botRes = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: sessionId,
          name: customerName,
          role: "assistant",
          content: "Sorry, connection issue ho gaya. Please try again 🙏",
        }),
      });
      const { message: botMsg } = await botRes.json();
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setTyping(false);
      sendingRef.current = false;
      refreshConversation(sessionId);
    }
  }

  return (
    <div className="stage">
      <div style={{ position: "relative" }}>
        <div className="demo-badge">INDUS FASHION — WHATSAPP DEMO</div>
        <div className="phone">
          <div className="phone-screen">
            <div className="statusbar">
              <span>9:41</span>
              <div className="icons">
                <span>📶</span>
                <span>🔋</span>
              </div>
            </div>

            <div className="wa-header">
              <span className="back">←</span>
              <div className="wa-avatar">IF</div>
              <div className="wa-header-info">
                <div className="name">Indus Fashion</div>
                <div className="status">{typing ? "typing…" : "Online"}</div>
              </div>
              <div className="actions">
                <span>📹</span>
                <span>📞</span>
                <span>⋮</span>
              </div>
            </div>

            <div className="wa-chat" ref={scrollRef}>
              <div className="wa-date-chip">TODAY</div>

              {!ready && <div className="empty-note" style={{ padding: 12 }}>Loading chat…</div>}

              {messages.map((m, i) => (
                <div key={m.id || i} className={`bubble-row ${m.role === "user" ? "out" : "in"}`}>
                  <div className={`bubble ${m.role === "user" ? "out" : "in"}`}>
                    {m.content}
                    <span className="meta">
                      {formatTime(m.ts || Date.now())}
                      {m.role === "user" && <span className="tick">✓✓</span>}
                    </span>
                  </div>
                </div>
              ))}

              {typing && (
                <div className="typing-row">
                  <div className="typing-bubble">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              )}
            </div>

            <div className="quick-replies">
              {QUICK_REPLIES.map((q) => (
                <div
                  key={q}
                  className={`quick-chip ${typing ? "disabled" : ""}`}
                  onClick={() => !typing && sendMessage(q)}
                >
                  {q}
                </div>
              ))}
            </div>

            <div className="wa-inputbar">
              <div className="wa-input-wrap">
                <span className="icon-btn">😊</span>
                <input
                  value={input}
                  disabled={typing}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !typing && sendMessage(input)}
                  placeholder="Type a message"
                />
                <span className="icon-btn">📎</span>
              </div>
              <button className="send-btn" disabled={typing} onClick={() => sendMessage(input)}>
                {input.trim() ? "➤" : "🎤"}
              </button>
            </div>
          </div>
        </div>
        <a className="admin-link" href="/admin" target="_blank" rel="noreferrer">
          Open Admin Panel →
        </a>
      </div>
    </div>
  );
}
