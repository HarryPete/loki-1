"use client";

import { motion } from "framer-motion";
import { Bookmark, Check, X } from "lucide-react";

/**
 * Shared question card used by:
 *   - admin/mock-tests/[mockId]/page.js  (preview, optionState returns 'correct' | 'neutral')
 *   - (user)/review-mock-test/page.js   (review,  optionState returns all five states)
 *
 * optionState(optionIndex: number) => 'correct' | 'missed' | 'wrong' | 'flagged' | 'neutral'
 * Default: all neutral (plain display, no answer highlighting).
 */

const OPTION_STYLES = {
    correct:  "border-emerald-400/40 bg-emerald-400/[0.08]",
    missed:   "border-emerald-400/25 bg-emerald-400/[0.03]",
    wrong:    "border-red-500/40 bg-red-500/[0.07]",
    flagged:  "border-amber-400/30 bg-amber-400/[0.04]",
    neutral:  "border-border bg-foreground/[0.02] hover:border-foreground/15",
};

const LABEL_STYLES = {
    correct:  "border-emerald-400/50 bg-emerald-400/20 text-emerald-300",
    missed:   "border-emerald-400/30 bg-emerald-400/10 text-emerald-400/60",
    wrong:    "border-red-500/40 bg-red-500/15 text-red-400",
    flagged:  "border-amber-400/30 bg-amber-400/10 text-amber-400",
    neutral:  "border-border bg-foreground/[0.03] text-muted-foreground",
};

const TEXT_STYLES = {
    correct:  "text-foreground/90",
    missed:   "text-muted-foreground",
    wrong:    "text-foreground/70",
    flagged:  "text-muted-foreground",
    neutral:  "text-muted-foreground",
};

const BADGE = {
    correct: <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-medium text-emerald-300"><Check size={11} strokeWidth={2.5} />Correct</span>,
    missed:  <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-400/[0.08] px-2.5 py-1 text-xs text-emerald-400/60">Missed</span>,
    wrong:   <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400"><X size={11} strokeWidth={2.5} />Wrong</span>,
    flagged: null,
    neutral: null,
};

export const QuestionCard = ({
    question,
    displayIndex,
    optionState = () => "neutral",
    isFlagged = false,
    className = "",
}) => (
    <motion.article
        id={`q-${displayIndex}`}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className={`group relative scroll-mt-20 overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] transition-colors duration-300 hover:border-primary/25 ${className}`}
    >
        <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />

        <div className="p-5 sm:p-7">
            {isFlagged && (
                <span className="float-right ml-3 flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[0.65rem] text-amber-400">
                    <Bookmark size={10} />
                    Flagged
                </span>
            )}

            <div className="flex items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-sm font-semibold tabular-nums text-primary-soft">
                    {displayIndex}
                </span>
                <h2 className="min-w-0 flex-1 pt-1.5 text-base font-medium leading-7 text-foreground/90">
                    {question.question}
                </h2>
            </div>

            {question.extendedQuestion?.length > 0 && (
                <div className="mt-5 rounded-xl border border-border bg-foreground/[0.02] p-4 sm:ml-14">
                    <p className="mb-2 text-xs text-primary-soft">Additional context</p>
                    <ol className="space-y-1.5">
                        {question.extendedQuestion.map((sentence, i) => (
                            <li key={i} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                                <span className="shrink-0 text-primary">{i + 1}.</span>
                                <p>{sentence}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            )}

            <div className="mt-5 space-y-2 sm:ml-14">
                {question.options.map((opt, ind) => {
                    const state = optionState(ind);
                    return (
                        <div
                            key={ind}
                            className={`flex items-center gap-3 rounded-xl border p-3 transition-colors duration-200 ${OPTION_STYLES[state]}`}
                        >
                            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-xs font-medium ${LABEL_STYLES[state]}`}>
                                {String.fromCharCode(65 + ind)}
                            </span>
                            <p className={`min-w-0 flex-1 text-sm leading-6 ${TEXT_STYLES[state]}`}>
                                {opt.option}
                            </p>
                            {BADGE[state] && (
                                <motion.span
                                    initial={{ scale: 0.7, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.05 * ind }}
                                >
                                    {BADGE[state]}
                                </motion.span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    </motion.article>
);
