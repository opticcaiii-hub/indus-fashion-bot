import { neon } from "@neondatabase/serverless";

let sql;
function db() {
  if (!sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is not set");
    }
    sql = neon(process.env.DATABASE_URL);
  }
  return sql;
}

export async function ensureConversation(id, name) {
  const sql = db();
  await sql`
    INSERT INTO conversations (id, name)
    VALUES (${id}, ${name})
    ON CONFLICT (id) DO NOTHING
  `;
}

async function touchConversation(id) {
  const sql = db();
  await sql`UPDATE conversations SET updated_at = now() WHERE id = ${id}`;
}

export async function addMessage(conversationId, name, role, content, isFollowup = false) {
  await ensureConversation(conversationId, name);
  const sql = db();
  const rows = await sql`
    INSERT INTO messages (conversation_id, role, content, is_followup)
    VALUES (${conversationId}, ${role}, ${content}, ${isFollowup})
    RETURNING id, conversation_id, role, content, is_followup, ts
  `;
  await touchConversation(conversationId);
  return rows[0];
}

export async function getConversation(id) {
  const sql = db();
  const convRows = await sql`SELECT * FROM conversations WHERE id = ${id}`;
  if (convRows.length === 0) return null;
  const messages = await sql`SELECT * FROM messages WHERE conversation_id = ${id} ORDER BY ts ASC`;
  const tickets = await sql`SELECT * FROM tickets WHERE conversation_id = ${id} ORDER BY ts DESC`;
  return { ...convRows[0], messages, tickets };
}

export async function getAllConversations() {
  const sql = db();
  const convs = await sql`SELECT * FROM conversations ORDER BY updated_at DESC`;
  const messages = await sql`SELECT * FROM messages ORDER BY ts ASC`;
  const tickets = await sql`SELECT * FROM tickets ORDER BY ts DESC`;
  return convs.map((c) => ({
    ...c,
    messages: messages.filter((m) => m.conversation_id === c.id),
    tickets: tickets.filter((t) => t.conversation_id === c.id),
  }));
}

export async function addTicket(conversationId, id, issue) {
  const sql = db();
  await sql`
    INSERT INTO tickets (id, conversation_id, issue)
    VALUES (${id}, ${conversationId}, ${issue})
    ON CONFLICT (id) DO NOTHING
  `;
}

export async function resolveTicket(id) {
  const sql = db();
  await sql`UPDATE tickets SET status = 'resolved' WHERE id = ${id}`;
}
