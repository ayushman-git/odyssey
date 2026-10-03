"use client";

import { useEffect, useState } from "react";
import Planisphere from "./Planisphere";
import { buildPlanisphere, formatDec, formatRa } from "./chart";
import { skillTreeData } from "./data/skillTreeData";

const Label = ({ children, className = "" }) => (
  <span className={`font-mono text-[11px] uppercase tracking-[0.18em] ${className}`}>{children}</span>
);

// A tool's logo, drawn in the page's own white from the mark in public/toolkit
// (Simple Icons). Skills without a logo get the dot they have on the chart.
const Mark = ({ slug, size }) =>
  slug ? (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 bg-current"
      style={{
        width: size,
        height: size,
        mask: `url(/toolkit/${slug}.svg) center / contain no-repeat`,
        WebkitMask: `url(/toolkit/${slug}.svg) center / contain no-repeat`,
      }}
    />
  ) : (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <span className="h-1 w-1 rounded-full bg-current opacity-60" />
    </span>
  );

function Tool({ star, hover, onHover, children }) {
  const hub = star.kind === "hub";
  return (
    <div
      onPointerEnter={() => onHover(star.id)}
      onPointerLeave={() => onHover(-1)}
      className={`flex cursor-default items-center transition-colors duration-200 ${
        hub ? "gap-3 text-lg font-medium tracking-tight" : "gap-3 text-sm"
      } ${star.id === hover || hub ? "text-white" : "text-gray-400"}`}
    >
      <Mark slug={star.icon} size={hub ? 22 : 14} />
      <span>{star.name}</span>
      {children}
    </div>
  );
}

export default function MyStack() {
  const [chart, setChart] = useState(null);
  const [current, setCurrent] = useState(0);
  const [hover, setHover] = useState(-1);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/sky/stars.bin").then((res) => res.arrayBuffer()),
      fetch("/sky/chart.json").then((res) => res.json()),
    ])
      .then(([buffer, sky]) => {
        if (!cancelled) setChart(buildPlanisphere(skillTreeData, new Int16Array(buffer), sky.stars));
      })
      .catch((error) => console.error("Toolkit chart failed to load", error));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!chart) return <div className="h-[1100px]" aria-hidden="true" />;

  const sector = chart.sectors[current];
  const star = hover >= 0 ? chart.stars[hover] : null;

  return (
    <section aria-labelledby="toolkit-title">
      <div className="px-6 md:px-16 lg:px-24">
        <header className="mx-auto max-w-6xl">
          <h2 id="toolkit-title" className="text-5xl font-semibold tracking-tight text-white md:text-7xl">
            Toolkit
          </h2>
        </header>
      </div>

      <div className="mt-10 md:mt-4">
        <Planisphere chart={chart} current={current} hover={hover} onCurrent={setCurrent} onHover={setHover} />
      </div>

      <div className="px-6 md:px-16 lg:px-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4 border-b border-white/15 pb-4">
            <nav aria-label="Toolkit disciplines" className="flex flex-wrap gap-x-8 gap-y-2">
              {chart.sectors.map((option) => {
                const selected = option.index === current;
                return (
                  <button
                    key={option.name}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCurrent(option.index)}
                    className={`relative transition-colors duration-300 ${
                      selected ? "text-white" : "text-gray-500 hover:text-gray-200"
                    }`}
                  >
                    <Label>{option.name}</Label>
                    {selected && <span className="absolute -bottom-[17px] left-0 right-0 h-px bg-[#ff5b45]" />}
                  </button>
                );
              })}
            </nav>
            {/* What the star under the cursor really is. */}
            <p className="text-gray-500" aria-live="polite">
              {star && (
                <Label>
                  {star.properName ? `${star.properName} · ` : ""}RA {formatRa(star.ra)} · Dec {formatDec(star.dec)} · mag{" "}
                  {star.mag.toFixed(1)}
                </Label>
              )}
            </p>
          </div>

          <div aria-live="polite" className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
            <div>
              <h3 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{sector.name}</h3>
              <p className="mt-2 text-gray-400">{sector.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
              {sector.hubs.map((hub) => (
                <div key={hub.id}>
                  <Tool star={hub} hover={hover} onHover={setHover} />
                  {hub.children.length ? (
                    <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
                      {hub.children.map((id) => (
                        <Tool key={id} star={chart.stars[id]} hover={hover} onHover={setHover} />
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 border-t border-white/10 pt-3 text-sm text-gray-500">{hub.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
