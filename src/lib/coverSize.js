// Server-only: reads a cover image's real dimensions so the article page can
// show it uncropped at its own aspect ratio. Covers live in /public or on
// remote hosts (GitHub, imgur), so both are handled. Runs at build time for
// prerendered articles.

import fs from "fs/promises";
import path from "path";
import { cache } from "react";
import sharp from "sharp";

// Used when the image can't be read. The plate is rendered with h-auto, so the
// browser still corrects to the real ratio once the image loads.
const FALLBACK = { width: 1200, height: 630 };

async function readBytes(src) {
  if (src.startsWith("/")) {
    return fs.readFile(path.join(process.cwd(), "public", src));
  }
  const res = await fetch(src);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

export const getCoverSize = cache(async (src) => {
  if (!src) return FALLBACK;
  try {
    const { width, height } = await sharp(await readBytes(src)).metadata();
    return width && height ? { width, height } : FALLBACK;
  } catch (error) {
    console.error(`Could not read cover size for ${src}:`, error.message);
    return FALLBACK;
  }
});
