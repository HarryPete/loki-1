"use client";

import { useState } from "react";
import email from "@/assets/email.png";
import linkedin from "@/assets/linkedin.png";
import instagram from "@/assets/instagram.png";
import youtube from "@/assets/youtube.png";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Check, Copy } from "lucide-react";
import { IoLocationSharp } from "react-icons/io5";
import RequestForm from "./RequestForm";
import { Reveal } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { SectionHeading } from "@/app/components/fints/SectionHeading";

const EMAIL = "admin@fintsacademy.com";

const socials = [
  { href: "https://www.linkedin.com/in/lokesh-naik-amltrustedsource/", src: linkedin, alt: "LinkedIn" },
  { href: "https://www.youtube.com/@FinTS_lokesh",                     src: youtube,  alt: "YouTube"  },
  { href: "https://www.instagram.com/fints.aml/",                      src: instagram,alt: "Instagram"},
];

const topics = [
  "Anti-money laundering", "Sanctions", "KYC",
  "Transaction monitoring", "Financial crime", "CAMS", "CGSS",
];

const Footer = () => {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <footer className="px-4 pb-4 pt-12 sm:pt-16 md:pt-20">
      <div className="page-container">
        <Reveal className="relative overflow-hidden rounded-3xl border border-border bg-card">
          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
          <motion.div
            animate={reduce ? undefined : { x: [0, -40, 0], y: [0, 30, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -right-32 -top-32 size-72 rounded-full bg-primary/15 blur-3xl sm:size-96"
          />

          {/* contact */}
          <div className="relative grid grid-cols-1 gap-12 p-7 sm:p-10 md:p-14 lg:grid-cols-2 lg:gap-20 lg:p-16">
            <Reveal className="flex flex-col justify-center">
              <SectionHeading
                pill={<Pill>Get in touch</Pill>}
                title="Let's build a stronger"
                highlight="compliance community."
                description="Have a question, partnership idea, or need help choosing the right learning path? We'd love to hear from you."
              />

              <div className="mt-8 flex flex-col gap-6">
                <div className="flex w-fit max-w-full items-center gap-2 rounded-2xl border border-border bg-foreground/[0.03] p-1.5 pr-2">
                  <a
                    href={`mailto:${EMAIL}`}
                    className="group flex min-w-0 items-center gap-3 rounded-xl px-2 py-1.5 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-foreground/[0.04] p-2 transition-colors group-hover:border-primary/50 group-hover:bg-primary/15">
                      <Image src={email} alt="" className="size-full object-contain" />
                    </span>
                    <span className="truncate">{EMAIL}</span>
                  </a>
                  <button
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    className="relative flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground outline-none transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={copied ? "ok" : "copy"}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    {socials.map((social) => (
                      <motion.a
                        key={social.alt}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.alt}
                        whileHover={{ y: -4 }}
                        transition={{ type: "spring", stiffness: 400, damping: 15 }}
                        className="flex size-10 items-center justify-center rounded-full border border-border bg-foreground/[0.04] p-2.5 outline-none transition-colors hover:border-primary/50 hover:bg-primary/15 hover:shadow-glow-sm focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Image src={social.src} alt="" className="size-full object-contain" />
                      </motion.a>
                    ))}
                  </div>
                  <span className="hidden h-6 w-px bg-border sm:block" />
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <IoLocationSharp className="text-primary" />
                    Sharjah, UAE
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="relative rounded-2xl border border-border bg-foreground/[0.03] p-5 backdrop-blur sm:p-7">
              <span className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
              <div className="mb-6">
                <p className="text-base font-medium text-foreground">Start a conversation</p>
                <p className="mt-1 text-sm text-muted-foreground">Tell us how we can help.</p>
              </div>
              <RequestForm />
            </Reveal>
          </div>

          {/* topics marquee */}
          <div className="relative overflow-hidden border-y border-border py-4">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-card to-transparent sm:w-32" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-card to-transparent sm:w-32" />
            <motion.div
              animate={reduce ? undefined : { x: ["0%", "-50%"] }}
              transition={{ duration: 35, ease: "linear", repeat: Infinity }}
              className="flex w-max items-center"
            >
              {[...topics, ...topics, ...topics, ...topics].map((t, i) => (
                <span key={i} className="flex items-center text-sm text-muted-foreground sm:text-base">
                  <span className="px-6 sm:px-8">{t}</span>
                  <span className="size-1.5 rotate-45 bg-primary" />
                </span>
              ))}
            </motion.div>
          </div>

          {/* wordmark */}
          <div className="relative px-7 pt-8 sm:px-10 md:px-14 lg:px-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-sm text-sm text-muted-foreground">
                Financial crime compliance education &amp; consultancy.
              </p>
              <div className="flex items-center gap-4">
                <p className="text-xs text-muted-foreground sm:text-sm">
                  © {new Date().getFullYear()} FINTS. All rights reserved.
                </p>
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
                  aria-label="Back to top"
                  className="group flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground outline-none transition-all hover:border-primary/50 hover:bg-primary/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowUp size={16} className="transition-transform group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>

            <Reveal className="pointer-events-none select-none overflow-hidden pt-2" aria-hidden="true">
              <p className="-mb-[0.14em] text-center text-[28vw] font-semibold leading-[0.85] tracking-[-0.06em] sm:text-[22vw] lg:text-[17rem]">
                <span className="bg-gradient-to-b from-foreground/30 to-foreground/0 bg-clip-text text-transparent">
                  FINTS
                </span>
                <span className="text-primary">.</span>
              </p>
            </Reveal>
          </div>
        </Reveal>
      </div>
    </footer>
  );
};

export default Footer;
