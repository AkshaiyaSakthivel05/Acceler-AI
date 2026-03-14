import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Send, User, Building2 } from "lucide-react";
import { startupsApi, investorsApi } from "../lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface Message { role: "sent" | "received"; text: string; time: string; }

const now = () => new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

const INITIAL_THREADS: Record<string, Message[]> = {};

export default function Messages() {
  const { data: startups  = [] } = useQuery({ queryKey: ["startups"],  queryFn: () => startupsApi.getAll() });
  const { data: investors = [] } = useQuery({ queryKey: ["investors"], queryFn: investorsApi.getAll });

  const contacts = [
    ...startups.map((s)  => ({ id: `s-${s.id}`,  name: s.name,        sub: s.industry,  type: "Startup",  icon: "S" })),
    ...investors.map((i) => ({ id: `i-${i.id}`,  name: i.name,        sub: i.firm,      type: "Investor", icon: "I" })),
  ];

  const [activeId,  setActiveId ] = useState<string | null>(contacts[0]?.id ?? null);
  const [threads,   setThreads  ] = useState<Record<string, Message[]>>(INITIAL_THREADS);
  const [input,     setInput    ] = useState("");

  const active   = contacts.find((c) => c.id === activeId);
  const messages = threads[activeId ?? ""] ?? [];

  const send = () => {
    const txt = input.trim();
    if (!txt || !activeId) return;
    setThreads((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), { role: "sent", text: txt, time: now() }],
    }));
    setInput("");
    // Simulate a reply after 1s
    setTimeout(() => {
      setThreads((prev) => ({
        ...prev,
        [activeId]: [...(prev[activeId] ?? []), {
          role: "received",
          text: `Thanks for reaching out! I'll get back to you shortly regarding "${txt.slice(0, 40)}${txt.length > 40 ? "…" : ""}".`,
          time: now(),
        }],
      }));
    }, 900);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <MessageSquare size={20} className="text-primary" /> Messages
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">Connect with founders and investors in the ecosystem.</p>
      </div>

      <div className="grid grid-cols-[260px_1fr] gap-4 h-[calc(100vh-12rem)]">
        {/* Contact list */}
        <Card className="overflow-hidden flex flex-col">
          <div className="p-3 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contacts</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {contacts.map((c) => {
              const unread = (threads[c.id] ?? []).filter((m) => m.role === "received").length;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted ${activeId === c.id ? "bg-primary/10" : ""}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${c.type === "Startup" ? "bg-indigo-500/20 text-indigo-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                    {c.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{c.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{c.sub}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="outline" className={`text-[9px] px-1 py-0 ${c.type === "Startup" ? "text-indigo-400 border-indigo-400/40" : "text-emerald-400 border-emerald-400/40"}`}>
                      {c.type}
                    </Badge>
                    {unread > 0 && <span className="w-4 h-4 rounded-full bg-primary text-[9px] text-primary-foreground flex items-center justify-center">{unread}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Chat area */}
        <Card className="flex flex-col overflow-hidden">
          {/* Chat header */}
          {active && (
            <div className="px-4 py-3 border-b border-border flex items-center gap-3 shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${active.type === "Startup" ? "bg-indigo-500/20 text-indigo-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                {active.name[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{active.name}</p>
                <p className="text-[10px] text-muted-foreground">{active.sub} · {active.type}</p>
              </div>
            </div>
          )}

          {/* Messages */}
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
                  {active?.type === "Startup" ? <Building2 size={20} className="text-muted-foreground" /> : <User size={20} className="text-muted-foreground" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{active?.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Start a conversation…</p>
                </div>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "sent" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${m.role === "sent" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted text-foreground rounded-tl-sm"}`}>
                    <p>{m.text}</p>
                    <p className={`text-[9px] mt-1 ${m.role === "sent" ? "text-primary-foreground/60 text-right" : "text-muted-foreground"}`}>{m.time}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>

          {/* Input */}
          <div className="p-3 border-t border-border shrink-0">
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Message ${active?.name ?? ""}…`}
                className="flex-1"
              />
              <Button type="submit" disabled={!input.trim()} size="icon">
                <Send size={14} />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
