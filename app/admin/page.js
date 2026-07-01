"use client";

import { useEffect, useRef, useState } from "react";

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AdminPage() {
  const [convs, setConvs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [followup, setFollowup] = useState("");
  const pollRef = useRef(null);

  async function refresh() {
    try {
      const res = await fetch("/api/conversations");
      const data = await res.json();
      if (data.conversations) setConvs(data.conversations);
    } catch {
      // ignore transient poll errors
    }
  }

  useEffect(() => {
    refresh();
    pollRef.current = setInterval(refresh, 4000);
    return () => clearInterval(pollRef.current);
  }, []);

  const convList = [...convs].sort(
    (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
  );
  const allTickets = convList
    .flatMap((c) =>
      (c.tickets || []).map((t) => ({ ...t, sessionId: c.id, customerName: c.name }))
    )
    .sort((a, b) => new Date(b.ts) - new Date(a.ts));

  const openTickets = allTickets.filter((t) => t.status === "open");
  const totalMsgs = convList.reduce((sum, c) => sum + c.messages.length, 0);

  async function sendFollowup() {
    if (!selected || !followup.trim()) return;
    const conv = convs.find((c) => c.id === selected);
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: selected,
        name: conv?.name || "Customer",
        role: "assistant",
        content: followup.trim(),
        isFollowup: true,
      }),
    });
    setFollowup("");
    refresh();
  }

  async function resolve(ticketId) {
    await fetch(`/api/tickets/${ticketId}`, { method: "PATCH" });
    refresh();
  }

  const selectedConv = selected ? convs.find((c) => c.id === selected) : null;

  return (
    <div className="admin-wrap">
      <div className="admin-header">
        <div>
          <h1>Indus Fashion — Admin Panel</h1>
          <div className="sub">Live view of all WhatsApp conversations, complaints & follow-ups</div>
        </div>
        <a href="/" target="_blank" rel="noreferrer">← Back to customer chat</a>
      </div>

      <div className="admin-grid">
        <div className="stat-card">
          <div className="num">{convList.length}</div>
          <div className="label">Active Conversations</div>
        </div>
        <div className="stat-card">
          <div className="num">{totalMsgs}</div>
          <div className="label">Messages Handled</div>
        </div>
        <div className="stat-card">
          <div className="num">{openTickets.length}</div>
          <div className="label">Open Complaints</div>
        </div>
        <div className="stat-card">
          <div className="num">24/7</div>
          <div className="label">Bot Availability</div>
        </div>
      </div>

      <div className="admin-panels">
        <div className="panel">
          <h2>Conversations</h2>
          {convList.length === 0 && <div className="empty-note">No conversations yet.</div>}
          {convList.map((c) => (
            <div key={c.id} className="conv-item" onClick={() => setSelected(c.id)}>
              <div>
                <div className="who">{c.name}</div>
                <div className="last">
                  {c.messages[c.messages.length - 1]?.content || "—"}
                </div>
              </div>
              <div className="time">{timeAgo(c.updated_at)}</div>
            </div>
          ))}

          {selectedConv && (
            <div className="followup-box">
              <div style={{ fontSize: 13, color: "#cfd8e0", fontWeight: 600 }}>
                Send follow-up to {selectedConv.name}
              </div>
              <textarea
                placeholder="e.g. Hi! Following up on your order — anything we can help with?"
                value={followup}
                onChange={(e) => setFollowup(e.target.value)}
              />
              <button className="send" onClick={sendFollowup}>Send Follow-up →</button>
            </div>
          )}
        </div>

        <div className="panel">
          <h2>Complaint Tickets</h2>
          {allTickets.length === 0 && <div className="empty-note">No tickets raised yet.</div>}
          {allTickets.map((t) => (
            <div key={t.id} className="ticket-item">
              <div className="top">
                <span className="ticket-id">{t.id}</span>
                <span className={`ticket-badge ${t.status === "resolved" ? "resolved" : ""}`}>
                  {t.status}
                </span>
              </div>
              <div className="ticket-msg">{t.customerName}: {t.issue}</div>
              {t.status === "open" && (
                <div className="ticket-actions">
                  <button onClick={() => resolve(t.id)}>Mark Resolved</button>
                  <button onClick={() => setSelected(t.sessionId)}>View Chat</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
