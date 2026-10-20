"use client";

import { useEffect, useRef, useState } from "react";
import { mountLaunchField, PALETTE } from "./launchField";

/*
 * A closing call to action on Seqora's launch field. The ember horizon rises
 * while the button is hovered or focused. Until the canvas paints (or if it
 * cannot), a static gradient in the same colours stands in.
 */
export default function SeqoraCTA({
  href = "https://seqora.dev",
  title = "The crossed-out lines are the whole product.",
  description = "Free for Mac and Windows. Tell me what annoys you.",
  label = "Get Seqora",
}) {
  const canvasRef = useRef(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const field = mountLaunchField(canvas, { reducedMotion });
    if (!field) return undefined;

    // Only drift while the section is on screen.
    const visibility = new IntersectionObserver((entries) => {
      field.setRunning(entries.some((entry) => entry.isIntersecting));
    });
    visibility.observe(canvas);

    return () => {
      visibility.disconnect();
      field.destroy();
    };
  }, []);

  return (
    <section
      className="not-prose relative isolate my-16 overflow-hidden rounded-2xl"
      style={{
        backgroundColor: PALETTE.ink,
        backgroundImage: `radial-gradient(85% 45% at 50% 118%, ${PALETTE.flame} 0%, ${PALETTE.ember} 38%, transparent 72%), radial-gradient(50% 50% at 15% -10%, ${PALETTE.cobalt}8c, transparent 75%)`,
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none"
        style={{
          backgroundImage: `radial-gradient(70% 40% at 50% 110%, ${PALETTE.flame} 0%, ${PALETTE.ember}aa 45%, transparent 75%)`,
          opacity: lit ? 0.9 : 0,
          transform: lit ? "translateY(0)" : "translateY(24px)",
        }}
      />

      <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-14 text-center sm:px-10">
        <p className="m-0 max-w-xl text-2xl font-normal leading-tight tracking-tight text-[#f4f4f1] sm:text-3xl">
          {title}
        </p>
        <p className="mb-7 mt-3 max-w-md text-sm leading-relaxed text-[#f4f4f1]/70 sm:text-base">
          {description}
        </p>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setLit(true)}
          onMouseLeave={() => setLit(false)}
          onFocus={() => setLit(true)}
          onBlur={() => setLit(false)}
          className="inline-flex items-center gap-2 rounded-full bg-[#f4f4f1] px-6 py-3 text-sm font-medium text-[#050506] no-underline shadow-[0_0_0_1px_rgba(244,244,241,0.35),0_8px_30px_rgba(226,88,28,0.25)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(244,244,241,0.5),0_10px_40px_rgba(226,88,28,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4b9eff] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          {label}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </section>
  );
}
