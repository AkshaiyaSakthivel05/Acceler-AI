import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Search, Bot, Plus, X } from "lucide-react";
import { startupsApi } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StartupForm } from "@/components/forms/StartupForm";

const INDUSTRIES = ["All","HealthTech","FinTech","CleanTech","EdTech","AgriTech","CyberSecurity","Logistics","FoodTech","Creative Tech","DeepTech"];
const STAGES = ["All","Pre-Seed","Seed","Series A","Series B"];

const scoreColor = (s: number | null) => {
  if (!s) return "text-muted-foreground";
  if (s >= 85) return "text-emerald-400";
  if (s >= 70) return "text-amber-400";
  return "text-red-400";
};

export default function Startups() {
  const navigate = useNavigate();
  const [search,   setSearch  ] = useState("");
  const [industry, setIndustry] = useState("All");
  const [stage,    setStage   ] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const { data: startups = [], isLoading } = useQuery({
    queryKey: ["startups", industry, stage],
    queryFn: () => startupsApi.getAll({
      industry: industry !== "All" ? industry : undefined,
      stage: stage !== "All" ? stage : undefined,
    }),
  });

  const filtered = startups.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.industry.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Startups</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} startups · sorted by AI score</p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
          <Plus size={14} /> Add Startup
        </Button>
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

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search startups..."
            className="pl-9"
          />
        </div>
        <Select value={industry} onValueChange={setIndustry}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Industry" />
          </SelectTrigger>
          <SelectContent>
            {INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={stage} onValueChange={setStage}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Stage" />
          </SelectTrigger>
          <SelectContent>
            {STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((startup) => (
            <Card key={startup.id} onClick={() => navigate(`/startups/${startup.id}`)}
              className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-lg">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    {startup.name[0]}
                  </div>
                  {startup.ai_score !== null && (
                    <div className="flex items-center gap-1.5">
                      <Bot size={12} className="text-muted-foreground" />
                      <span className={`text-base font-bold ${scoreColor(startup.ai_score)}`}>
                        {startup.ai_score.toFixed(0)}
                      </span>
                    </div>
                  )}
                </div>

                <h3 className="font-semibold text-foreground">{startup.name}</h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{startup.description}</p>

                <div className="flex items-center gap-2 mt-4">
                  <Badge variant="secondary">{startup.stage}</Badge>
                  <Badge variant="outline">{startup.industry}</Badge>
                </div>

                <div className="mt-4 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    Funding Goal: <span className="text-foreground font-semibold">${(startup.funding_goal / 1_000_000).toFixed(1)}M</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
