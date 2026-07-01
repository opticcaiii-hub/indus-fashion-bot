import { addMessage } from "../../../lib/db";

export async function POST(req) {
  try {
    const { conversationId, name, role, content, isFollowup } = await req.json();
    if (!conversationId || !role || !content) {
      return Response.json({ error: "conversationId, role, content required" }, { status: 400 });
    }
    const message = await addMessage(
      conversationId,
      name || "Customer",
      role,
      content,
      !!isFollowup
    );
    return Response.json({ message });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
