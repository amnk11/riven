"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { useState } from "react";

const securityFaqs = [
  {
    question: "How do you protect form submissions from spam?",
    answer:
      "Form submission routes are protected by a combination of strict Zod runtime schema checks (ensuring input fits exact expected data types) and per-IP submission rate limiting to prevent automated bot scripts from spamming your forms.",
  },
  {
    question: "Do you store plain text passwords?",
    answer:
      "Never. Riven never stores plain-text passwords. Passwords are securely hashed before storage using the authentication framework's configured password hashing implementation.",
  },
  {
    question: "Can third-party sites read my form responses?",
    answer:
      "No. All response management APIs require an active, authenticated session verified via authenticatedProcedure context middleware. Furthermore, strict CORS rules reject requests coming from unauthorized web origins.",
  },
];

export function SecurityFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="mt-8 space-y-4">
      {securityFaqs.map((faq, index) => {
        const isOpen = openIndex === index;
        const contentId = `security-faq-answer-${index}`;

        return (
          <div
            key={faq.question}
            className="group overflow-hidden rounded-2xl border border-[rgba(241,239,234,0.08)] bg-[#131618] backdrop-blur-xl transition-all duration-300 ease-out hover:border-[rgba(241,239,234,0.18)] hover:bg-[#1A1E21]"
          >
            <button
              type="button"
              onClick={() => toggleAccordion(index)}
              aria-expanded={isOpen}
              aria-controls={contentId}
              className="flex w-full items-center justify-between gap-5 p-6 text-left sm:p-7 cursor-pointer"
            >
              <span className="flex items-center gap-3 text-base font-semibold tracking-tight text-[#F1EFEA]">
                <ShieldCheck className="size-5 shrink-0 text-[#9A9D96] group-hover:text-[#F1EFEA] transition-colors" />
                {faq.question}
              </span>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#9A9D96] transition-colors group-hover:border-[rgba(241,239,234,0.18)] group-hover:text-[#F1EFEA]"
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
                  <div className="border-t border-[rgba(241,239,234,0.07)] px-6 py-5 text-sm leading-relaxed text-[#9A9D96] sm:px-7 sm:py-6">
                    <p>{faq.answer}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
