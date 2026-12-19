"use client";

import { Suspense, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  ClipboardEdit,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

import { Pill, Skeleton } from "@/app/components/fints/Index";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";

import {
  addNewQuestion,
  feedMock,
  removeQuestion,
  updateQuestion,
} from "@/store/slices/mockReducer";

const formSchema = z.object({
  question: z.string().min(10, { message: "Question is required" }),
  options: z
    .array(
      z.object({
        option: z.string().min(1, "Option is required"),
        isCorrect: z.boolean(),
      })
    )
    .min(2, "At least 2 options are required"),
  note: z.string(),
});

const emptyQuestion = () => ({
  question: "",
  options: [
    { option: "", isCorrect: false },
    { option: "", isCorrect: false },
  ],
  note: "",
});

const FIELD =
  "rounded-xl border-border bg-foreground/[0.03] px-4 py-3 text-sm leading-6 text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/20";

const EditSkeleton = () => (
  <div className="mx-auto w-full max-w-[90rem] space-y-6" aria-busy="true">
    <Skeleton className="h-44 rounded-3xl" />
    <Skeleton className="h-12 max-w-md rounded-full" />
    <Skeleton className="h-96" />
  </div>
);

const Page = () => (
  <Suspense fallback={<EditSkeleton />}>
    <EditMock />
  </Suspense>
);

export default Page;

const EditMock = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);

  const params = useSearchParams();
  const mockId = params.get("mockId");

  const mock = useSelector((state) => state.mock.questions);
  const dispatch = useDispatch();

  const form = useForm({ resolver: zodResolver(formSchema), defaultValues: emptyQuestion() });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "options" });
  const isDirty = form.formState.isDirty;

  const getMock = async () => {
    try {
      const { data } = await axios.get(`/api/quiz/${mockId}`);
      dispatch(feedMock(data.reference));
      if (data.reference?.length) form.reset(data.reference[0]);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Unable to load mock test");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!mockId) { setIsLoading(false); return; }
    getMock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockId]);

  useEffect(() => {
    if (mock?.[index]) form.reset(mock[index]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, mock]);

  const goTo = (next) => {
    setDir(next > index ? 1 : -1);
    setIndex(next);
  };

  const onSubmit = (data) => {
    if (!data.options.some((o) => o.isCorrect))
      return toast.error("Choose at least one correct answer");

    const answers = [];
    data.options.forEach((o, i) => { if (o.isCorrect) answers.push(i + 1); });
    dispatch(updateQuestion({ ...data, answers, index }));
    toast.success(`Question ${index + 1} updated`);
  };

  const deleteQuestion = () => {
    if (mock.length <= 1) return toast.error("At least one question is required");
    dispatch(removeQuestion(index));
    setIndex((prev) => (prev >= mock.length - 1 ? Math.max(0, prev - 1) : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const { data } = await axios.put(`/api/quiz/${mockId}`, { reference: mock });
      toast.success(data.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Unable to update quiz");
    } finally {
      setIsSaving(false);
    }
  };

  const addQuestion = () => {
    form.reset(emptyQuestion());
    dispatch(addNewQuestion());
    setDir(1);
    setIndex(mock.length);
  };

  if (isLoading) return <EditSkeleton />;

  return (
    <div className="relative mx-auto w-full max-w-[90rem] text-foreground">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* header */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-3xl border border-border bg-card"
          >
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: "radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.20), transparent 70%)" }}
            />

            <div className="relative flex flex-col justify-between gap-7 px-6 py-7 sm:px-8 lg:flex-row lg:items-end lg:px-10">
              <div>
                <Pill className="mb-5">
                  <ClipboardEdit size={14} className="text-primary" /> Assessment builder
                </Pill>

                <h1 className="text-h1 text-foreground">
                  Edit{" "}
                  <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">
                    mock test.
                  </span>
                </h1>
                <p className="mt-4 text-base text-muted-foreground">Build and manage your assessment questions.</p>
              </div>

              <button
                type="button"
                onClick={addQuestion}
                className="group flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-white outline-none transition-all hover:brightness-90 hover:shadow-glow focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus size={16} className="mr-2 transition-transform duration-300 group-hover:rotate-90" />
                Add question
              </button>
            </div>
          </motion.section>

          {/* question strip */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto rounded-full border border-border bg-foreground/[0.03] p-1.5 [scrollbar-width:none]">
              {mock.map((_, i) => {
                const on = i === index;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Question ${i + 1}`}
                    aria-current={on}
                    className={`relative flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                      on ? "text-white" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="edit-q"
                        className="absolute inset-0 rounded-full bg-primary shadow-glow-sm"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative">{i + 1}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Previous question"
                onClick={() => index > 0 && goTo(index - 1)}
                disabled={index === 0}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-foreground disabled:opacity-30 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Next question"
                onClick={() => index + 1 < mock.length && goTo(index + 1)}
                disabled={index + 1 === mock.length}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-foreground disabled:opacity-30 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* editor */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.section
              key={index}
              initial={{ opacity: 0, x: dir * 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -30 }}
              transition={{ duration: 0.25 }}
              className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025]"
            >
              <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />

              <div className="space-y-8 p-5 sm:p-7 lg:p-9">
                <div className="flex items-center justify-between">
                  <p className="flex items-baseline gap-2">
                    <span className="text-h3 tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm text-muted-foreground/50">of {String(mock.length).padStart(2, "0")}</span>
                  </p>

                  <AnimatePresence>
                    {isDirty && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs text-amber-300"
                      >
                        <span className="size-1.5 animate-pulse rounded-full bg-amber-300" />
                        Unsaved changes
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem>
                      <div className="mb-3 flex items-center justify-between">
                        <label className="text-sm font-medium text-muted-foreground">Question</label>
                        <span className="text-caption text-muted-foreground/50">Required</span>
                      </div>
                      <FormControl>
                        <Textarea {...field} placeholder="Enter the assessment question..." className={`min-h-28 resize-none ${FIELD}`} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Answer options</p>
                      <p className="mt-1 text-caption text-muted-foreground/50">Tick every correct answer.</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => append({ option: "", isCorrect: false })}
                      className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-foreground/[0.03] px-4 text-xs text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Plus size={13} className="mr-0.5" />
                      Add option
                    </button>
                  </div>

                  <div className="space-y-3">
                    <AnimatePresence initial={false}>
                      {fields.map((field, optionIndex) => {
                        const correct = form.watch(`options.${optionIndex}.isCorrect`);
                        return (
                          <motion.div
                            key={field.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -12 }}
                            transition={{ duration: 0.2 }}
                          >
                            <FormField
                              control={form.control}
                              name={`options.${optionIndex}.option`}
                              render={({ field }) => (
                                <FormItem>
                                  <div className="flex items-center gap-3">
                                    <span
                                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl border text-sm font-medium transition-colors duration-300 ${
                                        correct
                                          ? "border-emerald-400/50 bg-emerald-400/20 text-emerald-300"
                                          : "border-border bg-foreground/[0.04] text-muted-foreground"
                                      }`}
                                    >
                                      {String.fromCharCode(65 + optionIndex)}
                                    </span>

                                    <div
                                      className={`relative flex min-w-0 flex-1 rounded-xl border transition-colors duration-300 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 ${
                                        correct ? "border-emerald-400/40 bg-emerald-400/[0.06]" : "border-border bg-foreground/[0.03]"
                                      }`}
                                    >
                                      <input
                                        type="text"
                                        placeholder={`Option ${optionIndex + 1}`}
                                        {...field}
                                        className="h-11 w-full bg-transparent px-4 pr-28 text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
                                      />

                                      <FormField
                                        control={form.control}
                                        name={`options.${optionIndex}.isCorrect`}
                                        render={({ field }) => (
                                          <FormItem className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                                              Correct
                                              <FormControl>
                                                <Checkbox
                                                  checked={field.value}
                                                  onCheckedChange={field.onChange}
                                                  className="size-4 border-white/25 data-[state=checked]:border-emerald-400 data-[state=checked]:bg-emerald-400 data-[state=checked]:text-[#06201C]"
                                                />
                                              </FormControl>
                                            </label>
                                          </FormItem>
                                        )}
                                      />
                                    </div>

                                    {fields.length > 2 && (
                                      <button
                                        type="button"
                                        onClick={() => remove(optionIndex)}
                                        aria-label={`Remove option ${optionIndex + 1}`}
                                        className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-primary-soft focus-visible:ring-2 focus-visible:ring-ring"
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    )}
                                  </div>
                                  <FormMessage className="ml-[3.25rem]" />
                                </FormItem>
                              )}
                            />
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <div className="mb-3">
                        <label className="text-sm font-medium text-muted-foreground">Note</label>
                        <p className="mt-1 text-caption text-muted-foreground/50">Optional explanation or reference for this question.</p>
                      </div>
                      <FormControl>
                        <Textarea {...field} placeholder="Add a note..." className={`min-h-24 resize-none ${FIELD}`} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </motion.section>
          </AnimatePresence>

          {/* sticky actions */}
          <div className="sticky bottom-4 z-20 flex flex-col-reverse justify-between gap-3 rounded-2xl border border-border bg-card/85 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={deleteQuestion}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-transparent px-4 text-sm text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-primary-soft focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trash2 size={15} className="mr-2" />
              Delete question
            </button>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-5 text-sm font-medium text-primary-soft outline-none transition hover:border-primary hover:bg-primary/20 hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Save size={15} className="mr-2" />
                Update question
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSaving}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white outline-none transition hover:brightness-90 hover:shadow-glow disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isSaving ? <Loader2 size={15} className="mr-2 animate-spin" /> : <Upload size={15} className="mr-2" />}
                Update quiz
              </button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
};
