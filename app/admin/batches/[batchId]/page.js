"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardList,
  Globe,
  GraduationCap,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";

import ProgressDetails, { LeaderboardDialog } from "@/app/components/Progress";
import SessionCard from "@/app/components/SessionCard";
import ProfileDetails from "@/app/components/ProfileDetails";
import UpdateDisplayPicture from "@/app/components/UpdateDisplayPicture";
import { EmptyState, PageHero, SegmentedTabs, Skeleton } from "@/app/components/fints/index";

import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

import { FormatDate } from "@/utility/FormatDate";

import {
  EnrollmentRow,
  ProfileRow,
  StatusToggle,
  MockDialog,
  GraduationDialog,
  MockRow,
} from "./components";

export const completedSessions = (sessions, type = "") => {
  if (!sessions?.length) return 0;
  const completed = sessions.filter((s) => s.status === "Completed").length;
  if (type === "count") return completed;
  return (completed / sessions.length) * 100;
};

export const completedProfiles = (enrollments) => {
  if (!enrollments?.length) return 0;
  return enrollments.filter((e) => e.user.isProfileComplete).length;
};

const errMsg = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const Batch = () => {
  const { batchId } = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const { update } = useSession();

  const [batch, setBatch] = useState(null);
  const [graduationBatches, setGraduationBatches] = useState([]);
  const [graduationBatch, setGraduationBatch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isButtonLoading, setIsButtonLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("sessions");
  const [duplicates, setDuplicates] = useState([]);
  const [removeDuplicates, setRemoveDuplicates] = useState(false);

  const [editInfo, setEditInfo] = useState(false);
  const [editDP, setEditDP] = useState(false);
  const [openUserId, setOpenUserId] = useState(null);

  const [assignedMocks, setAssignedMocks] = useState([]);
  const [searchInput, setSearchInput] = useState("");

  const [addSessionOpen, setAddSessionOpen] = useState(false);
  const [sessionLectureId, setSessionLectureId] = useState("");
  const [isCreatingSession, setIsCreatingSession] = useState(false);

  const [homepageDesc, setHomepageDesc] = useState("");
  const [isSavingHomepage, setIsSavingHomepage] = useState(false);

  const enrollments = batch?.enrollments ?? [];

  const getGraduationBatches = async () => {
    try {
      const { data } = await axios.get("/api/graduates");
      setGraduationBatches(data || []);
    } catch (error) {
      toast.error(errMsg(error, "Unable to load graduation batches"));
    }
  };

  const getBatch = async () => {
    try {
      const { data } = await axios.get(`/api/batch/${batchId}`);
      setBatch(data);
      setAssignedMocks((data.mocks || []).map((m) => m.id));
      setHomepageDesc(data.description || "");
      await getGraduationBatches();
    } catch (error) {
      toast.error(errMsg(error, "Unable to load batch"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getBatch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  const updateSessionStatus = async (sessionId, status) => {
    try {
      const updatedStatus = status === "Upcoming" ? "Completed" : "Upcoming";
      await axios.put(`/api/session/${sessionId}`, { status: updatedStatus });
      toast.success(`Session updated to ${updatedStatus}`);
      getBatch();
    } catch (error) {
      toast.error(error?.message || "Unable to update session");
    }
  };

  const updateProfileStatus = async (userId, status) => {
    try {
      const { data } = await axios.put(`/api/user/${userId}`, { isProfileComplete: status });
      toast.success(data.message);
      getBatch();
    } catch (error) {
      toast.error(error?.message || "Unable to update profile");
    }
  };

  const updateAccessStatus = async (enrollmentId, status) => {
    try {
      const { data } = await axios.put(`/api/enrollment/access/${enrollmentId}`, { access: status });
      toast.success(data.message);
      getBatch();
    } catch (error) {
      toast.error(error?.message || "Unable to update access");
    }
  };

  const findDuplicates = () => {
    const counts = {};
    enrollments.forEach((e) => {
      counts[e.user._id] = (counts[e.user._id] || 0) + 1;
    });
    setDuplicates(Object.keys(counts).filter((id) => counts[id] > 1));
  };

  const handleDuplicates = async (enrollment) => {
    try {
      const { data } = await axios.put(`/api/enrollment/${enrollment.user._id}`, {
        batchId: batch._id,
        enrollmentId: enrollment._id,
        type: "duplicates",
      });
      toast.success(data.message);
      setRemoveDuplicates(false);
      getBatch();
    } catch (error) {
      toast.error(error?.message || "Unable to remove duplicate");
    }
  };

  const updateGraduation = async (enrollmentId) => {
    if (!graduationBatch) {
      toast.error("Graduation batch is required");
      return;
    }
    try {
      setIsButtonLoading(true);
      const { data } = await axios.put(`/api/graduates/${graduationBatch}`, { enrollmentId });
      toast.success(data.message);
      setOpenUserId(null);
      getBatch();
    } catch (error) {
      toast.error(error?.message || "Unable to update graduation");
    } finally {
      setIsButtonLoading(false);
    }
  };

  const updateMock = async (mock, id, status = "", type, visibility, mockId, allowRetake) => {
    try {
      setIsUpdating(true);
      const { data } = await axios.put(`/api/batch/${batch._id}`, {
        mock: { quiz: mock._id, id },
        id,
        status,
        type,
        visibility,
        mockId,
        allowRetake,
      });
      toast.success(data.message);
      await getBatch();
    } catch (error) {
      toast.error(error?.message || "Unable to update mock");
    } finally {
      setIsUpdating(false);
    }
  };

  const updateHomepage = async (patch) => {
    try {
      setIsSavingHomepage(true);
      await axios.put(`/api/batch/${batch._id}`, { type: "homepage", ...patch });
      toast.success("Homepage settings saved");
      await getBatch();
    } catch (error) {
      toast.error(errMsg(error, "Unable to update homepage settings"));
    } finally {
      setIsSavingHomepage(false);
    }
  };

  const createSession = async () => {
    if (!sessionLectureId) { toast.error("Select a lecture"); return; }
    try {
      setIsCreatingSession(true);
      const sessionNumber = (batch.sessions?.length ?? 0) + 1;
      await axios.post("/api/session", { batchId: batch._id, lectureId: sessionLectureId, sessionNumber });
      toast.success("Session added");
      setAddSessionOpen(false);
      setSessionLectureId("");
      await getBatch();
    } catch (error) {
      toast.error(errMsg(error, "Unable to create session"));
    } finally {
      setIsCreatingSession(false);
    }
  };

  const checkBatchIndex = (id) => assignedMocks.findIndex((m) => m === id);

  const handleDuplicateMocks = async (currentBatchId, enrollmentId, setId, mockId, type) => {
    try {
      const { data } = await axios.put(`/api/enrollment/${enrollmentId}`, {
        batchId: currentBatchId,
        enrollmentId,
        setId,
        mockId,
        type,
      });
      toast.success(data.message);
      getBatch();
    } catch (error) {
      toast.error(error?.message || "Unable to update mock");
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter(
      (e) =>
        (e?.user?.name?.toLowerCase() || "").includes(q) ||
        (e?.user?.email?.toLowerCase() || "").includes(q)
    );
  }, [enrollments, searchInput]);

  const selectedEnrollment = enrollments.find((e) => e.user._id === openUserId);

  const sessionProgress = completedSessions(batch?.sessions);
  const profileCompleted = completedProfiles(batch?.enrollments);
  const profileProgress = enrollments.length ? (profileCompleted / enrollments.length) * 100 : 0;
  const mockProgress = batch?.course?.mocks?.length
    ? ((batch?.mocks?.length || 0) / batch.course.mocks.length) * 100
    : 0;

  const tabs = useMemo(
    () => [
      { id: "sessions", label: "Sessions", count: completedSessions(batch?.sessions, "count"), total: batch?.sessions?.length || 0, progress: sessionProgress, icon: Video },
      { id: "enrollments", label: "Enrollments", count: profileCompleted, total: enrollments.length, progress: profileProgress, icon: Users },
      { id: "mocks", label: "Mocks", count: batch?.mocks?.length || 0, total: batch?.course?.mocks?.length || 0, progress: mockProgress, icon: ClipboardList },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [batch, sessionProgress, profileCompleted, profileProgress, mockProgress]
  );

  if (isLoading) return (
    <div className="space-y-4">
      <Skeleton className="h-44 rounded-3xl" />
      <Skeleton className="h-24 rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
      </div>
    </div>
  );
  if (!batch) return null;

  const batchNumber = batch.title?.split("-")?.[1]?.trim() || batch.title;

  return (
    <div className="relative mx-auto text-foreground">
      <PageHero
        pill={`${batch.course?.id?.toUpperCase()} · Batch workspace`}
        title={batchNumber}
        highlight="."
        description="Manage sessions, student profiles and assessments for this batch."
        action={<LeaderboardDialog batchData={batch} />}
      />

      {/* progress */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="mt-4 mb-6"
      >
        <ProgressDetails batchData={batch} getBatch={getBatch} />
      </motion.section>

      {/* homepage panel */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-6 rounded-2xl border border-border bg-foreground/[0.025] p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe size={15} className="text-primary-soft" />
            <p className="text-sm font-medium text-foreground">Homepage</p>
          </div>
          <button
            onClick={() => updateHomepage({ showOnHomepage: !batch.showOnHomepage })}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
              batch.showOnHomepage
                ? "border-primary/50 bg-primary/15 text-primary-soft"
                : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
            }`}
          >
            <span className={`size-1.5 rounded-full ${batch.showOnHomepage ? "bg-primary" : "bg-muted-foreground/40"}`} />
            {batch.showOnHomepage ? "Visible on homepage" : "Hidden from homepage"}
          </button>
        </div>

        {batch.showOnHomepage && (
          <div className="grid gap-4 sm:grid-cols-2">
            {/* status */}
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">Status label</p>
              <div className="flex flex-wrap gap-2">
                {["Upcoming", "Ongoing", "Completed"].map((s) => (
                  <button
                    key={s}
                    onClick={() => updateHomepage({ status: s })}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                      batch.status === s
                        ? "border-primary/50 bg-primary/15 text-primary-soft"
                        : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* featured */}
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">Featured</p>
              <button
                onClick={() => updateHomepage({ featured: !batch.featured })}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                  batch.featured
                    ? "border-primary/50 bg-primary/15 text-primary-soft"
                    : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                }`}
              >
                <Sparkles size={12} />
                {batch.featured ? "Recommended (on)" : "Mark as Recommended"}
              </button>
              <p className="text-[11px] text-muted-foreground/50">Elevated card with "Recommended" badge.</p>
            </div>
          </div>
        )}

        {/* description */}
        <div className="mt-4 space-y-1.5">
          <p className="text-xs text-muted-foreground">Homepage description</p>
          <Textarea
            value={homepageDesc}
            onChange={(e) => setHomepageDesc(e.target.value)}
            placeholder="Short description shown on the homepage batch card…"
            className="min-h-[72px] resize-none rounded-xl border-border bg-foreground/[0.03] text-sm text-foreground placeholder:text-muted-foreground/40"
          />
          <div className="flex justify-end">
            <button
              onClick={() => updateHomepage({ description: homepageDesc })}
              disabled={isSavingHomepage}
              className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary-soft disabled:opacity-50 hover:bg-primary/20"
            >
              {isSavingHomepage ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </motion.section>

      {/* tabs */}
      <section className="mb-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <SegmentedTabs
            ariaLabel="Batch sections"
            value={activeTab}
            onChange={setActiveTab}
            items={tabs.map((t) => ({
              value: t.id,
              label: t.label,
              icon: t.icon,
              count: `${t.count}/${t.total}`,
              progress: t.progress,
            }))}
            className="w-full md:w-auto"
          />

          {activeTab === "enrollments" && (
            <button
              onClick={() => {
                if (!removeDuplicates) {
                  setRemoveDuplicates(true);
                  findDuplicates();
                } else setRemoveDuplicates(false);
              }}
              className={`flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring ${
                removeDuplicates
                  ? "border-primary/50 bg-primary/15 text-primary-soft"
                  : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
              }`}
            >
              {removeDuplicates ? <X size={12} /> : <ShieldCheck size={12} />}
              {removeDuplicates ? "Exit duplicates" : "Find duplicates"}
            </button>
          )}
        </div>
      </section>

      {/* tab content */}
      <main className={isUpdating ? "pointer-events-none opacity-60 transition-opacity" : "transition-opacity"}>
        <AnimatePresence mode="wait">
          {activeTab === "sessions" && (
            <motion.div key="sessions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              {/* <div className="flex justify-end">
                <button
                  onClick={() => setAddSessionOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-medium text-primary-soft transition-all hover:bg-primary/20"
                >
                  <Plus size={14} />
                  Add Session
                </button>
              </div> */}

              {batch.sessions?.length ? (
                <div className="space-y-4">
                  {batch.sessions.map((session, index) => (
                    <SessionCard key={session._id} level="admin" session={session} index={index} updateSessionStatus={updateSessionStatus} />
                  ))}
                </div>
              ) : (
                <EmptyState icon={Video} title="No sessions" description="No sessions have been added to this batch yet." />
              )}
            </motion.div>
          )}

          {activeTab === "enrollments" && (
            <motion.div key="enrollments" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">

              <div className="relative max-w-2xl">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by name or email"
                  className="h-12 rounded-xl border-border bg-foreground/[0.03] pl-11 pr-20 text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/60 focus-visible:ring-primary/20"
                />
                {searchInput && (
                  <button onClick={() => setSearchInput("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground">
                    Clear
                  </button>
                )}
              </div>

              {filteredUsers.length ? (
                <div className="space-y-2.5">
                  {filteredUsers.map((enrollment, index) => (
                    <EnrollmentRow
                      key={enrollment._id}
                      index={index}
                      enrollment={enrollment}
                      duplicate={removeDuplicates && duplicates.includes(enrollment.user._id)}
                      removeDuplicates={removeDuplicates}
                      onRemoveDuplicate={handleDuplicates}
                      onDetails={() => setOpenUserId(enrollment.user._id)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState icon={Users} title="No enrollments found" description="Try another name or email address." />
              )}
            </motion.div>
          )}

          {activeTab === "mocks" && (
            <motion.div key="mocks" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">

              {assignedMocks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground">Assigned</span>
                  {assignedMocks.map((id) => (
                    <span key={id} className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs text-primary-soft">
                      {id}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-2.5">
                {batch.course?.mocks?.map((mock, index) => (
                  <MockRow
                    key={mock.id}
                    index={index}
                    mock={mock}
                    assigned={assignedMocks.includes(mock.id)}
                    batch={batch}
                    checkBatchIndex={checkBatchIndex}
                    updateMock={updateMock}
                    router={router}
                    pathname={pathname}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* add session dialog — commented out
      <Dialog open={addSessionOpen} onOpenChange={setAddSessionOpen}>
        <DialogContent className="border-border bg-card text-foreground sm:max-w-[420px]">
          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />
          <DialogHeader>
            <DialogTitle className="text-lg font-medium tracking-tight">Add Session</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Session {(batch?.sessions?.length ?? 0) + 1} — select the lecture this session covers.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Lecture</label>
              <select
                value={sessionLectureId}
                onChange={(e) => setSessionLectureId(e.target.value)}
                className="w-full rounded-xl border border-border bg-foreground/[0.03] px-3 py-2.5 text-sm text-foreground focus:border-primary/60 focus:outline-none"
              >
                <option value="" disabled>Select a lecture…</option>
                {(batch?.course?.lectures ?? []).map((lec, i) => (
                  <option key={lec._id} value={lec._id}>L{i + 1} — {lec.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAddSessionOpen(false)}
              className="rounded-xl border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
            <button
              onClick={createSession}
              disabled={isCreatingSession || !sessionLectureId}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {isCreatingSession ? "Creating…" : "Create Session"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
      end add session dialog */}

      {/* enrollment details dialog */}
      <Dialog open={!!selectedEnrollment} onOpenChange={(open) => !open && setOpenUserId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card text-foreground sm:max-w-[540px]">
          {selectedEnrollment && (
            <>
              <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />

              <DialogHeader>
                <DialogTitle className="text-xl font-medium tracking-tight">{selectedEnrollment.user.name}</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {selectedEnrollment.user.role} since {FormatDate(selectedEnrollment.user.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center gap-3">
                  <UpdateDisplayPicture level="admin" userData={selectedEnrollment.user} getBatch={getBatch} editDP={editDP} setEditDP={setEditDP} />
                  <ProfileDetails level="admin" userData={selectedEnrollment.user} getBatch={getBatch} editInfo={editInfo} setEditInfo={setEditInfo} />
                </div>

                <div>
                  <div className="mb-3 flex items-center gap-3">
                    <span className="h-px flex-1 bg-border" />
                    <span className="text-xs text-muted-foreground">Profile details</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <ProfileRow label="Enrollment ID" value={selectedEnrollment._id} />
                  <ProfileRow label="Email" value={selectedEnrollment.user?.email} />
                  <ProfileRow label="Contact" value={selectedEnrollment.user?.contact} />
                  <ProfileRow label="Experience" value={selectedEnrollment.user?.experience} />
                  <ProfileRow label="Domain" value={selectedEnrollment.user?.domain} />
                  <ProfileRow label="Country" value={selectedEnrollment.user?.country} />
                </div>

                {selectedEnrollment.graduationBatch && (
                  <div className="flex items-center gap-3 rounded-xl border border-primary/25 bg-primary/[0.07] p-4">
                    <GraduationCap size={18} className="text-primary-soft" />
                    <div>
                      <p className="text-xs text-muted-foreground">Graduation</p>
                      <p className="mt-0.5 text-sm text-foreground/80">
                        {selectedEnrollment.graduationBatch.month} {selectedEnrollment.graduationBatch.year} graduate
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
                  <StatusToggle
                    label="Profile status"
                    checked={selectedEnrollment.user.isProfileComplete}
                    onChange={() => updateProfileStatus(selectedEnrollment.user._id, !selectedEnrollment.user.isProfileComplete)}
                  />
                  <StatusToggle
                    label="Access status"
                    checked={selectedEnrollment.access}
                    onChange={() => updateAccessStatus(selectedEnrollment._id, !selectedEnrollment.access)}
                  />
                </div>


                <button
                  onClick={async () => {
                    await update({ impersonateId: selectedEnrollment.user._id });
                    window.location.href = "/dashboard";
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary-soft transition-all hover:bg-primary/20"
                >
                  <UserCheck size={15} />
                  Impersonate User
                </button>

                <div className="grid gap-2 sm:grid-cols-2">
                  <MockDialog enrollment={selectedEnrollment} onDuplicate={handleDuplicateMocks} />
                  {!selectedEnrollment.graduationBatch && (
                    <GraduationDialog
                      enrollment={selectedEnrollment}
                      graduationBatches={graduationBatches}
                      graduationBatch={graduationBatch}
                      setGraduationBatch={setGraduationBatch}
                      isLoading={isButtonLoading}
                      onUpdate={updateGraduation}
                    />
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Batch;
