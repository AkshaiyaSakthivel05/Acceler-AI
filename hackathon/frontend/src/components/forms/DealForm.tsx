import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query"
import { dealsApi, startupsApi, investorsApi } from "@/lib/api"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const schema = z.object({
  startup_id:  z.coerce.number().positive("Select a startup"),
  investor_id: z.coerce.number().positive("Select an investor"),
  amount:      z.coerce.number().positive("Amount must be > 0"),
})

type FormValues = z.infer<typeof schema>

const DEFAULTS: FormValues = {
  startup_id:  0,
  investor_id: 0,
  amount:      750000,
}

export function DealForm({ onSuccess }: { onSuccess?: () => void }) {
  const qc = useQueryClient()
  const { data: startups  = [] } = useQuery({ queryKey: ["startups"],  queryFn: () => startupsApi.getAll() })
  const { data: investors = [] } = useQuery({ queryKey: ["investors"], queryFn: investorsApi.getAll })

  // Pre-select first startup and first investor as defaults when data loads
  const resolvedDefaults: FormValues = {
    startup_id:  startups[0]?.id  ?? 0,
    investor_id: investors[0]?.id ?? 0,
    amount:      750000,
  }

  const form = useForm<FormValues, unknown, FormValues>({ resolver: zodResolver(schema) as any, defaultValues: DEFAULTS })

  // Sync defaults once data loads
  const startupVal  = form.watch("startup_id")
  const investorVal = form.watch("investor_id")
  if (!startupVal  && startups[0])  form.setValue("startup_id",  startups[0].id)
  if (!investorVal && investors[0]) form.setValue("investor_id", investors[0].id)

  const mutation = useMutation({
    mutationFn: dealsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["deals"] })
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] })
      form.reset(resolvedDefaults)
      onSuccess?.()
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <FormField control={form.control} name="startup_id" render={({ field }) => (
            <FormItem>
              <FormLabel>Startup</FormLabel>
              <Select value={String(field.value || "")} onValueChange={(v) => field.onChange(Number(v))}>
                <FormControl><SelectTrigger><SelectValue placeholder={startups[0]?.name ?? "Select startup…"} /></SelectTrigger></FormControl>
                <SelectContent>{startups.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="investor_id" render={({ field }) => (
            <FormItem>
              <FormLabel>Investor</FormLabel>
              <Select value={String(field.value || "")} onValueChange={(v) => field.onChange(Number(v))}>
                <FormControl><SelectTrigger><SelectValue placeholder={investors[0]?.name ?? "Select investor…"} /></SelectTrigger></FormControl>
                <SelectContent>{investors.map((i) => <SelectItem key={i.id} value={String(i.id)}>{i.name}</SelectItem>)}</SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="amount" render={({ field }) => (
            <FormItem>
              <FormLabel>Amount (USD)</FormLabel>
              <FormControl><Input type="number" placeholder="750000" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        {mutation.isError && (
          <p className="text-xs text-destructive">{(mutation.error as any)?.response?.data?.detail ?? "Failed to create deal."}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={() => { form.reset(resolvedDefaults); onSuccess?.() }}>Cancel</Button>
          <Button type="submit" size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Adding…" : "Add Deal"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
