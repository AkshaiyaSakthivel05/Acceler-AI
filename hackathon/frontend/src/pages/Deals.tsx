import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { dealsApi } from "../lib/api";
import type { Deal } from "../lib/api";
import { Plus, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DealForm } from "@/components/forms/DealForm";

const COLS = [
  { status: "PIPELINE",          label: "Pipeline",          dot: "bg-indigo-500",  badge: "text-indigo-400 bg-indigo-500/15",   border: "border-l-indigo-500"  },
  { status: "DUE_DILIGENCE",     label: "Due Diligence",     dot: "bg-amber-500",   badge: "text-amber-400 bg-amber-500/15",     border: "border-l-amber-500"   },
  { status: "MEETING_SCHEDULED", label: "Meeting Scheduled", dot: "bg-blue-500",    badge: "text-blue-400 bg-blue-500/15",       border: "border-l-blue-500"    },
  { status: "CLOSED",            label: "Closed",            dot: "bg-emerald-500", badge: "text-emerald-400 bg-emerald-500/15", border: "border-l-emerald-500" },
];

const fmt = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${(n / 1_000).toFixed(0)}K`;

export default function Deals() {
  const [showForm, setShowForm] = useState(false);

  const { data: deals = [], isLoading } = useQuery({ queryKey: ["deals"], queryFn: dealsApi.getAll });

  const grouped = COLS.reduce<Record<string, Deal[]>>((acc, { status }) => {
    acc[status] = deals.filter((d) => d.status.toUpperCase() === status);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Deal Flow</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{deals.length} active deals</p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
          <Plus size={14} /> Add Deal
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary/40">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Add New Deal</CardTitle>
              <button onClick={() => setShowForm(false)}><X size={16} className="text-muted-foreground hover:text-foreground" /></button>
            </div>
          </CardHeader>
          <CardContent>
            <DealForm onSuccess={() => setShowForm(false)} />
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center pt-20">
          <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {COLS.map(({ status, label, dot, badge, border }) => (
            <div key={status}>
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${dot}`} />
                  <span className="text-xs font-semibold text-foreground">{label}</span>
                </div>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${badge}`}>
                  {grouped[status]?.length ?? 0}
                </span>
              </div>
              <div className="space-y-2">
                {(grouped[status] ?? []).map((deal) => (
                  <Card key={deal.id} className={`border-l-2 ${border}`}>
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-7 h-7 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0 ${badge}`}>
                          {deal.startup?.name?.[0] ?? "?"}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {deal.startup?.name ?? `Startup #${deal.startup_id}`}
                          </p>
                          <p className="text-[10px] text-muted-foreground">{deal.startup?.industry ?? "—"}</p>
                        </div>
                      </div>
                      <p className="text-base font-extrabold text-emerald-400">{fmt(deal.amount)}</p>
                    </CardContent>
                  </Card>
                ))}
                {(grouped[status]?.length ?? 0) === 0 && (
                  <Card className="border-dashed opacity-60">
                    <CardContent className="p-4 text-center">
                      <p className="text-xs text-muted-foreground">No deals</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
