"use client";

import { useState } from "react";

const TOTAL_ERASABLE = 2048;

// Sizes are counted from ERASABLE_ASSIGNMENTS.agc in Luminary 099, the program that
// flew on Apollo 11: https://github.com/chrislgarry/Apollo-11/tree/master/Luminary099
const memorySegments = [
  {
    id: "registers",
    label: "Registers & Counters",
    words: 49,
    usage: "Hardware",
    barClass: "bg-gray-900 dark:bg-gray-200",
    description:
      "The first 49 addresses are the processor's own registers, its clocks and the counters wired to the spacecraft. Two of them, CDUT and CDUS, held the rendezvous radar's antenna angles. Every pulse into a counter cost the computer one memory cycle, which is how the radar stole time during the landing.",
  },
  {
    id: "coresets",
    label: "Core Sets",
    words: 96,
    usage: "Executive",
    barClass: "bg-gray-700 dark:bg-gray-300",
    description:
      "Eight sets of 12 words. Every job needed one for as long as it existed, to hold its priority, its place in the program and its working registers. When a job was requested and all eight were taken, the Executive raised alarm 1202.",
  },
  {
    id: "vac",
    label: "VAC Areas",
    words: 220,
    usage: "Executive",
    barClass: "bg-gray-600 dark:bg-gray-400",
    description:
      "Five areas of 44 words, one to mark the area as in use and 43 for intermediate results. Jobs that did vector and matrix maths needed one of these as well as a core set. Running out of them raised alarm 1201.",
  },
  {
    id: "restart",
    label: "Task & Restart Tables",
    words: 64,
    usage: "Executive",
    barClass: "bg-gray-500 dark:bg-gray-500",
    description:
      "The Waitlist, which held tasks due to run at a set time, and the phase tables that recorded how far each vital computation had got. After a restart, the phase tables told the computer where to pick up again.",
  },
  {
    id: "dsky",
    label: "DSKY Interface",
    words: 63,
    usage: "Display / Input",
    barClass: "bg-gray-400 dark:bg-gray-600",
    description:
      "Working storage for the display and keyboard, including a copy of what each digit on the panel should show. The program that drove it was called Pinball.",
  },
  {
    id: "nav",
    label: "Navigation State",
    words: 224,
    usage: "Navigation",
    barClass: "bg-gray-500 dark:bg-gray-400",
    description:
      "Position and velocity for both spacecraft, the REFSMMAT matrix that tied the gyro platform to the stars, and the 162-word W-matrix, which tracked how uncertain the navigation was.",
  },
  {
    id: "shared",
    label: "Everything Else",
    words: 1332,
    usage: "Mostly shared",
    barClass: "bg-gray-300 dark:bg-gray-700",
    description:
      "Guidance targets, autopilot variables, radar readings, alignment data and scratch space. There was not enough room for every program to have its own, so addresses were reused by programs that never ran together. Peter Adler, who worked on the code, recalled some locations being shared seven ways.",
  },
];

export default function AGCMemoryMap() {
  const [selected, setSelected] = useState(null);

  const handleSelect = (seg) => {
    setSelected((prev) => (prev?.id === seg.id ? null : seg));
  };

  return (
    <div className="my-10 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-0.5">
              Apollo Guidance Computer — Block II
            </p>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Memory Architecture
            </p>
          </div>
          <div className="flex gap-6 text-right font-mono">
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest">ROM</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">36,864 words</p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">approx. 72 KB</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest">RAM</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">2,048 words</p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">approx. 4 KB</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* ROM vs RAM proportion bar */}
        <div>
          <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-2">
            Total memory (proportional)
          </p>
          <div className="flex h-7 rounded overflow-hidden text-[10px] font-mono">
            <div
              className="flex items-center justify-center text-white bg-gray-700 dark:bg-gray-600"
              style={{ width: `${(36864 / 38912) * 100}%` }}
            >
              Core Rope ROM — 36,864 words
            </div>
            <div
              className="flex items-center justify-center text-white bg-gray-500 dark:bg-gray-500"
              style={{ width: `${(2048 / 38912) * 100}%` }}
            >
              RAM
            </div>
          </div>
          <p className="text-[10px] font-mono text-gray-500 dark:text-gray-400 mt-1.5">
            Software was literally{" "}
            <span className="italic">woven into wire</span> in the ROM — copper
            threads passed through or around magnetic cores by hand. Each module
            took about eight weeks to make.
          </p>
        </div>

        {/* Erasable memory breakdown */}
        <div>
          <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-2">
            Erasable memory breakdown — select a segment to explore
          </p>

          {/* Segmented bar */}
          <div className="flex h-10 rounded overflow-hidden mb-3 cursor-pointer" role="list">
            {memorySegments.map((seg) => (
              <div
                key={seg.id}
                role="listitem"
                aria-label={seg.label}
                onClick={() => handleSelect(seg)}
                className={`transition-all duration-150 hover:brightness-110 active:brightness-90 ${seg.barClass}`}
                style={{
                  width: `${(seg.words / TOTAL_ERASABLE) * 100}%`,
                  opacity: selected && selected.id !== seg.id ? 0.35 : 1,
                }}
              />
            ))}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {memorySegments.map((seg) => (
              <button
                key={seg.id}
                onClick={() => handleSelect(seg)}
                className="flex items-center gap-1.5 text-[11px] font-mono text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
              >
                <span className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 ${seg.barClass}`} />
                {seg.label}
                <span className="text-gray-500 dark:text-gray-400">({seg.words}w)</span>
              </button>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        {selected ? (
          <div className="rounded-lg p-4 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/40">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${selected.barClass}`} />
              <span className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                {selected.label}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400">
                {selected.usage}
              </span>
              <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 ml-auto">
                {selected.words} words ·{" "}
                {Math.round((selected.words * 15) / 8)} bytes ·{" "}
                {((selected.words / TOTAL_ERASABLE) * 100).toFixed(1)}% of RAM
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-[13px] leading-relaxed">
              {selected.description}
            </p>
          </div>
        ) : (
          <div className="rounded-lg p-4 border border-dashed border-gray-200 dark:border-gray-700 text-center">
            <p className="text-[12px] font-mono text-gray-500 dark:text-gray-400">
              Select a segment to see what lived there. Sizes are counted from the
              Apollo 11 source code.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
