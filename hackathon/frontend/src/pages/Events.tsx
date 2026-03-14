import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { eventsApi } from "../lib/api";
import { Calendar, Users, Plus, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EventForm } from "@/components/forms/EventForm";

export default function Events() {
  const [showForm, setShowForm] = useState(false);

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: eventsApi.getAll,
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Events</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{events.length} events in the ecosystem</p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
          <Plus size={14} /> Add Event
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary/40 max-w-2xl">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Add New Event</CardTitle>
              <button onClick={() => setShowForm(false)}><X size={16} className="text-muted-foreground hover:text-foreground" /></button>
            </div>
          </CardHeader>
          <CardContent>
            <EventForm onSuccess={() => setShowForm(false)} />
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-3 max-w-3xl">
          {events.map((event) => (
            <Card key={event.id} className="hover:border-primary/50 transition-all">
              <CardContent className="p-5 flex items-center gap-5">
                <div className="w-14 h-14 rounded-xl bg-primary/15 flex flex-col items-center justify-center shrink-0">
                  <span className="text-lg font-bold text-primary leading-none">
                    {new Date(event.date).getDate()}
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                    {new Date(event.date).toLocaleDateString("en-US", { month: "short" })}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground">{event.title}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Calendar size={12} className="text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {new Date(event.date).toLocaleDateString("en-US", {
                        weekday: "long", month: "long", day: "numeric", year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
                {event.attendee_count > 0 && (
                  <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1.5">
                    <Users size={12} />
                    <span>{event.attendee_count} attending</span>
                  </Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
