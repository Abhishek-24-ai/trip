"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Send, Sparkles, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { useApp } from "@/components/providers/AppProvider";
import { uid } from "@/lib/utils";
import type { ChatMessage } from "@/types";

const QUICK_PROMPTS = [
  "Compare travelling by car versus train",
  "How much money should each person contribute?",
  "Build a day-by-day itinerary for this trip",
  "Suggest affordable accommodation strategy",
];

function AssistantInner() {
  const searchParams = useSearchParams();
  const { trips } = useApp();
  const initialTripId = searchParams.get("tripId") || trips[0]?.id || "";
  const [selectedTripId, setSelectedTripId] = useState(initialTripId);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm **TripMate Intelligence**. I analyze your actual trip distances, fuel calculations, budget targets, and group splits in INR (₹). I never fabricate live IRCTC seats, hotel room availability, or fuel pump prices.\n\nChoose a trip context above or click one of the prompts below!",
      source: "local_engine",
      createdAt: new Date().toISOString(),
      dataNote: "Grounded in TripMate Cost Engine (configure GEMINI_API_KEY in .env.local for full LLM replies).",
    },
  ]);

  const activeTrip = trips.find((t) => t.id === selectedTripId) || null;

  const sendMessage = async (textToSend?: string) => {
    const prompt = (textToSend ?? input).trim();
    if (!prompt || loading) return;

    const userMsg: ChatMessage = {
      id: uid("msg"),
      role: "user",
      content: prompt,
      tripId: selectedTripId || undefined,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, trip: activeTrip }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: uid("msg"),
          role: "assistant",
          content: data.reply || data.error || "Unable to generate a response.",
          source: data.source || "local_engine",
          dataNote: data.dataNote,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: uid("msg"),
          role: "assistant",
          content: "Sorry, could not reach the assistant API endpoint.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-sky-500" />
            TripMate Intelligence
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Grounded AI travel planner & INR budget advisor.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <Select value={selectedTripId} onChange={(e) => setSelectedTripId(e.target.value)}>
            <option value="">No specific trip selected</option>
            {trips.map((t) => (
              <option key={t.id} value={t.id}>
                Context: {t.title}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            className="text-xs rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 hover:border-sky-500 hover:text-sky-500 transition cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <Card className="flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-sky-500 text-white"
                    : "bg-slate-100 dark:bg-slate-900/90 border border-[var(--border)] text-slate-800 dark:text-slate-100"
                }`}
              >
                {m.content}
                {m.dataNote && (
                  <div className="mt-2.5 pt-2 border-t border-slate-300/40 dark:border-slate-700/60 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                    <span>{m.dataNote}</span>
                    {m.source && (
                      <Badge variant={m.source === "local_engine" ? "estimated" : "live"}>
                        {m.source === "local_engine" ? "Local Engine" : m.source.toUpperCase()}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              {m.role === "user" && (
                <div className="h-8 w-8 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
              Analyzing trip metrics...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 border-t border-[var(--border)] flex gap-2"
        >
          <Input
            placeholder="Ask about budgets, car vs train, itinerary, or fuel stops..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" disabled={loading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="py-16 text-center text-sm text-slate-500">Loading assistant...</div>}>
        <AssistantInner />
      </Suspense>
    </AppShell>
  );
}
