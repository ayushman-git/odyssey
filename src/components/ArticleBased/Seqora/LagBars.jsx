/*
 * Two horizontal bars for the 10,000-row lag: where the time actually went
 * against where I first looked. Plain HTML so the labels stay the site's
 * type size on a phone. Colours follow the architecture diagram: amber for
 * the hot path, slate for the rest, in both themes.
 */
const BARS = [
  { label: "Deep reactive proxies", seconds: 4.7, hot: true },
  { label: "Store and IPC bridge", seconds: 0.37, hot: false },
];

const MAX = Math.max(...BARS.map((bar) => bar.seconds));

export default function LagBars() {
  return (
    <div
      className="not-prose mx-auto my-6 flex w-full max-w-[680px] flex-col gap-5"
      role="img"
      aria-label="Deep reactive proxies took about 4.7 seconds of the lag. The store and IPC bridge, which I blamed first, took 0.37 seconds."
    >
      {BARS.map((bar) => {
        const pct = Math.max(4, Math.round((bar.seconds / MAX) * 100));
        const inside = pct > 30;
        return (
          <div key={bar.label} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-5">
            <div className="text-base font-light text-gray-700 dark:text-gray-300 sm:w-52 sm:shrink-0">
              {bar.label}
            </div>
            <div className="flex flex-1 items-center gap-3">
              <div
                className={
                  "flex h-8 items-center justify-end rounded border px-3 text-sm " +
                  (bar.hot
                    ? "border-[#b97934] bg-[#fff4e6] text-[#7a4b1c] dark:border-[#ad763b] dark:bg-[#22190d] dark:text-[#e2b27a]"
                    : "border-[#657184] bg-[#eef0f3] dark:border-[#848e9e] dark:bg-[#181d25]")
                }
                style={{ width: `${pct}%` }}
              >
                {inside ? `${bar.seconds} s` : null}
              </div>
              {inside ? null : (
                <span className="text-sm text-gray-700 dark:text-gray-300">{bar.seconds} s</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
