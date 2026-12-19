"use client";

import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Loader2, Pencil, PlayCircle, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const LectureCard = ({ lecture, index, course, level = "user" }) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(lecture.title ?? "");
  const [recording, setRecording] = useState(lecture.recording ?? "");
  const [modules, setModules] = useState(lecture.modules ?? []);
  const [newModule, setNewModule] = useState("");
  const [saving, setSaving] = useState(false);

  const addModule = () => {
    const val = newModule.trim();
    if (!val) return;
    setModules(prev => [...prev, val]);
    setNewModule("");
  };

  const removeModule = (i) => setModules(prev => prev.filter((_, idx) => idx !== i));

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { data } = await axios.put(`/api/lecture/${lecture._id}`, {
        lectureDetails: { ...lecture, title, recording, modules },
      });
      toast.success(data.message);
      setOpen(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.04] sm:p-5"
    >
      {/* left bar */}
      <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
            <PlayCircle size={18} className="text-primary-soft" />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-primary-soft">Session {index + 1}</p>
            <p className="mt-1 truncate text-sm font-medium text-foreground/80 transition-colors duration-300 group-hover:text-foreground sm:text-base">
              {lecture.title}
            </p>
          </div>
        </div>

        {level === "admin" && <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary-soft focus-visible:ring-2 focus-visible:ring-ring">
              <Pencil size={14} />
            </button>
          </DialogTrigger>

          <DialogContent className="border-border bg-card text-foreground sm:max-w-[440px]">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />
            <DialogHeader>
              <DialogTitle>Session {index + 1}</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                {course?.id?.toUpperCase()} · {course?.title}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 border-border bg-foreground/[0.04] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/60 focus-visible:ring-primary/20"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Recording link</Label>
                <Input
                  value={recording}
                  onChange={(e) => setRecording(e.target.value)}
                  className="h-11 border-border bg-foreground/[0.04] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/60 focus-visible:ring-primary/20"
                />
              </div>

              {recording.length > 6 && (
                <iframe
                  className="w-full rounded-xl border border-border"
                  height="160"
                  src={recording}
                  title={title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Bulletins</Label>
                {modules.map((mod, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-lg border border-border bg-foreground/[0.03] px-3 py-2">
                    <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                    <span className="flex-1 text-sm text-foreground/80">{mod}</span>
                    <button
                      type="button"
                      onClick={() => removeModule(i)}
                      className="shrink-0 text-muted-foreground transition hover:text-destructive"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    value={newModule}
                    onChange={e => setNewModule(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addModule())}
                    placeholder="Add a bulletin…"
                    className="h-9 border-border bg-foreground/[0.04] text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/60 focus-visible:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={addModule}
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-foreground/[0.04] text-muted-foreground transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-white transition hover:brightness-90 disabled:opacity-60"
              >
                {saving && <Loader2 size={15} className="animate-spin" />}
                Update session
              </button>
            </form>
          </DialogContent>
        </Dialog>}
      </div>
    </motion.div>
  );
};

export default LectureCard;
