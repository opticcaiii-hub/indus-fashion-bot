-- Run this once in the Neon SQL editor (or via `psql $DATABASE_URL -f db/schema.sql`)

CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  is_followup BOOLEAN NOT NULL DEFAULT FALSE,
  ts TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  issue TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  ts TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_tickets_conv ON tickets(conversation_id);

-- Demo seed data so the admin panel isn't empty on first load
INSERT INTO conversations (id, name, updated_at) VALUES
  ('cust_ayesha1', 'Ayesha Raza', now() - interval '1 hour'),
  ('cust_bilal2', 'Bilal Ahmed', now() - interval '2 hour')
ON CONFLICT (id) DO NOTHING;

INSERT INTO messages (conversation_id, role, content, ts)
SELECT 'cust_ayesha1', 'user', 'order kb tak deliver hoga? IF1042', now() - interval '60 minutes'
WHERE NOT EXISTS (SELECT 1 FROM messages WHERE conversation_id = 'cust_ayesha1');

INSERT INTO messages (conversation_id, role, content, ts)
SELECT 'cust_ayesha1', 'assistant', 'Aapka order IF1042 (Embroidered Lawn 3-Piece) ship ho chuka hai via TCS, tracking ID TCS784521PK. ETA 2 din', now() - interval '59 minutes'
WHERE NOT EXISTS (SELECT 1 FROM messages WHERE conversation_id = 'cust_ayesha1' AND role = 'assistant');

INSERT INTO messages (conversation_id, role, content, ts)
SELECT 'cust_bilal2', 'user', 'mujhe wrong size mila hai, bohat bura experience', now() - interval '120 minutes'
WHERE NOT EXISTS (SELECT 1 FROM messages WHERE conversation_id = 'cust_bilal2');

INSERT INTO messages (conversation_id, role, content, ts)
SELECT 'cust_bilal2', 'assistant', 'Bohat afsos hua yeh sun kar Bilal bhai. Maine ticket TKT-4821 raise kar diya hai, team 24 hours mein resolve kar degi.', now() - interval '119 minutes'
WHERE NOT EXISTS (SELECT 1 FROM messages WHERE conversation_id = 'cust_bilal2' AND role = 'assistant');

INSERT INTO tickets (id, conversation_id, issue, status, ts) VALUES
  ('TKT-4821', 'cust_bilal2', 'Wrong size delivered', 'open', now() - interval '119 minutes')
ON CONFLICT (id) DO NOTHING;
