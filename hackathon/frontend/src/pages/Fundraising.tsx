import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DollarSign, Plus, Target, TrendingUp, X } from "lucide-react";
import { startupsApi, dealsApi } from "../lib/api";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StartupForm } from "@/components/forms/StartupForm";

const fmt = (n: number) => n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${(n / 1_000).toFixed(0)}K`;

const stageColor: Record<string, string> = {
  "Pre-Seed": "bg-gray-500/20 text-gray-400",
  "Seed":     "bg-indigo-500/20 text-indigo-400",
  "Series A": "bg-blue-500/20 text-blue-400",
  "Series B": "bg-violet-500/20 text-violet-400",
  "Series C": "bg-emerald-500/20 text-emerald-400",
};

export default function Fundraising() {
  const [showForm, setShowForm] = useState(false);

  const { data: startups = [] } = useQuery({ queryKey: ["startups"], queryFn: () => startupsApi.getAll() });
  const { data: deals    = [] } = useQuery({ queryKey: ["deals"],    queryFn: dealsApi.getAll });

  // Compute raised per startup from closed deals
  const raisedMap: Record<number, number> = {};
  deals.forEach((d) => {
    if (d.status === "closed") raisedMap[d.startup_id] = (raisedMap[d.startup_id] ?? 0) + d.amount;
  });

  const totalGoal   = startups.reduce((s, x) => s + x.funding_goal, 0);
  const totalRaised = Object.values(raisedMap).reduce((s, x) => s + x, 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <DollarSign size={20} className="text-primary" /> Fundraising
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Track funding goals and progress across all startups.</p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
          <Plus size={14} /> Add Startup
        </Button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Funding Sought", value: fmt(totalGoal),        icon: Target,    color: "text-indigo-400", bg: "bg-indigo-500/15" },
          { label: "Total Raised (Closed)", value: fmt(totalRaised),     icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/15" },
          { label: "Active Campaigns",     value: startups.length,       icon: TrendingUp, color: "text-amber-400",  bg: "bg-amber-500/15"  },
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

      {showForm && (
        <Card className="border-primary/40">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Add New Startup</CardTitle>
              <button onClick={() => setShowForm(false)}><X size={16} className="text-muted-foreground hover:text-foreground" /></button>
            </div>
          </CardHeader>
          <CardContent>
            <StartupForm onSuccess={() => setShowForm(false)} />
          </CardContent>
        </Card>
      )}

      {/* Startups list */}
      <div className="space-y-3">
        {startups.map((s) => {
          const raised = raisedMap[s.id] ?? 0;
          const pct    = Math.min((raised / s.funding_goal) * 100, 100);
          return (
            <Card key={s.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-foreground">{s.name}</p>
                      <Badge className={`text-[10px] px-1.5 py-0 ${stageColor[s.stage] ?? "bg-muted text-muted-foreground"}`}>{s.stage}</Badge>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">{s.industry}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{s.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-emerald-400">{fmt(raised)}</p>
                    <p className="text-[10px] text-muted-foreground">of {fmt(s.funding_goal)} goal</p>
                  </div>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-muted-foreground">{pct.toFixed(0)}% raised</span>
                  {s.ai_score && <span className="text-[10px] text-primary">AI Score: {s.ai_score.toFixed(0)}/100</span>}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
