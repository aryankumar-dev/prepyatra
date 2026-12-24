"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Bot, User, Loader2, RotateCcw, Sparkles, Code2, Briefcase, Heart, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import apiClient from "@/services/apiClient.js";
import Nav from '@/components/Navbar/Nav.jsx';

const suggestions = [
  { icon: MessagesSquare, text: "Ask me a mock HR interview question" },
  { icon: Code2, text: "Explain the difference between a process and a thread" },
  { icon: Briefcase, text: "How do I answer \"Tell me about yourself\"?" },
  { icon: Heart, text: "I feel demotivated during my prep. Any advice?" },
];

// Render **bold** segments inside a line.
function renderInline(line) {
  return line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
      : part
  );
}

function BotText({ text }) {
  return (
    <div className="space-y-2">
      {text.split("\n").map((raw, idx) => {
        const line = raw.trim();
        if (!line) return null;
        const bullet = line.match(/^([*-]|\d+\.)\s+(.*)$/);
        if (bullet) {
          return (
            <div key={idx} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
              <p>{renderInline(bullet[2])}</p>
            </div>
          );
        }
        const heading = line.match(/^#{1,6}\s+(.*)$/);
        if (heading) return <p key={idx} className="font-bold text-foreground">{renderInline(heading[1])}</p>;
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const sendMessage = async (preset) => {
    const text = (preset ?? input).trim();
    if (!text || sending) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);

    try {
      const reply = await apiClient.getChatResponse(text);
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch (error) {
      console.error("Chat request failed:", error);
      setMessages((prev) => [...prev, { role: "bot", text: "Sorry, something went wrong. Please try again.", error: true }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const empty = messages.length === 0;

  return (
    <div className="flex h-dvh flex-col">
      <Nav />
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 border-b border-border/60 py-4">
          <div className="flex items-center gap-3">
            <span className="relative flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Bot className="size-5" />
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-background bg-emerald-400" />
            </span>
            <div>
              <p className="font-bold leading-tight">Interview Buddy</p>
              <p className="text-xs text-muted-foreground">{sending ? "Typing…" : "Online · AI powered"}</p>
            </div>
          </div>
          {!empty && (
            <Button variant="ghost" size="sm" onClick={() => setMessages([])} disabled={sending}>
              <RotateCcw /> New chat
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-6">
          {empty ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Sparkles className="size-7" />
              </span>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                PrepYatra <span className="text-gradient">Interview Buddy</span>
              </h1>
              <p className="mt-3 max-w-md text-muted-foreground">
                Practice interview questions, clear doubts on tricky topics and stay motivated throughout your journey.
              </p>
              <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
                {suggestions.map(({ icon: Icon, text }) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => sendMessage(text)}
                    className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card/60 p-4 text-left text-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card"
                  >
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((msg, index) => {
                const isUser = msg.role === "user";
                return (
                  <div key={index} className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${isUser ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}>
                      {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? "rounded-tr-sm bg-primary text-primary-foreground"
                          : msg.error
                            ? "rounded-tl-sm border border-destructive/40 bg-destructive/10 text-destructive"
                            : "rounded-tl-sm border border-border/60 bg-card text-card-foreground/90"
                      }`}
                    >
                      {isUser ? <span className="whitespace-pre-wrap">{msg.text}</span> : <BotText text={msg.text} />}
                    </div>
                  </div>
                );
              })}
              {sending && (
                <div className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    <Bot className="size-4" />
                  </span>
                  <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-border/60 bg-card px-4 py-3">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="size-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="pb-5 pt-2">
          <div className="flex items-end gap-2 rounded-2xl border border-border/60 bg-card/80 p-2 shadow-lg shadow-black/20 backdrop-blur focus-within:border-primary/50">
            <Textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about interviews, topics or your prep…"
              className="max-h-40 min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            <Button size="icon" className="size-10 shrink-0 rounded-xl" onClick={() => sendMessage()} disabled={sending || !input.trim()} aria-label="Send message">
              {sending ? <Loader2 className="animate-spin" /> : <Send />}
            </Button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Enter to send · Shift + Enter for a new line · AI can make mistakes
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
