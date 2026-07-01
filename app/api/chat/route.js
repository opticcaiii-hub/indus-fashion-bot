import { getBotReply } from "../../../lib/aiBrain";

export async function POST(req) {
  try {
    const { message, history } = await req.json();
    if (!message || typeof message !== "string") {
      return Response.json({ error: "message required" }, { status: 400 });
    }

    const { reply, engine, orderData, isComplaint, ticketId } = await getBotReply(
      message,
      history || []
    );

    return Response.json({ reply, engine, orderData, isComplaint, ticketId });
  } catch (err) {
    return Response.json(
      { reply: "Sorry, something went wrong. Please try again.", error: String(err) },
      { status: 200 }
    );
  }
}
