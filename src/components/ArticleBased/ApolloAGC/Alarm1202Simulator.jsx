"use client";

import { useState } from "react";

// How the slots filled is a simplified reconstruction. The margins, the cause and the
// order of events follow Don Eyles's "Tales from the Lunar Module Guidance Computer";
// job names and priorities come from the Luminary 099 source code.
const STOLEN = 13;

// Jobs in the slots. `vac: true` means the job also holds one of the five VAC areas.
const servicer = { name: "SERVICER", priority: 20, vac: true, note: "Navigation, guidance, throttle, displays" };
const stuck = { name: "SERVICER", priority: 20, vac: true, stale: true, note: "Unfinished, still holding its slot" };
const landingRadar = { name: "LRHJOB", priority: 32, note: "Read altitude from the landing radar" };
const autopilot = { name: "1/ACCS", priority: 27, note: "Update the autopilot's acceleration estimate" };
const monitor = { name: "MONDO", priority: 30, note: "Refresh the Verb 16 Noun 68 display" };

const STAGES = [
  {
    id: "planned",
    title: "The Landing as Planned",
    subtitle: "Every two seconds, one big job",
    description:
      "Every two seconds the computer reads its accelerometers and requests a large job called SERVICER, which works out position, guidance, throttle and displays. It finishes with time to spare, gives its slot back, and the cycle repeats. Short, higher-priority jobs cut in as needed.",
    jobs: [servicer, autopilot],
    droppedJobs: [],
    work: 85,
    stolen: 0,
    alarmCode: null,
  },
  {
    id: "stolen",
    title: "The Radar Starts Stealing Time",
    subtitle: "102:33 to 102:38 · the early descent",
    description:
      "On the real flight the rendezvous radar's mode switch is in SLEW or AUTO. An electrical mismatch makes the computer's two antenna-angle counters tick up and down almost constantly, thousands of times a second. Each tick costs one memory cycle. No job is created and no slot is filled: about 13% of the computer's time just disappears. It still fits.",
    jobs: [servicer, autopilot],
    droppedJobs: [],
    work: 85,
    stolen: STOLEN,
    alarmCode: null,
  },
  {
    id: "overload",
    title: "More Work Than Time",
    subtitle: "102:38:21 · about 33,500 ft",
    description:
      "The landing radar locks on, which adds work. Then Aldrin calls up Verb 16 Noun 68 to check it, which adds a little more. The total passes 100%. SERVICER has the lowest priority, so it is the job that fails to finish in two seconds. The next SERVICER is requested anyway and takes another slot while the old one waits.",
    jobs: [servicer, stuck, stuck, landingRadar, monitor],
    droppedJobs: [],
    work: 90,
    stolen: STOLEN,
    alarmCode: null,
  },
  {
    id: "overflow",
    title: "No Core Sets",
    subtitle: "102:38:26 · alarm 1202",
    description:
      "Unfinished copies of SERVICER pile up until all eight slots are taken. The next job request cannot be met, so the Executive raises 1202. Had the request been for a job that also needed one of the five VAC areas, the code would have been 1201. Both mean the same thing: there is no room for another job.",
    jobs: [servicer, stuck, stuck, stuck, stuck, landingRadar, autopilot, monitor],
    droppedJobs: [],
    work: 90,
    stolen: STOLEN,
    alarmCode: "1202",
  },
  {
    id: "restart",
    title: "Software Restart",
    subtitle: "Keep what matters, drop the rest",
    description:
      "The Executive calls BAILOUT. The job slots are wiped and only restart-protected work is rebuilt, from its last saved waypoint. One SERVICER returns: the newest. The stale copies are gone, and so is the Noun 68 display, which was never marked as vital. That is enough to fit again. When Aldrin calls the display back up, a second 1202 follows.",
    jobs: [servicer],
    droppedJobs: [
      { name: "SERVICER ×4", reason: "Only the most recent copy is restarted" },
      { name: "MONDO", reason: "Not restart-protected, so the display falls back to Noun 63" },
    ],
    work: 87,
    stolen: STOLEN,
    alarmCode: "1202",
  },
  {
    id: "approach",
    title: "Three More in 40 Seconds",
    subtitle: "102:42:17 onwards · 3,000 ft down to 770 ft",
    description:
      "Program 64 lets the crew move the landing site, which is extra work and all of it essential. Now a restart clears the slots but cannot lighten the load, so the alarms keep coming: 1201, 1202, 1202. Then Armstrong switches the autopilot to attitude hold and takes over in Program 66. Both lighten the load, and there are no more alarms in the last two and a half minutes to touchdown.",
    jobs: [servicer, stuck, stuck, stuck, stuck, landingRadar, autopilot],
    droppedJobs: [],
    work: 91,
    stolen: STOLEN,
    alarmCode: "1201",
  },
];

function TimeBar({ work, stolen }) {
  const total = work + stolen;
  const over = total > 100;
  // The track is 110 units wide so an overload can run past the 100% mark.
  const pct = (n) => `${(n / 110) * 100}%`;

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5 gap-3">
        <span className="text-[10px] font-mono tracking-widest uppercase text-gray-500 dark:text-gray-400">
          Time needed per 2 seconds
        </span>
        <span className={`text-[11px] font-mono font-medium ${
          over ? "text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-400"
        }`}>
          about {total}%
        </span>
      </div>
      <div className="relative h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden flex">
        <div
          className="h-full transition-all duration-500 bg-gray-400 dark:bg-gray-500"
          style={{ width: pct(work) }}
        />
        <div
          className="h-full transition-all duration-500 bg-gray-800 dark:bg-gray-200"
          style={{ width: pct(stolen) }}
        />
        <div className="absolute inset-y-0 w-px bg-red-600 dark:bg-red-400" style={{ left: pct(100) }} />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[10px] font-mono text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-gray-400 dark:bg-gray-500" /> Useful work {work}%
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-gray-800 dark:bg-gray-200" /> Stolen by radar counters {stolen}%
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-px h-2.5 bg-red-600 dark:bg-red-400" /> All the time there is
        </span>
      </div>
    </div>
  );
}

function JobSlot({ job, index }) {
  if (!job) {
    return (
      <div className="flex items-center gap-2.5 px-3 py-2 rounded border border-dashed border-gray-200 dark:border-gray-700">
        <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 w-3 text-center">{index + 1}</span>
        <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 italic">free</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-start gap-2.5 px-3 py-2 rounded border border-l-2 transition-all duration-300 ${
        job.stale
          ? "border-gray-400 bg-gray-100 dark:border-gray-600 dark:bg-gray-800/60"
          : "border-gray-200 border-l-gray-800 dark:border-gray-700 dark:border-l-gray-300"
      }`}
    >
      <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 w-3 text-center flex-shrink-0 mt-0.5">
        {index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-0.5">
          <span className="text-[11px] font-mono font-medium text-gray-800 dark:text-gray-200">
            {job.name}
          </span>
          <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400">priority {job.priority}</span>
          {job.vac && (
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
              + VAC area
            </span>
          )}
          {job.stale && (
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
              stuck
            </span>
          )}
        </div>
        <p className="text-[10px] font-mono text-gray-500 dark:text-gray-400 leading-relaxed">
          {job.note}
        </p>
      </div>
    </div>
  );
}

export default function Alarm1202Simulator() {
  const [step, setStep] = useState(0);
  const stage = STAGES[step];

  const slotsUsed = stage.jobs.length;
  const slots = Array.from({ length: 8 }, (_, i) => stage.jobs[i] || null);

  return (
    <div className="my-10 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-900 font-mono">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-0.5">
              Apollo 11 · July 20, 1969 · Illustration
            </p>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
              The 1202 Program Alarm
            </p>
          </div>
          {stage.alarmCode && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-gray-400 dark:border-gray-600 bg-gray-100 dark:bg-gray-800/60">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-600 dark:bg-gray-400 animate-pulse" />
              <span className="text-xs text-gray-600 dark:text-gray-400 tracking-widest uppercase">
                ALARM {stage.alarmCode}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setStep(i)}
            aria-label={`Step ${i + 1}: ${s.title}`}
            className={`flex-1 py-2.5 text-[10px] tracking-widest uppercase transition-colors ${
              i === step
                ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border-b-2 border-gray-900 dark:border-gray-100"
                : "bg-gray-50 dark:bg-gray-800/40 text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-400"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="p-5 space-y-5">
        {/* Stage info */}
        <div>
          <p className="text-xs text-gray-800 dark:text-gray-200 font-medium mb-0.5">{stage.title}</p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-3">{stage.subtitle}</p>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 leading-relaxed">{stage.description}</p>
        </div>

        <TimeBar work={stage.work} stolen={stage.stolen} />

        {/* Core sets */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] tracking-widest uppercase text-gray-500 dark:text-gray-400">
              Executive core sets
            </p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">
              <span className={slotsUsed === 8 ? "text-gray-900 dark:text-gray-100 font-medium" : "text-gray-700 dark:text-gray-300"}>
                {slotsUsed}
              </span>
              {" / 8 in use"}
            </p>
          </div>
          <div className="space-y-1.5">
            {slots.map((job, i) => (
              <JobSlot key={i} job={job} index={i} />
            ))}
          </div>
        </div>

        {/* Dropped jobs */}
        {stage.droppedJobs.length > 0 && (
          <div>
            <p className="text-[10px] tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-2">
              Dropped by the restart
            </p>
            <div className="space-y-1.5">
              {stage.droppedJobs.map((d, i) => (
                <div key={i} className="flex items-start gap-2.5 px-3 py-2 rounded border border-dashed border-gray-200 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">✕</span>
                  <div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 line-through">{d.name}</p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">{d.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
          Percentages are rounded from Don Eyles&apos;s account. Which job sat in which slot is illustrative.
        </p>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-1">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Prev
          </button>
          <span className="text-[10px] text-gray-500 dark:text-gray-400 tracking-widest uppercase">
            Step {step + 1} / {STAGES.length}
          </span>
          <button
            onClick={() => setStep((s) => Math.min(STAGES.length - 1, s + 1))}
            disabled={step === STAGES.length - 1}
            className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
