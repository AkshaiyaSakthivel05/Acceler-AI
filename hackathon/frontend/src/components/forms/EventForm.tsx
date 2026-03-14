import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { eventsApi } from "@/lib/api"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const schema = z.object({
  title:          z.string().min(3, "Title is required"),
  date:           z.string().min(1, "Date is required"),
  attendee_count: z.coerce.number().min(0),
})

type FormValues = z.infer<typeof schema>

// Default: next Friday at 6pm
const nextFriday = () => {
  const d = new Date()
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7))
  d.setHours(18, 0, 0, 0)
  return d.toISOString().slice(0, 16)
}

const DEFAULTS: FormValues = {
  title:          "Pitch Night: AI & Deep Tech Startups",
  date:           nextFriday(),
  attendee_count: 45,
}

export function EventForm({ onSuccess }: { onSuccess?: () => void }) {
  const qc = useQueryClient()
  const form = useForm<FormValues, unknown, FormValues>({ resolver: zodResolver(schema) as any, defaultValues: DEFAULTS })

  const mutation = useMutation({
    mutationFn: eventsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] })
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] })
      form.reset({ ...DEFAULTS, date: nextFriday() })
      onSuccess?.()
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="title" render={({ field }) => (
            <FormItem className="col-span-2">
              <FormLabel>Event Title</FormLabel>
              <FormControl><Input placeholder="Pitch Night: AI & Deep Tech Startups" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="date" render={({ field }) => (
            <FormItem>
              <FormLabel>Date & Time</FormLabel>
              <FormControl><Input type="datetime-local" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="attendee_count" render={({ field }) => (
            <FormItem>
              <FormLabel>Expected Attendees</FormLabel>
              <FormControl><Input type="number" placeholder="45" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        {mutation.isError && (
          <p className="text-xs text-destructive">{(mutation.error as any)?.response?.data?.detail ?? "Failed to create event."}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={() => { form.reset(DEFAULTS); onSuccess?.() }}>Cancel</Button>
          <Button type="submit" size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Adding…" : "Add Event"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
