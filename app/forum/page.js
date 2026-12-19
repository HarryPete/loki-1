"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, MessageSquare, Plus, Search, X } from "lucide-react";


import ForumPost from "@/app/components/ForumPost";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { FormatTime } from "@/utility/formatTime";
import { Button, EmptyState, ErrorState, PageHero, Skeleton } from "@/app/components/fints/index";

const Forum = () => {
  const [discussions, setDiscussions] = useState(null);
  const [failed, setFailed] = useState(false);
  const [newDiscussion, setNewDiscussion] = useState(false);
  const [query, setQuery] = useState("");
  const [keyword, setKeyword] = useState("all");

  const pathname = usePathname();
  const session = useSession();
  const user = session?.data?.user?.id;

  const getDiscussions = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/forum");
      setDiscussions(data);
      setFailed(false);
    } catch (error) {
      setFailed(true);
      toast.error(error?.response?.data?.message || error?.message || "Unable to load discussions");
    }
  }, []);

  useEffect(() => {
    getDiscussions();
  }, [getDiscussions]);

  const topKeywords = useMemo(() => {
    const counts = new Map();
    (discussions ?? []).forEach((d) =>
      (d.keywords ?? []).forEach((k) => {
        const key = String(k).trim();
        if (key) counts.set(key, (counts.get(key) || 0) + 1);
      })
    );
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k]) => k);
  }, [discussions]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (discussions ?? []).filter(
      (d) =>
        (keyword === "all" || (d.keywords ?? []).includes(keyword)) &&
        (!q ||
          d.title?.toLowerCase().includes(q) ||
          (d.keywords ?? []).some((k) => String(k).toLowerCase().includes(q)))
    );
  }, [discussions, query, keyword]);

  const filtering = query.trim() !== "" || keyword !== "all";

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-glow-top-right" />
        <div className="absolute inset-0 bg-grid mask-fade-b opacity-[0.6]" />
      </div>

      <Navbar />

      <main className="page-container relative pb-20 pt-28 sm:pt-32">
        <PageHero
          pill="FINTS community"
          title="AML"
          highlight="conversations."
          description="Discuss financial crime, compliance and industry practice with the FINTS community."
          stat={discussions ? { value: discussions.length, label: discussions.length === 1 ? "discussion" : "discussions" } : null}
          action={
            user ? (
              <ForumPost
                newDiscussion={newDiscussion}
                setNewDiscussion={setNewDiscussion}
                getDiscussions={getDiscussions}
              />
            ) : (
              <Button arrow href="/login">Sign in to join</Button>
            )
          }
        />

        {/* controls */}
        <section className="mt-8 space-y-4">
          {/* search */}
          <label className="relative block max-w-xl">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search discussions"
              aria-label="Search discussions"
              className="w-full rounded-xl border border-border bg-foreground/[0.03] py-3.5 pl-11 pr-10 text-small text-foreground outline-none transition placeholder:text-muted-foreground/40 focus:border-primary/50 focus:bg-foreground/[0.05] focus:shadow-[0_0_0_4px_hsl(var(--primary)/0.12)]"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </label>

          {/* keyword chips */}
          {topKeywords.length > 0 && (
            <div role="tablist" className="flex flex-wrap gap-2">
              {["all", ...topKeywords].map((k) => {
                const on = keyword === k;
                return (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setKeyword(k)}
                    className={`relative rounded-full border px-4 py-1.5 text-small outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                      on
                        ? "border-transparent text-primary-foreground"
                        : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-primary/30 hover:text-foreground"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="forum-keyword"
                        className="absolute inset-0 rounded-full bg-primary shadow-glow-sm"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative">{k === "all" ? "All topics" : k}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* feed */}
        <section className="mt-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-base font-medium text-foreground">Latest discussions</h2>
            {filtering && discussions && (
              <span className="rounded-full border border-border bg-foreground/[0.04] px-3 py-1 text-caption text-muted-foreground">
                {visible.length} found
              </span>
            )}
          </div>

          {failed && !discussions ? (
            <ErrorState
              title="Couldn't load discussions"
              description="There was a problem fetching the forum. Please try again."
              onRetry={getDiscussions}
            />
          ) : !discussions ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : visible.length > 0 ? (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((discussion, index) => (
                  <DiscussionItem
                    key={discussion._id}
                    discussion={discussion}
                    index={index}
                    pathname={pathname}
                    activeKeyword={keyword}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : filtering ? (
            <EmptyState
              icon={Search}
              title="No discussions found"
              description="Try a different search term or topic filter."
              action={
                <Button onClick={() => { setQuery(""); setKeyword("all"); }}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="No discussions yet"
              description="Start the first conversation and bring an AML topic to the community."
              action={user && (
                <Button onClick={() => setNewDiscussion(true)}>
                  <Plus size={15} />
                  Start a discussion
                </Button>
              )}
            />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

const DiscussionItem = ({ discussion, index, pathname, activeKeyword }) => {
  const comments = discussion.comments?.length || 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25) }}
    >
      <Link
        href={`${pathname}/discussion?dId=${discussion._id}`}
        className="group relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] px-5 py-5 outline-none transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-ring sm:px-7 sm:py-6 lg:flex-row lg:items-center"
      >
        <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />

        <div className="relative min-w-0 flex-1">
          <p className="mb-3 text-caption text-muted-foreground">{FormatTime(discussion.createdAt)}</p>

          <h3 className="max-w-4xl text-small font-medium leading-snug tracking-tight text-foreground/85 transition-colors duration-300 group-hover:text-foreground sm:text-body">
            {discussion.title}
          </h3>

          {discussion.keywords?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {discussion.keywords.slice(0, 4).map((k, i) => (
                <span
                  key={`${k}-${i}`}
                  className={`rounded-full border px-3 py-1 text-caption transition-colors duration-300 ${
                    k === activeKeyword
                      ? "border-primary/40 bg-primary/15 text-primary-soft"
                      : "border-border bg-foreground/[0.03] text-muted-foreground group-hover:border-primary/25 group-hover:text-primary-soft/80"
                  }`}
                >
                  {k}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="relative flex shrink-0 items-center justify-between gap-5 border-t border-border pt-4 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
          <span className="flex items-center gap-2 text-small text-muted-foreground">
            <MessageSquare size={15} className="text-primary" />
            <span className="font-medium text-foreground/80">{comments}</span>
            <span className="hidden sm:inline">{comments === 1 ? "comment" : "comments"}</span>
          </span>

          <span className="flex size-9 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] transition-colors duration-300 group-hover:border-primary/40 group-hover:bg-primary/10">
            <ArrowUpRight
              size={15}
              className="text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-soft"
            />
          </span>
        </div>
      </Link>
    </motion.div>
  );
};

export default Forum;
