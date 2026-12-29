"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import axios from "axios"
import { toast } from "sonner"
import { Plus, Loader2 } from "lucide-react"

import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"]

const formSchema = z.object({
  course: z.string().min(7, { message: "Course is required" }),
  month:  z.string().min(3,  { message: "Month is required" }),
  year:   z.string().min(4,  { message: "Year is required" }),
})

const DIALOG = "border-border bg-card text-foreground"
const LABEL  = "text-sm text-foreground/70"
const FIELD  = "h-11 border-border bg-foreground/[0.04] text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/40"

const GraduationForm = ({ newGrad, setNewGrad, getGrads }) => {
  const [courses, setCourses]       = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    axios.get("/api/course")
      .then(r => setCourses(r.data))
      .catch(e => toast.error(e.message))
      .finally(() => setCoursesLoading(false))
  }, [])

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { course: "", month: "", year: "" },
  })

  const onSubmit = async (data) => {
    try {
      setSubmitting(true)
      const { data: res } = await axios.post("/api/graduates", data)
      toast.success(res.message)
      form.reset()
      setNewGrad(false)
      getGrads()
    } catch (e) {
      toast.error(e?.response?.data?.message || e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={newGrad} onOpenChange={setNewGrad}>
      <DialogTrigger asChild>
        <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90">
          <Plus size={15} />
          New Grad Batch
        </button>
      </DialogTrigger>

      <DialogContent className={`sm:max-w-[420px] ${DIALOG}`}>
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />

        <DialogHeader>
          <DialogTitle className="text-lg font-medium tracking-tight">Create Graduation Batch</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Announce your newly graduated students.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-1">

            {/* Course */}
            <FormField
              control={form.control}
              name="course"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={LABEL}>Course</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      disabled={coursesLoading}
                      className="h-11 w-full rounded-md border border-border bg-foreground/[0.04] px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
                    >
                      <option value="" disabled className="bg-card">
                        {coursesLoading ? "Loading courses…" : "Select a course"}
                      </option>
                      {courses.map(c => (
                        <option key={c._id} value={c._id} className="bg-card text-foreground">
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage className="text-xs text-destructive" />
                </FormItem>
              )}
            />

            {/* Month */}
            <FormField
              control={form.control}
              name="month"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={LABEL}>Month</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="h-11 w-full rounded-md border border-border bg-foreground/[0.04] px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="" disabled className="bg-card">Select month</option>
                      {MONTHS.map(m => (
                        <option key={m} value={m} className="bg-card text-foreground">{m}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage className="text-xs text-destructive" />
                </FormItem>
              )}
            />

            {/* Year */}
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={LABEL}>Year</FormLabel>
                  <FormControl>
                    <Input className={FIELD} placeholder="2025" {...field} />
                  </FormControl>
                  <FormMessage className="text-xs text-destructive" />
                </FormItem>
              )}
            />

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? "Creating…" : "Create batch"}
            </button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default GraduationForm
