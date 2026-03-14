import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { startupsApi } from "@/lib/api"
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const STAGES     = ["Pre-Seed", "Seed", "Series A", "Series B", "Series C"]
const INDUSTRIES = ["HealthTech", "FinTech", "AI/ML", "CleanTech", "EdTech", "SaaS", "E-Commerce", "Other"]

const schema = z.object({
  name:         z.string().min(2, "Name is required"),
  email:        z.string().email("Valid email required"),
  description:  z.string().min(10, "At least 10 characters"),
  stage:        z.string().min(1, "Select a stage"),
  industry:     z.string().min(1, "Select an industry"),
  funding_goal: z.coerce.number().positive("Must be > 0"),
})

type FormValues = z.infer<typeof schema>

const DEFAULTS: FormValues = {
  name:         "NeuroTech AI",
  email:        "founder@neurotech.ai",
  description:  "AI-powered neurofeedback platform for mental health monitoring and treatment.",
  stage:        "Seed",
  industry:     "HealthTech",
  funding_goal: 1500000,
}

export function StartupForm({ onSuccess }: { onSuccess?: () => void }) {
  const qc = useQueryClient()
  const form = useForm<FormValues, unknown, FormValues>({ resolver: zodResolver(schema) as any, defaultValues: DEFAULTS })

  const mutation = useMutation({
    mutationFn: startupsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["startups"] })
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
              <FormLabel>Startup Name</FormLabel>
              <FormControl><Input placeholder="NeuroTech AI" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem>
              <FormLabel>Founder Email</FormLabel>
              <FormControl><Input placeholder="founder@startup.ai" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="stage" render={({ field }) => (
            <FormItem>
              <FormLabel>Stage</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue placeholder="Seed" /></SelectTrigger></FormControl>
                <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="industry" render={({ field }) => (
            <FormItem>
              <FormLabel>Industry</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl><SelectTrigger><SelectValue placeholder="HealthTech" /></SelectTrigger></FormControl>
                <SelectContent>{INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="funding_goal" render={({ field }) => (
            <FormItem>
              <FormLabel>Funding Goal (USD)</FormLabel>
              <FormControl><Input type="number" placeholder="1500000" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl><Input placeholder="AI-powered platform for…" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        {mutation.isError && (
          <p className="text-xs text-destructive">{(mutation.error as any)?.response?.data?.detail ?? "Failed to create startup."}</p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={() => { form.reset(DEFAULTS); onSuccess?.() }}>Cancel</Button>
          <Button type="submit" size="sm" disabled={mutation.isPending}>
            {mutation.isPending ? "Adding…" : "Add Startup"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
