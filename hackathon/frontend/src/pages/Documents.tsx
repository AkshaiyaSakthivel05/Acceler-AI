import { useQuery } from "@tanstack/react-query";
import { FileText, Upload, CheckCircle, Clock, ExternalLink } from "lucide-react";
import { startupsApi } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const scoreColor = (s: number) => s >= 85 ? "text-emerald-400" : s >= 70 ? "text-amber-400" : "text-red-400";

export default function Documents() {
  const navigate  = useNavigate();
  const { data: startups = [], isLoading } = useQuery({
    queryKey: ["startups"],
    queryFn: () => startupsApi.getAll(),
  });

  const withDeck    = startups.filter((s) => s.pitch_deck_url);
  const withoutDeck = startups.filter((s) => !s.pitch_deck_url);
  const analyzed    = withDeck.filter((s) => s.ai_score !== null);

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <FileText size={20} className="text-primary" /> Documents
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">Pitch deck library — uploaded and AI-analyzed documents.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Pitch Decks Uploaded", value: withDeck.length,    icon: FileText,     color: "text-indigo-400", bg: "bg-indigo-500/15"  },
          { label: "AI Analyzed",          value: analyzed.length,    icon: CheckCircle,  color: "text-emerald-400", bg: "bg-emerald-500/15" },
          { label: "Pending Upload",       value: withoutDeck.length, icon: Clock,        color: "text-amber-400",  bg: "bg-amber-500/15"   },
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

      {/* Uploaded pitch decks */}
      {withDeck.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle size={14} className="text-emerald-400" /> Uploaded Pitch Decks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {withDeck.map((s) => (
              <div key={s.id} className="flex items-center justify-between bg-muted/40 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                    <FileText size={14} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground">{s.industry} · {s.stage}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {s.ai_score != null ? (
                    <Badge className={`text-[10px] ${scoreColor(s.ai_score)} bg-transparent border-current`}>
                      Score: {s.ai_score.toFixed(0)}/100
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px]">Not analyzed</Badge>
                  )}
                  <Button
                    variant="ghost" size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => navigate(`/startups/${s.id}`)}
                  >
                    <ExternalLink size={11} /> View
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Pending upload */}
      {withoutDeck.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock size={14} className="text-amber-400" /> Pending Pitch Deck Upload
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {withoutDeck.map((s) => (
              <div key={s.id} className="flex items-center justify-between bg-muted/40 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0">
                    <Clock size={14} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground">{s.industry} · {s.stage}</p>
                  </div>
                </div>
                <Button
                  variant="outline" size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={() => navigate("/ai-analyzer")}
                >
                  <Upload size={11} /> Upload
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
