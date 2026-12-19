"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { IoLocationSharp } from "react-icons/io5";
import { ArrowLeftRight, ScanSearch, UserCheck, Gauge } from "lucide-react";
import { TransactionScene } from "./TransactionScene";
import { SanctionsScene } from "./SanctionsScene";
import { KycScene } from "./KycScene";
import { RiskScene } from "./RiskScene";

const scenes = [
  { id: "txn",  tab: "Transactions", icon: ArrowLeftRight, status: "Structuring flagged", Scene: TransactionScene },
  { id: "sanc", tab: "Sanctions",    icon: ScanSearch,     status: "Match found",         Scene: SanctionsScene },
  { id: "kyc",  tab: "KYC",          icon: UserCheck,      status: "PEP detected",        Scene: KycScene },
  { id: "risk", tab: "Risk score",   icon: Gauge,          status: "High risk",           Scene: RiskScene },
];

const CYCLE = 8;

export const SimulationConsole = () => {
  const reduce = useReducedMotion();
  const loop = reduce ? {} : { repeat: Infinity };
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const { Scene, status } = scenes[active];

  useEffect(() => {
    if (!auto || reduce) return;
    const id = setTimeout(() => setActive((i) => (i + 1) % scenes.length), CYCLE * 1000);
    return () => clearTimeout(id);
  }, [auto, active, reduce]);

  return (
    <div className="relative w-full max-w-xl">
      <div className="absolute -inset-8 -z-10 rounded-full bg-primary/[0.12] blur-3xl" />

      <div className="overflow-hidden rounded-2xl border border-border bg-foreground/[0.035] shadow-elevated backdrop-blur-xl">
        {/* tabs */}
        <div role="tablist" className="flex border-b border-border">
          {scenes.map((s, i) => {
            const Icon = s.icon;
            const on = i === active;
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={on}
                onClick={() => { setAuto(false); setActive(i); }}
                className={`relative flex flex-1 items-center justify-center gap-2 px-2 py-3.5 text-xs font-medium outline-none transition-colors focus-visible:bg-foreground/[0.05] sm:text-sm ${
                  on ? "text-foreground" : "text-muted-foreground hover:text-foreground/70"
                }`}
              >
                <Icon size={15} className={on ? "text-primary" : ""} />
                <span className="hidden sm:inline">{s.tab}</span>
                {on && (
                  <motion.span
                    key={`${active}-${auto}`}
                    initial={{ width: auto && !reduce ? "0%" : "100%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: auto && !reduce ? CYCLE : 0.3, ease: "linear" }}
                    className="absolute bottom-0 left-0 h-0.5 bg-primary"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* stage */}
        <div className="relative h-[19rem] p-4 sm:h-[21rem] sm:p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={scenes[active].id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              <Scene loop={loop} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* footer */}
        <div className="flex items-center justify-between border-t border-border px-4 py-3 sm:px-5">
          <span className="text-xs text-muted-foreground">Live simulation</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={status}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ delay: 0.15, duration: 0.25 }}
              className="flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary-soft"
            >
              <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
              {status}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <IoLocationSharp className="text-base text-primary" />
        <p className="text-xs text-muted-foreground">
          Now based in <span className="font-medium text-foreground/65">Sharjah, UAE</span>
        </p>
      </div>
    </div>
  );
};
