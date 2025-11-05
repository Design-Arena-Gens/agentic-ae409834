import { ChatMessage, ProviderId } from "./types";

export interface StreamOptions {
  provider: ProviderId;
  apiKey: string;
  model: string;
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  onToken: (chunk: string) => void;
  onDone?: () => void;
}

// Streams text tokens from provider
export async function streamChat({ provider, apiKey, model, messages, onToken, onDone }: StreamOptions) {
  if (provider === "openai") {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
      }),
    });
    await readOpenAIStream(resp, onToken);
    onDone?.();
    return;
  }

  if (provider === "openrouter") {
    const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
      }),
    });
    await readOpenAIStream(resp, onToken); // same event format
    onDone?.();
    return;
  }

  throw new Error("Unsupported provider");
}

async function readOpenAIStream(resp: Response, onToken: (t: string) => void) {
  if (!resp.ok || !resp.body) {
    const text = await resp.text().catch(() => "");
    throw new Error(`Provider error: ${resp.status} ${text}`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let done = false;
  let buffer = "";

  while (!done) {
    const { value, done: readerDone } = await reader.read();
    done = readerDone;
    const chunkValue = decoder.decode(value || new Uint8Array(), { stream: true });
    buffer += chunkValue;

    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.replace(/^data:\s*/, "");
      if (data === "[DONE]") return;
      try {
        const json = JSON.parse(data);
        const delta = json.choices?.[0]?.delta?.content ?? json.choices?.[0]?.message?.content ?? "";
        if (delta) onToken(delta);
      } catch (e) {
        // ignore
      }
    }
  }
}

export function buildSystemPromptFromKB(kb: { title: string; content: string; tags: string[] }[]) {
  if (!kb.length) return "";
  const bullets = kb
    .map((i) => `- ${i.title}${i.tags.length ? ` [${i.tags.join(", ")}]` : ""}: ${i.content}`)
    .join("\n");
  return (
    "You are collaborating across multiple AI providers. The user maintains a persistent knowledge base. " +
    "Use the following facts and preferences when relevant, and avoid asking for information already stored.\n\n" +
    bullets
  );
}
