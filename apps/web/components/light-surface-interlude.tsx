"use client";

import React, { useState, useEffect } from "react";
import { Star, ArrowRight, Check, FileText } from "lucide-react";

const FULL_NAMES = [
  "Ananya Sharma",
  "Komal",
  "Aarav Mehta",
  "Diya Patel",
  "Rohan Verma",
  "Priya Nair",
  "Kabir Sen",
  "Meera Iyer",
  "Arjun Reddy",
  "Tanvi Joshi",
  "Siddharth Malhotra",
];

const getRandomIndianFullName = () =>
  FULL_NAMES[Math.floor(Math.random() * FULL_NAMES.length)] ?? "Ananya Sharma";

export function LightSurfaceInterlude() {
  const [name, setName] = useState("Ananya Sharma");
  const [rating, setRating] = useState(5);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setName(getRandomIndianFullName());
  }, []);

  return (
    <section className="relative w-full overflow-hidden py-10 sm:py-24 md:py-36 my-0 sm:my-8 md:my-16">
      {/* Editorial Warm Paper Canvas Container (Full Width on Mobile) */}
      <div className="relative mx-auto max-w-6xl px-0 sm:px-6 lg:px-8 w-full">
        <div
          className="relative overflow-hidden rounded-none sm:rounded-[32px] md:rounded-[40px] border-y border-[#e5e0d3]/60 sm:border sm:border-[#1c1917]/10 p-5 sm:p-10 md:p-16 lg:p-20 text-[#1c1917] shadow-2xl transition-all duration-300"
          style={{
            backgroundColor: "#fbf9f4",
            backgroundImage:
              "radial-gradient(#e5e0d3 1px, transparent 1px), linear-gradient(to right, transparent 24px, rgba(244, 63, 94, 0.05) 25px, transparent 26px)",
            backgroundSize: "20px 20px, 100% 100%",
          }}
        >
          {/* Section label bar */}
          <div className="flex items-center justify-between pb-3 sm:pb-6 border-b border-[#1c1917]/10 text-xs font-mono text-[#8c7355]">
            <span className="flex items-center gap-1.5 sm:gap-2">
              <FileText className="size-3.5 text-[#b45309] shrink-0" />
              <span className="tracking-wider uppercase font-semibold text-[10px] sm:text-xs">
                Light Mode
              </span>
            </span>
            <span className="hidden sm:inline tracking-wider uppercase text-[11px]">
              WARM PAPER THEME
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-16 items-center mt-5 sm:mt-10 md:mt-14">
            {/* Left: Description */}
            <div className="lg:col-span-6 space-y-3.5 sm:space-y-6 md:space-y-8">
              <h2 className="text-xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#1c1917] leading-[1.1] sm:leading-[1.06]">
                Built for light canvases too.
              </h2>

              <p className="text-xs sm:text-base lg:text-lg leading-relaxed text-[#574c3d]">
              We’re not forcing every story into a black and white noir just to prove it has edge. If warm paper tones, crisp typography, and balanced contrast suit your agency portfolio, luxury brand, or editorial work better, choose the light side. Boldly.
              </p>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 pt-0.5 sm:pt-2 text-xs font-mono text-[#786c5e]">
                <div className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 sm:py-2 rounded-xl bg-[#efe9dc] border border-[#d8cebe] text-[10px] sm:text-xs">
                  <span className="size-1.5 sm:size-2 rounded-full bg-[#10b981]" />
                  <span>High-contrast inputs</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 sm:py-2 rounded-xl bg-[#efe9dc] border border-[#d8cebe] text-[10px] sm:text-xs">
                  <span className="size-1.5 sm:size-2 rounded-full bg-[#b45309]" />
                  <span>Warm paper grain</span>
                </div>
              </div>
            </div>

            {/* Right: Light form preview */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl sm:rounded-3xl p-4 sm:p-8 md:p-10 bg-white text-[#1c1917] shadow-[0_20px_50px_rgba(0,0,0,0.06),0_1px_4px_rgba(0,0,0,0.04)] border border-[#e2dcd0] space-y-3.5 sm:space-y-6">
                <div className="space-y-1 pb-2.5 sm:pb-4 border-b border-[#e2dcd0]">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#8c7355] font-bold">
                    CLIENT BRIEF
                  </span>
                  <h4 className="text-base sm:text-xl font-bold text-[#1c1917]">Project Inquiry</h4>
                </div>

                <div className="space-y-1 sm:space-y-2">
                  <label htmlFor="light-interlude-name" className="text-xs sm:text-sm font-medium text-[#443a2f]">
                    Your name
                  </label>
                  <input
                    id="light-interlude-name"
                    name="name"
                    autoComplete="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 sm:h-11 px-3.5 text-base sm:text-sm rounded-xl bg-[#faf8f5] border border-[#d8cebe] text-[#1c1917] placeholder:text-[#a89d8f] focus:outline-none focus:border-[#1c1917] focus:ring-1 focus:ring-[#1c1917]/10"
                  />
                </div>

                <div className="space-y-1 sm:space-y-2">
                  <div className="text-xs sm:text-sm font-medium text-[#443a2f] flex items-center justify-between">
                    <span>How ambitious?</span>
                    <span className="font-mono text-[11px] sm:text-xs font-semibold text-[#8c7355]">
                      {rating} / 5 Stars
                    </span>
                  </div>
                  <div className="flex gap-1.5 sm:gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`p-2 sm:p-3 rounded-xl border transition-all cursor-pointer min-h-[38px] sm:min-h-[44px] min-w-[38px] sm:min-w-[44px] flex items-center justify-center ${
                          s <= rating
                            ? "bg-[#fbf3e4] border-[#b45309] text-[#b45309] shadow-xs"
                            : "bg-[#faf8f5] border-[#e2dcd0] text-[#a89d8f] hover:border-[#b45309]/40"
                        }`}
                      >
                        <Star className="size-4 sm:size-5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmitted(true)}
                  className="w-full h-10.5 sm:h-11 rounded-xl bg-[#1c1917] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-[#38322d] transition-all cursor-pointer shadow-md active:scale-[0.98] min-h-[44px]"
                >
                  {submitted ? (
                    <>
                      <Check className="size-4 text-emerald-400" />
                      <span>Brief Recorded Successfully</span>
                    </>
                  ) : (
                    <>
                      <span>Send</span>
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LightSurfaceInterlude;
