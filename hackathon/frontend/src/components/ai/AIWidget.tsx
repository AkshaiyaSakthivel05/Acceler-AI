import { useState, useRef, useEffect } from "react";
import { Bot, Send, X, Mic, MicOff, ChevronDown, Sparkles, BarChart2, Compass } from "lucide-react";
import { aiApi, type ChatMessage } from "@/lib/api";

// ── Model tiers ──────────────────────────────────────────────────────────────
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

// ── Agent modes ───────────────────────────────────────────────────────────────
const MODES = [
  { id: "advisor",  label: "Advisor",  icon: Sparkles,  color: "text-primary",     bg: "bg-primary/15",      desc: "Strategic guidance" },
  { id: "analyst",  label: "Analyst",  icon: BarChart2, color: "text-amber-400",   bg: "bg-amber-500/15",    desc: "Data & metrics"     },
  { id: "scout",    label: "Scout",    icon: Compass,   color: "text-emerald-400", bg: "bg-emerald-500/15",  desc: "Find investments"   },
];

// ── Suggested prompts per mode ────────────────────────────────────────────────
const SUGGESTIONS: Record<string, string[]> = {
  advisor:  ["What's our ecosystem health?", "Recommend next strategic moves", "Who are our top 3 startups?"],
  analyst:  ["Total pipeline value by stage?", "Average AI score across all startups?", "Which industry has most deals?"],
  scout:    ["Best startup for a $500K seed?", "Which HealthTech startups are raising?", "Top 3 by AI score?"],
};

// ── Speech Recognition type ───────────────────────────────────────────────────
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

export default function AIWidget() {
  const [open,       setOpen     ] = useState(false);
  const [messages,   setMessages ] = useState<ChatMessage[]>([]);
  const [input,      setInput    ] = useState("");
  const [loading,    setLoading  ] = useState(false);
  const [mode,       setMode     ] = useState("advisor");
  const [model,      setModel    ] = useState(FREE_MODELS[0].value);
  const [showModels, setShowModels] = useState(false);
  const [listening,  setListening] = useState(false);
  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  // Clear messages when mode changes
  const handleModeChange = (newMode: string) => {
    setMode(newMode);
    setMessages([]);
  };

  // ── Speech recognition ────────────────────────────────────────────────────
  const toggleMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Speech recognition not supported in this browser."); return; }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const rec = new SR();
    rec.continuous      = false;
    rec.interimResults  = false;
    rec.lang            = "en-US";
    rec.onresult        = (e) => { setInput(e.results[0][0].transcript); setListening(false); };
    rec.onerror         = ()  => setListening(false);
    rec.onend           = ()  => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  // ── Send message ──────────────────────────────────────────────────────────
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
        content: "Backend error — make sure the server is running at localhost:8000.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const activeMode  = MODES.find((m) => m.id === mode)!;
  const allModels   = [...FREE_MODELS, ...PRO_MODELS];
  const activeModel = allModels.find((m) => m.value === model);

  return (
    <>
      {/* ── Floating trigger button ─────────────────────────────────────── */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-13 h-13 rounded-2xl bg-primary shadow-lg shadow-primary/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-150 group"
          title="AI Assistant"
        >
          <Bot size={22} className="text-primary-foreground" />
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-background animate-pulse" />
        </button>
      )}

      {/* ── Chat panel ──────────────────────────────────────────────────── */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] flex flex-col rounded-2xl border border-border bg-card shadow-2xl shadow-black/40 overflow-hidden"
             style={{ height: 540 }}>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-lg ${activeMode.bg} flex items-center justify-center`}>
                <activeMode.icon size={13} className={activeMode.color} />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground leading-none">AI Assistant</p>
                <p className={`text-[10px] ${activeMode.color} leading-none mt-0.5`}>{activeMode.desc} mode</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                RAG · live DB
              </span>
              <button onClick={() => setOpen(false)} className="w-6 h-6 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                <X size={13} />
              </button>
            </div>
          </div>

          {/* Mode selector */}
          <div className="flex gap-1.5 px-3 py-2 border-b border-border shrink-0">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => handleModeChange(m.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                  mode === m.id
                    ? `${m.bg} ${m.color}`
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <m.icon size={11} />
                {m.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-0">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 py-4">
                <div className={`w-11 h-11 rounded-xl ${activeMode.bg} flex items-center justify-center`}>
                  <activeMode.icon size={20} className={activeMode.color} />
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-foreground">{activeMode.label} Mode</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{activeMode.desc}</p>
                </div>
                <div className="w-full space-y-1.5">
                  {SUGGESTIONS[mode].map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="w-full text-left text-[11px] text-muted-foreground bg-muted/60 hover:bg-muted hover:text-foreground rounded-lg px-3 py-2 transition-colors leading-snug"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className={`w-6 h-6 rounded-lg ${activeMode.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <activeMode.icon size={11} className={activeMode.color} />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-muted text-foreground rounded-tl-sm"
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex gap-2">
                <div className={`w-6 h-6 rounded-lg ${activeMode.bg} flex items-center justify-center shrink-0`}>
                  <activeMode.icon size={11} className={activeMode.color} />
                </div>
                <div className="bg-muted rounded-xl rounded-tl-sm px-3 py-2.5 flex items-center gap-1">
                  <span className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Model picker */}
          <div className="px-3 pt-2 shrink-0 relative">
            <button
              onClick={() => setShowModels((v) => !v)}
              className="w-full flex items-center justify-between bg-muted/60 hover:bg-muted rounded-lg px-2.5 py-1.5 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                  PRO_MODELS.some((m) => m.value === model)
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-emerald-500/20 text-emerald-400"
                }`}>
                  {PRO_MODELS.some((m) => m.value === model) ? "PRO" : "FREE"}
                </span>
                <span className="text-[11px] text-foreground font-medium">{activeModel?.label}</span>
              </div>
              <ChevronDown size={11} className={`text-muted-foreground transition-transform ${showModels ? "rotate-180" : ""}`} />
            </button>

            {showModels && (
              <div className="absolute bottom-full left-3 right-3 mb-1 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-10">
                <div className="px-3 py-1.5 border-b border-border">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Free Tier</p>
                </div>
                {FREE_MODELS.map((m) => (
                  <button key={m.value} onClick={() => { setModel(m.value); setShowModels(false); }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors hover:bg-muted flex items-center justify-between ${model === m.value ? "text-primary bg-primary/10" : "text-foreground"}`}>
                    {m.label}
                    {model === m.value && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </button>
                ))}
                <div className="px-3 py-1.5 border-t border-b border-border">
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

          {/* Input bar */}
          <div className="p-3 pt-2 shrink-0">
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-1.5">
              <button
                type="button"
                onClick={toggleMic}
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  listening
                    ? "bg-red-500/20 text-red-400 animate-pulse"
                    : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                }`}
                title={listening ? "Stop listening" : "Voice input"}
              >
                {listening ? <MicOff size={13} /> : <Mic size={13} />}
              </button>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask ${activeMode.label.toLowerCase()}…`}
                disabled={loading}
                className="flex-1 bg-muted rounded-lg px-3 text-xs text-foreground placeholder:text-muted-foreground border border-border focus:outline-none focus:border-primary/50 transition-colors h-8"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-40 transition-opacity"
              >
                <Send size={12} className="text-primary-foreground" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
