import { hierarchy } from "d3";

// The toolkit is drawn the way cultures have always drawn on the sky: the stars
// are the real ones (the hero's catalogue), only the figures are mine. Each
// discipline owns a slice of right ascension; its tools are plotted on the
// brightest stars in that slice and joined into figures.
export const EDGE = 120; // polar distance of the chart edge in degrees (declination -30)

const RAD = Math.PI / 180;
const MIN_SPAN = 44; // narrowest slice a discipline may get, degrees
const SEPARATION = 8.5; // closest two plotted stars may sit, degrees on the dial
const MAG_LIMITS = [4.2, 4.8, 5.4, 6.1];

// Azimuthal equidistant, as on a card planisphere: pole at the centre, right
// ascension running clockwise from the top, one unit per degree from the pole.
export const toDial = (ra, polar) => [polar * Math.sin(ra * RAD), -polar * Math.cos(ra * RAD)];

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Brightest first, dropping any star that crowds one already kept.
function thin(stars, separation) {
  const kept = [];
  for (const star of stars) {
    if (kept.every((other) => distance(star, other) >= separation)) kept.push(star);
  }
  return kept;
}

function spanningTree(points) {
  const edges = [];
  const joined = [0];
  while (joined.length < points.length) {
    let best = null;
    for (const i of joined) {
      for (let j = 0; j < points.length; j++) {
        if (joined.includes(j)) continue;
        const d = distance(points[i], points[j]);
        if (!best || d < best.d) best = { i, j, d };
      }
    }
    joined.push(best.j);
    edges.push([points[best.i], points[best.j]]);
  }
  return edges;
}

// Picks one star per tool: hubs on bright, well separated stars, then each
// hub's skills on the stars nearest to it.
function assign(pool, leafCounts) {
  const needed = leafCounts.length + leafCounts.reduce((sum, n) => sum + n, 0);
  for (const limit of MAG_LIMITS) {
    const candidates = thin(
      pool.filter((star) => star.mag <= limit),
      SEPARATION
    );
    if (candidates.length < needed) continue;

    // Hubs come from the brighter half, each new one as far as possible from the rest.
    const bright = candidates.slice(0, Math.max(leafCounts.length, Math.ceil(candidates.length / 2)));
    const hubs = [bright[0]];
    while (hubs.length < leafCounts.length) {
      const apart = (star) => Math.min(...hubs.map((hub) => distance(star, hub)));
      hubs.push(bright.filter((star) => !hubs.includes(star)).reduce((a, b) => (apart(a) > apart(b) ? a : b)));
    }
    const taken = new Set(hubs);
    const leaves = hubs.map(() => []);
    for (let round = 0; round < Math.max(...leafCounts); round++) {
      hubs.forEach((hub, i) => {
        if (leaves[i].length >= leafCounts[i]) return;
        const nearest = candidates
          .filter((star) => !taken.has(star))
          .reduce((a, b) => (distance(a, hub) < distance(b, hub) ? a : b));
        taken.add(nearest);
        leaves[i].push(nearest);
      });
    }
    return { hubs, leaves };
  }
  throw new Error("Not enough stars to plot the toolkit");
}

export function buildPlanisphere(data, packed, namedStars) {
  const catalogue = [];
  for (let i = 0; i < packed.length; i += 4) {
    const ra = (packed[i] / 100 + 360) % 360;
    const dec = packed[i + 1] / 100;
    const [x, y] = toDial(ra, 90 - dec);
    catalogue.push({ ra, dec, mag: packed[i + 2] / 100, bv: packed[i + 3] / 100, x, y });
  }
  for (const [name, lon, dec] of namedStars) {
    const ra = (lon + 360) % 360;
    const match = catalogue.find((star) => Math.abs(star.ra - ra) < 0.05 && Math.abs(star.dec - dec) < 0.05);
    if (match) match.properName = name;
  }
  const byBrightness = [...catalogue].sort((a, b) => a.mag - b.mag);

  const root = hierarchy(data);
  const counts = root.children.map((category) => category.descendants().length - 1);
  const total = counts.reduce((sum, n) => sum + n, 0);
  // Slices are proportional to how many tools they hold, with a floor so the
  // small disciplines still have sky to draw in.
  const floored = counts.map((n) => (n / total) * 360 < MIN_SPAN);
  const freeCount = counts.reduce((sum, n, i) => sum + (floored[i] ? 0 : n), 0);
  const freeSpan = 360 - floored.filter(Boolean).length * MIN_SPAN;

  const stars = [];
  let start = 0;
  const sectors = root.children.map((category, index) => {
    const span = floored[index] ? MIN_SPAN : (counts[index] / freeCount) * freeSpan;
    const end = start + span;
    const centre = start + span / 2;
    const pool = byBrightness.filter(
      (star) => star.ra > start + 3 && star.ra < end - 3 && 90 - star.dec > 14 && 90 - star.dec < EDGE - 10
    );
    const picked = assign(
      pool,
      category.children.map((node) => node.children?.length || 0)
    );

    const plot = (node, star, kind, path, parent) => {
      // Where the star falls when its slice is on the meridian, for label layout.
      const [ux, uy] = toDial(star.ra - centre, 90 - star.dec);
      const plotted = {
        ...star,
        id: stars.length,
        kind,
        sector: index,
        parent,
        children: [],
        name: node.data.name,
        description: node.data.description,
        icon: node.data.icon,
        path,
        ux,
        uy,
      };
      stars.push(plotted);
      return plotted;
    };

    const lines = [];
    const hubs = category.children.map((node, i) => {
      const hub = plot(node, picked.hubs[i], "hub", [category.data.name], -1);
      const leaves = (node.children || []).map((leaf, j) =>
        plot(leaf, picked.leaves[i][j], "leaf", [category.data.name, node.data.name], hub.id)
      );
      hub.children = leaves.map((leaf) => leaf.id);
      for (const [a, b] of spanningTree([hub, ...leaves])) lines.push({ a, b, kind: "figure" });
      return hub;
    });
    // Tools with skills of their own are tied together loosely; a discipline of
    // bare tools is a single figure.
    const bare = hubs.every((hub) => hub.children.length === 0);
    for (const [a, b] of spanningTree(hubs)) lines.push({ a, b, kind: bare ? "figure" : "link" });

    // Labels go to the right unless another label already lives there.
    const members = stars.filter((star) => star.sector === index);
    for (const star of members) {
      const blocked = members.some(
        (other) => other !== star && other.ux > star.ux && other.ux - star.ux < 20 && Math.abs(other.uy - star.uy) < 3.2
      );
      star.labelSide = blocked ? -1 : 1;
    }

    const sector = {
      index,
      name: category.data.name,
      description: category.data.description,
      start,
      end,
      centre,
      span,
      count: counts[index],
      hubs,
      lines,
    };
    start = end;
    return sector;
  });

  // The ecliptic, tilted 23.44 degrees to the equator: a real planisphere's one lopsided curve.
  const tilt = 23.44 * RAD;
  const ecliptic = Array.from({ length: 121 }, (_, i) => {
    const longitude = i * 3 * RAD;
    const dec = Math.asin(Math.sin(tilt) * Math.sin(longitude)) / RAD;
    const ra = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude)) / RAD;
    return toDial(ra, 90 - dec);
  });

  return { catalogue, stars, sectors, ecliptic, toolCount: stars.length };
}

export const sectorAt = (sectors, ra) => {
  const wrapped = ((ra % 360) + 360) % 360;
  const index = sectors.findIndex((sector) => wrapped >= sector.start && wrapped < sector.end);
  return index < 0 ? sectors.length - 1 : index;
};

export const formatRa = (ra) => {
  const hours = (((ra % 360) + 360) % 360) / 15;
  return `${String(Math.floor(hours)).padStart(2, "0")}h ${String(Math.floor((hours % 1) * 60)).padStart(2, "0")}m`;
};

export const formatDec = (dec) => `${dec < 0 ? "−" : "+"}${Math.abs(dec).toFixed(1)}°`;
