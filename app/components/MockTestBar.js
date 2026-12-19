"use client";

import { useCallback, useRef } from "react";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { FormatDate } from "@/utility/FormatDate";
import { ProgressRing } from "@/app/components/fints/index";

const MockTestBar = ({ mockData, correctAnswers }) => {
    const divRef = useRef(null);
    const total = mockData.answers.length;
    const correct = correctAnswers.length;
    const incorrect = total - correct;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    const downloadReport = useCallback(() => {
        if (!divRef.current) return;
        toPng(divRef.current, { cacheBust: true, pixelRatio: 2 })
            .then((dataUrl) => {
                const link = document.createElement("a");
                link.download = "fintsaml-report.png";
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => toast.error(err?.message || "Failed to download"));
    }, []);

    return (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {/* score section */}
            <div className="p-4">
                <div className="flex items-center gap-4">
                    <ProgressRing value={pct} label="correct" size={64} />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">{mockData.enrollment.user.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground/70">
                            {mockData.enrollment.batch.title.split("-")[0].trim()} · Set {mockData.quiz.title.split("-")[0][0]}
                        </p>
                        <p className="text-[0.65rem] text-muted-foreground/50">{FormatDate(mockData.updatedAt)}</p>
                    </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {[
                        { label: "Correct",   value: correct,   cls: "border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-400" },
                        { label: "Incorrect", value: incorrect, cls: "border-red-500/30 bg-red-500/[0.08] text-red-400" },
                        { label: "Total",     value: total,     cls: "border-border bg-foreground/[0.03] text-muted-foreground" },
                    ].map(({ label, value, cls }) => (
                        <div key={label} className={`flex flex-col items-center rounded-lg border py-2 ${cls}`}>
                            <span className="text-sm font-semibold tabular-nums leading-tight">{value}</span>
                            <span className="text-[0.6rem] leading-tight opacity-75">{label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* exportable report — kept with concrete colors for toPng */}
            <div className="hidden">
                <div
                    ref={divRef}
                    style={{ background: "radial-gradient(164.75% 100% at 50% 0, #1e293b 0, #0f172a 60%)", padding: 24, width: 360 }}
                >
                    <p style={{ color: "#fff", fontWeight: 600, fontSize: 14, textAlign: "center" }}>Mock Report</p>
                    <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, textAlign: "center", marginTop: 2 }}>
                        {mockData.enrollment.batch.title} · Set {mockData.quiz.title.split("-")[0][0]}
                    </p>
                    <p style={{ color: "#fff", fontSize: 40, fontWeight: 700, textAlign: "center", marginTop: 16 }}>{pct}%</p>
                    <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, textAlign: "center" }}>correct</p>
                    <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 16 }}>
                        {[["Correct", correct, "#22c55e"], ["Incorrect", incorrect, "#ef4444"], ["Total", total, "#3b82f6"]].map(([l, v, c]) => (
                            <div key={l} style={{ textAlign: "center" }}>
                                <span style={{ background: c, color: "#fff", borderRadius: 99, padding: "2px 10px", fontSize: 11 }}>{v}</span>
                                <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 10, marginTop: 3 }}>{l}</p>
                            </div>
                        ))}
                    </div>
                    <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, textAlign: "center", marginTop: 12 }}>
                        {mockData.enrollment.user.name} · {FormatDate(mockData.updatedAt)}
                    </p>
                </div>
            </div>

            <button
                onClick={downloadReport}
                className="flex w-full items-center justify-center gap-2 border-t border-border py-2.5 text-xs text-muted-foreground transition hover:bg-foreground/[0.03] hover:text-foreground"
            >
                <Download size={12} />
                Download report
            </button>
        </div>
    );
};

export default MockTestBar;
