"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { BrainCircuit, Globe2, Lightbulb, Video } from "lucide-react";
import founderPicture from "@/assets/founder.png";
import jpmorganLogo from "@/assets/jp-morgan.png";
import standardLogo from "@/assets/standard-chartered.png";
import mashreqLogo from "@/assets/mashreq.png";
import westernLogo from "@/assets/western-union.png";
import brightLogo from "@/assets/bright-money.png";
import { Reveal, EASE } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { SectionHeading } from "@/app/components/fints/SectionHeading";
import { CountUp } from "@/app/components/fints/CountUp";

const highlights = [
  { value: 12,   suffix: "+", label: "Years of expertise",     icon: BrainCircuit, desc: "In financial regulation & AML" },
  { value: 100,  suffix: "+", label: "Compliance strategies",  icon: Lightbulb,    desc: "Built and deployed globally" },
  { value: 25,   suffix: "+", label: "Countries impacted",     icon: Globe2,       desc: "Across 5 continents" },
  { value: 5000, suffix: "+", label: "Training sessions",      icon: Video,        desc: "Delivered to professionals" },
];

const HighlightItem = ({ value, suffix, label, icon: Icon, desc, index }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.6, ease: EASE }}
      className="flex flex-col gap-3 px-6 py-6 sm:px-7 sm:py-7"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
          <Icon className="size-3.5 text-primary-soft" strokeWidth={1.8} />
        </span>
        <span className="text-small text-muted-foreground">{label}</span>
      </div>
      <p className="text-stat text-foreground">
        <CountUp value={value} run={inView} />
        <span className="ml-0.5 text-primary">{suffix}</span>
      </p>
      <p className="text-caption text-muted-foreground/70">{desc}</p>
    </motion.div>
  );
};

const logos = [jpmorganLogo, standardLogo, mashreqLogo, westernLogo, brightLogo];
const ORBIT_SECONDS = 40;

export default function InstructorSection() {
  const reduce = useReducedMotion();
  const loop = reduce ? {} : { repeat: Infinity };

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(40% 45% at 22% 50%, hsl(var(--primary) / 0.10), transparent 70%)",
        }}
      />

      <div className="page-container relative">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* portrait + orbit */}
          <Reveal className="flex flex-col items-center">
            <div className="relative size-[19rem] sm:size-[24rem]">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: ORBIT_SECONDS, ease: "linear", ...loop }}
                className="absolute inset-0 rounded-full border border-dashed border-foreground/[0.12]"
              >
                {logos.map((logo, i) => {
                  const a = (i / logos.length) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <div
                      key={i}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }}
                    >
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: ORBIT_SECONDS, ease: "linear", ...loop }}
                        className="flex size-11 items-center justify-center rounded-full border border-foreground/15 bg-card p-1.5 shadow-lg sm:size-14"
                      >
                        <Image src={logo} alt="Industry organization" className="size-full rounded-full object-contain" />
                      </motion.div>
                    </div>
                  );
                })}
              </motion.div>

              <div className="absolute inset-[17%]">
                <div className="absolute -inset-5 rounded-full bg-primary/20 blur-3xl" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 6, ease: "linear", ...loop }}
                  className="absolute -inset-[3px] rounded-full"
                  style={{
                    background:
                      "conic-gradient(from 0deg, transparent 0deg, transparent 200deg, hsl(var(--primary)) 330deg, hsl(var(--primary-soft)) 360deg)",
                  }}
                />
                <div className="relative size-full overflow-hidden rounded-full border-[3px] border-background bg-card">
                  <Image src={founderPicture} alt="Lokesh Naik" className="size-full object-cover object-top" />
                </div>
              </div>
            </div>

            <Reveal delay={0.5} className="mt-2 rounded-2xl border border-border bg-foreground/[0.04] px-5 py-3 text-center backdrop-blur">
              <p className="text-base font-medium text-foreground">Lokesh Naik</p>
              <p className="text-xs text-primary-soft">Founder &amp; Lead Instructor</p>
            </Reveal>
          </Reveal>

          {/* copy + stats */}
          <div>
            <Reveal>
              <SectionHeading
                pill={<Pill>The person behind FINTS</Pill>}
                title="Experience that"
                highlight="shapes expertise."
                description="Years in financial regulation, turned into practical learning for the next generation of compliance professionals."
              />
            </Reveal>

            <div className="mt-9 overflow-hidden rounded-2xl border border-border bg-foreground/[0.02]">
              <span className="block h-px w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
              <div className="grid grid-cols-2 divide-x divide-y divide-border">
                {highlights.map((item, i) => (
                  <HighlightItem key={item.label} index={i} {...item} />
                ))}
              </div>
              <span className="block h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
