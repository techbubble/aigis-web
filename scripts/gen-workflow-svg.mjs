// Generates the animated workflow graphic as self-contained SVG with SMIL
// animation, so it plays in a README and in an <img>: market reports flow
// in on the left, a block of buildings in perspective changes height in the
// middle, and the app's map of the United States, timeline and briefing
// fill in on the right. Two variants: workflow-hero.svg on a transparent
// background for the landing page, workflow.svg on a dark card for the
// README.
// Run: node scripts/gen-workflow-svg.mjs
import { promises as fs } from "node:fs";

const W = 1200, H = 470, T = 12;
const mx = 600, my = 218;

const LIGHT = {
  bg: null,
  ink: "#0f172a", mist: "#64748b", dash: "#cbd5e1",
  doc: "#ffffff",
  ground: "#eef2f7", groundLine: "#dbe2ea",
  top: "#ffffff", front: "#e2e8f0", side: "#cbd5e1", edge: "#94a3b8",
  panel: "#ffffff", panelLine: "#dde2e8", chrome: "#f3f5f8",
  land: "#e8edf4", border: "#ffffff", bar: "#cbd5e1", skel: "#e2e8f0", skelDark: "#94a3b8",
  shadow: "drop-shadow(0 14px 30px rgba(15,23,42,0.14))",
};
const DARK = {
  bg: "#0b0e14",
  ink: "#e5e9f0", mist: "#8b95a7", dash: "#334155",
  doc: "#20252e",
  ground: "#151a23", groundLine: "#232b38",
  top: "#2a3140", front: "#1f2530", side: "#171c25", edge: "#3a4456",
  panel: "#1b1f27", panelLine: "#2a3447", chrome: "#222834",
  land: "#2a3140", border: "#1b1f27", bar: "#3a4456", skel: "#2a3140", skelDark: "#4b5568",
  shadow: "none",
};
const BLUE = "#1769ff", ROSE = "#f43f5e", VIOLET = "#7c3aed";

const TYPES = [["PDF", "#ff2d6f"], ["XLSX", "#16a34a"], ["CSV", "#0891b2"], ["JPG", "#f59e0b"], ["MD", "#7c3aed"]];
const N = 20, STEP = T / N;
const DOCS = Array.from({ length: N }, (_, i) => {
  const [label, color] = TYPES[(i * 3) % TYPES.length];
  const lane = (i * 7) % 6;
  return [label, color, 78 + lane * 50 + ((i * 13) % 3) * 6, i * STEP];
});

// Seeded random, so the graphic is the same on every run.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------- The buildings ----------
// A 5 x 4 block of buildings on a ground plate, seen from above and in
// front through a pinhole camera. Each building's height moves through a
// keyframe per second; tops are blue while a building rises and rose while
// it falls.
const COLS = 5, ROWS = 4, LOT = 1, FOOT = 0.62, K = T + 1;
// The block is turned 35 degrees so the camera looks at it corner-on.
const ROT = (35 * Math.PI) / 180;
const cam = { x: 0, y: 5.2, z: -8.4 }, target = { x: 0, y: 1.1, z: 0 };
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const norm = (a) => { const l = Math.hypot(a.x, a.y, a.z); return { x: a.x / l, y: a.y / l, z: a.z / l }; };
const fwd = norm(sub(target, cam)), right = norm(cross({ x: 0, y: 1, z: 0 }, fwd)), up = cross(fwd, right);
// World point from block coordinates (u across, v deep, y up), centered.
const world = (u, y, v) => { const a = u, b = v - ROWS / 2; return { x: a * Math.cos(ROT) - b * Math.sin(ROT), y, z: a * Math.sin(ROT) + b * Math.cos(ROT) }; };
const raw = (p) => { const d = sub(p, cam); const z = dot(d, fwd); return [dot(d, right) / z, -dot(d, up) / z]; };

const blds = [];
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLS; c++) {
    const x0 = (c - COLS / 2) * LOT + (LOT - FOOT) / 2, z0 = r * LOT + (LOT - FOOT) / 2;
    const base = 0.45 + rnd() * 1.4 + (r === 1 && c === 2 ? 0.9 : 0);
    const amp = 0.25 + rnd() * 0.45, ph = rnd() * Math.PI * 2, f = 1 + Math.floor(rnd() * 2);
    const hs = Array.from({ length: K }, (_, k) => Math.max(0.25, base * (1 + amp * Math.sin((2 * Math.PI * f * k) / T + ph))));
    hs[K - 1] = hs[0];
    blds.push({ x0, x1: x0 + FOOT, z0, z1: z0 + FOOT, hs });
  }

// Fit the projection into the middle third.
const allPts = [];
for (const b of blds) for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) for (const y of [0, Math.max(...b.hs)]) allPts.push(raw(world(x, y, z)));
const gx0 = -COLS / 2 - 0.15, gx1 = COLS / 2 + 0.15, gz0 = -0.15, gz1 = ROWS + 0.15;
for (const x of [gx0, gx1]) for (const z of [gz0, gz1]) allPts.push(raw(world(x, 0, z)));
const minX = Math.min(...allPts.map((p) => p[0])), maxX = Math.max(...allPts.map((p) => p[0]));
const minY = Math.min(...allPts.map((p) => p[1])), maxY = Math.max(...allPts.map((p) => p[1]));
const S = Math.min(390 / (maxX - minX), 270 / (maxY - minY));
const ox = mx - ((minX + maxX) / 2) * S, oy = 222 - ((minY + maxY) / 2) * S;
const P = (x, y, z) => { const [a, b] = raw(world(x, y, z)); return [ox + a * S, oy + b * S]; };
const pt = ([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`;
const quad = (...ps) => `M${ps.map(pt).join("L")}Z`;

function city(th) {
  const o = [];
  o.push(`<path d="${quad(P(gx0, 0, gz0), P(gx1, 0, gz0), P(gx1, 0, gz1), P(gx0, 0, gz1))}" fill="${th.ground}" stroke="${th.groundLine}" stroke-width="1"/>`);
  for (let c = 1; c < COLS; c++) { const x = c - COLS / 2; o.push(`<path d="M${pt(P(x, 0, gz0))}L${pt(P(x, 0, gz1))}" stroke="${th.groundLine}" stroke-width="1"/>`); }
  for (let r = 1; r < ROWS; r++) o.push(`<path d="M${pt(P(gx0, 0, r))}L${pt(P(gx1, 0, r))}" stroke="${th.groundLine}" stroke-width="1"/>`);
  // Farthest buildings first, so nearer ones cover them.
  const centerDist = (b) => { const c = world((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2); return Math.hypot(c.x - cam.x, c.z - cam.z); };
  const order = [...blds].sort((a, b) => centerDist(b) - centerDist(a));
  const anim = (frames) => `<animate attributeName="d" values="${frames.join(";")}" dur="${T}s" repeatCount="indefinite"/>`;
  // A side face is drawn when it faces the camera.
  const facing = (u, v, nu, nv) => { const p = world(u, 0, v), q = world(u + nu, 0, v + nv); return (q.x - p.x) * (cam.x - p.x) + (q.z - p.z) * (cam.z - p.z) > 0; };
  for (const b of order) {
    const face = (fn, fill) => {
      const frames = b.hs.map(fn);
      o.push(`<path d="${frames[0]}" fill="${fill}" stroke="${th.edge}" stroke-width="0.7" stroke-linejoin="round">${anim(frames)}</path>`);
    };
    const sides = [
      [b.x0, b.z0, b.x1, b.z0, 0, -1, th.front],
      [b.x1, b.z1, b.x0, b.z1, 0, 1, th.front],
      [b.x0, b.z1, b.x0, b.z0, -1, 0, th.side],
      [b.x1, b.z0, b.x1, b.z1, 1, 0, th.side],
    ];
    let lit = null;
    for (const [u0, v0, u1, v1, nu, nv, fill] of sides) {
      if (!facing((u0 + u1) / 2, (v0 + v1) / 2, nu, nv)) continue;
      face((h) => quad(P(u0, 0, v0), P(u1, 0, v1), P(u1, h, v1), P(u0, h, v0)), fill);
      if (fill === th.front && !lit) lit = [u0, v0, u1, v1];
    }
    const [fu0, fv0, fu1, fv1] = lit ?? [b.x0, b.z0, b.x1, b.z0];
    // Floor lines on the front face, carried up with the roof.
    const floors = (h) => { let d = ""; for (let k = 1; k <= 3; k++) { const y = (h * k) / 4; d += `M${pt(P(fu0 + (fu1 - fu0) * 0.08, y, fv0 + (fv1 - fv0) * 0.08))}L${pt(P(fu1 - (fu1 - fu0) * 0.08, y, fv1 - (fv1 - fv0) * 0.08))}`; } return d; };
    const ff = b.hs.map(floors);
    o.push(`<path d="${ff[0]}" stroke="${th.edge}" stroke-opacity="0.45" stroke-width="0.6" fill="none">${anim(ff)}</path>`);
    const tops = b.hs.map((h) => quad(P(b.x0, h, b.z0), P(b.x1, h, b.z0), P(b.x1, h, b.z1), P(b.x0, h, b.z1)));
    const fills = b.hs.slice(0, -1).map((h, k) => (b.hs[k + 1] - h > 0.06 ? BLUE : h - b.hs[k + 1] > 0.06 ? ROSE : th.top));
    o.push(`<path d="${tops[0]}" fill="${fills[0]}" stroke="${th.edge}" stroke-width="0.7" stroke-linejoin="round">${anim(tops)}<animate attributeName="fill" values="${fills.join(";")}" dur="${T}s" calcMode="discrete" repeatCount="indefinite"/></path>`);
  }
  return o.join("\n");
}

// ---------- The app: a map of the United States ----------
// Albers equal-area conic, the usual projection for the lower 48.
const rad = Math.PI / 180;
const [p1, p2, p0, l0] = [29.5 * rad, 45.5 * rad, 37.5 * rad, -96 * rad];
const n = (Math.sin(p1) + Math.sin(p2)) / 2, C = Math.cos(p1) ** 2 + 2 * n * Math.sin(p1), r0 = Math.sqrt(C - 2 * n * Math.sin(p0)) / n;
const albers = (lng, lat) => { const r = Math.sqrt(C - 2 * n * Math.sin(lat * rad)) / n, t = n * (lng * rad - l0); return [r * Math.sin(t), -(r0 - r * Math.cos(t))]; };

const PX = 812, PY = 64, PW = 376, PH = 306; // the app window
const MAPX = PX + 10, MAPY = PY + 34, MAPW = 236, MAPH = 196; // the map inside it
const SIDE = MAPX + MAPW + 10; // the briefing column

const NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_1_states_provinces.geojson";
async function states() {
  const res = await fetch(NE);
  if (!res.ok) throw new Error(`Natural Earth fetch failed: ${res.status}`);
  const geo = await res.json();
  const polys = [];
  for (const f of geo.features) {
    const p = f.properties;
    if (p.iso_a2 !== "US" || ["Alaska", "Hawaii"].includes(p.name)) continue;
    for (const poly of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) polys.push(poly.map((ring) => ring.map(([a, b]) => albers(a, b))));
  }
  const xs = polys.flat(2).map((q) => q[0]), ys = polys.flat(2).map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(MAPW / (x1 - x0), MAPH / (y1 - y0)) * 0.94;
  const dx = MAPX + (MAPW - (x1 - x0) * k) / 2, dy = MAPY + (MAPH - (y1 - y0) * k) / 2;
  const fit = ([a, b]) => [dx + (a - x0) * k, dy + (b - y0) * k];
  const paths = polys.map((poly) => poly.map((ring) => "M" + ring.map((q) => pt(fit(q))).join("L") + "Z").join(""));
  return { paths, at: (lng, lat) => fit(albers(lng, lat)) };
}

// The gallery's markets.
const MARKETS = [
  [-122.0, 37.4], [-122.3, 37.6], [-122.42, 37.77], [-122.27, 37.8], [-118.24, 34.05], [-122.33, 47.61], [-112.07, 33.45], [-96.8, 32.78],
  [-73.97, 40.78], [-74.45, 40.49], [-77.64, 39.08], [-87.63, 41.88], [-84.39, 33.75], [-104.99, 39.74], [-95.37, 29.76], [-80.19, 25.76], [-71.06, 42.36],
];

function app(th, us) {
  const o = [];
  o.push(`<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="16" fill="${th.panel}" stroke="${th.panelLine}" stroke-width="1.5" style="filter:${th.shadow}"/>`);
  o.push(`<path d="M${PX + 16} ${PY}H${PX + PW - 16}Q${PX + PW} ${PY} ${PX + PW} ${PY + 16}V${PY + 26}H${PX}V${PY + 16}Q${PX} ${PY} ${PX + 16} ${PY}Z" fill="${th.chrome}"/>`);
  for (let i = 0; i < 3; i++) o.push(`<circle cx="${PX + 16 + i * 12}" cy="${PY + 13}" r="3.5" fill="${th.bar}"/>`);
  o.push(`<text x="${PX + PW / 2}" y="${PY + 17}" fill="${th.mist}" font-size="10" text-anchor="middle" letter-spacing="2">TELLIGIS</text>`);
  // Map
  o.push(`<g fill="${th.land}" stroke="${th.border}" stroke-width="0.8" stroke-linejoin="round">${us.paths.map((d) => `<path d="${d}"/>`).join("")}</g>`);
  MARKETS.forEach(([lng, lat], i) => {
    const [x, y] = us.at(lng, lat);
    const b = ((i * 5) % 12) * 1.0;
    o.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="none" stroke="${BLUE}" stroke-width="1.2" opacity="0"><animate attributeName="r" values="3;14" dur="3s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.7;0" dur="3s" begin="${b}s" repeatCount="indefinite"/></circle>`);
    o.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${BLUE}" stroke="${th.panel}" stroke-width="1.2"/>`);
  });
  // Timeline under the map, with a window that slides across it.
  const TY = MAPY + MAPH + 10, TH = 40, NB = 34, bw = MAPW / NB;
  o.push(`<rect x="${MAPX}" y="${TY}" width="${MAPW}" height="${TH}" rx="6" fill="${th.chrome}"/>`);
  for (let i = 0; i < NB; i++) {
    const h = 6 + Math.round(22 * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.55 + 1)) * (0.6 + 0.4 * rnd())));
    o.push(`<rect x="${(MAPX + i * bw + 1).toFixed(1)}" y="${TY + TH - 5 - h}" width="${(bw - 2).toFixed(1)}" height="${h}" rx="1" fill="${th.bar}"/>`);
  }
  const ww = MAPW * 0.3;
  o.push(`<rect x="${MAPX}" y="${TY + 2}" width="${ww}" height="${TH - 4}" rx="5" fill="${BLUE}" fill-opacity="0.14" stroke="${BLUE}" stroke-width="1.5"><animateTransform attributeName="transform" type="translate" values="0 0;${(MAPW - ww).toFixed(1)} 0;${(MAPW - ww).toFixed(1)} 0;0 0" keyTimes="0;0.45;0.55;1" dur="${T}s" repeatCount="indefinite"/></rect>`);
  // Briefing column: a headline, then three findings that fill in, one by one.
  const SW = PX + PW - 10 - SIDE;
  o.push(`<text x="${SIDE}" y="${MAPY + 10}" fill="${th.mist}" font-size="8.5" font-weight="700" letter-spacing="1.6">BRIEFING</text>`);
  o.push(`<rect x="${SIDE}" y="${MAPY + 18}" width="${SW}" height="7" rx="3.5" fill="${th.skelDark}"/>`);
  o.push(`<rect x="${SIDE}" y="${MAPY + 30}" width="${SW * 0.7}" height="7" rx="3.5" fill="${th.skelDark}"/>`);
  [[BLUE, "up"], [ROSE, "down"], [VIOLET, "up"]].forEach(([color, dir], i) => {
    const y = MAPY + 50 + i * 62;
    const a = 0.12 + i * 0.1;
    o.push(`<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${a.toFixed(2)};${(a + 0.05).toFixed(2)};0.9;0.95;1" dur="${T}s" repeatCount="indefinite"/>`);
    o.push(`<animateTransform attributeName="transform" type="translate" values="0 8;0 8;0 0;0 0" keyTimes="0;${a.toFixed(2)};${(a + 0.05).toFixed(2)};1" dur="${T}s" repeatCount="indefinite"/>`);
    o.push(`<rect x="${SIDE}" y="${y}" width="${SW}" height="54" rx="8" fill="${th.panel}" stroke="${th.panelLine}" stroke-width="1"/>`);
    o.push(`<rect x="${SIDE}" y="${y + 6}" width="3" height="42" rx="1.5" fill="${color}"/>`);
    const tx = SIDE + 12, ty = y + 16;
    o.push(dir === "up" ? `<path d="M${tx} ${ty + 4}L${tx + 5} ${ty - 4}L${tx + 10} ${ty + 4}Z" fill="${color}"/>` : `<path d="M${tx} ${ty - 4}L${tx + 5} ${ty + 4}L${tx + 10} ${ty - 4}Z" fill="${color}"/>`);
    o.push(`<rect x="${tx + 16}" y="${ty - 4}" width="${SW * 0.42}" height="8" rx="4" fill="${color}" opacity="0.8"/>`);
    o.push(`<rect x="${tx}" y="${y + 30}" width="${SW - 22}" height="5" rx="2.5" fill="${th.skel}"/>`);
    o.push(`<rect x="${tx}" y="${y + 40}" width="${(SW - 22) * 0.65}" height="5" rx="2.5" fill="${th.skel}"/>`);
    o.push(`</g>`);
  });
  return o.join("\n");
}

function build(th, us) {
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="ui-sans-serif, -apple-system, Segoe UI, Helvetica, Arial, sans-serif">`);
  o.push(`<defs><radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${BLUE}" stop-opacity="0.22"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></radialGradient></defs>`);
  if (th.bg) o.push(`<rect width="${W}" height="${H}" rx="18" fill="${th.bg}"/>`);
  const dash = `stroke="${th.dash}" stroke-width="2" stroke-dasharray="6 8" fill="none"><animate attributeName="stroke-dashoffset" from="28" to="0" dur="1.2s" repeatCount="indefinite"/></path>`;
  o.push(`<path d="M 40 ${my} H 420" ${dash}`);
  o.push(`<path d="M 780 ${my} H ${PX - 8}" ${dash}`);
  const cap = (x, t, verb, detail) => {
    o.push(`<text x="${x}" y="408" fill="${th.mist}" font-size="14" text-anchor="middle" letter-spacing="2">${t}</text>`);
    o.push(`<text x="${x}" y="438" fill="${th.ink}" font-size="17" text-anchor="middle"><tspan font-weight="700">${verb}</tspan><tspan fill="${th.mist}"> ${detail}</tspan></text>`);
  };
  cap(200, "SOURCE DOCUMENTS", "Read", "PDF, XLSX, CSV, scans");
  cap(mx, "SUBMARKETS", "Extract", "vacancy, rent, absorption");
  cap(PX + PW / 2, "THE MAP", "Brief", "any area and period");

  DOCS.forEach(([label, color, y, b]) => {
    o.push(`<g opacity="0">`);
    o.push(`<animateTransform attributeName="transform" type="translate" values="-60,${y}; 200,${y}; 420,${my}; 420,${my}" keyTimes="0;0.09;0.2;1" dur="${T}s" begin="${b.toFixed(2)}s" repeatCount="indefinite"/>`);
    o.push(`<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.015;0.185;0.2;1" dur="${T}s" begin="${b.toFixed(2)}s" repeatCount="indefinite"/>`);
    o.push(`<path d="M -16 -28 H 8 L 22 -14 V 22 Q 22 28 16 28 H -16 Q -22 28 -22 22 V -22 Q -22 -28 -16 -28 Z" fill="${th.doc}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`);
    o.push(`<path d="M 8 -28 L 22 -14 H 12 Q 8 -14 8 -18 Z" fill="${color}" opacity="0.8"/>`);
    if (label === "JPG") o.push(`<path d="M -14 14 L -4 0 L 4 8 L 10 2 L 16 14 Z" fill="${color}" opacity="0.8"/><circle cx="-8" cy="-6" r="3" fill="${color}"/>`);
    else if (label === "XLSX" || label === "CSV") for (let k = 0; k < 3; k++) o.push(`<rect x="-14" y="${-10 + k * 8}" width="28" height="6" fill="${color}" opacity="${0.35 + 0.2 * k}"/>`);
    else for (let k = 0; k < 4; k++) o.push(`<rect x="-14" y="${-12 + k * 7}" width="${28 - (k % 2) * 8}" height="3" rx="1.5" fill="${color}" opacity="0.7"/>`);
    o.push(`<text x="0" y="22" fill="${color}" font-size="9" font-weight="700" text-anchor="middle">${label}</text>`);
    o.push(`</g>`);
  });

  o.push(`<ellipse cx="${mx}" cy="250" rx="210" ry="120" fill="url(#glow)"/>`);
  o.push(city(th));
  o.push(app(th, us));

  // Each report's figures leave the block and land on a market.
  DOCS.forEach(([, color, , b], i) => {
    const [lng, lat] = MARKETS[(i * 7) % MARKETS.length];
    const [lx, ly] = us.at(lng, lat);
    const sx = mx + 30 + (i % 4) * 12, sy = 150 + (i % 4) * 14;
    const path = `M ${sx} ${sy} Q ${((sx + lx) / 2).toFixed(0)} ${(Math.min(sy, ly) - 60 - (i % 3) * 15).toFixed(0)} ${lx.toFixed(1)} ${ly.toFixed(1)}`;
    o.push(`<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.21;0.22;0.33;0.34;1" dur="${T}s" begin="${b.toFixed(2)}s" repeatCount="indefinite"/>`);
    o.push(`<circle r="6" fill="${color}" opacity="0.3"/><circle r="3" fill="${color}"/>`);
    o.push(`<animateMotion path="${path}" dur="${T}s" begin="${b.toFixed(2)}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;0.21;0.34;1"/>`);
    o.push(`</g>`);
  });

  o.push(`</svg>`);
  return o.join("\n");
}

const us = await states();
await fs.writeFile("public/workflow-hero.svg", build(LIGHT, us));
await fs.writeFile("public/workflow.svg", build(DARK, us));
console.log("wrote public/workflow-hero.svg and public/workflow.svg");
