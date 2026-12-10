import Link from "next/link";
import { ArrowRight, ArrowDown } from "lucide-react";
import { HeroProductDemo } from "./hero-product-demo";

export function Hero() {
  return (
    <section className="relative w-full text-[#F1EFEA] overflow-hidden pt-2 sm:pt-12 lg:pt-16 pb-6 sm:pb-10 lg:pb-12">
      <div className="w-full relative z-10 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Left Column: Editorial Typography */}
          <div className="lg:col-span-5 space-y-3.5 sm:space-y-4 lg:space-y-5 flex flex-col justify-end lg:justify-center min-h-[calc(100dvh-6.5rem)] lg:min-h-0 pb-8 sm:pb-0">
            {/* Dominant Editorial Headline with Weight Contrast */}
            <h1 className="text-[1.35rem] min-[360px]:text-[1.55rem] min-[400px]:text-[1.75rem] sm:text-4xl lg:text-[2.75rem] xl:text-[3.25rem] font-bold tracking-[-0.03em] text-[#F1EFEA] leading-[1.12] sm:leading-[1.06]">
              <span className="block whitespace-nowrap">Forms that don&apos;t suck.</span>
              <span className="block whitespace-nowrap text-[#9A9D96] font-normal">Idea? We cook.</span>
              <span className="block whitespace-nowrap">Build. Ship. Done.</span>
            </h1>
            {/* Supporting Copy */}
            <p className="text-[#9A9D96] text-sm sm:text-sm lg:text-base leading-relaxed max-w-lg font-normal">
              If you&apos;re short on creativity, steal a Stunning theme that doesn&apos;t look like a
              template. Low on reasoning? Pick your desired logic without the headache. Embed it and
              move on, just like your ex did.
            </p>
            {/* Action Group */}
            <div className="space-y-2.5 pt-0.5 sm:pt-1">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                <Link
                  href="/signup"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-3 rounded-full bg-[#F1EFEA] text-[#0D0F10] font-bold text-xs sm:text-sm transition-all duration-300 ease-out shadow-[0_4px_24px_rgba(241,239,234,0.18)] hover:bg-[#FFFFFF] hover:shadow-[0_8px_32px_rgba(241,239,234,0.28)] hover:-translate-y-0.5 active:scale-95 cursor-pointer min-h-[46px]"
                >
                  <span>Create a Form</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="#themes"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 rounded-full border border-[rgba(241,239,234,0.08)] bg-[#131618] text-[#F1EFEA] font-medium text-xs sm:text-sm transition-all duration-300 ease-out hover:border-[rgba(241,239,234,0.18)] hover:bg-[#1A1E21] hover:text-white backdrop-blur-md active:scale-95 min-h-[42px]"
                >
                  <ArrowDown className="w-3.5 h-3.5 fill-current text-[#9A9D96]" />
                  <span>Explore the Studio</span>
                </Link>
              </div>

              {/* Single-Line Muted Trust Signal */}
              <div className="text-[10px] sm:text-[11px] font-mono text-[#626660] leading-normal">
                Free tier &bull; No card required &bull; Embed in minutes
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Specimen */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center w-full mt-2 lg:mt-0 pt-6 lg:pt-0">
            <HeroProductDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
