import React from "react";
import { Meow_Script } from "next/font/google";
import { cormorant } from "@/lib/fonts/cormorant";

const meowScript = Meow_Script({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// Plain CSS animations: the masthead is visible on first paint, before any JS runs.
function HeroBanner() {
  return (
    <header className="relative pt-14 pb-10 md:pt-20 md:pb-14 w-full motion-safe:animate-[fadeIn_700ms_ease-out_both]">
      {/* Top masthead rule */}
      <div className="flex items-center gap-0 mb-8 origin-left motion-safe:animate-[ruleGrow_600ms_cubic-bezier(0.25,0,0,1)_both]">
        <div className="h-[2px] flex-1 bg-black dark:bg-white" />
        <div className="px-5">
          <span className="text-xs tracking-[0.22em] font-mono text-gray-500 dark:text-gray-400 uppercase">
            Vol. I &mdash; 2025
          </span>
        </div>
        <div className="h-[2px] flex-1 bg-black dark:bg-white" />
      </div>

      {/* Masthead title */}
      <div className="text-center">
        <h1
          className={`${cormorant.className} font-light leading-none text-black dark:text-white select-none motion-safe:animate-[fadeInUp_900ms_cubic-bezier(0.25,0,0,1)_100ms_both]`}
          style={{ fontSize: "clamp(4.5rem, 17vw, 15rem)", letterSpacing: "-0.02em" }}
        >
          ODYSSEY
        </h1>

        {/* Italic subtitle */}
        <div className="flex items-center justify-center gap-6 mt-4 motion-safe:animate-[fadeIn_600ms_ease-out_400ms_both]">
          <div className="flex-1 max-w-20 h-px bg-gray-300 dark:bg-gray-600" />
          <p
            className={`${cormorant.className} italic text-base md:text-lg text-gray-500 dark:text-gray-400 font-light tracking-wide`}
          >
            A Journal of Explorations
          </p>
          <div className="flex-1 max-w-20 h-px bg-gray-300 dark:bg-gray-600" />
        </div>
      </div>

      {/* Bottom rule with topic tags */}
      <div className="flex items-center gap-0 mt-7 motion-safe:animate-[fadeIn_600ms_ease-out_500ms_both]">
        <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
        <div className="flex items-center gap-3 px-5">
          {["Cosmos", "Technology", "Literature"].map((tag, i) => (
            <React.Fragment key={tag}>
              {i > 0 && (
                <span className="text-gray-300 dark:text-gray-600 text-sm">&middot;</span>
              )}
              <span className="text-xs tracking-[0.16em] font-mono text-gray-400 dark:text-gray-500 uppercase">
                {tag}
              </span>
            </React.Fragment>
          ))}
        </div>
        <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
      </div>

      {/* Byline */}
      <div className="text-center mt-5 motion-safe:animate-[fadeIn_600ms_ease-out_600ms_both]">
        <span className="text-xs tracking-[0.16em] font-mono text-gray-400 dark:text-gray-500 uppercase">
          Written by
        </span>{" "}
        <span
          className={`${meowScript.className} text-xl md:text-2xl text-gray-600 dark:text-gray-300`}
        >
          Ayushman
        </span>
      </div>
    </header>
  );
}

export default HeroBanner;
