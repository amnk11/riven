"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "What is Riven?",
    answer:
      "Riven is a form studio designed for websites that care about aesthetics. It lets you build forms in either classic full-page layouts or conversational step-by-step flows across 9 handcrafted visual themes.",
  },
  {
    question: "Do I need coding knowledge to build forms?",
    answer:
      "No. You can arrange fields, customize typography and colors, and build branching logic through a visual editor. For developers, embed snippets and postMessage event hooks are available out of the box.",
  },
  {
    question: "How do I share or embed my forms?",
    answer:
      "Every published form gets an instant share link and downloadable QR code. For websites, drop our responsive iframe snippet into Framer, Webflow, React, or static HTML. The embed automatically adjusts its height.",
  },
  {
    question: "What themes and customization options are available?",
    answer:
      "Riven includes 9 distinct themes, including Neo-Brutalist, hand-drawn Sketchbook, Editorial Dark, Corporate Boxed, and Developer Terminal. You can switch themes or toggle between classic and conversational layouts in one click.",
  },
  {
    question: "How does response data and export work?",
    answer:
      "Submissions arrive live in your dashboard. You can review individual answers, view uploaded file attachments, and export all responses to CSV, Excel (.xlsx), or JSON whenever you need.",
  },
  {
    question: "Can I edit a form after publishing?",
    answer:
      "Yes. Any changes you make to questions, theme styling, or logic update immediately on your published link and embedded iframes without needing to replace embed code.",
  },
  {
    question: "How do Riven forms behave on mobile devices?",
    answer:
      "All forms and themes are built mobile-first. Inputs, buttons, and step transitions adapt automatically to touchscreen sizes without awkward scaling or clipped views.",
  },
  {
    question: "How does branching logic work?",
    answer:
      "You can set up conditional rules to show, hide, or skip questions based on prior answers. The visual logic builder supports 10 comparison operators, AND/OR compound conditions, and built-in loop protection.",
  },
];

function FAQItem({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: (typeof faqs)[number];
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const contentId = `faq-answer-${index}`;

  return (
    <div className="border-b border-[rgba(241,239,234,0.08)] py-4 sm:py-6 transition-colors">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className="flex w-full items-center justify-between gap-4 sm:gap-6 text-left cursor-pointer group min-h-[48px]"
      >
        <span className="text-sm sm:text-base lg:text-lg font-semibold tracking-tight text-[#F1EFEA] group-hover:text-white transition-colors">
          {item.question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[rgba(241,239,234,0.08)] bg-[#1A1E21] text-[#9A9D96] group-hover:text-[#F1EFEA] group-hover:border-[rgba(241,239,234,0.2)] transition-colors"
        >
          <ChevronDown className="size-4" strokeWidth={1.8} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="pt-2 sm:pt-4 pb-2 text-xs sm:text-sm lg:text-base leading-relaxed text-[#9A9D96] max-w-2xl">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="relative w-full overflow-hidden py-14 sm:py-24 md:py-36 border-t border-[rgba(241,239,234,0.07)]">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="max-w-4xl">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-[1.08] sm:leading-[1.04] tracking-[-0.035em] text-[#F1EFEA]">
            FAQ
          </h2>
        </div>

        {/* Mobile & Tablet: Single continuous list */}
        <div className="mt-8 sm:mt-10 md:mt-14 lg:hidden border-t border-[rgba(241,239,234,0.08)]">
          {faqs.map((item, index) => (
            <FAQItem
              key={item.question}
              item={item}
              index={index}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex((current) => (current === index ? null : index))}
            />
          ))}
        </div>

        {/* Desktop: 2-Column Split */}
        <div className="mt-14 hidden lg:grid lg:grid-cols-2 lg:gap-x-16">
          {[faqs.slice(0, 4), faqs.slice(4)].map((column, columnIndex) => (
            <div key={columnIndex} className="flex flex-col border-t border-[rgba(241,239,234,0.08)]">
              {column.map((item, itemIndex) => {
                const index = columnIndex * 4 + itemIndex;
                return (
                  <FAQItem
                    key={item.question}
                    item={item}
                    index={index}
                    isOpen={openIndex === index}
                    onToggle={() => setOpenIndex((current) => (current === index ? null : index))}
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
