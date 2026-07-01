import { addTicket } from "../../../lib/db";

export async function POST(req) {
  try {
    const { conversationId, id, issue } = await req.json();
    if (!conversationId || !id || !issue) {
      return Response.json({ error: "conversationId, id, issue required" }, { status: 400 });
    }
    await addTicket(conversationId, id, issue);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
