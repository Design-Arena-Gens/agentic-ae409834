"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useKnowledgeBase, useSettingsStore } from "@/lib/state";
import { buildSystemPromptFromKB, streamChat } from "@/lib/providers";
import { ChatMessage, ProviderId } from "@/lib/types";
import { ArrowRight, Bot, KeyRound, MessageSquare, Send, Sparkles, UserRound, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function ProviderBadge({ id }: { id: ProviderId }) {
  const name = id === "openai" ? "OpenAI" : id === "openrouter" ? "OpenRouter" : id;
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
      <Sparkles size={12} /> {name}
    </span>
  );
}

export function ChatPanel() {
  const { providers, providerKeys } = useSettingsStore();
  const { items, selectedIds, addItem } = useKnowledgeBase();

  const [activeProvider, setActiveProvider] = useState<ProviderId>("openai");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const systemPrompt = useMemo(() => {
    const selected = items.filter((i) => selectedIds.includes(i.id));
    return buildSystemPromptFromKB(selected);
  }, [items, selectedIds]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const active = providers.find((p) => p.id === activeProvider)!;
  const apiKey = providerKeys[activeProvider] || "";

  async function send() {
    if (!input.trim()) return;
    if (!apiKey) {
      setError("Connect your provider API key first.");
      return;
    }
    setError(null);
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", content: input, createdAt: Date.now() };

    const sysMessages = systemPrompt
      ? ([{ role: "system", content: systemPrompt }] as const)
      : ([] as const);

    setMessages((m) => [...m, userMessage, { id: "stream", role: "assistant", content: "", createdAt: Date.now() }]);
    setInput("");
    setStreaming(true);

    try {
      await streamChat({
        provider: activeProvider,
        apiKey,
        model: active.model,
        messages: [
          ...sysMessages,
          ...messages
            .filter((x) => x.role !== "system")
            .map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content: userMessage.content },
        ],
        onToken: (chunk) => {
          setMessages((m) => m.map((mm) => (mm.id === "stream" ? { ...mm, content: mm.content + chunk } : mm)));
        },
        onDone: () => {
          setMessages((m) => m.map((mm) => (mm.id === "stream" ? { ...mm, id: crypto.randomUUID() } : mm)));
          setStreaming(false);
        },
      });
    } catch (e: any) {
      setStreaming(false);
      setError(e?.message || "Request failed");
    }
  }

  function lockInFromMessage(message: ChatMessage) {
    const title = message.content.slice(0, 40).trim() || "Snippet";
    addItem({ title, content: message.content, tags: ["chat"], pinned: false });
  }

  return (
    <section className="flex min-h-[70dvh] flex-col gap-4 rounded-2xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/60 md:h-[calc(100dvh-8rem)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Chat</h2>
        <div className="flex items-center gap-2">
          {providers.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveProvider(p.id)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition ${
                activeProvider === p.id
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              }`}
            >
              <ProviderBadge id={p.id} />
              <span className="hidden sm:inline">{p.model}</span>
            </button>
          ))}
        </div>
      </div>

      {systemPrompt ? (
        <div className="rounded-lg border border-emerald-300/60 bg-emerald-50/50 p-2 text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          <div className="flex items-center gap-2"><Lock size={14}/> Injecting {selectedIds.length} knowledge item(s) into system prompt.</div>
        </div>
      ) : null}

      <div ref={scrollRef} className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`flex items-start gap-3 rounded-xl border p-3 shadow-sm ${
                m.role === "user"
                  ? "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                  : "border-indigo-200/70 bg-indigo-50/60 dark:border-indigo-900/50 dark:bg-indigo-950/30"
              }`}
            >
              <div className="mt-0.5">
                {m.role === "user" ? <UserRound size={16} /> : <Bot size={16} />}
              </div>
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  {m.role === "assistant" && <ProviderBadge id={activeProvider} />}
                </div>
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {m.content}
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => lockInFromMessage(m)}
                    className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-1 text-[11px] text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                  >
                    <KeyRound size={12} /> Lock in
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-auto flex items-center gap-2">
        <input
          placeholder={apiKey ? "Ask anything..." : "Add your API key from the header"}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          disabled={streaming}
        />
        <button
          onClick={send}
          disabled={streaming}
          className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <Send size={16} /> Send
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 p-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
    </section>
  );
}
