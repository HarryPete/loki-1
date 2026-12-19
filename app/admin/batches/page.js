"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import BatchCard from "@/app/components/BatchCard";
import BatchForm from "@/app/components/BatchForm";
import { Button, EmptyState, PageHero, Skeleton, SegmentedTabs } from "@/app/components/fints/index";

const byStartDate = (a, b) => new Date(a.startDate) - new Date(b.startDate);

const Batches = () => {
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newBatch, setNewBatch] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState("all");


  const getBatches = useCallback(async (signal) => {
    try {
      const { data } = await axios.get("/api/batch", { signal });
      setBatches([...data].sort(byStartDate));
    } catch (error) {
      if (axios.isCancel(error)) return;
      toast.error(error?.response?.data?.message || error?.message || "Unable to load batches");
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getBatches(controller.signal);
    return () => controller.abort();
  }, [getBatches]);

  const removeBatch = async (id) => {
    try {
      await axios.delete(`/api/batch/${id}`);
      setBatches((prev) => prev.filter((batch) => batch._id !== id));
      toast.success("Batch removed");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Unable to remove batch");
    }
  };

  const filters = useMemo(() => {
    const ids = [...new Set(batches.map((b) => b?.course?.id).filter(Boolean))];
    return [
      { id: "all", label: "All", count: batches.length },
      ...ids.map((id) => ({
        id,
        label: id.toUpperCase(),
        count: batches.filter((b) => b?.course?.id === id).length,
      })),
    ];
  }, [batches]);

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => selectedCourse === "all" || b?.course?.id === selectedCourse);
  }, [batches, selectedCourse]);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="relative mx-auto w-full max-w-[1400px] text-foreground"
    >
      <PageHero
        pill="Administration / Batches"
        title="Training"
        highlight="batches."
        description="Create, manage and organise upcoming compliance training batches."
        stat={batches.length > 0 ? { value: batches.length, label: batches.length === 1 ? "batch" : "batches" } : null}
        action={
          <Button arrow onClick={() => setNewBatch(true)}>
            <Plus size={16} />
            New batch
          </Button>
        }
      />

      {/* controls */}
      <section className="relative mb-6 mt-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SegmentedTabs
            ariaLabel="Filter batches by course"
            value={selectedCourse}
            onChange={setSelectedCourse}
            items={filters.map((f) => ({ value: f.id, label: f.label, count: f.count }))}
          />

        </div>
      </section>

      {/* grid */}
      <section className="relative pb-10">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-64" />)}
          </div>
        ) : filteredBatches.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No batches found"
            description="Try another filter or create a new batch."
            action={
              <Button onClick={() => setNewBatch(true)}>New batch</Button>
            }
          />
        ) : (
          <>
            <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {filteredBatches.map((batch, index) => (
                  <motion.div
                    key={batch._id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4) }}
                    className="h-full"
                  >
                    <BatchCard type="batch" level="admin" batch={batch} removeBatch={removeBatch} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </section>

      <BatchForm newBatch={newBatch} setNewBatch={setNewBatch} getBatches={getBatches} />
    </motion.main>
  );
};

export default Batches;
