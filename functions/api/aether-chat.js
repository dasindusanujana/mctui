const MODEL = "openrouter/free";
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return json({ error: "This request origin is not allowed." }, 403);
      }
    } catch {
      return json({ error: "Invalid request origin." }, 403);
    }
  }

  if (!env.OPENROUTER_API_KEY) {
    return json({ error: "Aether is not configured yet. Add the OPENROUTER_API_KEY Cloudflare secret and try again." }, 503);
  }
  if (!(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json")) {
    return json({ error: "Please send a JSON request." }, 415);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "The message could not be read." }, 400);
  }

  if (!body || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) {
    return json({ error: "Send between 1 and 20 chat messages." }, 400);
  }

  const messages = [];
  for (const item of body.messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
      return json({ error: "A message has an invalid format." }, 400);
    }
    const content = item.content.trim();
    if (!content || content.length > MAX_MESSAGE_CHARS) {
      return json({ error: "Each message must contain 1 to 4,000 characters." }, 400);
    }
    messages.push({ role: item.role, content });
  }
  if (messages[messages.length - 1].role !== "user") {
    return json({ error: "The latest message must be from the user." }, 400);
  }

  const payload = {
    model: MODEL,
    messages: [
      {
        role: "system",
        content: "You are MCT Aether, the helpful AI assistant for MCT Corporation. Be warm, clear, practical, and honest. Reply in the language the user uses. If they write in Sinhala, answer naturally in Sinhala. Explain technical topics with useful examples. Do not claim to have taken actions or checked live information unless the user provided it. When uncertain, say so plainly. Keep answers focused and use readable formatting."
      },
      ...messages
    ],
    temperature: 0.7,
    max_tokens: 1400
  };

  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + env.OPENROUTER_API_KEY,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://mctofficial.pages.dev",
        "X-Title": "MCT Aether"
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(55000)
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      if (upstream.status === 429) return json({ error: "The free model is busy or rate-limited. Please wait a moment and try again." }, 429);
      if (upstream.status === 401 || upstream.status === 403) return json({ error: "OpenRouter rejected the API key. Check the OPENROUTER_API_KEY secret in Cloudflare." }, 502);
      return json({ error: "The free model is unavailable right now. Please try again shortly." }, 502);
    }

    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return json({ error: "The free model returned no text. Please send your message again." }, 502);
    }
    return json({
      reply: reply.trim(),
      model: result.model || MODEL
    });
  } catch {
    return json({ error: "Aether couldn’t reach the free model. Check your connection and try again." }, 502);
  }
}

export async function onRequestGet() {
  return json({ error: "Use POST to send a chat message." }, 405);
}
