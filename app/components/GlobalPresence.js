"use client";

import { Reveal } from "@/app/components/fints/Reveal";
import { SectionHeading } from "@/app/components/fints/SectionHeading";
import WorldMap from "./Map";

export default function GlobalPresence() {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(45% 40% at 65% 62%, hsl(var(--primary) / 0.10), transparent 70%)",
        }}
      />

      <div className="page-container relative z-10">
        <Reveal>
          <SectionHeading
            title="Compliance"
            highlight="without borders."
            description="Connecting professionals, knowledge and compliance expertise across the global financial ecosystem."
          />
        </Reveal>

        <Reveal delay={0.2} className="mt-8 mb-4 sm:mt-10 lg:-mt-6">
          <WorldMap />
        </Reveal>
      </div>
    </section>
  );
}
