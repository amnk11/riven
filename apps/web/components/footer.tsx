"use client";

import Image from "next/image";
import Link from "next/link";
import { Github, Linkedin, Twitter } from "lucide-react";
const productLinks = [
  { label: "Features", href: "/features" },
  { label: "Templates", href: "/templates" },
  { label: "Integrations", href: "/integrations" },
  { label: "Docs", href: "https://api.rivenforms.in/docs" },
];

const resourceLinks = [
  { label: "FAQ", href: "/#faq" },
  { label: "Security", href: "/security" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const compareLinks = [
  { label: "Compare All", href: "/compare" },
  { label: "Riven vs Typeform", href: "/compare/typeform-alternative" },
  { label: "Riven vs Tally", href: "/compare/tally-alternative" },
  { label: "Riven vs Google Forms", href: "/compare/google-forms-alternative" },
  { label: "Riven vs Jotform", href: "/compare/jotform-alternative" },
];

const socials = [
  { label: "GitHub", href: "https://github.com/amnk11", icon: Github },
  { label: "X", href: "https://x.com/rivenforms", icon: Twitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/kumaraman17/", icon: Linkedin },
];

const linkClassName = "text-sm text-[#9A9D96] transition-colors duration-200 hover:text-[#F1EFEA]";

export default function Footer() {
  return (
    <footer className="relative mt-8 sm:mt-20 border-t border-[rgba(241,239,234,0.07)] pb-28 md:pb-8">
      <div className="mx-auto w-full max-w-360 px-4 sm:px-8 lg:px-10 xl:px-12">
        <div className="grid gap-6 sm:gap-8 py-12 sm:py-20 md:grid-cols-2 lg:grid-cols-[1.45fr_0.75fr_0.75fr_0.75fr_1.1fr] lg:gap-10 xl:gap-14">
          <div className="max-w-xs space-y-3">
            <Link href="/" className="inline-flex items-center gap-2 text-[#F1EFEA]">
              <Image src="/riven-logo.webp" alt="Riven" width={28} height={28} />
              <span className={`font-[family-name:var(--font-calsans)] text-xl font-medium`}>
                Riven
              </span>
            </Link>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#9A9D96]">
              The design-centric form studio. Build custom classic or conversational forms that
              actually fit your site.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex size-9 sm:size-8 items-center justify-center rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#131618] text-[#9A9D96] transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(241,239,234,0.18)] hover:bg-[#1A1E21] hover:text-[#F1EFEA]"
                >
                  <Icon className="size-4 sm:size-3.5" strokeWidth={1.8} />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Product">
            <h3 className="text-xs sm:text-sm font-semibold text-[#F1EFEA]">Product</h3>
            <ul className="mt-4 sm:mt-5 flex flex-col gap-2.5 sm:gap-3.5">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={`${linkClassName} inline-block py-1.5 sm:py-1`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Resources">
            <h3 className="text-xs sm:text-sm font-semibold text-[#F1EFEA]">Resources</h3>
            <ul className="mt-4 sm:mt-5 flex flex-col gap-2.5 sm:gap-3.5">
              {resourceLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={`${linkClassName} inline-block py-1.5 sm:py-1`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Compare">
            <h3 className="text-xs sm:text-sm font-semibold text-[#F1EFEA]">Compare</h3>
            <ul className="mt-4 sm:mt-5 flex flex-col gap-2.5 sm:gap-3.5">
              {compareLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={`${linkClassName} inline-block py-1.5 sm:py-1`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-xs sm:text-sm font-semibold tracking-wide text-[#F1EFEA]">Contact</h3>
            <p className="mt-3 sm:mt-5 max-w-xs text-xs sm:text-sm leading-relaxed text-[#9A9D96]">
              Have questions or need support? Reach out directly.
            </p>
            <div className="mt-4 sm:mt-5 flex flex-col gap-3">
              <a
                href="mailto:amankrdev28@gmail.com"
                className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#F1EFEA] hover:text-white transition-colors group"
              >
                <span className="rounded-lg border border-[rgba(241,239,234,0.08)] bg-[#131618] px-3.5 py-2 group-hover:bg-[#1A1E21] transition-colors text-xs font-mono">
                  amankrdev28@gmail.com
                </span>
              </a>
              <a
                href="https://x.com/amanlogs"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#9A9D96] hover:text-[#F1EFEA] transition-colors"
              >
                Follow on X
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[rgba(241,239,234,0.07)] py-6 text-xs text-[#626660] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Riven. All rights reserved.</p>
          <p>
            Built with <span className="text-[#D83A1E]">♥</span> by Aman
          </p>
        </div>
      </div>
    </footer>
  );
}

