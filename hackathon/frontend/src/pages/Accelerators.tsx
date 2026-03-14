import { useQuery } from "@tanstack/react-query";
import { Layers, Bot, TrendingUp, Rocket } from "lucide-react";
import { startupsApi } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

const fmt = (n: number) => n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${(n / 1_000).toFixed(0)}K`;

const scoreColor = (s: number) => s >= 85 ? "text-emerald-400" : s >= 70 ? "text-amber-400" : "text-red-400";
const scoreBar   = (s: number) => s >= 85 ? "bg-emerald-500"   : s >= 70 ? "bg-amber-500"    : "bg-red-500";

const STAGE_ORDER = ["Pre-Seed", "Seed", "Series A", "Series B", "Series C"];

export default function Accelerators() {
  const navigate = useNavigate();
  const { data: startups = [], isLoading } = useQuery({
    queryKey: ["startups"],
    queryFn: () => startupsApi.getAll(),
  });

  // Group startups by stage
  const grouped = STAGE_ORDER.reduce((acc, stage) => {
    const list = startups.filter((s) => s.stage === stage);
    if (list.length > 0) acc[stage] = list;
    return acc;
  }, {} as Record<string, typeof startups>);

  const analyzed  = startups.filter((s) => s.ai_score !== null).length;
  const avgScore  = analyzed > 0
    ? startups.filter((s) => s.ai_score).reduce((s, x) => s + (x.ai_score ?? 0), 0) / analyzed
    : 0;

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Layers size={20} className="text-primary" /> Accelerators
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Startup cohorts by stage — evaluation pipeline for accelerator programs.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Startups",  value: startups.length, icon: Rocket,   color: "text-indigo-400", bg: "bg-indigo-500/15"  },
          { label: "AI Evaluated",   value: analyzed,        icon: Bot,       color: "text-primary",    bg: "bg-primary/15"     },
          { label: "Avg AI Score",   value: avgScore > 0 ? `${avgScore.toFixed(0)}/100` : "—", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/15" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                <Icon size={18} className={color} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-2xl font-extrabold text-foreground">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Grouped by stage */}
      {Object.entries(grouped).map(([stage, list]) => (
        <Card key={stage}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <span>{stage}</span>
                <Badge variant="secondary" className="text-[10px]">{list.length} startups</Badge>
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {list.map((s) => (
                <div
                  key={s.id}
                  onClick={() => navigate(`/startups/${s.id}`)}
                  className="bg-muted/40 hover:bg-muted rounded-xl p-3 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xs font-semibold text-foreground">{s.name}</p>
                      <p className="text-[10px] text-muted-foreground">{s.industry}</p>
                    </div>
                    {s.ai_score != null ? (
                      <span className={`text-sm font-black ${scoreColor(s.ai_score)}`}>
                        {s.ai_score.toFixed(0)}
                      </span>
                    ) : (
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">Not rated</Badge>
                    )}
                  </div>
                  {s.ai_score != null && (
                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${scoreBar(s.ai_score)}`} style={{ width: `${s.ai_score}%` }} />
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-2">Goal: {fmt(s.funding_goal)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
