/*
 * Two horizontal bars for the 10,000-row lag: where the time actually went
 * against where I first looked. Colours follow the architecture diagram
 * (amber for the hot path, slate for the rest) in both themes.
 */
const BARS = [
  { label: "Deep reactive proxies", seconds: 4.7, hot: true },
  { label: "Store and IPC bridge", seconds: 0.37, hot: false },
];

const LEFT = 236;
const RIGHT = 744;
const TRACK = RIGHT - LEFT;
const MAX = Math.max(...BARS.map((bar) => bar.seconds));

export default function LagBars() {
  return (
    <svg
      viewBox="0 0 760 150"
      width="100%"
      role="img"
      aria-label="Deep reactive proxies took about 4.7 seconds of the lag. The store and IPC bridge, which I blamed first, took 0.37 seconds."
      className="mx-auto block w-full max-w-[760px] font-light"
      fontSize="17"
    >
      {BARS.map((bar, i) => {
        const y = 28 + i * 62;
        const width = Math.max(6, Math.round((bar.seconds / MAX) * TRACK));
        const valueInside = width > 120;
        return (
          <g key={bar.label}>
            <text
              x="0"
              y={y + 15}
              dominantBaseline="central"
              className="fill-gray-700 dark:fill-gray-300"
            >
              {bar.label}
            </text>
            <rect
              x={LEFT}
              y={y}
              width={width}
              height="30"
              rx="4"
              className={
                bar.hot
                  ? "fill-[#fff4e6] stroke-[#b97934] dark:fill-[#22190d] dark:stroke-[#ad763b]"
                  : "fill-[#eef0f3] stroke-[#657184] dark:fill-[#181d25] dark:stroke-[#848e9e]"
              }
              strokeWidth="1.5"
            />
            <text
              x={valueInside ? LEFT + width - 12 : LEFT + width + 12}
              y={y + 15}
              dominantBaseline="central"
              textAnchor={valueInside ? "end" : "start"}
              className={
                bar.hot
                  ? "fill-[#7a4b1c] dark:fill-[#e2b27a]"
                  : "fill-gray-700 dark:fill-gray-300"
              }
              fontWeight="400"
            >
              {bar.seconds} s
            </text>
          </g>
        );
      })}
    </svg>
  );
}
