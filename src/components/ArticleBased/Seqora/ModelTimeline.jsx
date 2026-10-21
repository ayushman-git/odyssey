/*
 * Which model was on the job, week by week, from the first commit to the day
 * the post went up. One lane per model, filled where it was in use. Plain
 * HTML so the labels stay the site's type size on a phone. Colours follow the
 * architecture diagram: amber for Anthropic, slate for OpenAI, in both themes.
 * The icons are the OpenAI and Anthropic marks, drawn in the lane's colour.
 */
const START = Date.UTC(2026, 6, 28); // 28 July 2026, first commit
const END = Date.UTC(2026, 9, 21); // 21 October 2026, the post's date
const SWITCH = Date.UTC(2026, 8, 22); // moved to Claude Code

const LANES = [
  { name: "GPT 5.6, Sol, Luna", job: "first drafts", vendor: "openai", from: START, to: SWITCH },
  { name: "Fable", job: "planning", vendor: "anthropic", from: SWITCH, to: END },
  { name: "Opus", job: "typing", vendor: "anthropic", from: SWITCH, to: END },
  { name: "Sol 6.1, Astra", job: "testing, assets", vendor: "openai", from: Date.UTC(2026, 8, 1), to: END },
];

const TICKS = [
  { at: START, label: "28 Jul" },
  { at: Date.UTC(2026, 8, 1), label: "1 Sep" },
  { at: Date.UTC(2026, 9, 1), label: "1 Oct" },
  { at: END, label: "21 Oct" },
];

const pct = (t) => ((t - START) / (END - START)) * 100;

const PATHS = {
  openai:
    "M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z",
  anthropic:
    "M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z",
};

const BAR = {
  anthropic:
    "border-[#b97934] bg-[#fff4e6] text-[#b97934] dark:border-[#ad763b] dark:bg-[#22190d] dark:text-[#ad763b]",
  openai:
    "border-[#657184] bg-[#eef0f3] text-[#657184] dark:border-[#848e9e] dark:bg-[#181d25] dark:text-[#848e9e]",
};

function Mark({ vendor }) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" className="shrink-0 fill-current">
      <path d={PATHS[vendor]} />
    </svg>
  );
}

export default function ModelTimeline() {
  return (
    <div
      className="not-prose mx-auto my-6 w-full max-w-[680px]"
      role="img"
      aria-label="Which model was on the job, by week. GPT 5.6, Sol and Luna on Codex from 28 July to late September. Fable and Opus in Claude Code from late September on. Sol 6.1 and Astra on Codex from September on, for testing and assets."
    >
      <div className="flex flex-col gap-4 sm:gap-3">
        <div className="relative hidden h-5 sm:ml-52 sm:block">
          {TICKS.map((tick, i) => (
            <span
              key={tick.label}
              className="absolute top-0 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400"
              style={{
                left: `${pct(tick.at)}%`,
                transform: i === 0 ? "none" : i === TICKS.length - 1 ? "translateX(-100%)" : "translateX(-50%)",
              }}
            >
              {tick.label}
            </span>
          ))}
        </div>

        <div className="relative flex flex-col gap-4 sm:gap-3">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 right-0 sm:left-52">
            {TICKS.map((tick) => (
              <div
                key={tick.label}
                className="absolute inset-y-0 hidden border-l border-gray-200 sm:block dark:border-gray-800"
                style={{ left: `${pct(tick.at)}%` }}
              />
            ))}
            <div
              className="absolute inset-y-0 border-l border-dashed border-gray-400 dark:border-gray-500"
              style={{ left: `${pct(SWITCH)}%` }}
            />
          </div>

          {LANES.map((lane) => (
            <div key={lane.name} className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
              <div className="sm:w-52 sm:shrink-0">
                <div className="text-base font-light leading-tight text-gray-700 dark:text-gray-300">{lane.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{lane.job}</div>
              </div>
              <div className="relative h-8 w-full sm:flex-1">
                <div
                  className={"absolute inset-y-0 flex items-center gap-2 rounded border px-2 " + BAR[lane.vendor]}
                  style={{ left: `${pct(lane.from)}%`, width: `${pct(lane.to) - pct(lane.from)}%` }}
                >
                  <Mark vendor={lane.vendor} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="relative hidden h-5 sm:ml-52 sm:block">
          <span
            className="absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400"
            style={{ left: `${pct(SWITCH)}%` }}
          >
            moved to Claude Code
          </span>
        </div>

        <p className="m-0 text-xs text-gray-500 sm:hidden dark:text-gray-400">
          28 July on the left, 21 October on the right. The dashed line is 22 September.
        </p>
      </div>
    </div>
  );
}
