"use client";

import { useEffect, useRef, useState } from "react";
import { bvToRgb, createProgram, loadImage } from "@/lib/skyGl";
import { EDGE, formatRa, sectorAt, toDial } from "./chart";

const RAD = Math.PI / 180;
const INDEX_COLOR = "#ff5b45"; // the one coloured thing on the instrument: its index line
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const SHADER_HEADER = `#version 300 es
precision highp float;
#define TAU 6.283185307179586
uniform vec2 uCenter;   // celestial pole, device px, y up
uniform float uScale;   // device px per degree from the pole
uniform float uMeridian; // right ascension under the index, radians
uniform float uSpan;    // half-width of the slice being read, radians
uniform float uDpr;
uniform vec2 uResolution;

// The slice under the index is lit; the rest of the sky waits in half-light.
float lit(float fromMeridian) {
  float a = abs(atan(sin(fromMeridian), cos(fromMeridian)));
  return mix(0.3, 1.0, 1.0 - smoothstep(uSpan, uSpan + 0.45, a));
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
  // Invert the projection: pixel -> polar distance / right ascension.
  vec2 d = (gl_FragCoord.xy - uCenter) / uScale;
  float polar = length(d);
  float fromMeridian = atan(d.x, d.y);
  float ra = fromMeridian + uMeridian;

  // Disc-fixed coordinates, so grain and dust turn with the dial.
  vec2 sky = polar * vec2(cos(ra), sin(ra));

  float mw = texture(uMilkyWay, vec2(fract(ra / TAU), polar / 180.0)).r;
  float grain = valueNoise(sky * 0.6) * 0.6 + valueNoise(sky * 1.6) * 0.4;
  float glow = pow(mw, 1.25) * (0.55 + 0.9 * grain) * 0.2;

  // Unresolved faint stars, denser inside the Milky Way.
  vec2 cellPos = sky * uScale / (uDpr * 5.0);
  vec2 cell = floor(cellPos);
  float seed = hash(cell);
  vec2 offset = vec2(hash(cell + 7.1), hash(cell + 13.7)) * 0.6 + 0.2;
  float dot_ = 1.0 - smoothstep(0.0, 0.17, length(fract(cellPos) - offset));
  float dust = dot_ * step(1.0 - (0.04 + 0.5 * mw), seed) * (0.08 + 0.2 * hash(cell + 3.3));

  float onDisc = clamp((${EDGE.toFixed(1)} - polar) * uScale / uDpr, 0.0, 1.0);
  vec3 color = vec3(0.022, 0.022, 0.026);
  color += vec3(0.93, 0.95, 1.0) * (glow + dust) * lit(fromMeridian);
  color *= onDisc;
  // Dither by about one 8-bit step so the dark gradients do not band.
  color += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 17.3) - 1.0) / 255.0;
  outColor = vec4(color, 1.0);
}
`;

const STAR_VERT = `${SHADER_HEADER}
in vec3 aStar;   // right ascension (radians), polar distance (degrees), magnitude
in vec3 aColor;
out vec3 vColor;
out float vBrightness;
out float vHalo;
out float vCore;   // core radius as a fraction of the sprite radius

void main() {
  float fromMeridian = aStar.x - uMeridian;
  vec2 px = uCenter + aStar.y * uScale * vec2(sin(fromMeridian), cos(fromMeridian));
  gl_Position = vec4(px / uResolution * 2.0 - 1.0, 0.0, 1.0);

  float b = pow(10.0, -0.4 * 0.42 * aStar.z);
  float core = (1.2 + 3.4 * b) * uDpr;
  float spread = 2.0 + 3.0 * min(b, 1.5);
  gl_PointSize = core * spread;
  vCore = 1.0 / spread;
  vHalo = min(b, 1.5) * 0.2;
  vBrightness = clamp(0.2 + 1.4 * b, 0.0, 1.0) * lit(fromMeridian);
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

const nearestTurn = (angle, reference) => angle + Math.round((reference - angle) / 360) * 360;
const wrap180 = (angle) => ((((angle + 180) % 360) + 360) % 360) - 180;
const css = (rgb) => `rgb(${rgb.map((v) => Math.round(v * 255)).join(" ")})`;

// The dial is bigger than its frame on purpose: you read the slice at the top
// and the rest runs off the edge, as with a large instrument on a desk.
function frame(width) {
  const wide = width >= 900;
  const rim = wide ? 46 : 34;
  const radius = wide ? Math.min(width * 0.48 - rim, 780) : width * 0.6;
  const cy = radius + rim + (wide ? 44 : 36);
  return {
    width,
    wide,
    rim,
    radius,
    unit: radius / EDGE,
    cx: width / 2,
    cy,
    height: Math.round(cy + radius * (wide ? 0.1 : 0.22)),
  };
}

export default function Planisphere({ chart, current, hover, onCurrent, onHover }) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const discRef = useRef(null);
  const readingRef = useRef(null);
  const engineRef = useRef(null);
  const viewRef = useRef(null);
  const [view, setView] = useState(null);
  viewRef.current = view;
  const latest = useRef({ current, onCurrent });
  latest.current = { current, onCurrent };

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const measure = () => setView(frame(wrapper.getBoundingClientRect().width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    const { sectors, catalogue } = chart;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const home = sectors[latest.current.current].centre;
    const engine = {
      // Starts turned away, and swings onto the first slice when it scrolls into view.
      meridian: reducedMotion ? home : home - 75,
      target: reducedMotion ? home : home - 75,
      span: 0.5,
      started: reducedMotion,
      drag: null,
      frame: 0,
      last: 0,
    };
    engineRef.current = engine;

    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    let backdrop, starProgram, starVao, uniforms;
    let ready = false;

    const setShared = (u, v, dpr) => {
      gl.uniform2f(u.uCenter, v.cx * dpr, (v.height - v.cy) * dpr);
      gl.uniform1f(u.uScale, v.unit * dpr);
      gl.uniform1f(u.uMeridian, engine.meridian * RAD);
      gl.uniform1f(u.uSpan, engine.span);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
    };

    const draw = () => {
      const v = viewRef.current;
      if (!v) return;
      discRef.current?.setAttribute("transform", `rotate(${-engine.meridian} ${v.cx} ${v.cy})`);
      if (readingRef.current) readingRef.current.textContent = `RA ${formatRa(engine.meridian)}`;
      if (!ready) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(v.width * dpr);
      const height = Math.round(v.height * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.disable(gl.BLEND);
      gl.useProgram(backdrop);
      setShared(uniforms.backdrop, v, dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(starProgram);
      setShared(uniforms.stars, v, dpr);
      gl.bindVertexArray(starVao);
      gl.drawArrays(gl.POINTS, 0, catalogue.length);
    };
    engine.draw = draw;

    // Nothing moves unless the dial is being turned, so frames are only drawn then.
    const tick = (now) => {
      const dt = Math.min((now - engine.last) / 1000, 0.05);
      engine.last = now;
      const ease = 1 - Math.exp(-5.5 * dt);
      engine.meridian += (engine.target - engine.meridian) * ease;
      const under = sectors[sectorAt(sectors, engine.meridian)];
      const span = (under.span / 2) * RAD;
      engine.span += (span - engine.span) * ease;
      const settled = Math.abs(engine.target - engine.meridian) < 0.01 && Math.abs(span - engine.span) < 0.002;
      if (settled) engine.meridian = engine.target;
      draw();
      engine.frame = settled || engine.drag ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (engine.frame) return;
      engine.last = performance.now();
      engine.frame = requestAnimationFrame(tick);
    };
    engine.turnTo = (index) => {
      engine.target = nearestTurn(sectors[index].centre, engine.meridian);
      if (!reducedMotion) return kick();
      engine.meridian = engine.target;
      engine.span = (sectors[index].span / 2) * RAD;
      draw();
    };

    const pointerAngle = (event) => {
      const rect = wrapper.getBoundingClientRect();
      const v = viewRef.current;
      return Math.atan2(event.clientX - rect.left - v.cx, -(event.clientY - rect.top - v.cy)) / RAD;
    };
    const report = (index) => {
      if (index !== latest.current.current) latest.current.onCurrent(index);
    };
    const onPointerDown = (event) => {
      const rect = wrapper.getBoundingClientRect();
      const v = viewRef.current;
      const fromPole = Math.hypot(event.clientX - rect.left - v.cx, event.clientY - rect.top - v.cy);
      if (event.target.closest("[data-rim]") || fromPole > v.radius + v.rim || fromPole < 12) return;
      engine.drag = { angle: pointerAngle(event), time: performance.now(), velocity: 0 };
      cancelAnimationFrame(engine.frame);
      engine.frame = 0;
      wrapper.setPointerCapture(event.pointerId);
      wrapper.style.cursor = "grabbing";
    };
    const onPointerMove = (event) => {
      const { drag } = engine;
      if (!drag) return;
      const angle = pointerAngle(event);
      const now = performance.now();
      const delta = wrap180(angle - drag.angle);
      drag.velocity = 0.7 * drag.velocity + 0.3 * (delta / Math.max(now - drag.time, 1)) * 1000;
      drag.angle = angle;
      drag.time = now;
      engine.meridian -= delta;
      engine.target = engine.meridian;
      const under = sectorAt(sectors, engine.meridian);
      engine.span = (sectors[under].span / 2) * RAD;
      report(under);
      draw();
    };
    const onPointerUp = () => {
      const { drag } = engine;
      if (!drag) return;
      engine.drag = null;
      wrapper.style.cursor = "";
      // A flick carries on a little, then the dial drops into the nearest slice.
      const stale = performance.now() - drag.time > 120;
      const carry = stale ? 0 : Math.max(-50, Math.min(50, drag.velocity * 0.2));
      const index = sectorAt(sectors, engine.meridian - carry);
      report(index);
      engine.turnTo(index);
    };

    const intersection = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || engine.started) return;
        engine.started = true;
        engine.turnTo(latest.current.current);
      },
      { threshold: 0.3 }
    );
    intersection.observe(wrapper);
    wrapper.addEventListener("pointerdown", onPointerDown);
    wrapper.addEventListener("pointermove", onPointerMove);
    wrapper.addEventListener("pointerup", onPointerUp);
    wrapper.addEventListener("pointercancel", onPointerUp);

    let disposed = false;
    const init = async () => {
      if (!gl) return;
      const milkyWay = await loadImage("/sky/milkyway.webp");
      if (disposed) return;
      backdrop = createProgram(gl, BACKDROP_VERT, BACKDROP_FRAG);
      starProgram = createProgram(gl, STAR_VERT, STAR_FRAG);
      const locate = (program, names) =>
        Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
      const shared = ["uCenter", "uScale", "uMeridian", "uSpan", "uDpr", "uResolution"];
      uniforms = { backdrop: locate(backdrop, [...shared, "uMilkyWay"]), stars: locate(starProgram, shared) };

      const vertices = new Float32Array(catalogue.length * 6);
      catalogue.forEach((star, i) => {
        vertices.set([star.ra * RAD, 90 - star.dec, star.mag, ...bvToRgb(star.bv)], i * 6);
      });
      starVao = gl.createVertexArray();
      gl.bindVertexArray(starVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      const aStar = gl.getAttribLocation(starProgram, "aStar");
      const aColor = gl.getAttribLocation(starProgram, "aColor");
      gl.enableVertexAttribArray(aStar);
      gl.vertexAttribPointer(aStar, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, 24, 12);

      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, milkyWay);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      ready = true;
      draw();
      canvas.style.opacity = "1";
    };
    init().catch((error) => console.error("Planisphere sky failed to start", error));

    return () => {
      disposed = true;
      cancelAnimationFrame(engine.frame);
      intersection.disconnect();
      wrapper.removeEventListener("pointerdown", onPointerDown);
      wrapper.removeEventListener("pointermove", onPointerMove);
      wrapper.removeEventListener("pointerup", onPointerUp);
      wrapper.removeEventListener("pointercancel", onPointerUp);
    };
  }, [chart]);

  // A new frame size needs one redraw; a new slice chosen elsewhere needs the dial turned to it.
  useEffect(() => {
    engineRef.current?.draw();
  }, [view]);
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine?.started || engine.drag) return;
    if (sectorAt(chart.sectors, engine.target) !== current) engine.turnTo(current);
  }, [chart, current]);

  const fade = "linear-gradient(to top, transparent 0%, black 20%)";

  return (
    <div
      ref={wrapperRef}
      className="relative w-full cursor-grab touch-pan-y select-none overflow-hidden"
      style={{ height: view?.height, maskImage: fade, WebkitMaskImage: fade }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1500ms] ease-out"
      />
      {view && (
        <Dial
          chart={chart}
          view={view}
          current={current}
          hover={hover}
          onCurrent={onCurrent}
          onHover={onHover}
          discRef={discRef}
          readingRef={readingRef}
        />
      )}
    </div>
  );
}

function Dial({ chart, view, current, hover, onCurrent, onHover, discRef, readingRef }) {
  const { cx, cy, radius, rim, unit, wide } = view;
  const outer = radius + rim;
  const at = (ra, r) => {
    const [x, y] = toDial(ra, 1);
    return [x * r, y * r];
  };
  const dotRadius = (mag) => Math.max(1.3, Math.min(3.6, 3.5 - 0.5 * mag));
  const gap = (star) => dotRadius(star.mag) + 5;

  return (
    <svg
      width={view.width}
      height={view.height}
      className="absolute inset-0"
      fontFamily={MONO}
      role="img"
      aria-label="A star chart of the toolkit. The list beside it holds the same tools as text."
    >
      <g ref={discRef}>
        <g transform={`translate(${cx} ${cy})`} fill="none" stroke="white">
          {/* Declination circles every 30 degrees; the equator a little firmer. */}
          {[30, 60, 90].map((polar) => (
            <circle key={polar} r={polar * unit} strokeOpacity={polar === 90 ? 0.22 : 0.1} />
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const [x1, y1] = at(i * 30, 10 * unit);
            const [x2, y2] = at(i * 30, radius);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={0.07} />;
          })}
          <path
            d={`M${chart.ecliptic.map(([x, y]) => `${(x * unit).toFixed(1)},${(y * unit).toFixed(1)}`).join("L")}`}
            strokeOpacity={0.3}
            strokeDasharray="1 5"
          />

          {/* The rim: an hour scale of right ascension, and the figures' names. */}
          <circle r={radius} strokeOpacity={0.45} />
          <circle r={outer} strokeOpacity={0.45} />
          {Array.from({ length: 72 }, (_, i) => {
            const hour = i % 3 === 0;
            const [x1, y1] = at(i * 5, radius);
            const [x2, y2] = at(i * 5, radius + (hour ? 8 : 4));
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={hour ? 0.6 : 0.3} />;
          })}
          {Array.from({ length: 24 }, (_, hour) => {
            if (!wide && hour % 2) return null;
            const [x, y] = at(hour * 15, radius + 17);
            return (
              <text
                key={hour}
                transform={`translate(${x} ${y}) rotate(${hour * 15})`}
                textAnchor="middle"
                dy="0.35em"
                fontSize={8}
                stroke="none"
                fill="white"
                fillOpacity={0.4}
              >
                {hour}h
              </text>
            );
          })}
          {chart.sectors.map((sector) => {
            const nameRadius = outer - (wide ? 13 : 10);
            const [sx, sy] = at(sector.start + 2, nameRadius);
            const [ex, ey] = at(sector.end - 2, nameRadius);
            const [bx1, by1] = at(sector.start, radius);
            const [bx2, by2] = at(sector.start, outer);
            const isCurrent = sector.index === current;
            return (
              <g key={sector.name}>
                <line x1={bx1} y1={by1} x2={bx2} y2={by2} strokeOpacity={0.45} />
                <path
                  id={`rim-${sector.index}`}
                  d={`M${sx},${sy}A${nameRadius},${nameRadius} 0 ${sector.span - 4 > 180 ? 1 : 0} 1 ${ex},${ey}`}
                  stroke="none"
                />
                <text
                  data-rim
                  onClick={() => onCurrent(sector.index)}
                  fontSize={wide ? 10 : 9}
                  letterSpacing={wide ? "0.3em" : "0.2em"}
                  stroke="none"
                  fill="white"
                  fillOpacity={isCurrent ? 1 : 0.45}
                  className="cursor-pointer transition-[fill-opacity] duration-500 hover:[fill-opacity:1]"
                >
                  <textPath href={`#rim-${sector.index}`} startOffset="50%" textAnchor="middle">
                    {sector.name.toUpperCase()}
                  </textPath>
                </text>
              </g>
            );
          })}

          {chart.sectors.map((sector) => {
            const isCurrent = sector.index === current;
            return (
              <g key={sector.name}>
                <g className="transition-opacity duration-700" opacity={isCurrent ? 1 : 0.4}>
                  {sector.lines.map(({ a, b, kind }, i) => {
                    // Figure lines stop short of the stars they join, as in a printed atlas.
                    const length = Math.hypot(b.x - a.x, b.y - a.y) * unit;
                    if (length < gap(a) + gap(b) + 2) return null;
                    const tx = ((b.x - a.x) * unit) / length;
                    const ty = ((b.y - a.y) * unit) / length;
                    return (
                      <line
                        key={i}
                        x1={a.x * unit + tx * gap(a)}
                        y1={a.y * unit + ty * gap(a)}
                        x2={b.x * unit - tx * gap(b)}
                        y2={b.y * unit - ty * gap(b)}
                        strokeWidth={0.75}
                        strokeOpacity={kind === "figure" ? 0.6 : 0.4}
                        strokeDasharray={kind === "figure" ? undefined : "2 4"}
                      />
                    );
                  })}
                </g>
                {chart.stars
                  .filter((star) => star.sector === sector.index)
                  .map((star) => {
                    const r = dotRadius(star.mag);
                    const hub = star.kind === "hub";
                    const active = star.id === hover;
                    return (
                      <g
                        key={star.id}
                        transform={`translate(${star.x * unit} ${star.y * unit})`}
                        onPointerEnter={() => onHover(star.id)}
                        onPointerLeave={() => onHover(-1)}
                      >
                        <circle r={13} stroke="none" fill="transparent" />
                        <circle r={r} stroke="none" fill={css(bvToRgb(star.bv))} />
                        {hub && <circle r={r + 3.5} strokeWidth={0.75} strokeOpacity={isCurrent ? 0.7 : 0.35} />}
                        {active && <circle r={r + 8} stroke={INDEX_COLOR} strokeWidth={1} />}
                        <text
                          transform={`rotate(${sector.centre})`}
                          x={star.labelSide * (r + 8)}
                          dy="0.33em"
                          textAnchor={star.labelSide > 0 ? "start" : "end"}
                          fontSize={hub ? (wide ? 12 : 10) : wide ? 10.5 : 9}
                          stroke="none"
                          fill="white"
                          fillOpacity={isCurrent ? (hub || active ? 1 : 0.62) : 0}
                          className="pointer-events-none transition-[fill-opacity] duration-500"
                          style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.75)", strokeWidth: 3 }}
                        >
                          {star.name}
                        </text>
                      </g>
                    );
                  })}
              </g>
            );
          })}
        </g>
      </g>

      {/* The fixed part of the instrument: the pole and the meridian index. */}
      <g transform={`translate(${cx} ${cy})`} className="pointer-events-none">
        <path d="M-5,0H5M0,-5V5" stroke="white" strokeOpacity={0.5} />
        <line y1={-12} y2={-radius} stroke={INDEX_COLOR} strokeOpacity={0.28} />
        <line y1={-radius} y2={-outer - 14} stroke={INDEX_COLOR} />
        <path d={`M0,${-outer - 2}l-4,-9h8z`} fill={INDEX_COLOR} />
        <text ref={readingRef} x={10} y={-outer - 9} fontSize={9} letterSpacing="0.14em" fill={INDEX_COLOR} />
      </g>
    </svg>
  );
}
