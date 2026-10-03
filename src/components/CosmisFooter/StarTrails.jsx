"use client";

import { useEffect, useRef } from "react";
import { bvToRgb, createProgram } from "@/lib/skyGl";
import { OBSERVER, TIME_SCALE, localSiderealTime } from "@/lib/observer";

// The footer is a long exposure of the visit: the camera faces north from the
// hero's observer, the shutter opened when the visitor arrived, and every star
// has been drawing its arc around the pole since. The sky runs on the hero's
// clock, so a minute on the site is an hour of trail.

const RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const SIDEREAL_DAY = 86164090.5; // ms; after one, every trail is a closed circle
const GROUND = 34; // css px kept under the horizon for the azimuth scale
const MIN_DEC = 20; // stars further south never enter a northward view this narrow
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const ARRIVAL_KEY = "odyssey:arrived";

// Stereographic projection centred on the north point of the horizon, so the
// horizon is a straight line and every trail a true circle.
export const azimuthX = (degrees) => 2 * Math.tan((degrees * RAD) / 2);
const POLE = azimuthX(OBSERVER.lat); // the pole stands its latitude above the horizon

// When the shutter opened: the moment this tab first loaded the site.
export function arrivalTime() {
  const loaded = performance.timeOrigin;
  try {
    const stored = Number(sessionStorage.getItem(ARRIVAL_KEY));
    if (stored > 0 && stored <= loaded) return stored;
    sessionStorage.setItem(ARRIVAL_KEY, String(loaded));
  } catch {
    // Storage can be blocked; the exposure then starts at this page load.
  }
  return loaded;
}

const STAR_VERT = `#version 300 es
precision highp float;
in vec4 aStar;   // right ascension, declination, magnitude, random seed
in vec3 aColor;
uniform vec2 uOrigin;   // north point of the horizon, device px, y up
uniform float uScale;   // device px per unit of projected radius
uniform float uLst;     // local sidereal time, radians
uniform vec2 uLat;      // sin, cos of observer latitude
uniform float uDpr;
uniform vec2 uResolution;
uniform float uHead;    // 0 stamps a piece of trail, 1 draws the star itself
uniform float uTime;
uniform float uTwinkle;
out vec3 vColor;
out float vBrightness;

void main() {
  float hourAngle = uLst - aStar.x;
  float sinDec = sin(aStar.y);
  float cosDec = cos(aStar.y);
  float east = -cosDec * sin(hourAngle);
  float north = sinDec * uLat.y - cosDec * cos(hourAngle) * uLat.x;
  float up = sinDec * uLat.x + cosDec * cos(hourAngle) * uLat.y;
  vec2 px = uOrigin + vec2(east, up) * (2.0 / (1.0 + north)) * uScale;
  gl_Position = vec4(px / uResolution * 2.0 - 1.0, 0.0, 1.0);

  float b = pow(10.0, -0.4 * 0.42 * aStar.z);
  float seed = aStar.w;
  float twinkle = 1.0 + uHead * uTwinkle * 0.3 * sin(uTime * (2.0 + 3.0 * seed) + seed * 40.0);

  // Starlight dies in the thick air at the horizon, and the frame fades out at the top.
  float air = smoothstep(0.0, 0.16, up);
  float top = 1.0 - smoothstep(0.7, 1.0, (px.y - uOrigin.y) / (uResolution.y - uOrigin.y));

  gl_PointSize = max(mix(1.5 + 1.7 * b, 3.0 + 6.0 * b, uHead) * uDpr, 2.0);
  vBrightness = clamp(mix(0.16 + 0.75 * b, 0.3 + 1.4 * b, uHead), 0.0, 1.0) * air * top * twinkle;
  vColor = aColor;
}
`;

const STAR_FRAG = `#version 300 es
precision highp float;
in vec3 vColor;
in float vBrightness;
out vec4 outColor;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d * d * 4.0) * (1.0 - smoothstep(0.8, 1.0, d));
  outColor = vec4(vColor * a * vBrightness, 1.0);
}
`;

const SCREEN_VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const SCREEN_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTrails;
uniform vec2 uResolution;
uniform float uHorizon;   // device px from the bottom edge
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  float h = (gl_FragCoord.y - uHorizon) / (uResolution.y - uHorizon);
  // A faint glow sits on the horizon; the ground under it is black.
  vec3 color = vec3(0.018, 0.018, 0.021) + vec3(0.034, 0.036, 0.044) * exp(-h * 5.0);
  color *= step(0.0, h) * (1.0 - smoothstep(0.7, 1.0, h));
  color += texelFetch(uTrails, ivec2(gl_FragCoord.xy), 0).rgb;
  // Dither by about one 8-bit step so the dark gradients do not band.
  color += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 17.3) - 1.0) / 255.0;
  outColor = vec4(color, 1.0);
}
`;

export default function StarTrails({ onLayout }) {
  const wrapperRef = useRef(null);
  const skyRef = useRef(null);
  const chartRef = useRef(null);
  const onLayoutRef = useRef(onLayout);
  onLayoutRef.current = onLayout;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const skyCanvas = skyRef.current;
    const chartCanvas = chartRef.current;
    const gl = skyCanvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return;
    const ctx = chartCanvas.getContext("2d");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const arrival = arrivalTime();
    const simAt = (wall) => arrival + (wall - arrival) * TIME_SCALE;
    const startClock = performance.now();

    let disposed = false;
    let frame = 0;
    let visible = false;
    let armed = false; // the exposure develops once the footer is properly in view
    let developed = false;
    let stamped = arrival; // sky time the trails have been drawn up to
    let starCount = 0;
    const view = { width: 0, height: 0, dpr: 1, cx: 0, horizon: 0, scale: 1 };

    let stars, screen, starVao, trailTexture, trailBuffer, uniforms;

    const resetTrails = () => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, trailBuffer);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      stamped = Math.max(arrival, simAt(Date.now()) - SIDEREAL_DAY);
    };

    const drawChart = () => {
      const { dpr, width, height, cx, horizon, scale } = view;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.font = `10px ${MONO}`;
      ctx.letterSpacing = "1px";

      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(0, horizon + 0.5);
      ctx.lineTo(width, horizon + 0.5);
      ctx.stroke();

      // Azimuth scale along the horizon: a tick every 5 deg, a bearing every 15.
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      for (let az = -85; az <= 85; az += 5) {
        const x = Math.round(cx + azimuthX(az) * scale) + 0.5;
        if (x < 0 || x > width) continue;
        const major = az % 15 === 0;
        ctx.strokeStyle = major ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.2)";
        ctx.beginPath();
        ctx.moveTo(x, horizon);
        ctx.lineTo(x, horizon + (major ? 9 : 5));
        ctx.stroke();
        if (major) {
          const label = az === 0 ? "N" : `${String((az + 360) % 360).padStart(3, "0")}°`;
          ctx.fillText(label, x, horizon + 15);
        }
      }

      // The pole every trail turns around, and its height: the observer's latitude.
      const poleY = Math.round(horizon - POLE * scale) + 0.5;
      const poleX = Math.round(cx) + 0.5;
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(poleX, horizon);
      ctx.lineTo(poleX, poleY + 9);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath();
      ctx.moveTo(poleX - 4, poleY);
      ctx.lineTo(poleX + 4, poleY);
      ctx.moveTo(poleX, poleY - 4);
      ctx.lineTo(poleX, poleY + 4);
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillText("NCP", poleX + 10, poleY);
      ctx.fillStyle = "rgba(255,255,255,0.36)";
      ctx.fillText(
        `ALTITUDE ${OBSERVER.lat.toFixed(1)}° = LATITUDE`,
        poleX + 10,
        (horizon + poleY) / 2
      );
    };

    const resize = () => {
      const { width, height } = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (!pixelWidth || !pixelHeight) return;
      if (pixelWidth === skyCanvas.width && pixelHeight === skyCanvas.height) return;

      const horizon = height - GROUND;
      // Wide on a desktop, tighter on a phone, and never so tight the pole leaves the frame.
      const scale = Math.min(width * (width >= 768 ? 0.7 : 1.3), (horizon * 0.62) / POLE);
      Object.assign(view, { width, height, dpr, cx: width / 2, horizon, scale });
      for (const canvas of [skyCanvas, chartCanvas]) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      gl.viewport(0, 0, pixelWidth, pixelHeight);
      gl.bindTexture(gl.TEXTURE_2D, trailTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, pixelWidth, pixelHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      resetTrails();
      drawChart();
      onLayoutRef.current?.({ width, scale });
    };

    const render = (now) => {
      frame = 0;
      if (disposed || !visible) return;
      const target = simAt(Date.now());
      const u = uniforms.stars;

      gl.useProgram(stars);
      gl.bindVertexArray(starVao);
      gl.uniform2f(u.uOrigin, view.cx * view.dpr, GROUND * view.dpr);
      gl.uniform1f(u.uScale, view.scale * view.dpr);
      gl.uniform2f(u.uLat, Math.sin(OBSERVER.lat * RAD), Math.cos(OBSERVER.lat * RAD));
      gl.uniform1f(u.uDpr, view.dpr);
      gl.uniform2f(u.uResolution, skyCanvas.width, skyCanvas.height);
      gl.uniform1f(u.uTime, (now - startClock) / 1000);
      gl.uniform1f(u.uTwinkle, reducedMotion ? 0 : 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      if (armed) {
        // Stamp the stars along their arcs in steps of under a pixel. MAX blending
        // keeps a star that crawls near the pole from burning its own trail white.
        const step = (0.8 / (view.scale * view.dpr) / TAU) * SIDEREAL_DAY;
        const pending = Math.ceil((target - stamped) / step);
        // The first development eases out over a couple of seconds; later
        // catch-ups (a resize, a return to the tab) are near instant.
        let budget = developed || reducedMotion ? 4000 : Math.max(3, Math.ceil(pending / 45));
        gl.bindFramebuffer(gl.FRAMEBUFFER, trailBuffer);
        gl.blendEquation(gl.MAX);
        gl.uniform1f(u.uHead, 0);
        while (stamped < target && budget-- > 0) {
          stamped = Math.min(stamped + step, target);
          gl.uniform1f(u.uLst, localSiderealTime(stamped));
          gl.drawArrays(gl.POINTS, 0, starCount);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.blendEquation(gl.FUNC_ADD);
        developed ||= stamped >= target;
      }

      gl.disable(gl.BLEND);
      gl.useProgram(screen);
      gl.uniform2f(uniforms.screen.uResolution, skyCanvas.width, skyCanvas.height);
      gl.uniform1f(uniforms.screen.uHorizon, GROUND * view.dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // The stars themselves ride the leading end of their trails.
      gl.enable(gl.BLEND);
      gl.useProgram(stars);
      gl.uniform1f(u.uHead, 1);
      gl.uniform1f(u.uLst, localSiderealTime(stamped));
      gl.drawArrays(gl.POINTS, 0, starCount);

      if (!reducedMotion || (armed && stamped < target)) frame = requestAnimationFrame(render);
    };

    const schedule = () => {
      if (!frame && visible && !disposed && starCount) frame = requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      schedule();
    });
    let onScreen = false;
    const updateVisible = () => {
      visible = onScreen && document.visibilityState === "visible";
      schedule();
    };
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        armed ||= entry.intersectionRatio >= 0.35;
        updateVisible();
      },
      { threshold: [0, 0.35] }
    );

    const init = async () => {
      const starBuffer = await fetch("/sky/stars.bin").then((res) => res.arrayBuffer());
      if (disposed) return;

      stars = createProgram(gl, STAR_VERT, STAR_FRAG);
      screen = createProgram(gl, SCREEN_VERT, SCREEN_FRAG);
      const locate = (program, names) =>
        Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
      uniforms = {
        stars: locate(stars, [
          "uOrigin", "uScale", "uLst", "uLat", "uDpr", "uResolution", "uHead", "uTime", "uTwinkle",
        ]),
        screen: locate(screen, ["uResolution", "uHorizon", "uTrails"]),
      };

      const packed = new Int16Array(starBuffer);
      const vertices = [];
      for (let i = 0; i < packed.length; i += 4) {
        const [lon, dec, mag, bv] = packed.subarray(i, i + 4);
        if (dec / 100 < MIN_DEC) continue;
        vertices.push((lon / 100) * RAD, (dec / 100) * RAD, mag / 100, Math.random(), ...bvToRgb(bv / 100));
      }
      starCount = vertices.length / 7;
      starVao = gl.createVertexArray();
      gl.bindVertexArray(starVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      const aStar = gl.getAttribLocation(stars, "aStar");
      const aColor = gl.getAttribLocation(stars, "aColor");
      gl.enableVertexAttribArray(aStar);
      gl.vertexAttribPointer(aStar, 4, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, 28, 16);

      trailTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, trailTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      trailBuffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, trailBuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, trailTexture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      resize();
      resizeObserver.observe(wrapper);
      intersectionObserver.observe(wrapper);
      document.addEventListener("visibilitychange", updateVisible);
      wrapper.style.opacity = "1";
    };

    init().catch((error) => console.error("Star trails failed to start", error));

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", updateVisible);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="absolute inset-0 opacity-0 transition-opacity duration-[2000ms] ease-out"
    >
      <canvas ref={skyRef} className="absolute inset-0 w-full h-full" />
      <canvas ref={chartRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
