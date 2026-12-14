"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { OBSERVER, TIME_SCALE } from "@/lib/observer";
import DeferredClientSection from "../DeferredClientSection";
import SocialLinks from "../SocialLinks";
import WhatImListeningTo from "../WhatImListeningTo";
import StarTrails, { arrivalTime, azimuthX } from "./StarTrails";

// Each link hangs from its bearing on the horizon's azimuth scale. North is home.
const bearings = [
  { azimuth: -30, name: "About", href: "/#about" },
  { azimuth: -15, name: "Projects", href: "/#projects" },
  { azimuth: 0, name: "Home", href: "/" },
  { azimuth: 15, name: "Stack", href: "/#my-stack" },
  { azimuth: 30, name: "Blog", href: "/blog" },
];

const captionClass = "font-mono text-[10px] uppercase tracking-[0.2em] text-white/45";
const gutterClass = "px-6 md:px-16 lg:px-24";

const observerTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: OBSERVER.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const observerOffset = 330; // minutes east of UTC

// The sky scrolls slower than the page, so the horizon rises into the frame last.
const PARALLAX = 0.4;

// Null until mounted: the server cannot know the visitor's clock.
function useNow(interval) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

function Exposure() {
  const now = useNow(1000);
  const seconds = now === null ? 0 : Math.max(0, Math.floor((now - arrivalTime()) / 1000));
  const part = (value) => String(value).padStart(2, "0");
  return (
    <span className="tabular-nums">
      {part(Math.floor(seconds / 3600))}:{part(Math.floor(seconds / 60) % 60)}:{part(seconds % 60)}
    </span>
  );
}

// The visitor's clock gives their rough longitude, and so how long the sky
// takes to turn from over Hyderabad to over them.
function SameSky() {
  const time = useNow(15000);
  const now = new Date(time ?? 0);
  const lag = observerOffset + now.getTimezoneOffset();
  const hours = Math.floor(Math.abs(lag) / 60);
  const minutes = Math.abs(lag) % 60;
  const span = [hours && `${hours}h`, minutes && `${minutes}m`].filter(Boolean).join(" ");

  let yours = "The same stars, right now";
  if (lag > 0) yours = `These stars reach you in about ${span}`;
  if (lag < 0) yours = `These stars passed over you about ${span} ago`;

  // Blank, not absent, before the clock is known, so the footer keeps its height.
  const rows = [
    [OBSERVER.name, time === null ? "\u00a0" : `${observerTime.format(now)} ${OBSERVER.timeZoneLabel}`],
    ["Your sky", time === null ? "\u00a0" : yours],
  ];

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-white/40">{label}</dt>
          <dd className="tabular-nums text-white/80">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function HorizonFooter() {
  const [layout, setLayout] = useState(null);
  const pinned =
    layout && azimuthX(30) * layout.scale + 48 <= layout.width / 2;
  const footerRef = useRef(null);
  const skyRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const remaining = footerRef.current.getBoundingClientRect().bottom - window.innerHeight;
      skyRef.current.style.transform = `translate3d(0, ${Math.max(0, remaining) * PARALLAX}px, 0)`;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="relative z-20">
      <div className="max-w-7xl mx-auto">
        <WhatImListeningTo variant="default" />
      </div>

      <footer
        ref={footerRef}
        className="relative mt-28 md:mt-48 overflow-hidden rounded-none md:rounded-b-2xl bg-black text-white"
      >
        <div className="relative h-[92svh] min-h-[520px] max-h-[980px] overflow-hidden">
          <div ref={skyRef} className="absolute inset-0 will-change-transform">
            <DeferredClientSection className="h-full" placeholderClassName="h-full" rootMargin="500px">
              <StarTrails onLayout={setLayout} />
            </DeferredClientSection>
          </div>
          <div className={`absolute inset-x-0 top-6 flex flex-wrap justify-between gap-x-8 gap-y-2 ${gutterClass}`}>
            <p className={captionClass}>
              Looking north · {OBSERVER.name} {OBSERVER.lat.toFixed(2)}°N {OBSERVER.lon.toFixed(2)}°E
            </p>
            <p className={captionClass}>
              Exposure <Exposure /> since you arrived · sky ×{TIME_SCALE}
            </p>
          </div>
        </div>

        {pinned ? (
          <nav aria-label="Footer" className="relative h-8">
            {bearings.map(({ azimuth, name, href }) => (
              <Link
                key={name}
                href={href}
                className="absolute top-0 -translate-x-1/2 text-sm text-white/70 hover:text-white transition-colors duration-300"
                style={{ left: `calc(50% + ${azimuthX(azimuth) * layout.scale}px)` }}
              >
                {name}
              </Link>
            ))}
          </nav>
        ) : (
          <nav aria-label="Footer" className={`flex justify-between pt-2 ${gutterClass}`}>
            {bearings.map(({ name, href }) => (
              <Link
                key={name}
                href={href}
                className="text-sm text-white/70 hover:text-white transition-colors duration-300"
              >
                {name}
              </Link>
            ))}
          </nav>
        )}

        <div className={`pt-14 md:pt-20 pb-8 ${gutterClass}`}>
          <div className="flex flex-col items-center text-center space-y-6">
            <SameSky />
            <SocialLinks variant="default" />
          </div>

          <div className={`mt-12 pt-5 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-2 ${captionClass}`}>
            <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Ayushman Gupta</p>
            <p>Star data: d3-celestial · stereographic, facing north</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
