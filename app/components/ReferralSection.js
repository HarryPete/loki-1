"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";

const ReferralSection = () => {
  const router = useRouter();

  return (
    <section className="bg-[#08090D] py-16 sm:py-20 md:py-24 lg:py-28">
      <div className="page-container">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101218]"
        >
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D4313D]/10 blur-3xl sm:h-96 sm:w-96" />

          <div className="relative flex flex-col gap-10 p-7 sm:p-10 md:p-14 lg:flex-row lg:items-end lg:justify-between lg:p-16">
            <div className="max-w-2xl">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D4313D]">
                Career opportunities
              </span>

              <h2 className="mt-5 text-3xl font-medium leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                Learn today.
                <br />
                <span className="text-white/45">
                  Open new opportunities.
                </span>
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-6 text-white/40 sm:text-base">
                Exclusive referral opportunities for FINTS learners.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push("/courses/cams")}
                className="group flex items-center justify-between gap-10 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3.5 text-left transition-all hover:border-[#D4313D]/50 hover:bg-[#D4313D]/10 sm:min-w-40"
              >
                <span className="text-sm font-medium text-white">
                  CAMS
                </span>

                <ArrowUpRight className="h-4 w-4 text-white/40 transition-colors group-hover:text-[#D4313D]" />
              </motion.button>

              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push("/courses/cgss")}
                className="group flex items-center justify-between gap-10 rounded-full border border-[#D4313D]/30 bg-[#D4313D] px-5 py-3.5 text-left transition-all hover:bg-[#B52631] sm:min-w-40"
              >
                <span className="text-sm font-medium text-white">
                  CGSS
                </span>

                <ArrowUpRight className="h-4 w-4 text-white/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ReferralSection;