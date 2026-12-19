"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import Image from "next/image";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, MessageSquare, PlayCircle, Star } from "lucide-react";
import defaultDP from "@/assets/defaultDP.png";
import { FormatDate } from "@/utility/FormatDate";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import LectureCard from "@/app/components/LectureCard";
import Rating from "@/app/components/Rating";
import { EmptyState, ErrorState, PageShell, Pill, Skeleton, SegmentedTabs } from "@/app/components/fints/index";

const SKIP = new Set(['and', '&', 'the', 'of', 'in', 'for', 'a', 'an', 'to', 'with', 'simulation', 'training', 'next-generation', 'expert'])
const getInitials = (title) => title.split(/[\s\-]+/).filter(w => !SKIP.has(w.toLowerCase())).slice(0, 3).map(w => w[0].toUpperCase()).join('')

const CourseSkeleton = () => (
  <div className="space-y-5" aria-busy="true">
    <Skeleton className="h-56 rounded-3xl" />
    <Skeleton className="h-11 max-w-xs rounded-full" />
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map(i => <Skeleton key={i} className="h-44" />)}
    </div>
  </div>
)

const Breadcrumb = ({ id }) => (
  <nav aria-label="Breadcrumb" className="mb-6">
    <ol className="inline-flex items-center gap-1 rounded-full border border-border bg-foreground/[0.04] py-1.5 pl-4 pr-3 text-xs backdrop-blur">
      <li><Link href="/" className="text-muted-foreground transition hover:text-foreground">Home</Link></li>
      <ChevronRight size={14} className="text-foreground/20" />
      <li><Link href="/courses" className="text-muted-foreground transition hover:text-foreground">Courses</Link></li>
      <ChevronRight size={14} className="text-foreground/20" />
      <li aria-current="page" className="flex items-center gap-2 pr-1 font-medium text-foreground">
        <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
        {String(id ?? "").toUpperCase()}
      </li>
    </ol>
  </nav>
)

const Course = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [activeTab, setActiveTab] = useState("sessions");

  const load = useCallback(async (signal) => {
    try {
      const { data } = await axios.get(`/api/course/${courseId}`, { signal });
      setCourse(data);
      setFailed(false);
    } catch (err) {
      if (axios.isCancel(err)) return;
      setFailed(true);
      toast.error(err?.message);
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    const c = new AbortController();
    load(c.signal);
    return () => c.abort();
  }, [load]);

  const average = useMemo(() => {
    const rated = (course?.feedbacks ?? []).filter(f => typeof f.rating === "number");
    if (!rated.length) return null;
    return (rated.reduce((s, f) => s + f.rating, 0) / rated.length).toFixed(1);
  }, [course]);

  const lectures = course?.lectures ?? [];
  const feedbacks = course?.feedbacks ?? [];
  const initials = course ? getInitials(course.title) : '';

  const tabs = [
    { value: "sessions",  label: "Sessions",  icon: PlayCircle,    count: lectures.length  },
    { value: "feedbacks", label: "Feedbacks", icon: MessageSquare, count: feedbacks.length },
  ];

  return (
    <PageShell navbar={<Navbar />} footer={<Footer />}>
      <Breadcrumb id={course?.id ?? courseId} />

      {isLoading ? <CourseSkeleton /> : failed || !course ? (
        <ErrorState
          title="Couldn't load this course"
          onRetry={() => load(new AbortController().signal)}
          action={<Link href="/courses" className="inline-flex items-center gap-2 rounded-lg border border-border bg-foreground/[0.04] px-5 py-2.5 text-sm font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground">All courses</Link>}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          {/* header card */}
          <section className="relative overflow-hidden rounded-3xl border border-border bg-card">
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
                  <span className="rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">{feedbacks.length} reviews</span>
                  {average && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs text-primary">
                      <Star size={11} className="fill-current" /> {average} avg
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* tabs */}
          <SegmentedTabs
            ariaLabel="Course sections"
            value={activeTab}
            onChange={setActiveTab}
            items={tabs}
          />

          {/* tab content */}
          <AnimatePresence mode="wait">
            {activeTab === "sessions" ? (
              <motion.div key="sessions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                {lectures.length ? (
                  <div className="space-y-2.5">
                    {lectures.map((lecture, index) => (
                      <LectureCard lecture={lecture} index={index} key={lecture._id} course={course} />
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={PlayCircle} title="No sessions yet." />
                )}
              </motion.div>
            ) : (
              <motion.div key="feedbacks" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                {feedbacks.length ? (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
                    {feedbacks.map((feed, i) => (
                      <motion.div
                        key={feed._id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05, duration: 0.4 }}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-foreground/[0.025] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35"
                      >
                        <div className="flex items-center gap-3">
                          <Image className="size-10 shrink-0 rounded-full border border-border object-cover object-top" src={feed.user?.imageURL || defaultDP} alt="" width={80} height={80} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">{feed.user?.name}</p>
                            <p className="text-xs text-muted-foreground">{FormatDate(feed.updatedAt)}</p>
                          </div>
                        </div>
                        <Rating value={feed.rating} />
                        {feed.comment && <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{feed.comment}</p>}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={MessageSquare} title="No reviews yet." />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </PageShell>
  );
};

export default Course;
