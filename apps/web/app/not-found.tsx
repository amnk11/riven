import Link from "next/link";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import AmbientBackground from "~/components/AmbientBackground";
import { Button } from "~/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-[#0D0F10] text-[#F1EFEA] flex flex-col justify-between selection:bg-[#F1EFEA] selection:text-[#0D0F10]">
      <AmbientBackground />

      <div className="relative z-10 flex flex-col flex-1">
        <LandingNavbar />

        <main className="flex-1 flex flex-col items-center justify-center px-6 pt-32 sm:pt-36 lg:pt-40 pb-16 text-center">
          <div className="w-full max-w-xl mx-auto space-y-6">
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[rgba(241,239,234,0.08)] bg-sumi-surface text-xs font-semibold text-[#F1EFEA] backdrop-blur-md shadow-xs">
              <span className="size-2 rounded-full bg-[#D83A1E] animate-pulse" />
              <span className="font-mono uppercase tracking-wider text-[11px]">404 • Page Not Found</span>
            </div>

            {/* Big Graphic 404 with subtle gradient glow */}
            <div className="relative select-none py-2">
              <div className="absolute inset-0 flex items-center justify-center -z-10 pointer-events-none">
                <div className="size-64 rounded-full bg-[#D83A1E]/15 blur-[90px]" />
              </div>
              <h1 className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-linear-to-b from-[#F1EFEA] via-[#F1EFEA]/80 to-[#9A9D96]/30">
                404
              </h1>
            </div>

            {/* Headings */}
            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Lost in the studio?
              </h2>
              <p className="text-sm md:text-base text-[#9A9D96] max-w-md mx-auto leading-relaxed">
                The form or destination you&apos;re looking for might have been moved, renamed, or unpublished.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                asChild
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#F1EFEA] text-sm font-bold text-[#0D0F10] transition-all hover:bg-white hover:-translate-y-0.5 shadow-lg cursor-pointer"
              >
                <Link href="/" className="inline-flex items-center gap-2">
                  <ArrowLeft className="size-4" />
                  <span>Back to Homepage</span>
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="w-full sm:w-auto h-11 px-6 rounded-xl border-[rgba(241,239,234,0.12)] bg-[#1A1E21] text-sm font-semibold text-[#F1EFEA] transition-all hover:bg-[#22272B] hover:text-white hover:-translate-y-0.5 cursor-pointer"
              >
                <Link href="/templates" className="inline-flex items-center gap-2">
                  <span>Explore Templates</span>
                </Link>
              </Button>
            </div>

            {/* Quick Links Card */}
            <div className="pt-6 border-t border-sumi-border max-w-sm mx-auto">
              <p className="text-[11px] font-mono text-slate-text uppercase tracking-wider mb-2.5">
                Helpful Navigation
              </p>
              <div className="flex items-center justify-center gap-4 text-xs text-[#9A9D96]">
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Dashboard
                </Link>
                <span>•</span>
                <Link href="/features" className="hover:text-white transition-colors">
                  Features
                </Link>
                <span>•</span>
                <Link href="/#faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
