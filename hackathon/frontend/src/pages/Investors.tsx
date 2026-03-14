import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { investorsApi } from "../lib/api";
import { Briefcase, TrendingUp, Plus, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InvestorForm } from "@/components/forms/InvestorForm";

const fmt = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : n > 0 ? `$${(n / 1_000).toFixed(0)}K` : "—";

export default function Investors() {
  const [showForm, setShowForm] = useState(false);

  const { data: investors = [], isLoading } = useQuery({
    queryKey: ["investors"],
    queryFn: investorsApi.getAll,
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Investors</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{investors.length} active investors in the ecosystem</p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
          <Plus size={14} /> Add Investor
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary/40">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Add New Investor</CardTitle>
              <button onClick={() => setShowForm(false)}><X size={16} className="text-muted-foreground hover:text-foreground" /></button>
            </div>
          </CardHeader>
          <CardContent>
            <InvestorForm onSuccess={() => setShowForm(false)} />
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {investors.map((inv) => (
            <Card key={inv.id} className="hover:border-primary/50 transition-all">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-lg font-bold text-primary">
                    {inv.name[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-base">{inv.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Briefcase size={11} className="text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{inv.firm}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Ticket Size</span>
                    <span className="text-sm font-semibold text-foreground">{inv.investment_range}</span>
                  </div>
                  <div className="flex items-start justify-between py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Focus Areas</span>
                    <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                      {inv.industries.split(",").slice(0, 3).map((i) => (
                        <Badge key={i} variant="secondary" className="text-[10px]">{i.trim()}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <TrendingUp size={13} />
                      <span className="text-sm">Total Deployed</span>
                    </div>
                    <span className="text-base font-bold text-emerald-400">{fmt(inv.total_invested)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
