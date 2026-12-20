"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { authClient } from "@repo/auth/client";
import { ThemeToggle } from "../ThemeToggle";

const links = [
  ["Builder", "/#studio"],
  ["Features", "/features"],
  ["Templates", "/templates"],
  ["Integrations", "/integrations"],
  ["Compare", "/compare"],
] as const;

export function Wordmark() {
  return (
    <Link href="/" className="studio-wordmark" aria-label="Riven home">
      <Image src="/riven-logo.webp" width={28} height={28} alt="" />
      Riven
    </Link>
  );
}

export default function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const { data: session } = authClient.useSession();
  const path = usePathname();
  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  const items = links.map(([name, href]) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
      onClick={() => setOpen(false)}
    >
      {name}
    </Link>
  ));
  return (
    <header ref={header} className="studio-nav">
      <Wordmark />
      <nav className="hidden lg:flex gap-7" aria-label="Main">
        {items}
      </nav>
      <div className="ml-auto flex items-center gap-0 sm:gap-4">
        <ThemeToggle />
        {!session?.user && (
          <Link className="hidden lg:block" href="/login">
            Sign in
          </Link>
        )}
        <Link
          className="flex items-center gap-2 rounded-md border border-input px-3 py-2 font-semibold"
          href={session?.user ? "/dashboard" : "/signup"}
        >
          {session?.user ? "Workspace" : "Get started"} <ArrowUpRight size={15} />
        </Link>
        <button
          ref={trigger}
          aria-expanded={open}
          aria-controls="studio-menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          className="lg:hidden grid size-11 place-items-center"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav
        id="studio-menu"
        hidden={!open}
        aria-label="Mobile"
        className="absolute top-full inset-x-0 border-b bg-card px-5 shadow-sm lg:hidden"
      >
        {items}
        {!session?.user && <Link href="/login">Sign in</Link>}
      </nav>
    </header>
  );
}
