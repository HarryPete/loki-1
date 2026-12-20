"use client";

import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { FormatDate } from "@/utility/FormatDate";
import axios from "axios";
import { toast } from "sonner";

const BatchCard = ({ type, level, enrollment, batch, participants, removeBatch, batchId }) => {
    const router = useRouter();
    const pathname = usePathname();

    const deleteBatch = async () => {
        try {
            await axios.delete(`/api/batch/${batch._id}`);
            if (removeBatch) removeBatch(batch._id);
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || "Unable to delete batch");
        }
    };

    const checkAccess = () => {
        if (batch.access) {
            const url = enrollment?._id
                ? `/course/${batch._id}?enrollmentId=${enrollment._id}`
                : `/course/${batch._id}`;
            router.push(url);
        } else {
            toast.error("Access Denied");
        }
    };

    const handleClick = () => {
        if (level === "admin") {
            if (type === "batch") {
                router.push(`/admin/batches/${batch.title}`);
            } else {
                router.push(`${pathname}/${batchId}`);
            }
        } else {
            checkAccess();
        }
    };

    const batchName = batch?.title?.split("-")?.[1]?.trim() || batch?.title || "Training Batch";

    return (
        <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={handleClick}
            className="group relative h-full cursor-pointer"
        >
            <div className="relative flex min-h-[330px] h-full flex-col overflow-hidden rounded-[1.35rem] border border-border bg-card p-6 transition-all duration-500 group-hover:border-primary/30 group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.15)]">
                {/* Top accent line */}
                <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-primary/20" />

                {/* Hover glow */}
                <div className="pointer-events-none absolute -right-24 -top-24 size-52 rounded-full bg-primary/[0.06] blur-[70px] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                {/* Course image */}
                <div className="relative flex h-[175px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-foreground/[0.04] transition-all duration-500 group-hover:border-primary/20">
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{ background: "radial-gradient(circle at center, hsl(var(--primary) / 0.08), transparent 68%)" }}
                    />
                    <Image
                        src={batch.course.imageURL}
                        alt={batch.title}
                        width={150}
                        height={150}
                        className="relative z-10 h-28 w-auto object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                </div>

                {/* Content */}
                <div className="relative mt-5 flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <p className="mb-2 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-[0.55rem] font-medium uppercase tracking-[0.25em] text-transparent">
                                {batch?.course?.id?.toUpperCase()}
                            </p>
                            <h2 className="truncate text-xl font-medium tracking-[-0.04em] text-foreground/90 transition-colors duration-300 group-hover:text-foreground">
                                {batchName}
                            </h2>
                        </div>

                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-foreground/[0.015] transition-all duration-500 group-hover:border-primary/25 group-hover:bg-primary/[0.06]">
                            <ArrowUpRight
                                size={16}
                                strokeWidth={1.35}
                                className="text-muted-foreground transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-soft"
                            />
                        </div>
                    </div>

                    {level !== "admin" && (
                        <div className="mt-auto flex items-center gap-2 pt-6">
                            <CalendarDays size={14} strokeWidth={1.4} className="text-primary-soft" />
                            <span className="text-xs text-muted-foreground">
                                {FormatDate(batch.startDate)}
                                {" — "}
                                {FormatDate(batch.endDate)}
                            </span>
                        </div>
                    )}

                    {level === "admin" && (
                        <div className="mt-auto flex items-center gap-2 pt-6">
                            <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
                            <span className="text-[0.55rem] uppercase tracking-[0.2em] text-muted-foreground/50">
                                Manage batch
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default BatchCard;
