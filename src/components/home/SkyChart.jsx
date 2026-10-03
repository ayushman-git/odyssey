"use client";

import { useEffect, useRef } from "react";
import { bvToRgb, createProgram, loadImage } from "@/lib/skyGl";
import { OBSERVER, TIME_SCALE, localSiderealTime } from "@/lib/observer";

// The hero shows the real sky over this spot: catalogue stars at their true
// positions for the current moment, in the polar stereographic projection of a
// printed star chart. Data is built by scripts/build-sky-data.mjs.

const RAD = Math.PI / 180;

const SHADER_HEADER = `#version 300 es
precision highp float;
#define PI 3.141592653589793
#define TAU 6.283185307179586
#define HALF_PI 1.5707963267948966
uniform vec2 uCenter;   // celestial pole, device px, y up
uniform float uScale;   // device px per unit of projected radius
uniform float uLst;     // local sidereal time, radians
uniform vec2 uLat;      // sin, cos of observer latitude
uniform float uDpr;
uniform vec2 uResolution;

// The sky sinks into black towards the bottom edge of the hero.
float groundFade(float y) {
  return smoothstep(0.0, 0.58, y / uResolution.y);
}

// Dimming towards the horizon, where starlight crosses the most air.
float airmassFade(float sinAlt) {
  return smoothstep(-0.03, 0.3, sinAlt);
}
`;

const BACKDROP_VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const BACKDROP_FRAG = `${SHADER_HEADER}
uniform sampler2D uMilkyWay;
uniform vec2 uLens;
uniform float uLensRadius;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  // Invert the projection: pixel -> hour angle / declination.
  vec2 d = (gl_FragCoord.xy - uCenter) / uScale;
  float r = length(d);
  float polar = 2.0 * atan(r * 0.5);
  float dec = HALF_PI - polar;
  float hourAngle = atan(-d.x, d.y);
  float ra = uLst - hourAngle;
  float sinAlt = uLat.x * sin(dec) + uLat.y * cos(dec) * cos(hourAngle);
  float air = airmassFade(sinAlt);

  // Sky-fixed plane coordinates, so grain and dust turn with the stars.
  vec2 sky = r * vec2(cos(ra), sin(ra));

  float mw = texture(uMilkyWay, vec2(fract(ra / TAU), polar / PI)).r;
  float grain = valueNoise(sky * 34.0) * 0.6 + valueNoise(sky * 90.0) * 0.4;
  float glow = pow(mw, 1.25) * (0.55 + 0.9 * grain) * 0.17;

  // Unresolved faint stars, denser inside the Milky Way.
  vec2 cellPos = sky * uScale / (uDpr * 5.0);
  vec2 cell = floor(cellPos);
  float seed = hash(cell);
  vec2 offset = vec2(hash(cell + 7.1), hash(cell + 13.7)) * 0.6 + 0.2;
  float dot_ = 1.0 - smoothstep(0.0, 0.17, length(fract(cellPos) - offset));
  float dust = dot_ * step(1.0 - (0.05 + 0.5 * mw), seed) * (0.08 + 0.2 * hash(cell + 3.3));

  // Chart graticule: declination circles every 10 deg, hour lines every 1h.
  float decStep = degrees(dec) / 10.0;
  float decPerPx = degrees(1.0 / (uScale * (1.0 + r * r * 0.25))) / 10.0;
  float decLine = 1.0 - smoothstep(0.0, uDpr, abs(fract(decStep - 0.5) - 0.5) / decPerPx);
  float raStep = degrees(ra) / 15.0;
  float raPerPx = degrees(1.0 / max(r * uScale, 1.0)) / 15.0;
  float raLine = 1.0 - smoothstep(0.0, uDpr, abs(fract(raStep - 0.5) - 0.5) / raPerPx);
  raLine *= smoothstep(radians(3.0), radians(10.0), polar);
  float lens = 1.0 - smoothstep(0.35, 1.0, distance(gl_FragCoord.xy, uLens) / uLensRadius);
  float grid = max(decLine, raLine) * lens * 0.13;

  vec3 color = vec3(0.018, 0.018, 0.021);
  color += vec3(0.93, 0.95, 1.0) * (glow + dust) * air;
  color += vec3(grid) * (0.35 + 0.65 * air);
  color *= groundFade(gl_FragCoord.y);
  // Dither by about one 8-bit step so the dark gradients do not band.
  color += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 17.3) - 1.0) / 255.0;
  outColor = vec4(color, 1.0);
}
`;

const STAR_VERT = `${SHADER_HEADER}
in vec4 aStar;   // right ascension, declination, magnitude, random seed
in vec3 aColor;
uniform float uTime;
uniform float uTwinkle;
out vec3 vColor;
out float vBrightness;
out float vHalo;
out float vCore;   // core radius as a fraction of the sprite radius

void main() {
  float hourAngle = uLst - aStar.x;
  float dec = aStar.y;
  float r = 2.0 * tan((HALF_PI - dec) * 0.5);
  vec2 px = uCenter + r * vec2(-sin(hourAngle), cos(hourAngle)) * uScale;
  gl_Position = vec4(px / uResolution * 2.0 - 1.0, 0.0, 1.0);

  float sinAlt = uLat.x * sin(dec) + uLat.y * cos(dec) * cos(hourAngle);
  float b = pow(10.0, -0.4 * 0.42 * aStar.z);

  // Scintillation grows towards the horizon, as it does in a real sky.
  float seed = aStar.w;
  float shimmer = sin(uTime * (2.0 + 3.0 * seed) + seed * 40.0) * 0.6
    + sin(uTime * (5.3 + 4.0 * seed) + seed * 90.0) * 0.4;
  float twinkle = 1.0 + uTwinkle * (0.1 + 0.45 * (1.0 - smoothstep(0.0, 0.7, sinAlt))) * shimmer;

  float core = (1.3 + 3.8 * b) * uDpr;
  float spread = 2.0 + 3.0 * min(b, 1.5);
  gl_PointSize = core * spread;
  vCore = 1.0 / spread;
  vHalo = min(b, 1.5) * 0.2;
  vBrightness = clamp(0.22 + 1.5 * b, 0.0, 1.0) * airmassFade(sinAlt) * twinkle * groundFade(px.y);
  vColor = aColor;
}
`;

const STAR_FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vBrightness;
in float vHalo;
in float vCore;
out vec4 outColor;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float core = exp(-pow(d / (vCore * 0.7), 2.0));
  float halo = vHalo * 0.7 * exp(-d / (vCore * 1.6));
  float a = (core + halo) * vBrightness * (1.0 - smoothstep(0.8, 1.0, d));
  outColor = vec4(mix(vColor, vec3(1.0), core * 0.6) * a, 1.0);
}
`;

export default function SkyChart() {
  const wrapperRef = useRef(null);
  const skyRef = useRef(null);
  const chartRef = useRef(null);
  const captionRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const skyCanvas = skyRef.current;
    const chartCanvas = chartRef.current;
    const gl = skyCanvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return;
    const ctx = chartCanvas.getContext("2d");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeScale = reducedMotion ? 1 : TIME_SCALE;
    const dateFormat = new Intl.DateTimeFormat("en-GB", {
      timeZone: OBSERVER.timeZone,
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    let disposed = false;
    let frame = 0;
    let visible = true;
    let starCount = 0;
    let chart = null;
    const view = { width: 0, height: 0, dpr: 1, cx: 0, cy: 0, scale: 1, lensRadius: 200 };
    const pointer = { x: 0, y: 0, inside: false };
    const lens = { x: 0, y: 0, placed: false };
    const startWall = Date.now();
    const startClock = performance.now();
    let lastCaption = "";

    const resize = () => {
      const { width, height } = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      Object.assign(view, {
        width,
        height,
        dpr,
        cx: width * (width >= 768 ? 0.68 : 0.62),
        cy: height * 0.58,
        scale: Math.max(width, height) * 0.5,
        lensRadius: Math.min(Math.max(Math.min(width, height) * 0.34, 150), 320),
      });
      for (const canvas of [skyCanvas, chartCanvas]) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      gl.viewport(0, 0, skyCanvas.width, skyCanvas.height);
    };

    const onPointerMove = (event) => {
      if (event.pointerType === "touch") return;
      const rect = wrapper.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.inside =
        pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height;
    };

    let backdrop, stars, starVao, uniforms;

    const setShared = (u, lst) => {
      gl.uniform2f(u.uCenter, view.cx * view.dpr, (view.height - view.cy) * view.dpr);
      gl.uniform1f(u.uScale, view.scale * view.dpr);
      gl.uniform1f(u.uLst, lst);
      gl.uniform2f(u.uLat, Math.sin(OBSERVER.lat * RAD), Math.cos(OBSERVER.lat * RAD));
      gl.uniform1f(u.uDpr, view.dpr);
      gl.uniform2f(u.uResolution, skyCanvas.width, skyCanvas.height);
    };

    const drawChart = (lst) => {
      const { dpr, cx, cy, scale, lensRadius } = view;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, view.width, view.height);

      const project = (lonDeg, decDeg) => {
        const hourAngle = lst - lonDeg * RAD;
        const r = 2 * Math.tan((Math.PI / 2 - decDeg * RAD) / 2) * scale;
        return [cx - Math.sin(hourAngle) * r, cy - Math.cos(hourAngle) * r];
      };
      const inLens = (x, y) => Math.hypot(x - lens.x, y - lens.y) < lensRadius;

      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.beginPath();
      for (const line of chart.lines) {
        const points = [];
        let near = false;
        for (let i = 0; i < line.length; i += 2) {
          const point = project(line[i], line[i + 1]);
          near ||= inLens(point[0], point[1]);
          points.push(point);
        }
        if (!near) continue;
        points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      }
      ctx.stroke();

      ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.letterSpacing = "2px";
      ctx.fillStyle = "rgba(255,255,255,0.42)";
      for (const [name, lon, dec] of chart.constellations) {
        const [x, y] = project(lon, dec);
        if (inLens(x, y)) ctx.fillText(name.toUpperCase(), x, y);
      }
      ctx.textAlign = "left";
      ctx.letterSpacing = "0.5px";
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      for (const [name, lon, dec] of chart.stars) {
        const [x, y] = project(lon, dec);
        if (inLens(x, y)) ctx.fillText(name, x + 9, y - 7);
      }

      // Everything on the chart layer only exists inside the lens.
      const mask = ctx.createRadialGradient(lens.x, lens.y, lensRadius * 0.35, lens.x, lens.y, lensRadius);
      mask.addColorStop(0, "rgba(0,0,0,1)");
      mask.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = mask;
      ctx.fillRect(0, 0, view.width, view.height);
      ctx.globalCompositeOperation = "source-over";
    };

    const updateCaption = (simTime, lst) => {
      const lstHours = (lst / (2 * Math.PI)) * 24;
      const hours = String(Math.floor(lstHours)).padStart(2, "0");
      const minutes = String(Math.floor((lstHours % 1) * 60)).padStart(2, "0");
      const text = `${dateFormat.format(simTime).replace(",", "")} ${OBSERVER.timeZoneLabel} · LST ${hours}h ${minutes}m`;
      if (text !== lastCaption && captionRef.current) {
        captionRef.current.textContent = text;
        lastCaption = text;
      }
    };

    const render = (now) => {
      frame = 0;
      if (disposed || !visible) return;
      const elapsed = now - startClock;
      const simTime = startWall + elapsed * timeScale;
      const lst = localSiderealTime(simTime);

      // The lens rests on the pole and follows the cursor while it is over the hero.
      const targetX = pointer.inside ? pointer.x : view.cx;
      const targetY = pointer.inside ? pointer.y : view.cy;
      const ease = lens.placed && !reducedMotion ? 0.08 : 1;
      lens.x += (targetX - lens.x) * ease;
      lens.y += (targetY - lens.y) * ease;
      lens.placed = true;

      gl.disable(gl.BLEND);
      gl.useProgram(backdrop);
      setShared(uniforms.backdrop, lst);
      gl.uniform2f(uniforms.backdrop.uLens, lens.x * view.dpr, (view.height - lens.y) * view.dpr);
      gl.uniform1f(uniforms.backdrop.uLensRadius, view.lensRadius * view.dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(stars);
      setShared(uniforms.stars, lst);
      gl.uniform1f(uniforms.stars.uTime, elapsed / 1000);
      gl.uniform1f(uniforms.stars.uTwinkle, reducedMotion ? 0 : 1);
      gl.bindVertexArray(starVao);
      gl.drawArrays(gl.POINTS, 0, starCount);

      drawChart(lst);
      updateCaption(simTime, lst);
      frame = requestAnimationFrame(render);
    };

    const schedule = () => {
      if (!frame && visible && !disposed && starCount) frame = requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      schedule();
    });
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      schedule();
    });
    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      schedule();
    };

    const init = async () => {
      const [starBuffer, chartData, milkyWay] = await Promise.all([
        fetch("/sky/stars.bin").then((res) => res.arrayBuffer()),
        fetch("/sky/chart.json").then((res) => res.json()),
        loadImage("/sky/milkyway.webp"),
      ]);
      if (disposed) return;

      backdrop = createProgram(gl, BACKDROP_VERT, BACKDROP_FRAG);
      stars = createProgram(gl, STAR_VERT, STAR_FRAG);
      const locate = (program, names) =>
        Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
      const shared = ["uCenter", "uScale", "uLst", "uLat", "uDpr", "uResolution"];
      uniforms = {
        backdrop: locate(backdrop, [...shared, "uLens", "uLensRadius", "uMilkyWay"]),
        stars: locate(stars, [...shared, "uTime", "uTwinkle"]),
      };

      const packed = new Int16Array(starBuffer);
      starCount = packed.length / 4;
      const vertices = new Float32Array(starCount * 7);
      for (let i = 0; i < starCount; i++) {
        const [lon, dec, mag, bv] = packed.subarray(i * 4, i * 4 + 4);
        vertices.set(
          [(lon / 100) * RAD, (dec / 100) * RAD, mag / 100, Math.random(), ...bvToRgb(bv / 100)],
          i * 7
        );
      }
      starVao = gl.createVertexArray();
      gl.bindVertexArray(starVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      const aStar = gl.getAttribLocation(stars, "aStar");
      const aColor = gl.getAttribLocation(stars, "aColor");
      gl.enableVertexAttribArray(aStar);
      gl.vertexAttribPointer(aStar, 4, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, 28, 16);

      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, milkyWay);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      chart = chartData;
      resize();
      resizeObserver.observe(wrapper);
      intersectionObserver.observe(wrapper);
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      schedule();
      wrapper.style.opacity = "1";
    };

    init().catch((error) => console.error("Sky chart failed to start", error));

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 opacity-0 transition-opacity duration-[2000ms] ease-out"
    >
      <canvas ref={skyRef} className="absolute inset-0 w-full h-full" />
      <canvas
        ref={chartRef}
        className="absolute inset-0 w-full h-full"
        style={{ maskImage: "linear-gradient(to top, transparent 0%, black 58%)" }}
      />
    </div>
  );
}
