"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ClipboardList,
  GraduationCap,
  Loader2,
  Settings2,
  Trash2,
} from "lucide-react";

import defaultDP from "@/assets/defaultDP.png";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DIALOG = "border-border bg-card text-foreground";
const PRIMARY = "bg-primary text-white hover:brightness-90";
const GHOST =
  "border-border bg-foreground/[0.03] text-muted-foreground hover:border-primary/40 hover:bg-primary/10 hover:text-foreground";
const SWITCH = "data-[state=checked]:bg-primary";

/* ── Section heading ──────────────────────────────────────────────── */
export const WorkspaceHeading = ({ eyebrow, title, count }) => (
  <div className="flex items-end justify-between gap-4">
    <div>
      <p className="text-sm text-primary-soft">{eyebrow}</p>
      <h2 className="mt-1 text-h3 text-foreground">{title}</h2>
    </div>
    <span className="rounded-full bg-foreground/[0.06] px-3 py-1 text-xs text-muted-foreground">{count}</span>
  </div>
);

/* ── Enrollment list row ──────────────────────────────────────────── */
export const EnrollmentRow = ({ enrollment, duplicate, removeDuplicates, onRemoveDuplicate, onDetails, index = 0 }) => {
  const profileDone = enrollment.user.isProfileComplete;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
      className={`group relative overflow-hidden rounded-2xl border p-4 transition-colors duration-300 sm:p-5 ${
        duplicate
          ? "border-primary/50 bg-primary/[0.08]"
          : "border-border bg-foreground/[0.025] hover:border-primary/30 hover:bg-foreground/[0.04]"
      }`}
    >
      {/* left status bar */}
      <span
        className={`absolute left-0 top-0 h-full w-0.5 transition-all duration-500 ${
          duplicate ? "bg-primary" : profileDone ? "bg-gradient-to-b from-primary to-transparent" : "bg-border"
        }`}
      />

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {/* avatar tile — matches SessionCard size-11 rounded-xl */}
          <div className={`relative shrink-0 size-11 rounded-xl border overflow-hidden transition-all duration-500 ${
            profileDone ? "border-primary/40 shadow-glow-sm" : "border-border"
          }`}>
            <Image
              className="size-full object-cover object-top"
              src={enrollment?.user?.imageURL || defaultDP}
              alt={enrollment.user.name}
              width={44}
              height={44}
            />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-primary-soft">{enrollment.user.email}</p>
            <p className="mt-1 truncate text-sm font-medium text-foreground/80 transition-colors duration-300 group-hover:text-foreground sm:text-base">
              {enrollment.user.name}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* access status pill — matches SessionCard user-level pill */}
          <span
            className={`hidden items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium sm:flex ${
              enrollment.access
                ? "border-primary/30 bg-primary/10 text-primary-soft"
                : "border-border bg-foreground/[0.03] text-muted-foreground"
            }`}
          >
            <span className={`size-1.5 rounded-full ${enrollment.access ? "bg-primary shadow-glow-sm" : "bg-foreground/25"}`} />
            {enrollment.access ? "Access" : "Locked"}
          </span>

          {removeDuplicates ? (
            <button
              onClick={() => onRemoveDuplicate(enrollment)}
              aria-label="Remove duplicate"
              className="flex size-9 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 text-primary-soft outline-none transition hover:bg-primary hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trash2 size={15} />
            </button>
          ) : (
            <button
              onClick={onDetails}
              aria-label="Open details"
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary-soft focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

/* ── Profile detail row (inside enrollment dialog) ────────────────── */
export const ProfileRow = ({ label, value }) => (
  <div className="flex items-center justify-between gap-5 border-b border-border/50 py-3 last:border-0">
    <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
    <span className="truncate text-right text-xs text-foreground/75">{value || "—"}</span>
  </div>
);

/* ── Access/profile status toggle ─────────────────────────────────── */
export const StatusToggle = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between rounded-xl border border-border bg-foreground/[0.03] p-3.5">
    <Label className="text-xs text-muted-foreground">{label}</Label>
    <Switch checked={!!checked} onCheckedChange={onChange} className={SWITCH} />
  </div>
);

/* ── Mocks assigned to an enrollment ──────────────────────────────── */
export const MockDialog = ({ enrollment, onDuplicate }) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="outline" className={`h-10 text-xs ${GHOST}`}>
        <ClipboardList size={14} className="mr-2" />
        Mocks
      </Button>
    </DialogTrigger>

    <DialogContent className={`sm:max-w-[425px] ${DIALOG}`}>
      <DialogHeader>
        <DialogTitle>{enrollment.user.name}</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          {enrollment.mocks.length} mocks assigned
        </DialogDescription>
      </DialogHeader>

      {enrollment.mocks.length > 0 ? (
        <div className="space-y-2">
          {enrollment.mocks.map((mock, index) => {
            const duplicate =
              index > 0 &&
              enrollment.mocks[index].quiz.id === enrollment.mocks[index - 1].quiz.id;
            return (
              <div
                key={mock._id}
                className={`flex items-center justify-between rounded-lg border p-3 ${
                  duplicate ? "border-primary/40 bg-primary/10" : "border-border bg-foreground/[0.03]"
                }`}
              >
                <span className="text-xs text-muted-foreground">Mock {index + 1}</span>
                {duplicate && (
                  <button
                    aria-label="Remove duplicate mock"
                    onClick={() =>
                      onDuplicate(
                        enrollment.batch._id,
                        enrollment._id,
                        mock.quiz.id,
                        mock._id,
                        "duplicateMocks"
                      )
                    }
                    className="flex size-7 items-center justify-center rounded-md bg-primary/20 text-primary-soft transition hover:bg-primary hover:text-white"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="border-t border-border pt-4 text-xs text-muted-foreground">No mocks assigned</p>
      )}
    </DialogContent>
  </Dialog>
);

/* ── Assign to a graduation batch ─────────────────────────────────── */
export const GraduationDialog = ({
  enrollment,
  graduationBatches,
  graduationBatch,
  setGraduationBatch,
  isLoading,
  onUpdate,
}) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button className={`h-10 text-xs ${PRIMARY}`}>
        <GraduationCap size={14} className="mr-2" />
        Graduation
      </Button>
    </DialogTrigger>

    <DialogContent className={`sm:max-w-[425px] ${DIALOG}`}>
      <DialogHeader>
        <DialogTitle>Graduation</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          Graduate {enrollment.user.name}
        </DialogDescription>
      </DialogHeader>

      <div className="py-4">
        <Select value={graduationBatch} onValueChange={setGraduationBatch}>
          <SelectTrigger className="h-11 border-border bg-foreground/[0.04] text-sm text-foreground/80 focus:ring-primary/40">
            <SelectValue placeholder="Choose graduation batch" />
          </SelectTrigger>
          <SelectContent className="border-border bg-card text-foreground">
            {graduationBatches.map((b) => (
              <SelectItem
                key={b._id}
                value={b._id}
                className="focus:bg-primary/15 focus:text-foreground"
              >
                {b.course.id.toUpperCase()} — {b.month} {b.year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DialogFooter>
        <Button
          disabled={isLoading}
          onClick={() => onUpdate(enrollment._id)}
          className={`w-full ${PRIMARY}`}
        >
          {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Update graduation"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

/* ── Mock test row with inline settings dialog ────────────────────── */
export const MockRow = ({ mock, assigned, batch, checkBatchIndex, updateMock, router, pathname, index = 0 }) => {
  const entry = batch.mocks?.find(m => m.id === mock.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.04] sm:p-5"
    >
      {/* left status bar */}
      <span
        className={`absolute left-0 top-0 h-full w-0.5 transition-all duration-500 ${
          assigned ? "bg-gradient-to-b from-primary to-transparent" : "bg-border"
        }`}
      />

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {/* icon tile — matches SessionCard size-11 rounded-xl */}
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-500 ${
              assigned ? "border-primary bg-primary shadow-glow" : "border-border bg-foreground/[0.04]"
            }`}
          >
            <ClipboardList size={18} className={assigned ? "text-white" : "text-muted-foreground"} />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-primary-soft">Mock set {mock.id}</p>
            <p className="mt-1 truncate text-sm font-medium text-foreground/80 transition-colors duration-300 group-hover:text-foreground sm:text-base">
              Assessment configuration
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* status pill — matches SessionCard user-level pill */}
          <span
            className={`hidden items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium sm:flex ${
              assigned
                ? "border-primary/30 bg-primary/10 text-primary-soft"
                : "border-border bg-foreground/[0.03] text-muted-foreground"
            }`}
          >
            <span className={`size-1.5 rounded-full ${assigned ? "bg-primary shadow-glow-sm" : "bg-foreground/25"}`} />
            {assigned ? "Assigned" : "Available"}
          </span>

          <Dialog>
            <DialogTrigger asChild>
              <button className="flex size-9 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary-soft focus-visible:ring-2 focus-visible:ring-ring">
                <Settings2 size={15} />
              </button>
            </DialogTrigger>

            <DialogContent className={`sm:max-w-[425px] ${DIALOG}`}>
              <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />

              <DialogHeader>
                <DialogTitle>Mock {mock.id}</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {assigned ? "Currently assigned to this batch" : "Available for assignment"}
                </DialogDescription>
              </DialogHeader>

              {assigned && (
                <div className="space-y-3 py-2">
                  <div className="flex items-center justify-between rounded-xl border border-border bg-foreground/[0.03] p-4">
                    <div>
                      <p className="text-sm text-foreground/80">Unlocked</p>
                      <p className="mt-1 text-xs text-muted-foreground">Allow students to access this mock</p>
                    </div>
                    <Switch
                      className={SWITCH}
                      checked={entry?.status === "Unlocked"}
                      onCheckedChange={() =>
                        updateMock(mock, mock.id, entry?.status === "Locked" ? "Unlocked" : "Locked", "retake")
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-border bg-foreground/[0.03] p-4">
                    <div>
                      <p className="text-sm text-foreground/80">Retake</p>
                      <p className="mt-1 text-xs text-muted-foreground">Allow students to retake this mock</p>
                    </div>
                    <Switch
                      className={SWITCH}
                      checked={!!entry?.allowRetake}
                      onCheckedChange={() =>
                        updateMock(mock, mock.id, null, "allowRetake", null, entry?._id?.toString(), !entry?.allowRetake)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-border bg-foreground/[0.03] p-4">
                    <div>
                      <p className="text-sm text-foreground/80">Hide</p>
                      <p className="mt-1 text-xs text-muted-foreground">Hide this mock from students</p>
                    </div>
                    <Switch
                      className={SWITCH}
                      checked={!!entry?.hide}
                      onCheckedChange={() =>
                        updateMock(mock, mock.id, entry?.status, "visibility", entry?.hide)
                      }
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {assigned ? (
                  <Button
                    className={`h-10 flex-1 text-xs ${PRIMARY}`}
                    onClick={() => router.push(`${pathname}/mock-report?mock=${mock.id}`)}
                  >
                    Open report
                    <ArrowUpRight size={14} className="ml-1.5" />
                  </Button>
                ) : (
                  <Button
                    className={`h-10 w-full text-xs ${PRIMARY}`}
                    onClick={() => updateMock(mock, mock.id, "Locked", "assign")}
                  >
                    Assign mock
                  </Button>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </motion.div>
  );
};
