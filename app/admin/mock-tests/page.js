"use client";

import axios from "axios";
import { toast } from "sonner";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    ClipboardCheck,
    Plus,
    Save,
    Send,
    Trash2,
    X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button, EmptyState, ErrorState, PageHero, SegmentedTabs, Skeleton, SpotlightCard } from "@/app/components/fints/index";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { addNewQuestion, feedMock, removeQuestion, updateQuestion } from "@/store/slices/mockReducer";

/* ─── constants ─────────────────────────────────────────────────────────── */

const FIELD =
    "rounded-xl border-border bg-foreground/[0.03] px-4 py-3 text-sm leading-6 text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/20";

const formSchema = z.object({
    question: z.string().min(10, { message: "Question is required" }),
    options: z
        .array(z.object({ option: z.string().min(1, "Option is required"), isCorrect: z.boolean() }))
        .min(2, "At least 2 options are required"),
    note: z.string(),
});

/* ─── skeletons ─────────────────────────────────────────────────────────── */

const MockSkeleton = () => (
    <div className="mt-10 space-y-10" aria-busy="true">
        {[0, 1].map((g) => (
            <div key={g}>
                <Skeleton className="mb-5 h-6 w-40 rounded-full" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-44" />
                    ))}
                </div>
            </div>
        ))}
    </div>
);

/* ─── mock card ─────────────────────────────────────────────────────────── */

const MockCard = ({ mock, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5), ease: [0.22, 1, 0.36, 1] }}
        className="h-full"
    >
        <SpotlightCard
            href={`/admin/mock-tests/${mock.title}?mockId=${mock._id}`}
            className="h-full min-h-44 justify-between"
        >
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 -right-2 select-none text-[8rem] font-semibold leading-none tracking-tighter text-foreground/[0.04] transition-all duration-500 group-hover:-translate-y-1 group-hover:text-primary/[0.12]"
            >
                {mock.id}
            </span>

            <div className="flex items-start justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-foreground/[0.04] text-lg font-semibold text-primary-soft transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white group-hover:shadow-glow-sm">
                    {mock.id}
                </span>
                <ArrowUpRight
                    size={18}
                    className="text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-soft"
                />
            </div>

            <div className="mt-10">
                <p className="text-xs text-primary-soft">{mock.course?.id?.toUpperCase()}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Assessment set</p>
            </div>
        </SpotlightCard>
    </motion.div>
);

/* ─── mock builder ──────────────────────────────────────────────────────── */

const MockBuilder = ({ courses, onClose, onPosted }) => {
    const [index, setIndex] = useState(0);
    const [dir, setDir] = useState(1);
    const [openDialogue, setOpenDialogue] = useState(false);
    const [mockTitle, setMockTitle] = useState("");
    const [course, setSelectCourse] = useState("");

    const mock = useSelector((state) => state.mock.questions);
    const mockCount = mock.length;
    const dispatch = useDispatch();

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            question: "",
            options: [
                { option: "", isCorrect: false },
                { option: "", isCorrect: false },
            ],
            note: "",
        },
    });

    const { fields, append, remove } = useFieldArray({ control: form.control, name: "options" });
    const isDirty = form.formState.isDirty;

    useEffect(() => {
        dispatch(feedMock([]));
    }, []);

    useEffect(() => {
        if (mock?.[index]) form.reset(mock[index]);
    }, [index, mock]);

    const onSubmit = (data) => {
        if (!data.options.some((o) => o.isCorrect))
            return toast.error("Choose at least one correct answer");
        const answers = [];
        data.options.forEach((o, i) => { if (o.isCorrect) answers.push(i + 1); });
        dispatch(updateQuestion({ ...data, answers, index }));
        toast.success(`Question ${index + 1} saved`);
    };

    const addQuestion = () => {
        form.reset({ question: "", options: [{ option: "", isCorrect: false }, { option: "", isCorrect: false }], note: "" });
        dispatch(addNewQuestion());
        setDir(1);
        setIndex(mock.length);
    };

    const deleteQuestion = () => {
        if (mock.length <= 1) return toast.error("At least one question is required");
        dispatch(removeQuestion(index));
        setIndex((prev) => (prev >= mock.length - 1 ? Math.max(0, prev - 1) : prev));
    };

    const goTo = (next) => {
        setDir(next > index ? 1 : -1);
        setIndex(next);
    };

    const handleSubmit = async () => {
        if (!mockTitle.trim()) return toast.error("Mock title is required");
        if (!course) return toast.error("Course is required");
        if (!mock.length) return toast.error("Add at least one question");
        try {
            const response = await axios.post("/api/quiz", { title: mockTitle.trim(), course, reference: mock });
            toast.success(response.data.message);
            setOpenDialogue(false);
            onPosted?.();
            onClose();
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || "Unable to create mock test");
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* builder frame */}
                <div className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025]">
                    {/* topbar */}
                    <div className="flex h-12 items-center justify-between gap-2 border-b border-border bg-card/80 px-3 backdrop-blur-xl">
                        {/* question dots */}
                        <div className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
                            {mock.map((_, i) => {
                                const on = i === index;
                                return (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => goTo(i)}
                                        aria-label={`Question ${i + 1}`}
                                        aria-current={on}
                                        className={`relative flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                                            on ? "text-white" : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    >
                                        {on && (
                                            <motion.span
                                                layoutId="create-q"
                                                className="absolute inset-0 rounded-full bg-primary shadow-glow-sm"
                                                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                            />
                                        )}
                                        <span className="relative">{i + 1}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* tools */}
                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                aria-label="Previous question"
                                onClick={() => index > 0 && goTo(index - 1)}
                                disabled={index === 0}
                                className="flex size-7 items-center justify-center rounded-lg border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-foreground disabled:opacity-30"
                            >
                                <ArrowLeft size={13} />
                            </button>
                            <button
                                type="button"
                                aria-label="Next question"
                                onClick={() => index + 1 < mock.length && goTo(index + 1)}
                                disabled={index + 1 === mock.length}
                                className="flex size-7 items-center justify-center rounded-lg border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-foreground disabled:opacity-30"
                            >
                                <ArrowRight size={13} />
                            </button>

                            <div className="mx-1.5 h-4 w-px shrink-0 bg-border" />

                            {isDirty && (
                                <span className="mr-1 size-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_theme(colors.amber.400)]" title="Unsaved changes" />
                            )}

                            <button
                                type="button"
                                onClick={deleteQuestion}
                                className="flex h-7 items-center gap-1.5 rounded-lg border border-border bg-foreground/[0.03] px-2.5 text-xs text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-primary-soft"
                            >
                                <Trash2 size={11} /> Delete
                            </button>
                            <button
                                type="submit"
                                className="flex h-7 items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-2.5 text-xs font-medium text-primary-soft outline-none transition hover:border-primary hover:bg-primary/20 hover:text-white"
                            >
                                <Save size={11} /> Save
                            </button>
                            <button
                                type="button"
                                onClick={() => setOpenDialogue(true)}
                                className="flex h-7 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white outline-none transition hover:brightness-90 hover:shadow-glow"
                            >
                                <Send size={11} /> Finish &amp; post
                            </button>

                            <div className="mx-1.5 h-4 w-px shrink-0 bg-border" />

                            <button
                                type="button"
                                onClick={onClose}
                                className="flex size-7 items-center justify-center rounded-lg border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-foreground"
                                aria-label="Close builder"
                            >
                                <X size={13} />
                            </button>
                        </div>
                    </div>

                    {/* editor */}
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: dir * 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: dir * -30 }}
                            transition={{ duration: 0.25 }}
                        >
                        <div className="space-y-8 p-5 pb-16 sm:p-7 sm:pb-16 lg:p-9 lg:pb-16">
                            <p className="flex items-baseline gap-2">
                                <span className="text-h3 tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                                <span className="text-sm text-muted-foreground/50">of {String(mock.length).padStart(2, "0")}</span>
                            </p>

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
                        </motion.div>
                    </AnimatePresence>

                    {/* + add question */}
                    <button
                        type="button"
                        onClick={addQuestion}
                        className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-primary text-white shadow-glow transition hover:brightness-90 active:scale-95"
                        aria-label="Add question"
                    >
                        <Plus size={18} />
                    </button>
                </div>
            </form>

            {/* publish dialog */}
            <Dialog open={openDialogue} onOpenChange={setOpenDialogue}>
                <DialogContent className="w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-3xl border border-border bg-card p-0 text-foreground shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
                    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{ background: "radial-gradient(45% 70% at 85% 0%, hsl(var(--primary) / 0.12), transparent 70%)" }}
                    />

                    <div className="relative p-6 sm:p-7">
                        <DialogHeader>
                            <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                                <Send size={16} className="text-primary-soft" />
                            </div>
                            <DialogTitle className="text-h4 text-foreground">Publish mock test</DialogTitle>
                            <DialogDescription className="pt-1 text-sm leading-6 text-muted-foreground">
                                Give the assessment a title and assign it to a course.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="mt-7 space-y-4">
                            <div>
                                <label className="mb-2 block text-caption font-medium uppercase tracking-widest text-muted-foreground">
                                    Mock title
                                </label>
                                <Input
                                    value={mockTitle}
                                    placeholder="e.g. AML Fundamentals - Set A"
                                    onChange={(e) => setMockTitle(e.target.value)}
                                    className="h-11 rounded-xl border-border bg-foreground/[0.04] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/30 focus-visible:ring-primary/15"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-caption font-medium uppercase tracking-widest text-muted-foreground">
                                    Course
                                </label>
                                <Select value={course} onValueChange={setSelectCourse}>
                                    <SelectTrigger className="h-11 rounded-xl border-border bg-foreground/[0.04] text-sm text-muted-foreground focus:ring-primary/15">
                                        <SelectValue placeholder="Choose a course" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border bg-card text-foreground">
                                        {courses.map((item) => (
                                            <SelectItem
                                                key={item._id}
                                                value={item._id}
                                                className="text-sm focus:bg-primary/[0.08] focus:text-foreground"
                                            >
                                                {item.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="rounded-xl border border-border bg-foreground/[0.03] p-3.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-caption text-muted-foreground">Questions</span>
                                    <span className="text-sm font-medium text-foreground/70">{mockCount}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-7 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setOpenDialogue(false)}
                                className="flex h-10 items-center rounded-xl border border-border bg-foreground/[0.03] px-4 text-sm text-muted-foreground outline-none transition hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white outline-none transition hover:brightness-90 hover:shadow-glow focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Send size={13} className="mr-1" />
                                Post mock
                            </button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </Form>
    );
};

/* ─── page ──────────────────────────────────────────────────────────────── */

const Page = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [mocks, setMocks] = useState(null);
    const [failed, setFailed] = useState(false);
    const [activeTab, setActiveTab] = useState("all");
    const [builderOpen, setBuilderOpen] = useState(false);
    const [courses, setCourses] = useState([]);

    const getMocks = useCallback(async (signal) => {
        setIsLoading(true);
        setFailed(false);
        try {
            const { data } = await axios.get("/api/quiz", { signal });
            const list = Array.isArray(data) ? data : (data?.quizzes ?? data?.data ?? []);
            const groups = {};
            list.forEach((mock) => { (groups[mock.course.id] ||= []).push(mock); });
            setMocks(groups);
        } catch (error) {
            if (axios.isCancel(error)) return;
            setFailed(true);
            toast.error(error?.response?.data?.message || error?.message || "Unable to load mock tests");
        } finally {
            if (!signal?.aborted) setIsLoading(false);
        }
    }, []);

    const getCourses = useCallback(async () => {
        try {
            const { data } = await axios.get("/api/course");
            setCourses(data);
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || "Unable to load courses");
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        getMocks(controller.signal);
        getCourses();
        return () => controller.abort();
    }, [getMocks, getCourses]);

    const courseGroups = Object.entries(mocks || {});
    const total = courseGroups.reduce((n, [, list]) => n + list.length, 0);

    const tabs = [
        { value: "all", label: "All", count: total },
        ...courseGroups.map(([course, list]) => ({ value: course, label: course.toUpperCase(), count: list.length })),
    ];

    const visibleGroups = courseGroups.filter(([course]) => activeTab === "all" || course === activeTab);
    const flatMocks = activeTab === "all" ? courseGroups.flatMap(([, list]) => list) : null;

    return (
        <div className="relative mx-auto w-full max-w-[90rem] space-y-8 text-foreground">
            <PageHero
                pill="Assessment center"
                title="Mock"
                highlight="tests."
                description="Create and manage assessment sets for your compliance training programs."
                stat={!isLoading && !failed && total > 0 ? { value: total, label: total === 1 ? "set" : "sets" } : null}
                action={
                    !builderOpen && (
                        <Button onClick={() => setBuilderOpen(true)}>
                            <Plus size={18} className="mr-2 transition-transform duration-300 group-hover:rotate-90" />
                            Create mock
                        </Button>
                    )
                }
            />

            <AnimatePresence mode="wait">
                {builderOpen ? (
                    <motion.div
                        key="builder"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 24 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="pb-10"
                    >
                        <MockBuilder
                            courses={courses}
                            onClose={() => setBuilderOpen(false)}
                            onPosted={() => getMocks()}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="relative pb-10"
                    >
                        {isLoading ? (
                            <MockSkeleton />
                        ) : failed ? (
                            <ErrorState title="Couldn't load mock tests" onRetry={() => getMocks()} />
                        ) : courseGroups.length === 0 ? (
                            <EmptyState
                                icon={ClipboardCheck}
                                title="No mock tests yet"
                                description="Create your first assessment set to get started."
                                action={
                                    <Button onClick={() => setBuilderOpen(true)}>
                                        <Plus size={18} className="mr-2 transition-transform duration-300 group-hover:rotate-90" />
                                        Create mock
                                    </Button>
                                }
                            />
                        ) : (
                            <>
                                <SegmentedTabs
                                    items={tabs}
                                    value={activeTab}
                                    onChange={setActiveTab}
                                    ariaLabel="Filter by course"
                                />

                                <div className="mt-8">
                                    {flatMocks ? (
                                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                            {flatMocks.map((mock, i) => (
                                                <MockCard key={mock._id} mock={mock} index={i} />
                                            ))}
                                        </div>
                                    ) : (
                                        visibleGroups.map(([course, courseMocks]) => (
                                            <div key={course} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                                {courseMocks.map((mock, i) => (
                                                    <MockCard key={mock._id} mock={mock} index={i} />
                                                ))}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Page;
