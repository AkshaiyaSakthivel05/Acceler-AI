import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Bot, CheckCircle, XCircle, Lightbulb } from "lucide-react";
import { startupsApi, aiApi } from "../lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const scoreColor = (s: number) => s >= 85 ? "text-emerald-400" : s >= 70 ? "text-amber-400" : "text-red-400";
const scoreBar   = (s: number) => s >= 85 ? "bg-emerald-500"  : s >= 70 ? "bg-amber-500"   : "bg-red-500";

export default function StartupDetail() {
  const { id }       = useParams<{ id: string }>();
  const navigate     = useNavigate();

  const { data: startup, isLoading } = useQuery({
    queryKey: ["startup", id],
    queryFn:  () => startupsApi.getById(Number(id)),
  });

  const { data: analyses = [] } = useQuery({
    queryKey: ["analysis", id],
    queryFn:  () => aiApi.getAnalysis(Number(id)),
  });

  if (isLoading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!startup) return <p className="text-muted-foreground">Startup not found.</p>;

  const analysis = startup.ai_analysis || analyses[0];

  return (
    <div className="max-w-3xl space-y-5">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1.5 -ml-2">
        <ArrowLeft size={14} /> Back to Startups
      </Button>

      {/* Header */}
      <Card>
        <CardContent className="p-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-lg font-bold text-primary shrink-0">
              {startup.name[0]}
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">{startup.name}</h1>
              <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{startup.description}</p>
              <div className="flex gap-2 mt-3">
                <Badge variant="secondary">{startup.stage}</Badge>
                <Badge variant="outline">{startup.industry}</Badge>
              </div>
            </div>
          </div>

          {startup.ai_score !== null && (
            <div className="text-center shrink-0">
              <div className={`text-3xl font-black ${scoreColor(startup.ai_score)}`}>
                {startup.ai_score.toFixed(0)}
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">AI Score</div>
              <div className="w-12 h-1.5 bg-muted rounded-full mt-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full ${scoreBar(startup.ai_score)}`}
                  style={{ width: `${startup.ai_score}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Analysis */}
      {analysis ? (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Bot size={14} className="text-primary" /> AI Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{analysis.summary}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <CheckCircle size={14} className="text-emerald-400" /> Strengths
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {analysis.strengths?.map((s: string, i: number) => (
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
                {analysis.weaknesses?.map((w: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                    {w}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {analysis.suggestions && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb size={14} className="text-amber-400" /> Section-by-Section Feedback
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(analysis.suggestions).map(([key, value]) => (
                    <div key={key} className="bg-muted/50 rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{key}</p>
                      <p className="text-xs text-muted-foreground">{value as string}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <Bot size={32} className="text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-4">No AI analysis yet.</p>
            <Button onClick={() => navigate("/ai-analyzer")}>
              Analyze Pitch Deck
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
