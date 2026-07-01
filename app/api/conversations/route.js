import { getAllConversations } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const conversations = await getAllConversations();
    return Response.json({ conversations });
  } catch (err) {
    return Response.json({ error: String(err), conversations: [] }, { status: 200 });
  }
}
