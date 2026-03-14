import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { investorsApi } from "@/lib/api"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const schema = z.object({
  name:             z.string().min(2, "Name is required"),
  email:            z.string().email("Valid email required"),
  firm:             z.string().min(2, "Firm name required"),
  investment_range: z.string().min(1, "e.g. 500K-2M"),
  industries:       z.string().min(2, "At least one industry"),
})

type FormValues = z.infer<typeof schema>

const DEFAULTS: FormValues = {
  name:             "Sarah Al-Rashid",
  email:            "sarah@horizonvc.ae",
  firm:             "Horizon Ventures",
  investment_range: "500K-2M",
  industries:       "HealthTech, AI/ML, SaaS",
}

export function InvestorForm({ onSuccess }: { onSuccess?: () => void }) {
  const qc = useQueryClient()
  const form = useForm<FormValues, unknown, FormValues>({ resolver: zodResolver(schema) as any, defaultValues: DEFAULTS })

  const mutation = useMutation({
    mutationFn: investorsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["investors"] })
      form.reset(DEFAULTS)
      onSuccess?.()
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl><Input placeholder="Sarah Al-Rashid" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl><Input placeholder="sarah@horizonvc.ae" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="firm" render={({ field }) => (
            <FormItem>
              <FormLabel>Firm / Fund</FormLabel>
              <FormControl><Input placeholder="Horizon Ventures" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="investment_range" render={({ field }) => (
            <FormItem>
              <FormLabel>Ticket Size</FormLabel>
              <FormControl><Input placeholder="500K-2M" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="industries" render={({ field }) => (
            <FormItem className="col-span-2">
              <FormLabel>Focus Industries (comma-separated)</FormLabel>
              <FormControl><Input placeholder="HealthTech, AI/ML, SaaS" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        {mutation.isError && (
          <p className="text-xs text-destructive">{(mutation.error as any)?.response?.data?.detail ?? "Failed to add investor."}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={() => { form.reset(DEFAULTS); onSuccess?.() }}>Cancel</Button>
          <Button type="submit" size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Adding…" : "Add Investor"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
