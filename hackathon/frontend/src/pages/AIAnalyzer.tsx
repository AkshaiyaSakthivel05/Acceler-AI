import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, Upload, FileText, CheckCircle, XCircle, Lightbulb, AlertCircle, Search } from "lucide-react";
import { startupsApi, aiApi, type SimilarStartup } from "../lib/api";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MODELS = [
  { value: "arcee-ai/trinity-mini:free",                        label: "Arcee Trinity Mini · Free ✓"    },
  { value: "google/gemma-3-12b-it:free",                        label: "Gemma 3 12B · Free ✓"           },
  { value: "google/gemma-3-27b-it:free",                        label: "Gemma 3 27B · Free ✓"           },
  { value: "meta-llama/llama-3.3-70b-instruct:free",            label: "LLaMA 3.3 70B · Free"           },
  { value: "mistralai/mistral-small-3.1-24b-instruct:free",     label: "Mistral Small 3.1 · Free"       },
  { value: "nousresearch/hermes-3-llama-3.1-405b:free",         label: "Hermes 3 405B · Free (slow)"    },
  { value: "meta-llama/llama-3.2-3b-instruct:free",             label: "LLaMA 3.2 3B · Free (fast)"     },
  { value: "nvidia/nemotron-3-super-120b-a12b:free",            label: "Nemotron 120B · Free"           },
  { value: "openai/gpt-oss-120b:free",                          label: "GPT OSS 120B · Free"            },
  { value: "arcee-ai/trinity-large-preview:free",               label: "Arcee Trinity Large · Free"     },
  { value: "anthropic/claude-3.5-sonnet",                       label: "Claude 3.5 Sonnet · Paid"       },
  { value: "openai/gpt-4-turbo",                                label: "GPT-4 Turbo · Paid"             },
];

const scoreColor = (s: number) => s >= 85 ? "text-emerald-400" : s >= 70 ? "text-amber-400" : "text-red-400";
const scoreBar   = (s: number) => s >= 85 ? "bg-emerald-500"  : s >= 70 ? "bg-amber-500"   : "bg-red-500";

export default function AIAnalyzer() {
  const [file,      setFile     ] = useState<File | null>(null);
  const [startupId, setStartupId] = useState<string>("");
  const [model,     setModel    ] = useState(MODELS[0].value);
  const [loading,   setLoading  ] = useState(false);
  const [result,    setResult   ] = useState<any>(null);
  const [error,     setError    ] = useState<string>("");
  const [similar,   setSimilar  ] = useState<SimilarStartup[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: startups = [] } = useQuery({ queryKey: ["startups"], queryFn: () => startupsApi.getAll() });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f?.type === "application/pdf") { setFile(f); setError(""); }
    else setError("Please upload a valid PDF file.");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f?.type === "application/pdf") { setFile(f); setError(""); }
    else setError("Please drop a valid PDF file.");
  };

  const handleAnalyze = async () => {
    if (!file || !startupId) { setError("Please select a startup and upload a PDF."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await aiApi.analyzePitch(file, Number(startupId), model);
      setResult(data);
      // Fetch similar startups from ChromaDB after analysis
      try {
        const sim = await aiApi.similar(Number(startupId));
        setSimilar(sim);
      } catch { /* non-critical */ }
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Bot size={20} className="text-primary" /> AI Pitch Analyzer
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Upload a pitch deck PDF and get instant AI-powered analysis.
        </p>
      </div>

      {/* Config */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">Select Startup</label>
              <Select value={startupId} onValueChange={setStartupId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose startup…" />
                </SelectTrigger>
                <SelectContent>
                  {startups.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">AI Model</label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MODELS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-8 text-center cursor-pointer transition-colors"
          >
            <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={handleFile} />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileText size={24} className="text-primary" />
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
              </div>
            ) : (
              <>
                <Upload size={28} className="text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-foreground">Drop your pitch deck PDF here</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse · Max 10MB</p>
              </>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 px-3 py-2 rounded-lg">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <Button
            onClick={handleAnalyze}
            disabled={loading || !file || !startupId}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Bot size={16} />
                Analyze Pitch Deck
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Score */}
          <Card>
            <CardContent className="p-5 flex items-center gap-6">
              <div className="text-center shrink-0">
                <div className={`text-5xl font-black ${scoreColor(result.score)}`}>
                  {result.score.toFixed(0)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">/ 100</p>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-foreground mb-2">Overall Score</h3>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${scoreBar(result.score)}`}
                    style={{ width: `${result.score}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{result.summary}</p>
              </div>
            </CardContent>
          </Card>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <CheckCircle size={14} className="text-emerald-400" /> Strengths
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {result.strengths?.map((s: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    {s}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <XCircle size={14} className="text-red-400" /> Improvements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {result.weaknesses?.map((w: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                    {w}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Section suggestions */}
          {result.suggestions && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb size={14} className="text-amber-400" /> Section-by-Section Feedback
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(result.suggestions).map(([key, value]) => (
                    <div key={key} className="bg-muted/50 rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{key}</p>
                      <p className="text-xs text-muted-foreground">{value as string}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Similar Startups — ChromaDB semantic search */}
          {similar.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Search size={14} className="text-primary" /> Similar Startups
                  <span className="text-[10px] text-muted-foreground font-normal ml-1">via ChromaDB vector search</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {similar.map((s) => (
                  <div key={s.startup_id} className="flex items-center justify-between bg-muted/40 rounded-lg px-3 py-2">
                    <div>
                      <p className="text-xs font-semibold text-foreground">{s.startup_name}</p>
                      <p className="text-[10px] text-muted-foreground">AI Score: {s.score.toFixed(0)}/100</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-primary">{s.relevance.toFixed(0)}%</p>
                      <p className="text-[10px] text-muted-foreground">similarity</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
