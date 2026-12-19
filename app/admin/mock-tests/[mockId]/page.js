"use client";

import axios from "axios";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { Button, ErrorState, Pill, Skeleton, ToggleChip } from "@/app/components/fints/index";
import { QuestionCard } from "@/app/components/QuestionCard";

const MockSkeleton = () => (
  <div className="mx-auto w-full max-w-[90rem] space-y-5" aria-busy="true">
    <Skeleton className="h-56 rounded-3xl" />
    {[0, 1, 2].map((i) => (
      <Skeleton key={i} className="h-64" />
    ))}
  </div>
);

const Page = () => {
  const [mock, setMock] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [showAnswers, setShowAnswers] = useState(true);

  const params = useSearchParams();
  const mockId = params.get("mockId");
  const pathname = usePathname();
  const router = useRouter();

  const getMock = useCallback(
    async (signal) => {
      setIsLoading(true);
      setFailed(false);
      try {
        const { data } = await axios.get(`/api/quiz/${mockId}`, { signal });
        setMock(data);
      } catch (error) {
        if (axios.isCancel(error)) return;
        setFailed(true);
        toast.error(error?.response?.data?.message || error?.message || "Unable to load mock test");
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [mockId]
  );

  useEffect(() => {
    if (!mockId) {
      setIsLoading(false);
      setFailed(true);
      return;
    }
    const controller = new AbortController();
    getMock(controller.signal);
    return () => controller.abort();
  }, [mockId, getMock]);

  if (isLoading) return <MockSkeleton />;

  if (failed || !mock) {
    return (
      <ErrorState
        title="Couldn't load this mock test"
        onRetry={mockId ? () => getMock() : undefined}
        action={<Button variant="secondary" onClick={() => router.back()}>Go back</Button>}
      />
    );
  }

  const setNumber = mock.title?.split("-")[0]?.[0] || "";
  const testName = mock.title?.split("-")[1] || "Mock Test";
  const questions = mock.reference || [];

  return (
    <div className="relative mx-auto w-full max-w-[90rem] text-foreground">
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
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-6 select-none text-[12rem] font-semibold leading-none tracking-tighter text-foreground/[0.04] sm:text-[16rem]"
        >
          {setNumber}
        </span>

        <div className="relative px-6 py-7 sm:px-8 sm:py-9 lg:px-10">
          <button
            type="button"
            onClick={() => router.back()}
            className="group mb-6 flex items-center gap-2 text-sm text-muted-foreground outline-none transition-colors hover:text-primary-soft focus-visible:text-primary-soft"
          >
            <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-0.5" />
            Back to mock tests
          </button>

          <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
            <div>
                  <Pill className="mb-5"><ClipboardCheck size={14} className="text-primary" /> Mock assessment</Pill>

              <h1 className="text-h1 text-foreground">
                Mock test{" "}
                <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">
                  preview.
                </span>
              </h1>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary-soft">
                  Set {setNumber}
                </span>
                <span className="rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">
                  {testName}
                </span>
                <span className="rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">
                  {questions.length} {questions.length === 1 ? "question" : "questions"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ToggleChip label="Show answers" checked={showAnswers} onChange={setShowAnswers} />

              <Button href={`${pathname}/edit?mockId=${mock._id}`} arrow>
                Edit assessment
              </Button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* jump bar */}
      {questions.length > 1 && (
        <nav
          aria-label="Jump to question"
          className="sticky top-2 z-20 mt-5 flex gap-1.5 overflow-x-auto rounded-full border border-border bg-card/80 p-1.5 backdrop-blur-xl [scrollbar-width:none]"
        >
          {questions.map((_, i) => (
            <a
              key={i}
              href={`#q-${i + 1}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-muted-foreground outline-none transition hover:bg-primary hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
            >
              {i + 1}
            </a>
          ))}
        </nav>
      )}

      {/* questions */}
      <div className="mt-6 space-y-5">
        {questions.map((data, index) => (
          <QuestionCard
            key={index}
            question={data}
            displayIndex={index + 1}
            optionState={(ind) => (showAnswers && data.options[ind]?.isCorrect ? "correct" : "neutral")}
          />
        ))}
      </div>
    </div>
  );
};

const Mock = () => (
  <Suspense fallback={<MockSkeleton />}>
    <Page />
  </Suspense>
);

export default Mock;
