"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import axios from "axios";
import Image from "next/image";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MessageSquare, PlayCircle, Pencil, Star } from "lucide-react";
import LectureCard from "@/app/components/LectureCard";
import Rating from "@/app/components/Rating";
import { FormatDate } from "@/utility/FormatDate";
import defaultDP from "@/assets/defaultDP.png";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, ErrorState, Pill, Skeleton, SegmentedTabs } from "@/app/components/fints/index";

const SKIP = new Set(['and', '&', 'the', 'of', 'in', 'for', 'a', 'an', 'to', 'with', 'simulation', 'training', 'next-generation', 'expert'])
const getInitials = (title) => title.split(/[\s\-]+/).filter(w => !SKIP.has(w.toLowerCase())).slice(0, 3).map(w => w[0].toUpperCase()).join('')

const Course = () => {
  const pathname = usePathname();
  const courseId = pathname.split("/")[3];

  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [activeTab, setActiveTab] = useState("sessions");
  const [selected, setSelected] = useState(null);
  const [userFeedback, setUserFeedback] = useState("");
  const [saving, setSaving] = useState(null);

  const getCourse = useCallback(
    async (signal) => {
      try {
        const { data } = await axios.get(`/api/course/${courseId}`, { signal });
        setCourse(data);
        setFailed(false);
      } catch (error) {
        if (axios.isCancel(error)) return;
        setFailed(true);
        toast.error(error.message);
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [courseId]
  );

  useEffect(() => {
    const controller = new AbortController();
    getCourse(controller.signal);
    return () => controller.abort();
  }, [getCourse]);

  const handleUpdate = async (type) => {
    if (!selected) return;
    try {
      setSaving(type);
      const { data } = await axios.put(`/api/feedback/${selected._id}`, {
        comment: userFeedback,
        type,
        courseId: course._id,
      });
      toast.success(data.message);
      setSelected(null);
      await getCourse();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(null);
    }
  };

  const average = useMemo(() => {
    const rated = (course?.feedbacks ?? []).filter((f) => typeof f.rating === "number");
    if (!rated.length) return null;
    return (rated.reduce((s, f) => s + f.rating, 0) / rated.length).toFixed(1);
  }, [course]);

  if (isLoading) return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-64 rounded-3xl" />
      <Skeleton className="h-14 max-w-sm rounded-full" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-44" />)}
      </div>
    </div>
  );

  if (failed || !course) {
    return <ErrorState title="Couldn't load this course" onRetry={() => getCourse()} />;
  }

  const lectures = course.lectures ?? [];
  const feedbacks = course.feedbacks ?? [];
  const initials = getInitials(course.title);

  const tabs = [
    { id: "sessions", label: "Sessions", count: lectures.length, icon: PlayCircle },
    { id: "feedbacks", label: "Feedbacks", count: feedbacks.length, icon: MessageSquare },
  ];

  return (
    <div className="space-y-6 text-sm leading-relaxed text-foreground">
      {/* header card */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-border bg-card"
      >
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />

        <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:gap-10 lg:p-10">
          {/* monogram */}
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/15 bg-primary/10">
            <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, hsl(var(--primary) / 0.25), transparent 70%)' }} />
            <span className="relative z-10 select-none font-bold text-white" style={{ fontSize: initials.length > 2 ? '2rem' : '2.5rem', textShadow: '0 0 24px hsl(var(--primary) / 0.5)' }}>
              {initials}
            </span>
          </div>

          <div className="min-w-0">
            <Pill className="mb-4">{course.level ?? 'FINTS Academy'}</Pill>
            <h1 className="text-h2 text-foreground">{course.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{course.description}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">{lectures.length} sessions</span>
              <span className="rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">{feedbacks.length} feedbacks</span>
              {average && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs text-primary">
                  <Star size={11} className="fill-current" /> {average} avg
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* tabs */}
      <SegmentedTabs
        ariaLabel="Course sections"
        value={activeTab}
        onChange={setActiveTab}
        items={tabs.map((t) => ({ value: t.id, label: t.label, icon: t.icon, count: t.count }))}
      />

      {/* content */}
      <AnimatePresence mode="wait">
        {activeTab === "sessions" ? (
          <motion.div
            key="sessions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {lectures.length ? (
              <div className="space-y-2.5">
                {lectures.map((lecture, index) => (
                  <LectureCard lecture={lecture} index={index} key={lecture._id} course={course} level="admin" />
                ))}
              </div>
            ) : (
              <EmptyState icon={PlayCircle} title="No sessions yet." />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="feedbacks"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {feedbacks.length ? (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {feedbacks.map((feed, i) => (
                  <motion.div
                    key={feed._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                    className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-foreground/[0.025] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Image
                          className="size-10 shrink-0 rounded-full border border-border object-cover object-top"
                          src={feed.user?.imageURL || defaultDP}
                          alt=""
                          width={80}
                          height={80}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{feed.user?.name}</p>
                          <p className="text-xs text-muted-foreground">{FormatDate(feed.updatedAt)}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setUserFeedback(feed.comment ?? "");
                          setSelected(feed);
                        }}
                        className="flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-foreground/[0.04] px-3 py-1.5 text-xs text-muted-foreground outline-none transition hover:border-primary/50 hover:bg-primary/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Pencil size={12} />
                        Edit
                      </button>
                    </div>

                    <Rating value={feed.rating} />

                    {feed.comment && (
                      <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{feed.comment}</p>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <EmptyState icon={MessageSquare} title="No feedback yet." />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* edit dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && !saving && setSelected(null)}>
        <DialogContent className="border-border bg-card text-foreground sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="text-foreground">Edit feedback</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {selected ? `Submitted on ${FormatDate(selected.updatedAt)}` : ""}
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <>
              <div className="flex flex-col items-center gap-1.5">
                <p className="text-sm font-medium">{selected.user?.name}</p>
                <Rating value={selected.rating} />
              </div>

              <Textarea
                className="min-h-36 border-border bg-foreground/[0.04] p-3 text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/60 focus-visible:ring-primary/30"
                value={userFeedback}
                onChange={(e) => setUserFeedback(e.target.value)}
              />

              <div className="grid grid-cols-2 gap-2">
                <Button
                  disabled={!!saving}
                  onClick={() => handleUpdate("edit")}
                  className="bg-primary text-white hover:brightness-90"
                >
                  {saving === "edit" && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Update
                </Button>
                <Button
                  variant="outline"
                  disabled={!!saving}
                  onClick={() => handleUpdate("delete")}
                  className="border-border bg-transparent text-muted-foreground hover:border-primary/50 hover:bg-primary/10 hover:text-foreground"
                >
                  {saving === "delete" && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Delete
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Course;
