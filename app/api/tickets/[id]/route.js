import { resolveTicket } from "../../../../lib/db";

export async function PATCH(req, { params }) {
  try {
    await resolveTicket(params.id);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
