"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, Send, X, Sparkles, ExternalLink, LoaderCircle } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = [
  "Tell me about SentinelOps",
  "What technologies does Vansh use?",
  "What are his achievements?",
  "Explain NetCoop AI and its hackathon project.",
  "What was the IIT Bhubaneswar achievement?",
];

const welcome: Message = {
  role: "assistant",
  content: "Hi! I'm Vansh's portfolio assistant. Ask me about his projects, skills, education, achievements, or how to get in touch.",
};

function renderMessage(text: string) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return parts.map((part, index) =>
    /^https?:\/\//.test(part) ? (
      <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2 text-blue-600 dark:text-blue-300 break-all">
        {part.replace(/^https?:\/\//, "").replace(/\/$/, "")}
        <ExternalLink className="size-3 shrink-0" />
      </a>
    ) : <span key={index}>{part}</span>
  );
}

export function PortfolioAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function sendMessage(value = input) {
    const message = value.trim();
    if (!message || loading) return;
    const history = messages.filter((item, index) => index > 0 && item.content).slice(-8);
    const next = [...messages, { role: "user" as const, content: message }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="Vansh portfolio chat assistant"
          className="flex h-[min(560px,calc(100dvh-110px))] max-h-[min(560px,calc(100dvh-110px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/95 shadow-[0_24px_90px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:border-white/10 dark:bg-[#09090b]/95"
        >
          <div className="relative flex items-center justify-between border-b border-zinc-200/80 px-4 py-3.5 dark:border-white/10">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500" />
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950">
                <Bot className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Vansh's AI Assistant</p>
                <p className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" /> Built-in portfolio knowledge
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="grid size-8 place-items-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white">
              <X className="size-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-zinc-50/80 to-white px-3.5 py-4 dark:from-zinc-900/40 dark:to-[#09090b] sm:px-4">
            <div className="mb-2 flex items-center justify-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-400">
              <Sparkles className="size-3" /> Ask about the portfolio
            </div>
            {messages.map((item, index) => (
              <div key={index} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${item.role === "user" ? "rounded-br-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "rounded-bl-md border border-zinc-200/80 bg-white text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200"}`}>
                  {renderMessage(item.content)}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-zinc-200 bg-white px-3.5 py-3 text-xs text-zinc-500 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400">
                  <LoaderCircle className="size-3.5 animate-spin" /> Thinking…
                </div>
              </div>
            )}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((suggestion) => (
                  <button key={suggestion} onClick={() => sendMessage(suggestion)} className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-left text-[11px] text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-white">
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</p>}
          </div>

          <form onSubmit={(event) => { event.preventDefault(); void sendMessage(); }} className="border-t border-zinc-200/80 bg-white p-3 dark:border-white/10 dark:bg-[#09090b]">
            <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-1.5 transition focus-within:border-zinc-400 dark:border-white/10 dark:bg-zinc-900 dark:focus-within:border-white/30">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1200}
                placeholder="Ask me anything about Vansh…"
                aria-label="Your message"
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-[13px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
              />
              <button type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="grid size-9 shrink-0 place-items-center rounded-lg bg-zinc-900 text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
                <Send className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-zinc-400">Answers use the portfolio’s built-in knowledge. No external AI API is required.</p>
          </form>
        </section>
      )}

      <button
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close portfolio assistant" : "Open portfolio assistant"}
        aria-expanded={open}
        className="group relative grid size-14 place-items-center rounded-full border border-white/20 bg-zinc-950 text-white shadow-[0_10px_35px_rgba(0,0,0,0.28)] transition duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-[0_14px_45px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:border-white/10 dark:bg-white dark:text-zinc-950"
      >
        <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400/30 to-fuchsia-500/30 opacity-0 blur-md transition group-hover:opacity-100" />
        {open ? <X className="relative size-5" /> : <MessageCircle className="relative size-5" />}
        {!open && <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-emerald-500 dark:border-black" />}
      </button>
    </div>
  );
}
