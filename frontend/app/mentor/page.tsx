"use client";
import { useState, useRef, useEffect } from "react";
import { api } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED = [
  "Should I choose old or new tax regime?",
  "How much term insurance do I need?",
  "SIP vs lump sum — which is better now?",
  "How to build a 6-month emergency fund?",
  "Which is better: NPS or PPF?",
  "How to start investing with ₹5,000/month?",
  "Is it better to prepay home loan or invest?",
  "How to pick a good mutual fund?",
];

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-2 px-3">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="w-2 h-2 bg-emerald-400 rounded-full"
          style={{ animation: `pulse-dot 1.2s ease ${i * 0.2}s infinite` }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-amber-400 flex items-center justify-center text-xs font-black text-white mr-2 flex-shrink-0 mt-1">
          ET
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-emerald-500 text-white rounded-br-sm"
            : "bg-[#1f2937] text-gray-200 rounded-bl-sm border border-[#374151]"
        }`}
      >
        {msg.content}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-[#374151] flex items-center justify-center text-xs font-bold text-gray-300 ml-2 flex-shrink-0 mt-1">
          You
        </div>
      )}
    </div>
  );
}

export default function MentorPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Namaste! I'm ET Money Mentor — your AI-powered personal finance advisor, built for India.\n\nI can help you with:\n• SIP strategy & mutual fund selection\n• Tax planning (old vs new regime, 80C, NPS)\n• Term & health insurance sizing\n• Retirement planning & FIRE\n• Debt management & home loan decisions\n\nWhat financial question is on your mind today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: "user", content: text };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const data = await api.chat({ message: text, history });
      const result = data as { response: string };
      setMessages(m => [...m, { role: "assistant", content: result.response }]);
    } catch (e: unknown) {
      setMessages(m => [
        ...m,
        { role: "assistant", content: "I'm having trouble connecting. Please check that the backend is running on localhost:8000 and try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-64px)]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-400 flex items-center justify-center text-sm font-black text-white">
          ET
        </div>
        <div>
          <h1 className="font-bold text-white">ET Money Mentor</h1>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full pulse-dot" />
            <span className="text-xs text-gray-400">Online · India-specific financial advice</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-[#0a0e1a] rounded-2xl p-4 mb-4 border border-[#1f2937]">
        {messages.map((m, i) => <MessageBubble key={i} msg={m} />)}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-amber-400 flex items-center justify-center text-xs font-black text-white mr-2 flex-shrink-0">
              ET
            </div>
            <div className="bg-[#1f2937] border border-[#374151] rounded-2xl rounded-bl-sm">
              <TypingDots />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested questions (only at start) */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">Suggested questions:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED.map((s, i) => (
              <button
                key={i}
                onClick={() => send(s)}
                className="text-xs text-gray-300 bg-[#1f2937] hover:bg-[#374151] border border-[#374151] px-3 py-1.5 rounded-full transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          placeholder="Ask about SIPs, taxes, insurance, retirement..."
          className="flex-1 bg-[#111827] border border-[#374151] rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 resize-none"
          style={{ minHeight: "48px", maxHeight: "120px" }}
        />
        <button
          onClick={() => send(input)}
          disabled={!input.trim() || loading}
          className="w-12 h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors flex-shrink-0"
        >
          <svg className="w-5 h-5 text-white rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>
      <p className="text-center text-gray-600 text-xs mt-2">
        General information only. Consult a SEBI-RIA for personalised investment advice.
      </p>
    </div>
  );
}
