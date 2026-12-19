"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { format } from "date-fns";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, Plus } from "lucide-react";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import Loading from "./Loading";

const formSchema = z.object({
    courseId: z.string().min(1, {
        message: "Course is a mandatory field",
    }),
    mentor: z.string().min(1, {
        message: "Mentor is a mandatory field",
    }),
    title: z.string().min(7, {
        message: "Invalid title",
    }),
});

const BatchForm = ({ newBatch, setNewBatch, getBatches }) => {
    const [courses, setCourses] = useState([]);
    const [mentors, setMentors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [startDate, setStartDate] = useState();
    const [endDate, setEndDate] = useState();

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);

            try {
                const [coursesResponse, mentorsResponse] = await Promise.all([
                    axios.get("/api/course"),
                    axios.get("/api/mentor"),
                ]);

                setCourses(coursesResponse.data || []);
                setMentors(mentorsResponse.data || []);
            } catch (error) {
                toast.error(
                    error?.response?.data?.message ||
                        error?.message ||
                        "Unable to load form data"
                );
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            courseId: "",
            mentor: "",
            title: "",
        },
    });

    const resetForm = () => {
        form.reset({
            courseId: "",
            mentor: "",
            title: "",
        });

        setStartDate(undefined);
        setEndDate(undefined);
    };

    async function onSubmit(data) {
        if (!startDate || !endDate) {
            toast.error("Start and end dates are mandatory");
            return;
        }

        if (new Date(endDate) < new Date(startDate)) {
            toast.error("End date cannot be before start date");
            return;
        }

        const batchDetails = {
            ...data,
            startDate,
            endDate,
        };

        setIsSubmitting(true);

        try {
            const response = await axios.post("/api/batch", batchDetails);

            toast.success(
                response?.data?.message || "Batch created successfully"
            );

            resetForm();
            setNewBatch(false);

            if (getBatches) {
                getBatches();
            }
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                    error?.message ||
                    "Unable to create batch"
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    if (isLoading) {
        return <Loading />;
    }

    return (
        <Dialog
            open={newBatch}
            onOpenChange={(open) => {
                setNewBatch(open);
                if (!open) resetForm();
            }}
        >
            <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card p-0 text-foreground sm:max-w-[500px]">
                <div className="relative overflow-hidden">
                    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />
                    <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-primary/[0.06] blur-[80px]" />

                    <div className="relative p-6 sm:p-7">
                        <DialogHeader className="mb-7">
                            <div className="flex items-center gap-3">
                                <div className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                    <Plus size={18} strokeWidth={1.4} className="text-primary-soft" />
                                </div>
                                <div>
                                    <DialogTitle className="text-xl font-medium tracking-tight text-foreground">
                                        Create new batch
                                    </DialogTitle>
                                    <DialogDescription className="mt-1 text-xs text-muted-foreground">
                                        Announce your upcoming training batch
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                                {/* Course */}
                                <FormField
                                    control={form.control}
                                    name="courseId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs font-medium text-muted-foreground">Course</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="h-11 border-border bg-foreground/[0.04] text-sm text-foreground focus:border-primary/60 focus:ring-primary/20">
                                                        <SelectValue placeholder="Select a course" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="border-border bg-card text-foreground">
                                                    {courses.map((course) => (
                                                        <SelectItem key={course._id} value={course._id} className="focus:bg-primary/10 focus:text-foreground">
                                                            {course.title}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage className="text-xs text-destructive" />
                                        </FormItem>
                                    )}
                                />

                                {/* Mentor */}
                                <FormField
                                    control={form.control}
                                    name="mentor"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs font-medium text-muted-foreground">Mentor</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="h-11 border-border bg-foreground/[0.04] text-sm text-foreground focus:border-primary/60 focus:ring-primary/20">
                                                        <SelectValue placeholder="Select a mentor" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="border-border bg-card text-foreground">
                                                    {mentors.map((mentor) => (
                                                        <SelectItem key={mentor._id} value={mentor._id} className="focus:bg-primary/10 focus:text-foreground">
                                                            {mentor.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage className="text-xs text-destructive" />
                                        </FormItem>
                                    )}
                                />

                                {/* Title */}
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs font-medium text-muted-foreground">Batch title</FormLabel>
                                            <FormControl>
                                                <Input
                                                    {...field}
                                                    placeholder="e.g. CAMS March 2026"
                                                    className="h-11 border-border bg-foreground/[0.04] text-sm text-foreground placeholder:text-muted-foreground/40 focus-visible:border-primary/60 focus-visible:ring-primary/20"
                                                />
                                            </FormControl>
                                            <FormMessage className="text-xs text-destructive" />
                                        </FormItem>
                                    )}
                                />

                                {/* Dates */}
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    {[
                                        { label: "Start date", value: startDate, setter: setStartDate },
                                        { label: "End date", value: endDate, setter: setEndDate },
                                    ].map(({ label, value, setter }) => (
                                        <div key={label} className="space-y-2">
                                            <label className="text-xs font-medium text-muted-foreground">{label}</label>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        className={cn(
                                                            "h-11 w-full justify-start gap-2 border-border bg-foreground/[0.04] px-3 text-sm font-normal hover:border-primary/30 hover:bg-foreground/[0.06]",
                                                            !value ? "text-muted-foreground/50" : "text-foreground"
                                                        )}
                                                    >
                                                        <CalendarIcon size={15} className={value ? "text-primary-soft" : "text-muted-foreground/40"} />
                                                        {value ? format(value, "dd MMM yyyy") : label}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent align="start" className="w-auto border-border bg-card p-0 shadow-2xl">
                                                    <Calendar mode="single" selected={value} onSelect={setter} initialFocus />
                                                </PopoverContent>
                                            </Popover>
                                        </div>
                                    ))}
                                </div>

                                {/* Submit */}
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-medium text-white transition hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isSubmitting ? "Creating…" : "Create batch"}
                                    </button>
                                </div>
                            </form>
                        </Form>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default BatchForm;