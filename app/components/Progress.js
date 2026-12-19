"use client";

import axios from "axios";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion"; // used in LeaderboardDialog
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import defaultDP from "@/assets/defaultDP.png";
import trophy from "@/assets/trophy.png";
import { toPng } from "html-to-image";
import { ArrowUpRight, CalendarDays, Download, ListOrdered, User } from "lucide-react";

export const pendingSessions = (sessions) =>
  sessions.filter((session) => session.status === "Upcoming").length;

export const sprintProgress = (sessions, mocks) => {
  const sessionCompleted = sessions.filter((s) => s.status === "Completed").length;
  const sessionProgress = sessions.length > 0 ? (sessionCompleted / sessions.length) * 70 : 0;
  const mockProgress = (mocks.length / 6) * 30;
  return sessionProgress + mockProgress;
};




export const LeaderboardDialog = ({ batchData }) => {
  const [open, setOpen] = useState(false);
  const [userScores, setUserScores] = useState([]);
  const [questions, setQuestions] = useState(0);
  const divRef = useRef(null);

  const downloadReport = useCallback(() => {
    if (!divRef.current) return;
    toPng(divRef.current, { cacheBust: true })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = "fintAML.png";
        link.href = dataUrl;
        link.click();
      })
      .catch((error) => toast.error(error?.message || "Unable to generate report"));
  }, []);

  useEffect(() => {
    if (!batchData) return;
    const users = (batchData.enrollments ?? []).map((enrollment) => ({
      ...enrollment,
      scores: (enrollment.mocks ?? []).reduce((acc, mock) => acc + (mock?.score || 0), 0),
    }));
    setQuestions(
      (batchData.mocks ?? []).reduce((acc, mock) => acc + (mock?.quiz?.reference?.length || 0), 0)
    );
    setUserScores([...users].sort((a, b) => b.scores - a.scores));
  }, [batchData]);

  const batchName = batchData?.title?.split("-")?.[1]?.trim() || batchData?.title || "Training Batch";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="group flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition-all hover:brightness-90 hover:shadow-glow">
          <ListOrdered size={14} />
          Leaderboard
          <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>
      </DialogTrigger>

      <DialogContent
        ref={divRef}
        className="max-h-[90vh] overflow-hidden border-white/10 bg-[#0B0D12] p-0 text-white sm:max-w-[680px]"
      >
        <div className="relative">
          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#D72D43] via-[#FF7A8A] to-transparent" />

          <div className="flex items-start justify-between gap-4 p-6 pr-14">
            <DialogHeader>
              <DialogTitle className="text-xl font-medium tracking-tight text-white">Leaderboard</DialogTitle>
              <DialogDescription className="text-sm text-white/40">
                {batchName} · {batchData.mocks?.length || 0} mocks · {questions} questions
              </DialogDescription>
            </DialogHeader>

            <button
              onClick={downloadReport}
              aria-label="Save leaderboard as image"
              className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white/60 outline-none transition hover:border-[#D72D43]/50 hover:text-white focus-visible:ring-2 focus-visible:ring-[#FF8794]"
            >
              <Download size={13} />
              Save
            </button>
          </div>

          <div className="max-h-[65vh] overflow-y-auto px-6 pb-6">
            <div className="space-y-2.5">
              {userScores.map((enrollment, index) => {
                const pct = questions > 0 ? (enrollment.scores * 100) / questions : 0;
                const top = index === 0;

                return (
                  <motion.div
                    key={enrollment._id}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(index * 0.05, 0.6), duration: 0.35 }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex w-7 justify-center">
                      {index < 3 ? (
                        <Image src={trophy} alt={`Rank ${index + 1}`} width={22} height={22} />
                      ) : (
                        <span className="text-xs text-white/35">{index + 1}</span>
                      )}
                    </div>

                    <div className={`relative flex-1 overflow-hidden rounded-2xl border p-4 ${top ? "border-[#D72D43]/50 bg-[#D72D43]/[0.08] shadow-[0_0_32px_-12px_rgba(215,45,67,0.6)]" : "border-white/[0.07] bg-white/[0.025]"}`}>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <Image
                            src={enrollment?.user?.imageURL || defaultDP}
                            alt={enrollment?.user?.name || "User"}
                            width={44}
                            height={44}
                            className="size-10 rounded-full border border-white/10 bg-white/5 object-cover object-top"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">{enrollment?.user?.name}</p>
                            <p className="mt-0.5 text-xs text-white/40">
                              {enrollment.mocks?.length ?? 0} mocks ·{" "}
                              <span className="text-[#FF8794]">{pct.toFixed(2)}%</span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-xl font-semibold tabular-nums text-white">{enrollment.scores}</p>
                          <p className="text-xs text-white/35">score</p>
                        </div>
                      </div>

                      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(pct, 100)}%` }}
                          transition={{ delay: 0.2 + Math.min(index * 0.05, 0.6), duration: 0.9, ease: "easeOut" }}
                          className="h-full rounded-full bg-gradient-to-r from-[#D72D43] to-[#FF7A8A]"
                        />
                      </div>

                      {!!enrollment.mocks?.length && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {enrollment.mocks.map((mock) => (
                            <span key={mock._id} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-xs text-white/50">
                              {mock?.score ?? 0}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Progress = ({ batchData, getBatch }) => {
  const fmt = (d) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

  const updateBatch = async (enrollmentStatus, access, type) => {
    try {
      const batchDetails =
        type === "access"
          ? { access, type }
          : { enrollmentStatus, type, courseId: batchData.course._id };
      await axios.put(`/api/batch/${batchData._id}`, batchDetails);
      getBatch();
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Unable to update batch");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {batchData.mentor?.name && (
        <span className="flex items-center gap-2 rounded-full border border-border bg-foreground/[0.04] px-3.5 py-1.5 text-xs text-muted-foreground">
          <User size={12} className="text-primary" />
          {batchData.mentor.name}
        </span>
      )}
      {batchData.startDate && (
        <span className="flex items-center gap-2 rounded-full border border-border bg-foreground/[0.04] px-3.5 py-1.5 text-xs text-muted-foreground">
          <CalendarDays size={12} className="text-primary" />
          {fmt(batchData.startDate)}
        </span>
      )}
      {batchData.endDate && (
        <span className="flex items-center gap-2 rounded-full border border-border bg-foreground/[0.04] px-3.5 py-1.5 text-xs text-muted-foreground">
          <CalendarDays size={12} className="text-primary" />
          {fmt(batchData.endDate)}
        </span>
      )}
      <button
        onClick={() => updateBatch(batchData.enrollmentStatus, !batchData.access, "access")}
        className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium outline-none transition-all ${
          batchData.access
            ? "border-primary/40 bg-primary/10 text-primary-soft"
            : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
        }`}
      >
        Access {batchData.access ? "on" : "off"}
      </button>
      <button
        onClick={() => updateBatch(!batchData.enrollmentStatus, batchData.access, "enrollmentStatus")}
        className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium outline-none transition-all ${
          batchData.enrollmentStatus
            ? "border-primary/40 bg-primary/10 text-primary-soft"
            : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
        }`}
      >
        Enrollment {batchData.enrollmentStatus ? "on" : "off"}
      </button>
    </div>
  );
};

export default Progress;
