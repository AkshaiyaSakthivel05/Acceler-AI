import { useQuery } from "@tanstack/react-query";
import { Rocket, Users, TrendingUp, DollarSign, Calendar, CheckCircle2, Circle } from "lucide-react";
import { dashboardApi, dealsApi, startupsApi } from "../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const fmt = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `$${(n / 1_000).toFixed(0)}K` : `$${n}`;

const STATS = [
  { key: "total_startups",  label: "Active Startups",   icon: Rocket,     color: "text-indigo-400",  bg: "bg-indigo-500/15"  },
  { key: "total_investors", label: "Active Investors",  icon: Users,      color: "text-violet-400",  bg: "bg-violet-500/15"  },
  { key: "total_deals",     label: "Deals in Pipeline", icon: TrendingUp, color: "text-blue-400",    bg: "bg-blue-500/15"    },
  { key: "total_invested",  label: "Total Invested",    icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/15" },
];

const PIPELINE = [
  { key: "pipeline",          label: "Pipeline",          bar: "bg-indigo-500"  },
  { key: "due_diligence",     label: "Due Diligence",     bar: "bg-amber-500"   },
  { key: "meeting_scheduled", label: "Meeting Scheduled", bar: "bg-blue-500"    },
  { key: "closed",            label: "Closed",            bar: "bg-emerald-500" },
];

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({ queryKey: ["dashboard-stats"], queryFn: dashboardApi.getStats });
  const { data: deals = [] }       = useQuery({ queryKey: ["deals"],           queryFn: dealsApi.getAll       });
  const { data: startups = [] }    = useQuery({ queryKey: ["startups"],        queryFn: () => startupsApi.getAll() });

  // Derive tasks from live DB data
  const tasks = [
    ...startups.filter((s) => !s.ai_score).slice(0, 2).map((s) => ({
      label: `Analyze pitch deck: ${s.name}`,
      done: false,
    })),
    ...deals.filter((d) => d.status === "meeting_scheduled").slice(0, 2).map((d) => ({
      label: `Schedule call with ${d.startup?.name ?? "startup"} founder`,
      done: false,
    })),
    ...deals.filter((d) => d.status === "due_diligence").slice(0, 1).map((d) => ({
      label: `Send term sheet to ${d.startup?.name ?? "startup"}`,
      done: true,
    })),
    ...deals.filter((d) => d.status === "closed").slice(0, 1).map((d) => ({
      label: `Update portfolio metrics — ${d.startup?.name ?? "startup"} closed`,
      done: false,
    })),
  ].slice(0, 5);

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const totalPipeline = stats
    ? Object.values(stats.deals_by_status).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome back. Here's your ecosystem overview.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {STATS.map(({ key, label, icon: Icon, color, bg }) => {
          const raw   = (stats?.[key as keyof typeof stats] as number) ?? 0;
          const value = key === "total_invested" ? fmt(raw) : raw.toLocaleString();
          return (
            <Card key={key}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center`}>
                    <Icon size={16} className={color} />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-foreground leading-none">{value}</p>
                <p className="text-xs text-emerald-400 mt-2">↑ +12% this month</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Deal Pipeline */}
        <Card>
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Deal Pipeline</CardTitle>
              <span className="text-xs text-muted-foreground">{totalPipeline} total</span>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {PIPELINE.map(({ key, label, bar }) => {
              const count = stats?.deals_by_status[key as keyof typeof stats.deals_by_status] ?? 0;
              const pct   = totalPipeline > 0 ? (count / totalPipeline) * 100 : 0;
              return (
                <div key={key}>
                  <div className="flex justify-between mb-1.5 text-xs">
                    <span className="text-foreground">{label}</span>
                    <span className="text-muted-foreground">{count}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full ${bar} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}

            {/* Recent deals */}
            <div className="pt-3 border-t border-border space-y-3">
              <p className="text-xs text-muted-foreground">Recent Deals</p>
              {deals.slice(0, 3).map((deal) => (
                <div key={deal.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">{deal.startup?.name}</p>
                    <p className="text-[11px] text-muted-foreground">{deal.startup?.industry}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-emerald-400">{fmt(deal.amount)}</p>
                    <p className="text-[10px] text-muted-foreground">{deal.status.replace(/_/g, " ")}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="space-y-4">
          {/* Events */}
          <Card>
            <CardHeader className="pb-0">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Upcoming Events</CardTitle>
                <Calendar size={14} className="text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {(stats?.recent_events ?? []).slice(0, 4).map((ev) => (
                <div key={ev.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                      <Calendar size={12} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-foreground">{ev.title}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(ev.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                    </div>
                  </div>
                  {ev.attendee_count > 0 && (
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {ev.attendee_count} attending
                    </span>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Tasks */}
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-sm">Tasks</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2.5">
              {tasks.map((task, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  {task.done
                    ? <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                    : <Circle      size={15} className="text-border shrink-0" />
                  }
                  <span className={`text-xs ${task.done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                    {task.label}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
