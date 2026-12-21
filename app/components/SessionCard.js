"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const SessionCard = ({ session, index, updateSessionStatus, level }) => {
  const isCompleted = session.status === "Completed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.04] sm:p-5"
    >
      <span
        className={`absolute left-0 top-0 h-full w-0.5 transition-all duration-500 ${
          isCompleted ? "bg-gradient-to-b from-primary to-transparent" : "bg-border"
        }`}
      />

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div
            className={`relative flex size-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-500 ${
              isCompleted
                ? "border-primary bg-primary shadow-glow"
                : "border-border bg-foreground/[0.04]"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isCompleted ? (
                <motion.span
                  key="done"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                >
                  <Check size={18} className="text-white" strokeWidth={2.5} />
                </motion.span>
              ) : (
                <motion.span
                  key="num"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  className="text-sm font-semibold tabular-nums text-muted-foreground"
                >
                  {index + 1}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="min-w-0">
            <p className="text-xs text-primary-soft">Session {index + 1}</p>
            <p className="mt-1 truncate text-sm font-medium text-foreground/80 transition-colors duration-300 group-hover:text-foreground sm:text-base">
              {session?.lecture?.title || "Untitled session"}
            </p>
            {session?.lecture?._id && (
              <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground/50">
                {session.lecture._id}
              </p>
            )}
          </div>
        </div>

        {level === "admin" ? (
          <div className="flex shrink-0 items-center gap-3 rounded-full border border-border bg-foreground/[0.03] py-1.5 pl-4 pr-2">
            <Label className={`hidden text-sm sm:block ${isCompleted ? "text-primary-soft" : "text-muted-foreground"}`}>
              {isCompleted ? "Completed" : "Upcoming"}
            </Label>
            <Switch
              checked={isCompleted}
              onCheckedChange={() => updateSessionStatus(session._id, session.status)}
              aria-label={`Mark session ${index + 1} as ${isCompleted ? "upcoming" : "completed"}`}
              className="data-[state=checked]:bg-primary"
            />
          </div>
        ) : (
          <span
            className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
              isCompleted
                ? "border-primary/30 bg-primary/10 text-primary-soft"
                : "border-border bg-foreground/[0.03] text-muted-foreground"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                isCompleted ? "bg-primary shadow-glow-sm" : "bg-foreground/25"
              }`}
            />
            {session.status}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default SessionCard;
