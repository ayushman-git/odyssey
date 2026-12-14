"use client";

import { useState } from "react";

// Register values come from the mission transcript and Don Eyles's account of the
// landing. A row of dashes marks a value those sources do not give.
const UNKNOWN = "------";

const PHASES = [
  {
    id: "ignition",
    label: "Ignition",
    time: "102:33:05",
    altitude: "49,971 ft",
    verb: "06",
    noun: "63",
    prog: "63",
    r1: "+55597",
    r2: "-00022",
    r3: "+49971",
    progAlarm: false,
    verbMeaning: "DISPLAY DECIMAL",
    nounMeaning: "VELOCITY / ALTITUDE RATE / ALTITUDE",
    description:
      "The crew selected Program 63, the braking phase, with Verb 37 and confirmed the burn with PROCEED. At ignition the registers read 5,559.7 ft/s of velocity, 2.2 ft/s of descent and 49,971 ft of altitude. There is no decimal point on the panel: the crew had to know where it belonged.",
  },
  {
    id: "radar",
    label: "Radar Check",
    time: "102:38:21",
    altitude: "about 33,500 ft",
    verb: "16",
    noun: "68",
    prog: "63",
    r1: UNKNOWN,
    r2: UNKNOWN,
    r3: "-02900",
    progAlarm: false,
    verbMeaning: "MONITOR DECIMAL",
    nounMeaning: "RANGE TO SITE / TIME TO GO / DELTA-H",
    description:
      "Aldrin asks for Noun 68 to see its third register, DELTA-H: the gap between the altitude the landing radar measures and the altitude the computer has worked out. It is about 2,900 ft, within the expected error. Keeping this display up to date costs the computer a little extra time.",
  },
  {
    id: "alarm",
    label: "1202 Alarm",
    time: "102:38:26",
    altitude: "33,500 ft",
    verb: "05",
    noun: "09",
    prog: "63",
    r1: "01202",
    r2: UNKNOWN,
    r3: UNKNOWN,
    progAlarm: true,
    verbMeaning: "DISPLAY OCTAL",
    nounMeaning: "ALARM CODES",
    description:
      "The PROG light comes on and the display drops back to Noun 63. The light says only that something is wrong, so Aldrin keys Verb 5 Noun 9 to ask for the code. By the time he reads 1202, the software has already restarted itself. Armstrong radios: \"Give us a reading on the 1202 Program Alarm.\"",
  },
  {
    id: "approach",
    label: "P64 Approach",
    time: "102:42:31",
    altitude: "2,000 ft",
    verb: "06",
    noun: "64",
    prog: "64",
    r1: "-- 47",
    r2: "-00500",
    r3: "+02000",
    progAlarm: false,
    verbMeaning: "DISPLAY DECIMAL",
    nounMeaning: "TIME LEFT, LPD ANGLE / ALTITUDE RATE / ALTITUDE",
    description:
      "The lander has pitched forward so Armstrong can see ahead. The right half of the first register is an angle, 47 degrees here: he looks along that mark on his window to see where the computer is steering. It is taking them just short of a large, rocky crater.",
  },
  {
    id: "manual",
    label: "P66 Descent",
    time: "102:43:46",
    altitude: "300 ft",
    verb: "06",
    noun: "60",
    prog: "66",
    r1: "+00470",
    r2: "-00035",
    r3: "+00300",
    progAlarm: false,
    verbMeaning: "DISPLAY DECIMAL",
    nounMeaning: "FORWARD VELOCITY / ALTITUDE RATE / ALTITUDE",
    description:
      "Armstrong steers with the hand controller while the computer works the throttle to hold the descent rate he asks for. Aldrin reads the registers aloud: \"300 feet, down 3 1/2, 47 forward.\" The astronaut and the computer are flying together.",
  },
];

const ALL_LIGHTS = [
  "COMP ACTY", "UPLINK ACTY", "NO ATT",
  "STBY", "KEY REL", "OPR ERR",
  "TEMP", "GIMBAL LOCK", "PROG",
  "RESTART", "TRACKER", "ALT",
];

function DigitDisplay({ label, value, alarm }) {
  const padded = String(value).padStart(2, "0");
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-[8px] font-mono tracking-widest uppercase text-gray-400">
        {label}
      </span>
      <div className={`px-2 py-1.5 rounded min-w-[44px] text-center border ${
        alarm ? "border-gray-500 bg-gray-700" : "border-gray-700 bg-gray-800"
      }`}>
        <span
          className="text-[18px] font-mono font-semibold leading-none tracking-[0.15em] text-gray-100"
          style={{ fontFamily: "'Courier New', monospace" }}
        >
          {padded}
        </span>
      </div>
    </div>
  );
}

function RegisterRow({ label, value }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-[9px] font-mono text-gray-400 w-4 flex-shrink-0">{label}</span>
      <div className="flex-1 px-2.5 py-1.5 bg-gray-800 border border-gray-700 rounded">
        <span
          className="text-[13px] font-mono text-gray-200 tracking-[0.18em]"
          style={{ fontFamily: "'Courier New', monospace" }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

export default function DSKYPanel() {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const phase = PHASES[phaseIdx];

  return (
    <div className="my-10 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-900">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
        <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-0.5">
          Apollo 11 · July 20, 1969 · Interactive
        </p>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
          DSKY — Display and Keyboard Unit
        </p>
      </div>

      <div className="p-5 grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 items-start">
        {/* Hardware panel */}
        <div className="rounded-lg p-4 w-full sm:w-52 flex-shrink-0 bg-gray-900 border border-gray-700">
          {/* Indicator lights */}
          <div className="grid grid-cols-3 gap-x-2 gap-y-2 mb-4 pb-3.5 border-b border-gray-700/60">
            {ALL_LIGHTS.map((light) => {
              const active = light === "PROG" && phase.progAlarm;
              return (
                <div key={light} className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-all duration-500 ${
                    active ? "bg-gray-300" : "bg-gray-700 border border-gray-600"
                  }`} />
                  <span className={`text-[7px] font-mono tracking-widest uppercase leading-tight transition-colors duration-500 ${
                    active ? "text-white" : "text-gray-400"
                  }`}>
                    {light}
                  </span>
                </div>
              );
            })}
          </div>

          {/* VERB / NOUN / PROG */}
          <div className="flex justify-between mb-4 pb-3.5 border-b border-gray-700/60">
            <DigitDisplay label="VERB" value={phase.verb} alarm={false} />
            <DigitDisplay label="NOUN" value={phase.noun} alarm={false} />
            <DigitDisplay label="PROG" value={phase.prog} alarm={phase.progAlarm} />
          </div>

          {/* Registers */}
          <div className="space-y-2">
            <RegisterRow label="R1" value={phase.r1} />
            <RegisterRow label="R2" value={phase.r2} />
            <RegisterRow label="R3" value={phase.r3} />
          </div>

          <p className="text-[7px] font-mono text-gray-400 text-center mt-4 tracking-widest uppercase">
            VERB · NOUN · ENTR · CLR · RSET
          </p>
        </div>

        {/* Info panel */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400">{phase.time}</span>
            <span className="text-gray-300 dark:text-gray-600 text-[10px]">·</span>
            <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400">{phase.altitude}</span>
            {phase.progAlarm && (
              <>
                <span className="text-gray-300 dark:text-gray-600 text-[10px]">·</span>
                <span className="text-[9px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-600 px-1.5 py-0.5 rounded-[2px]">
                  Alarm 1202
                </span>
              </>
            )}
          </div>

          <div>
            <p className="text-[13px] font-medium text-gray-900 dark:text-gray-100 mb-2">{phase.label}</p>
            <p className="text-[13px] text-gray-600 dark:text-gray-400 leading-relaxed">{phase.description}</p>
          </div>

          <div>
            <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-2">
              Decoding the display
            </p>
            <div className="space-y-1.5">
              <div className="flex items-start gap-3">
                <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 w-8 flex-shrink-0">V{phase.verb}</span>
                <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">{phase.verbMeaning}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 w-8 flex-shrink-0">N{phase.noun}</span>
                <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">{phase.nounMeaning}</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
            Times are mission elapsed time. Dashes mark values the sources do not record.
          </p>

          <div>
            <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-2">
              Mission phase
            </p>
            <div className="flex flex-wrap gap-2">
              {PHASES.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setPhaseIdx(i)}
                  className={`px-2.5 py-1 text-[10px] font-mono rounded border transition-all ${
                    i === phaseIdx
                      ? "border-gray-900 dark:border-gray-100 bg-gray-900 dark:bg-white text-white dark:text-gray-900"
                      : "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400 dark:hover:border-gray-500"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
