import { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, User, Database, Mic, MicOff, ChevronDown, BarChart2, Compass } from "lucide-react";
import { aiApi, type ChatMessage } from "../lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// ── Model tiers ───────────────────────────────────────────────────────────────
const FREE_MODELS = [
  { value: "arcee-ai/trinity-mini:free",                    label: "Arcee Trinity Mini ✓" },
  { value: "google/gemma-3-12b-it:free",                    label: "Gemma 3 12B"          },
  { value: "google/gemma-3-27b-it:free",                    label: "Gemma 3 27B"          },
  { value: "meta-llama/llama-3.3-70b-instruct:free",        label: "LLaMA 3.3 70B"        },
  { value: "mistralai/mistral-small-3.1-24b-instruct:free", label: "Mistral Small 3.1"    },
  { value: "nousresearch/hermes-3-llama-3.1-405b:free",     label: "Hermes 3 405B"        },
  { value: "meta-llama/llama-3.2-3b-instruct:free",         label: "LLaMA 3.2 3B (fast)"  },
  { value: "nvidia/nemotron-3-super-120b-a12b:free",        label: "Nemotron 120B"        },
  { value: "openai/gpt-oss-120b:free",                      label: "GPT OSS 120B"         },
  { value: "arcee-ai/trinity-large-preview:free",           label: "Arcee Trinity Large"  },
];
const PRO_MODELS = [
  { value: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
  { value: "openai/gpt-4-turbo",          label: "GPT-4 Turbo"       },
];
const ALL_MODELS = [...FREE_MODELS, ...PRO_MODELS];

// ── Agent modes ───────────────────────────────────────────────────────────────
const MODES = [
  { id: "advisor",  label: "Advisor",  icon: Sparkles,  color: "text-primary",     bg: "bg-primary/15",     desc: "Strategic guidance & ecosystem insights"  },
  { id: "analyst",  label: "Analyst",  icon: BarChart2, color: "text-amber-400",   bg: "bg-amber-500/15",   desc: "Data-driven metrics and comparisons"       },
  { id: "scout",    label: "Scout",    icon: Compass,   color: "text-emerald-400", bg: "bg-emerald-500/15", desc: "Investment scouting and startup matching"  },
];

const SUGGESTIONS: Record<string, string[]> = {
  advisor: [
    "What's our ecosystem health?",
    "Who are the HealthTech investors?",
    "Recommend next strategic moves",
    "Top 3 startups by potential?",
    "Summarize current deal pipeline",
    "Compare NeuroTech and FinFlow",
  ],
  analyst: [
    "Average AI score across all startups?",
    "Total pipeline value by stage?",
    "Which industry has the most deals?",
    "List startups with score above 80",
    "What's our total invested capital?",
    "How many deals are in due diligence?",
  ],
  scout: [
    "Best startup for a $500K seed?",
    "Which HealthTech startups are raising?",
    "Top 3 startups by AI score",
    "Which startups are raising Series A?",
    "Recommend a startup for an AI investor",
    "Who has the best LTV/CAC metrics?",
  ],
};

interface SpeechRecognition extends EventTarget {
  continuous: boolean; interimResults: boolean; lang: string;
  start(): void; stop(): void;
  onresult: ((e: any) => void) | null;
  onerror:  (() => void) | null;
  onend:    (() => void) | null;
}
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export default function AIAssistant() {
  const [messages,    setMessages   ] = useState<ChatMessage[]>([]);
  const [input,       setInput      ] = useState("");
  const [loading,     setLoading    ] = useState(false);
  const [mode,        setMode       ] = useState("advisor");
  const [model,       setModel      ] = useState(FREE_MODELS[0].value);
  const [showModels,  setShowModels ] = useState(false);
  const [listening,   setListening  ] = useState(false);
  const bottomRef      = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleModeChange = (newMode: string) => {
    setMode(newMode);
    setMessages([]);
  };

  const toggleMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Speech recognition not supported in this browser."); return; }
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const rec = new SR();
    rec.continuous     = false;
    rec.interimResults = false;
    rec.lang           = "en-US";
    rec.onresult       = (e) => { setInput(e.results[0][0].transcript); setListening(false); };
    rec.onerror        = ()  => setListening(false);
    rec.onend          = ()  => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const send = async (text: string) => {
    const msg = text.trim();
    if (!msg || loading) return;
    const userMsg: ChatMessage = { role: "user", content: msg };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);
    setShowModels(false);
    try {
      const res = await aiApi.chat(msg, messages, model, mode);
      setMessages([...next, { role: "assistant", content: res.reply }]);
    } catch {
      setMessages([...next, {
        role: "assistant",
        content: "Sorry, I ran into an error. Please check the backend and try again.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const activeMode  = MODES.find((m) => m.id === mode)!;
  const activeModel = ALL_MODELS.find((m) => m.value === model);
  const isPro       = PRO_MODELS.some((m) => m.value === model);

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] max-w-3xl">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Bot size={20} className="text-primary" /> AI Assistant
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Ask anything about startups, investors, and deals.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
          <Database size={10} />
          RAG • reads live DB
        </div>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-2 mb-3">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => handleModeChange(m.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              mode === m.id
                ? `${m.bg} ${m.color} shadow-sm`
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <m.icon size={13} />
            {m.label}
            {mode === m.id && (
              <span className="text-[10px] font-normal opacity-75 hidden sm:inline">· {m.desc}</span>
            )}
          </button>
        ))}
      </div>

      {/* Chat card */}
      <Card className="flex-1 overflow-hidden flex flex-col min-h-0">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-5 py-6">
              <div className={`w-14 h-14 rounded-2xl ${activeMode.bg} flex items-center justify-center`}>
                <activeMode.icon size={24} className={activeMode.color} />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-foreground">{activeMode.label} Mode</p>
                <p className="text-xs text-muted-foreground mt-1">{activeMode.desc}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 w-full max-w-md">
                {SUGGESTIONS[mode].map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-left text-xs text-muted-foreground bg-muted/60 hover:bg-muted hover:text-foreground rounded-lg px-3 py-2.5 transition-colors leading-snug"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className={`w-7 h-7 rounded-lg ${activeMode.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                    <activeMode.icon size={13} className={activeMode.color} />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                    : "bg-muted text-foreground rounded-tl-sm"
                }`}>
                  {msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                    <User size={13} className="text-secondary-foreground" />
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex gap-2.5 justify-start">
              <div className={`w-7 h-7 rounded-lg ${activeMode.bg} flex items-center justify-center shrink-0`}>
                <activeMode.icon size={13} className={activeMode.color} />
              </div>
              <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </CardContent>

        {/* Input bar */}
        <div className="p-3 border-t border-border shrink-0 space-y-2">
          {/* Model selector */}
          <div className="relative">
            <button
              onClick={() => setShowModels((v) => !v)}
              className="w-full flex items-center justify-between bg-muted/60 hover:bg-muted rounded-lg px-3 py-1.5 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                  isPro ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
                }`}>
                  {isPro ? "PRO" : "FREE"}
                </span>
                <span className="text-xs text-foreground">{activeModel?.label}</span>
              </div>
              <ChevronDown size={12} className={`text-muted-foreground transition-transform ${showModels ? "rotate-180" : ""}`} />
            </button>

            {showModels && (
              <div className="absolute bottom-full left-0 right-0 mb-1 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-10 max-h-64 overflow-y-auto">
                <div className="px-3 py-1.5 sticky top-0 bg-card border-b border-border">
                  <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">Free Tier</p>
                </div>
                {FREE_MODELS.map((m) => (
                  <button key={m.value} onClick={() => { setModel(m.value); setShowModels(false); }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors hover:bg-muted flex items-center justify-between ${model === m.value ? "text-primary bg-primary/10" : "text-foreground"}`}>
                    {m.label}
                    {model === m.value && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </button>
                ))}
                <div className="px-3 py-1.5 sticky top-0 bg-card border-t border-b border-border">
                  <p className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">Pro Tier</p>
                </div>
                {PRO_MODELS.map((m) => (
                  <button key={m.value} onClick={() => { setModel(m.value); setShowModels(false); }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors hover:bg-muted flex items-center justify-between ${model === m.value ? "text-amber-400 bg-amber-500/10" : "text-foreground"}`}>
                    {m.label}
                    {model === m.value && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input row */}
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2">
            <button
              type="button"
              onClick={toggleMic}
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                listening
                  ? "bg-red-500/20 text-red-400 animate-pulse"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
              title={listening ? "Stop listening" : "Voice input"}
            >
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
            </button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${activeMode.label.toLowerCase()}…`}
              disabled={loading}
              className="flex-1"
            />
            <Button type="submit" disabled={loading || !input.trim()} size="icon">
              <Send size={14} />
            </Button>
          </form>

          <div className="flex items-center justify-center gap-2 mt-0.5">
            <Badge variant="secondary" className={`text-[9px] px-1.5 py-0 ${isPro ? "text-amber-400" : ""}`}>
              {activeModel?.label}
            </Badge>
            <span className="text-[10px] text-muted-foreground">
              reads startups · investors · deals · events
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
