"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { ComparisonFAQItem } from "~/lib/compare/types";

function FAQItem({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: ComparisonFAQItem;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const contentId = `compare-faq-answer-${index}`;

  return (
    <div className="border-b border-[rgba(241,239,234,0.08)] py-4 sm:py-6 transition-colors">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className="flex w-full items-center justify-between gap-4 sm:gap-6 text-left cursor-pointer group min-h-12"
      >
        <span className="text-sm sm:text-base font-semibold tracking-tight text-[#F1EFEA] group-hover:text-white transition-colors">
          {item.question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] group-hover:text-[#F1EFEA] group-hover:border-sumi-border-strong transition-colors"
          aria-hidden
        >
          <ChevronDown className="size-4" strokeWidth={1.8} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={contentId}
            role="region"
            aria-labelledby={`compare-faq-question-${index}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="pt-2 sm:pt-4 pb-2 text-xs sm:text-sm leading-relaxed text-[#9A9D96] max-w-2xl">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ComparisonFAQProps {
  items: ComparisonFAQItem[];
  competitorName: string;
}

export function ComparisonFAQ({ items, competitorName }: ComparisonFAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const half = Math.ceil(items.length / 2);
  const leftColumn = items.slice(0, half);
  const rightColumn = items.slice(half);

  return (
    <section
      aria-labelledby="compare-faq-heading"
      className="relative w-full overflow-hidden py-14 sm:py-24 md:py-32 border-t border-sumi-border"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        <h2
          id="compare-faq-heading"
          className="text-2xl sm:text-4xl lg:text-5xl font-bold leading-[1.08] sm:leading-[1.04] tracking-[-0.035em] text-[#F1EFEA]"
        >
          Common questions about Riven vs {competitorName}
        </h2>

        {/* Mobile & Tablet: single list */}
        <div className="mt-8 sm:mt-10 md:mt-14 lg:hidden border-t border-[rgba(241,239,234,0.08)]">
          {items.map((item, index) => (
            <FAQItem
              key={item.question}
              item={item}
              index={index}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex((cur) => (cur === index ? null : index))}
            />
          ))}
        </div>

        {/* Desktop: 2-column split */}
        <div className="mt-14 hidden lg:grid lg:grid-cols-2 lg:gap-x-16">
          {[leftColumn, rightColumn].map((column, colIdx) => (
            <div
              key={colIdx}
              className="flex flex-col border-t border-[rgba(241,239,234,0.08)]"
            >
              {column.map((item, itemIdx) => {
                const globalIndex = colIdx * half + itemIdx;
                return (
                  <FAQItem
                    key={item.question}
                    item={item}
                    index={globalIndex}
                    isOpen={openIndex === globalIndex}
                    onToggle={() =>
                      setOpenIndex((cur) => (cur === globalIndex ? null : globalIndex))
                    }
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
