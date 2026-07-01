import { getConversation } from "../../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  try {
    const conv = await getConversation(params.id);
    if (!conv) {
      return Response.json({ id: params.id, messages: [], tickets: [] });
    }
    return Response.json(conv);
  } catch (err) {
    return Response.json({ id: params.id, messages: [], tickets: [], error: String(err) });
  }
}
