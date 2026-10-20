/*
 * Seqora's launch colour field, ported from the app's launch-field.ts:
 * drifting lobes of cobalt, azure and ember over ink, under a vignette and
 * film grain. The lobes here are tuned for a short closing banner, so the
 * ember horizon leads and the cobalt stays in the top corner.
 */

export const PALETTE = {
  ink: "#050506",
  midnight: "#080b14",
  navy: "#0c1a3a",
  cobalt: "#1c4bb8",
  azure: "#4b9eff",
  haze: "#93a9bd",
  ember: "#7a2a0c",
  flame: "#e2581c",
};

const LOBES = [
  { x: 0.12, y: -0.1, radius: 0.95, stretchX: 1.6, stretchY: 0.75, rotation: -0.24, opacity: 0.7, core: PALETTE.cobalt, edge: PALETTE.navy, drift: 0.05, phase: 0 },
  { x: 0.86, y: -0.12, radius: 0.5, stretchX: 1.7, stretchY: 0.5, rotation: 0.1, opacity: 0.22, core: PALETTE.azure, edge: PALETTE.cobalt, drift: 0.04, phase: 1.7 },
  { x: 0.5, y: 1.18, radius: 0.85, stretchX: 2.4, stretchY: 0.55, rotation: -0.03, opacity: 0.95, core: PALETTE.flame, edge: PALETTE.ember, drift: 0.035, phase: 4.4 },
  // Ink lobes carve the light back so the copy sits on a quiet centre.
  { x: 0.5, y: 0.45, radius: 0.45, stretchX: 1.8, stretchY: 0.8, rotation: 0, opacity: 0.6, core: PALETTE.ink, edge: PALETTE.midnight, drift: 0.012, phase: 2.2 },
  { x: 1.1, y: 0.4, radius: 0.6, stretchX: 0.82, stretchY: 1.3, rotation: 0.3, opacity: 0.85, core: PALETTE.ink, edge: PALETTE.midnight, drift: 0.025, phase: 5.3 },
];

const GRAIN_SIZE = 256;
const GRAIN_TILES = 3;
const FRAME_INTERVAL = 32;

function makeGrain(context) {
  const patterns = [];
  let seed = 0x7a6f31d9;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 0xffffffff;
  };
  for (let tile = 0; tile < GRAIN_TILES; tile += 1) {
    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = GRAIN_SIZE;
    grainCanvas.height = GRAIN_SIZE;
    const grainContext = grainCanvas.getContext("2d");
    if (!grainContext) continue;
    const grain = grainContext.createImageData(GRAIN_SIZE, GRAIN_SIZE);
    for (let i = 0; i < grain.data.length; i += 4) {
      // Two samples averaged, centred on mid-grey so `overlay` stays neutral.
      const value = 128 + (random() + random() - 1) * 96;
      grain.data[i] = value;
      grain.data[i + 1] = value;
      grain.data[i + 2] = value;
      grain.data[i + 3] = 255;
    }
    grainContext.putImageData(grain, 0, 0);
    const pattern = context.createPattern(grainCanvas, "repeat");
    if (pattern) patterns.push(pattern);
  }
  return patterns;
}

/**
 * Paints the field into `canvas`, sized to its CSS box. Returns a handle to
 * pause it while off screen and to tear it down, or null without canvas 2D.
 */
export function mountLaunchField(canvas, { reducedMotion }) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  const grainPatterns = makeGrain(context);
  let frameId = 0;
  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;
  let firstFrameAt;
  let lastFrameAt = 0;

  const resize = () => {
    width = Math.max(canvas.clientWidth, 1);
    height = Math.max(canvas.clientHeight, 1);
    // One backing pixel per CSS pixel: it is a soft backdrop, not detail.
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
  };

  const paintLobe = (lobe, drift) => {
    const size = lobe.radius * Math.min(width, height);
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, size);
    gradient.addColorStop(0, lobe.core);
    gradient.addColorStop(0.5, lobe.edge);
    gradient.addColorStop(1, "transparent");

    const wander = drift + lobe.phase;
    context.save();
    context.globalAlpha = lobe.opacity;
    context.translate(
      (lobe.x + (Math.sin(wander) + leanX * 1.6) * lobe.drift) * width,
      (lobe.y + (Math.cos(wander * 0.82) * 0.7 + leanY * 1.6) * lobe.drift) * height
    );
    context.rotate(lobe.rotation + Math.sin(wander * 0.7) * 0.03);
    context.scale(
      lobe.stretchX + Math.sin(wander * 0.76) * 0.04,
      lobe.stretchY + Math.cos(wander * 0.68) * 0.025
    );
    context.fillStyle = gradient;
    context.fillRect(-size, -size, size * 2, size * 2);
    context.restore();
  };

  // A quick surge that settles into a slow drift whose pace swells and eases.
  const driftAt = (time) =>
    time * 0.42 + 3.6 * (1 - Math.exp(-time / 0.6)) + 0.3 * (1 - Math.cos(time * 1.2));

  const paint = (elapsed) => {
    const time = elapsed / 1000;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 1;
    context.fillStyle = PALETTE.ink;
    context.fillRect(0, 0, width, height);
    const drift = driftAt(time);
    for (const lobe of LOBES) paintLobe(lobe, drift);

    const reach = Math.hypot(width, height) / 2;
    const vignette = context.createRadialGradient(
      width / 2, height / 2, reach * 0.35,
      width / 2, height / 2, reach
    );
    vignette.addColorStop(0, "transparent");
    vignette.addColorStop(1, PALETTE.ink);
    context.globalAlpha = 0.62;
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);

    if (grainPatterns.length > 0) {
      const grainFrame = reducedMotion ? 0 : Math.floor(time * 11);
      const pattern = grainPatterns[grainFrame % grainPatterns.length];
      context.save();
      context.globalCompositeOperation = "overlay";
      context.globalAlpha = 0.28;
      context.translate(-((grainFrame * 89) % GRAIN_SIZE), -((grainFrame * 53) % GRAIN_SIZE));
      context.fillStyle = pattern;
      context.fillRect(0, 0, width + GRAIN_SIZE, height + GRAIN_SIZE);
      context.restore();
    }
  };

  const tick = (timestamp) => {
    frameId = window.requestAnimationFrame(tick);
    if (timestamp - lastFrameAt < FRAME_INTERVAL) return;
    firstFrameAt ??= timestamp;
    // The lean eases toward the pointer instead of tracking it rigidly.
    const ease = 1 - Math.exp(-(timestamp - lastFrameAt) / 220);
    lastFrameAt = timestamp;
    leanX += (pointerX - leanX) * ease;
    leanY += (pointerY - leanY) * ease;
    paint(timestamp - firstFrameAt);
  };

  const handlePointerMove = (event) => {
    pointerX = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
    pointerY = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
  };

  const setRunning = (running) => {
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    if (running && !reducedMotion) frameId = window.requestAnimationFrame(tick);
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    paint(lastFrameAt && firstFrameAt !== undefined ? lastFrameAt - firstFrameAt : 0);
  });

  resize();
  paint(0);
  resizeObserver.observe(canvas);
  if (!reducedMotion) window.addEventListener("pointermove", handlePointerMove);

  return {
    setRunning,
    destroy() {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
    },
  };
}
