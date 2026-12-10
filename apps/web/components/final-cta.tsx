"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

export default function FinalCTA() {
  return (
    <section className="relative w-full overflow-hidden py-14 sm:py-36 md:py-48 border-t border-[rgba(241,239,234,0.07)]">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 mx-auto max-w-5xl px-4 text-center space-y-6 sm:space-y-8"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#131618] px-3.5 py-1.5 text-xs font-mono font-medium text-[#F1EFEA] backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-[#D83A1E]" />
          <span>Riven</span>
        </div>

        <h2 className="text-[1.75rem] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-[-0.035em] text-[#F1EFEA] leading-[1.08] sm:leading-[1.02]">
          Forms worthy of the products you build.
        </h2>

        <p className="mx-auto max-w-2xl text-xs sm:text-base lg:text-xl leading-relaxed text-[#9A9D96]">
          Build your first form in minutes. Pick a theme, configure the logic, and embed it
          anywhere. We promise not to make it complicated as Your ex already did enough of that.
        </p>

        <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto inline-flex h-12 sm:h-13 items-center justify-center gap-2.5 rounded-full bg-[#F1EFEA] px-9 text-xs sm:text-sm md:text-base font-bold text-[#0D0F10] transition-all hover:bg-[#FFFFFF] hover:shadow-[0_8px_32px_rgba(241,239,234,0.25)] hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-[0_4px_24px_rgba(241,239,234,0.18)] min-h-[48px]"
          >
            <span>Create a Form</span>
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
