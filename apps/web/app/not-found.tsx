import Link from "next/link";
import LandingNavbar from "~/components/navbar";
import Footer from "~/components/footer";
import { Button } from "~/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col justify-between selection:bg-primary selection:text-primary-foreground">

      <div className="relative z-10 flex flex-col flex-1">
        <LandingNavbar />

        <main className="flex-1 flex flex-col items-center justify-center px-6 pt-32 sm:pt-36 lg:pt-40 pb-16 text-center">
          <div className="w-full max-w-xl mx-auto space-y-6">
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-card text-xs font-semibold text-foreground backdrop-blur-md shadow-xs">
              <span className="size-2 rounded-full bg-studio-brand animate-pulse" />
              <span className="font-mono uppercase tracking-wider text-[11px]">404 • Page Not Found</span>
            </div>

            {/* Big Graphic 404 with subtle gradient glow */}
            <div className="relative select-none py-2">
              <div className="absolute inset-0 flex items-center justify-center -z-10 pointer-events-none">
                <div className="size-64 rounded-full bg-studio-brand/15 blur-[90px]" />
              </div>
              <h1 className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-linear-to-b from-foreground via-foreground/80 to-muted-foreground/30">
                404
              </h1>
            </div>

            {/* Headings */}
            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Lost in the studio?
              </h2>
              <p className="text-sm md:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
                The form or destination you&apos;re looking for might have been moved, renamed, or unpublished.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                asChild
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 hover:-translate-y-0.5 shadow-lg cursor-pointer"
              >
                <Link href="/" className="inline-flex items-center gap-2">
                  <ArrowLeft className="size-4" />
                  <span>Back to Homepage</span>
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="w-full sm:w-auto h-11 px-6 rounded-xl border-border bg-secondary text-sm font-semibold text-foreground transition-all hover:bg-muted hover:text-foreground hover:-translate-y-0.5 cursor-pointer"
              >
                <Link href="/templates" className="inline-flex items-center gap-2">
                  <span>Explore Templates</span>
                </Link>
              </Button>
            </div>

            {/* Quick Links Card */}
            <div className="pt-6 border-t border-border max-w-sm mx-auto">
              <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider mb-2.5">
                Helpful Navigation
              </p>
              <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                <Link href="/dashboard" className="hover:text-foreground transition-colors">
                  Dashboard
                </Link>
                <span>•</span>
                <Link href="/features" className="hover:text-foreground transition-colors">
                  Features
                </Link>
                <span>•</span>
                <Link href="/#faq" className="hover:text-foreground transition-colors">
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
