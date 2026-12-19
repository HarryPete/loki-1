"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { ArrowUpRight, GraduationCap } from "lucide-react";

import GraduationForm from "@/app/components/GraduationForm";
import { EmptyState, ErrorState, PageHero, SegmentedTabs, Skeleton, SpotlightCard } from "@/app/components/fints/index";

const batchTime = (b) => new Date(`${b.month} 1, ${b.year}`).getTime();
const newestFirst = (a, b) => {
  const [x, y] = [batchTime(a), batchTime(b)];
  return Number.isNaN(x) || Number.isNaN(y) ? 0 : y - x;
};

const GraduateSkeleton = () => (
  <div className="mt-10 space-y-10" aria-busy="true">
    {[0, 1].map((g) => (
      <div key={g}>
        <Skeleton className="mb-5 h-6 w-32 rounded-full" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

const GraduateCard = ({ graduate, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
    className="h-full"
  >
    <SpotlightCard
      href={`/admin/graduates/${graduate.month + "-" + graduate.year}?graduationId=${graduate._id}`}
      className="h-full min-h-44 justify-between"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-5 -right-2 select-none text-[5.5rem] font-semibold leading-none tracking-tighter text-foreground/[0.04] transition-all duration-500 group-hover:-translate-y-1 group-hover:text-primary/[0.12]"
      >
        {graduate.year}
      </span>

      <div className="flex items-start justify-between">
        <span className="flex size-11 items-center justify-center rounded-xl border border-border bg-foreground/[0.04] text-primary-soft transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white group-hover:shadow-glow-sm">
          <GraduationCap size={20} />
        </span>
        <ArrowUpRight
          size={18}
          className="text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-soft"
        />
      </div>

      <div className="mt-10">
        <p className="text-xs text-muted-foreground">Graduation batch</p>
        <h3 className="mt-1 text-xl font-medium tracking-tight text-foreground/90 transition-colors group-hover:text-foreground">
          {graduate.month}
        </h3>
      </div>
    </SpotlightCard>
  </motion.div>
);

const Graduates = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [graduates, setGraduates] = useState(null);
  const [failed, setFailed] = useState(false);
  const [newGrad, setNewGrad] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const getGrads = useCallback(async (signal) => {
    try {
      const { data } = await axios.get("/api/graduates", { signal });

      const byCourse = {};
      data.forEach((batch) => {
        (byCourse[batch.course.id] ||= []).push(batch);
      });
      Object.values(byCourse).forEach((list) => list.sort(newestFirst));

      setGraduates(byCourse);
      setFailed(false);
    } catch (error) {
      if (axios.isCancel(error)) return;
      setFailed(true);
      toast.error(error?.response?.data?.message || error?.message || "Unable to load graduates");
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getGrads(controller.signal);
    return () => controller.abort();
  }, [getGrads]);

  const courses = Object.keys(graduates ?? {});
  const total = courses.reduce((n, c) => n + graduates[c].length, 0);

  const tabs = [
    { value: "all", label: "All", count: total },
    ...courses.map((c) => ({ value: c, label: c.toUpperCase(), count: graduates[c].length })),
  ];

  const visibleCourses = activeTab === "all" ? courses : courses.filter((c) => c === activeTab);

  return (
    <div className="relative mx-auto w-full max-w-[90rem] space-y-8 text-foreground">
      <PageHero
        pill="Alumni records"
        title="Graduation"
        highlight="batches."
        description="Create graduation batches and manage the records of your graduates."
        stat={!isLoading && !failed && total > 0 ? { value: total, label: total === 1 ? "batch" : "batches" } : null}
        action={<GraduationForm newGrad={newGrad} setNewGrad={setNewGrad} getGrads={getGrads} />}
      />

      {/* content */}
      <div className="relative pb-10">
        {isLoading ? (
          <GraduateSkeleton />
        ) : failed ? (
          <ErrorState
            title="Couldn't load graduates"
            onRetry={() => { setIsLoading(true); getGrads(); }}
          />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No graduation batches yet"
            description="Create your first graduation batch to start adding graduates."
          />
        ) : (
          <>
            <SegmentedTabs
              items={tabs}
              value={activeTab}
              onChange={setActiveTab}
              ariaLabel="Filter by course"
            />

            <div className="mt-8 space-y-12">
              {visibleCourses.map((course) => (
                <div key={course} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {graduates[course].map((graduate, i) => (
                    <GraduateCard key={graduate._id} graduate={graduate} index={i} />
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Graduates;
