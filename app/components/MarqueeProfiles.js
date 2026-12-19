"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import linkedin from "@/assets/linkedinn.png";
import defaultDP from "@/assets/defaultDP.png";
import { Reveal } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { SectionHeading } from "@/app/components/fints/SectionHeading";

/* ── skeleton placeholders while loading ─────────────────────── */
const PLACEHOLDERS = Array.from({ length: 8 }, (_, i) => ({ _id: `sk-${i}`, skeleton: true }));

/* ── profile card ────────────────────────────────────────────── */
const ProfileCard = ({ user }) => {
  if (user.skeleton) {
    return (
      <div className="flex w-64 shrink-0 items-center gap-3 rounded-2xl border border-border bg-foreground/[0.02] p-4 sm:w-72">
        <div className="size-12 shrink-0 animate-pulse rounded-full bg-foreground/10 sm:size-14" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-foreground/10" />
          <div className="h-3 w-1/2 animate-pulse rounded-full bg-foreground/[0.07]" />
        </div>
      </div>
    );
  }

  return (
    <div className="group flex w-64 shrink-0 items-center gap-3 rounded-2xl border border-border bg-foreground/[0.03] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-foreground/[0.06] hover:shadow-glow-sm sm:w-72">
      <div className="relative shrink-0">
        <div className="rounded-full bg-gradient-to-br from-foreground/20 to-foreground/0 p-[2px] transition-all duration-300 group-hover:from-primary group-hover:to-primary-soft/30">
          <Image
            className="size-12 rounded-full border-2 border-background object-cover object-top grayscale-[30%] transition duration-300 group-hover:grayscale-0 sm:size-14"
            src={user?.imageURL || defaultDP}
            width={56}
            height={56}
            alt={user?.name || "FINTS graduate"}
          />
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-small font-medium text-foreground">{user?.name}</p>
        <p className="mt-0.5 truncate text-caption text-muted-foreground">{user?.organisation}</p>
        {user?.country && (
          <span className="mt-1.5 inline-flex rounded-full bg-foreground/[0.05] px-2 py-0.5 text-caption text-muted-foreground transition-colors group-hover:bg-primary/15 group-hover:text-primary-soft">
            {user.country}
          </span>
        )}
      </div>

      {user?.linkedIn && (
        <Link
          href={user.linkedIn}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${user?.name} LinkedIn`}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground/[0.07] p-2 opacity-0 outline-none transition-all duration-300 group-hover:opacity-100 hover:!bg-primary focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Image src={linkedin} alt="" className="h-full w-full object-contain" />
        </Link>
      )}
    </div>
  );
};

/* ── infinite scroll track ───────────────────────────────────── */
const Track = ({ items, reverse = false, duration = 32 }) => {
  const reduce = useReducedMotion();
  const doubled = [...items, ...items];

  return (
    <div className="flex overflow-hidden py-2">
      <motion.div
        className="flex gap-4"
        animate={reduce ? undefined : { x: reverse ? ["0%", "50%"] : ["0%", "-50%"] }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
        style={{ width: "max-content" }}
      >
        {doubled.map((user, i) => (
          <ProfileCard key={`${user._id}-${i}`} user={user} />
        ))}
      </motion.div>
    </div>
  );
};

/* ── section ─────────────────────────────────────────────────── */
const MarqueeProfiles = ({ isLoading, displayData }) => {
  const graduates = displayData?.recentGraduates ?? [];
  const items = isLoading || graduates.length === 0 ? PLACEHOLDERS : graduates;

  const half = Math.ceil(items.length / 2);
  const row1 = items.slice(0, half);
  const row2 = items.slice(half).length > 0 ? items.slice(half) : items;

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(50% 45% at 50% 55%, hsl(var(--primary) / 0.07), transparent 70%)",
        }}
      />

      <div className="page-container relative mb-10 sm:mb-12">
        <Reveal>
          <SectionHeading
            pill={<Pill>FINTS community</Pill>}
            title="Professionals moving"
            highlight="compliance forward."
            description="Join a growing network of professionals building expertise across AML, sanctions and financial crime compliance."
          />
        </Reveal>
      </div>

      <div className="relative space-y-4">
        {/* edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent sm:w-32 md:w-48" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent sm:w-32 md:w-48" />

        <Track items={row1} duration={32} />
        <Track items={row2} reverse duration={44} />
      </div>
    </section>
  );
};

export default MarqueeProfiles;
