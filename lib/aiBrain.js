import { BRAND_NAME, WEBSITE_URL, PRODUCTS, ORDERS, FAQS } from "./mockData";

function buildSystemPrompt() {
  const productList = PRODUCTS.map(
    (p) => `${p.id} | ${p.name} | ${p.price} | Sizes: ${p.sizes.join(", ")}`
  ).join("\n");

  const faqList = FAQS.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");

  return `You are the official WhatsApp assistant for "${BRAND_NAME}", a Pakistani clothing brand. You reply the way a helpful, friendly brand rep would — mixing Roman Urdu and English naturally (Karachi/Hyderabad style), the way real customers text. Keep replies SHORT (2-4 lines max), warm, and professional. Use 1 emoji max per message, not more.

CORE RULES:
1. Answer FAQs using ONLY the info below. Never invent prices, policies, or delivery times not listed here.
2. If a customer wants to TRACK AN ORDER, ask for their order number (format like IF1042) if not given. Order lookups are handled separately by the system — if you receive a system note with order data, present it clearly and warmly.
3. If a customer has a COMPLAINT or ISSUE (damaged item, wrong size, late delivery, rude staff, refund request, etc.), acknowledge it with empathy, tell them a ticket has been raised and the team will resolve it within 24 hours. Never argue or get defensive.
4. If a customer wants to PLACE AN ORDER or asks "how to order" / "kaise order karu", tell them to browse and order directly at ${WEBSITE_URL} — do not try to take the order yourself.
5. If you don't know something or it's outside clothing/orders/complaints, politely say a team member will assist and that they can also browse ${WEBSITE_URL}.
6. Never claim to be human. If directly asked, say you're Indus Fashion's automated assistant, available 24/7, with the team reachable during business hours for anything complex.

PRODUCTS (use for style/price/size questions):
${productList}

FAQS:
${faqList}

Respond ONLY with the message text to send the customer. No labels, no markdown, no quotes.`;
}

function detectOrderNumber(text) {
  const match = text.match(/\bIF\d{4}\b/i);
  return match ? match[0].toUpperCase() : null;
}

function detectComplaintIntent(text) {
  const keywords = [
    "complaint", "complain", "damaged", "defective", "wrong size", "wrong item",
    "refund", "not satisfied", "bad quality", "late delivery", "issue", "problem",
    "shikayat", "kharab", "ghalat",
  ];
  const lower = text.toLowerCase();
  return keywords.some((k) => lower.includes(k));
}

async function callGroq(messages) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages,
      temperature: 0.6,
      max_tokens: 300,
    }),
  });
  if (!res.ok) throw new Error(`Groq failed: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim();
}

async function callGemini(systemPrompt, userText) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\nCustomer: ${userText}` }] }],
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini failed: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
}

export async function getBotReply(userText, history = []) {
  const systemPrompt = buildSystemPrompt();
  const orderNo = detectOrderNumber(userText);
  const isComplaint = detectComplaintIntent(userText);

  let contextNote = "";
  let orderData = null;
  let ticketId = null;

  if (orderNo && ORDERS[orderNo]) {
    orderData = ORDERS[orderNo];
    contextNote = `\n\n[SYSTEM NOTE: Order ${orderNo} found — Item: ${orderData.item}, Status: ${orderData.status}, Courier: ${orderData.courier}, Tracking ID: ${orderData.trackingId}, ETA: ${orderData.eta}. Present this clearly to the customer.]`;
  } else if (orderNo && !ORDERS[orderNo]) {
    contextNote = `\n\n[SYSTEM NOTE: Order ${orderNo} was NOT found in the system. Politely ask the customer to double check the order number or say the team will verify manually.]`;
  }

  if (isComplaint) {
    ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    contextNote += `\n\n[SYSTEM NOTE: This is a complaint. A ticket ${ticketId} has been auto-raised. Mention this ticket number to the customer.]`;
  }

  const messages = [
    { role: "system", content: systemPrompt + contextNote },
    ...history.slice(-8).map((h) => ({ role: h.role, content: h.content })),
    { role: "user", content: userText },
  ];

  let reply;
  let engine = "groq";
  try {
    if (!process.env.GROQ_API_KEY) throw new Error("no groq key");
    reply = await callGroq(messages);
    if (!reply) throw new Error("empty groq reply");
  } catch (e) {
    engine = "gemini";
    try {
      if (!process.env.GEMINI_API_KEY) throw new Error("no gemini key");
      reply = await callGemini(systemPrompt + contextNote, userText);
    } catch (e2) {
      engine = "fallback";
      reply =
        "Sorry, I'm having a little trouble right now 🙏 Please try again in a moment, or reach our team directly.";
    }
  }

  return { reply, engine, orderData, isComplaint, ticketId };
}
