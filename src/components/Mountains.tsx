import { useEffect, useRef, useState, type ReactNode } from "react";

import { plink } from "@/lib/plink";

/*
 * The footer's landscape, painted after a pointillist view of a lake in the
 * Chilean Andes: golden slopes on either side, a snowed range in the middle,
 * the whole valley mirrored in the water and a crowd on the shore.
 *
 * It is drawn on a canvas out of thousands of short brush dabs. The still
 * parts (sky, mountains, lake grain, shore) are painted once per size and
 * theme into offscreen canvases; each frame then composites them with what
 * moves: drifting clouds, a rippling reflection, glints, birds, a fish that
 * jumps now and then, people idling on the shore and a dog. Moving the
 * pointer over the lake leaves ripples.
 *
 * Clicking adds life, with a soft "poinc": someone taking photos on land, a
 * fish that keeps jumping in the lake, a climber on a mountain.
 *
 * Everything random is seeded and keyed to scene coordinates, so the
 * painting is the same on every visit and every resize. Under
 * prefers-reduced-motion it paints a single still frame.
 */

const W = 1600;
/** How far the painting reaches left and right of the 0–1600 composition. */
const LEFT_EDGE = -1700;
const RIGHT_EDGE = 3300;
const WATER = 300;
const TAU = Math.PI * 2;

type Pt = { x: number; y: number };

type Palette = {
  dusk: boolean;
  sky: [string, string, string];
  skyDabs: string[];
  cloud: string[];
  cloudShade: string[];
  haze: string[];
  range: string[];
  snow: string[];
  left: string[];
  right: string[];
  lake: [string, string];
  lakeDabs: string[];
  bank: string;
  shore: string[];
  bush: string[];
  tree: string[];
  glint: string;
  bird: string;
  /** People are mixed toward this colour after dark. */
  night?: string;
};

const DAY: Palette = {
  dusk: false,
  sky: ["#5784cd", "#8daee2", "#d3dfee"],
  skyDabs: ["#5d89d0", "#7099d8", "#86a9e0", "#9dbae7", "#b6cbee", "#d2def2"],
  cloud: ["#ffffff", "#fdf8ee", "#f6efe0", "#eef0f6"],
  cloudShade: ["#c9d4ea", "#b9c7e4", "#d8dbe8"],
  haze: ["#b4bfe6", "#c3cbec", "#a9b5e0", "#cfd3ee"],
  range: ["#4a5fa6", "#5a70b6", "#6b82c4", "#8093cf", "#97a5da", "#aeb3e0"],
  snow: ["#ffffff", "#f1f3fa", "#e2e8f5", "#f8f1ea"],
  left: ["#6c80b6", "#8697c3", "#a3a8b8", "#c5b289", "#d9bf89", "#e9d09b", "#f3e2b6"],
  right: ["#5b78ab", "#7290bf", "#8ca7cc", "#a7b8c6", "#b9b78f", "#cfbe8d", "#e1d0a2"],
  lake: ["#a7c0e8", "#86a7dc"],
  lakeDabs: ["#c9daf3", "#e9f0fa", "#9cb7e4", "#b4c9ec", "#dccba2"],
  bank: "#efe6d2",
  shore: ["#b99a8a", "#cfae8f", "#dfc0a3", "#ead5ba", "#e3c4bd", "#bdb4cc", "#f1e3cb"],
  bush: ["#86a066", "#71895a", "#a1b178", "#5f7b58"],
  tree: ["#3f5a50", "#4f6b5b", "#5f7d66"],
  glint: "#ffffff",
  bird: "#3f4d78",
};

const DUSK: Palette = {
  dusk: true,
  sky: ["#161b3b", "#343a6d", "#b98399"],
  skyDabs: ["#1d2348", "#262c57", "#313766", "#3f4476", "#585a8c", "#86719a"],
  cloud: ["#9a8fbc", "#b39ac0", "#cfa6b8", "#8c88b3"],
  cloudShade: ["#4d4f82", "#5c5a8a", "#454675"],
  haze: ["#4f5288", "#5d5d92", "#6a6699", "#474a80"],
  range: ["#232a57", "#2c3466", "#384075", "#474e86", "#575c93", "#6a699f"],
  snow: ["#f0c2cc", "#e7b2c3", "#f7d6d6", "#d7b4d2"],
  left: ["#1f2650", "#29305c", "#353a66", "#4c4566", "#6a556a", "#85666f", "#9c7876"],
  right: ["#1c2349", "#252c55", "#303763", "#3e426d", "#514c6d", "#65566f", "#786371"],
  lake: ["#3a4277", "#1f2650"],
  lakeDabs: ["#555b93", "#7671a9", "#2c3361", "#c08ea6", "#40477e"],
  bank: "#8e7f9c",
  shore: ["#352f45", "#43394f", "#52465a", "#615263", "#4b4660", "#3a3852", "#6d5d69"],
  bush: ["#2b3a3a", "#344640", "#3f5147"],
  tree: ["#18222f", "#1f2b39", "#263343"],
  glint: "#ffe9c4",
  bird: "#c7c3e6",
  night: "#171c3a",
};

/* ---------- seeded noise ---------- */

function hash(x: number, y: number, seed: number) {
  let h =
    (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, y: number, seed: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, seed);
  const b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed);
  const d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, seed: number) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    value += amp * noise(x * freq, y * freq, seed + i * 17);
    freq *= 2;
    amp *= 0.5;
  }
  return value / 0.9375;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pick = (list: string[], t: number) =>
  list[Math.min(list.length - 1, Math.max(0, Math.floor(t * list.length)))];
const bell = (x: number, centre: number, width: number) => Math.exp(-(((x - centre) / width) ** 2));

function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) =>
    Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/* ---------- geometry (scene units, plain numbers so it is SSR-safe) ---------- */

function ridge(
  seed: number,
  from: number,
  to: number,
  base: number,
  envelope: (x: number) => number,
  jag: number,
  roughness = 0.55,
): Pt[] {
  const depth = Math.min(10, Math.max(7, Math.ceil(Math.log2((to - from) / 6))));
  const n = 2 ** depth;
  const random = rng(seed);
  const values = new Array<number>(n + 1).fill(0);
  let spread = 1;
  for (let step = n; step > 1; step /= 2) {
    for (let i = step / 2; i < n; i += step) {
      values[i] = (values[i - step / 2] + values[i + step / 2]) / 2 + (random() * 2 - 1) * spread;
    }
    spread *= roughness;
  }
  return values.map((value, i) => {
    const x = from + ((to - from) * i) / n;
    const height = envelope(x);
    return { x, y: Math.min(base, base - height - value * jag * Math.min(1, height / 70)) };
  });
}

const HAZE = ridge(
  11,
  300,
  1500,
  WATER,
  (x) => 120 * bell(x, 900, 360) + 30 * bell(x, 1200, 120),
  22,
);

const RANGE = ridge(
  7,
  460,
  1340,
  WATER,
  (x) =>
    75 * bell(x, 890, 330) +
    175 * bell(x, 905, 50) +
    150 * bell(x, 990, 48) +
    140 * bell(x, 820, 44) +
    118 * bell(x, 1075, 56) +
    105 * bell(x, 740, 52) +
    80 * bell(x, 1160, 62) +
    65 * bell(x, 640, 62),
  36,
  0.7,
);

const LEFT_BACK = ridge(
  3,
  LEFT_EDGE,
  880,
  WATER + 2,
  (x) =>
    x < 330
      ? 150 + 25 * Math.sin(x / 210) - Math.min(60, (330 - x) * 0.05)
      : 160 * Math.max(0, 1 - (x - 330) / 550) ** 1.2,
  16,
);

const RIGHT_BACK = ridge(
  5,
  740,
  RIGHT_EDGE,
  WATER + 2,
  (x) =>
    Math.min(200, 140 * bell(x, 1360, 190) + 60 * Math.max(0, (x - 760) / 840)) +
    (x > 1700 ? 22 * Math.sin(x / 190) : 0),
  18,
);

const LEFT_FRONT = ridge(
  9,
  LEFT_EDGE,
  660,
  WATER + 3,
  (x) =>
    x < 0
      ? 285 + Math.min(40, -x * 0.1) + 30 * Math.sin(x / 160) * Math.min(1, -x / 300)
      : 285 * Math.max(0, 1 - x / 660) ** 1.25,
  12,
  0.5,
);

const RIGHT_FRONT = ridge(
  13,
  900,
  RIGHT_EDGE,
  WATER + 3,
  (x) =>
    Math.min(290, 255 * Math.max(0, (x - 900) / 700) ** 1.3) +
    (x > 1900 ? 30 * Math.sin(x / 170) * Math.min(1, (x - 1900) / 300) : 0),
  12,
  0.5,
);

/** The near shore, left to right. People stand on it. */
const SHORE: Pt[] = [
  { x: 540, y: 520 },
  { x: 620, y: 482 },
  { x: 720, y: 458 },
  { x: 880, y: 440 },
  { x: 1020, y: 432 },
  { x: 1180, y: 428 },
  { x: 1320, y: 420 },
  { x: 1440, y: 413 },
  { x: 1530, y: 404 },
  { x: 1600, y: 398 },
  { x: 2200, y: 370 },
  { x: RIGHT_EDGE, y: 350 },
];

function shoreY(x: number) {
  if (x <= SHORE[0].x) return 600;
  for (let i = 1; i < SHORE.length; i++) {
    const a = SHORE[i - 1];
    const b = SHORE[i];
    if (x <= b.x) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return SHORE[SHORE.length - 1].y;
}

/** A low spit of land on the far right, at the water line, with a tree. */
const SPIT: Pt[] = [
  { x: 1050, y: WATER + 9 },
  { x: 1120, y: WATER + 2 },
  { x: 1260, y: WATER - 1 },
  { x: 1420, y: WATER - 2 },
  { x: RIGHT_EDGE, y: WATER - 4 },
  { x: RIGHT_EDGE, y: WATER + 22 },
  { x: 1400, y: WATER + 24 },
  { x: 1200, y: WATER + 20 },
];

type Person = {
  x: number;
  y: number;
  k: number;
  coat: string;
  pants: string;
  head: string;
  hat?: string;
  phase: number;
  role?: "wave" | "photo" | "phone";
};

const PEOPLE: Person[] = (() => {
  const random = rng(77);
  const coats = [
    "#2f3d66",
    "#4a6aa8",
    "#f2efe8",
    "#b8513f",
    "#d98a3a",
    "#6c7d4a",
    "#8d93a6",
    "#e6e2d6",
    "#3c5a8c",
  ];
  const pants = ["#2b3150", "#3c4052", "#55505a", "#23283f"];
  const hats = ["#f4f1ea", "#f4f1ea", "#c4573f", "#2f3d66", undefined, undefined];
  const make = (x: number, depth: number, k = 1.2): Person => ({
    x,
    y: shoreY(x) + depth,
    k,
    coat: coats[Math.floor(random() * coats.length)],
    pants: pants[Math.floor(random() * pants.length)],
    head: random() < 0.25 ? "#3a2f2a" : "#e8c3a0",
    hat: hats[Math.floor(random() * hats.length)],
    phase: random() * TAU,
  });
  const crowd: Person[] = [];
  for (let i = 0; i < 20; i++) crowd.push(make(860 + i * 22 + random() * 10, 8 + random() * 26));
  crowd.push(make(1022, 30, 0.85)); // a child
  crowd.push(make(1478, 14), make(1530, 22), make(1556, 12));
  crowd.push(make(628, 10), make(646, 14));
  crowd[5].role = "photo";
  crowd[12].role = "wave";
  crowd[3].role = "phone";
  crowd[16].role = "phone";
  return crowd.sort((a, b) => a.y - b.y);
})();

const STARS = (() => {
  const random = rng(41);
  return Array.from({ length: 200 }, () => ({
    x: LEFT_EDGE + random() * (RIGHT_EDGE - LEFT_EDGE),
    y: -60 + random() * 230,
    r: 0.5 + random() * 1.1,
    speed: 0.6 + random() * 1.6,
    phase: random() * TAU,
  }));
})();

const GLINTS = (() => {
  const random = rng(51);
  return Array.from({ length: 150 }, () => {
    const x = LEFT_EDGE + random() * (RIGHT_EDGE - LEFT_EDGE);
    const y = WATER + 6 + random() * 190;
    return { x, y, w: 4 + random() * 9, speed: 0.5 + random() * 1.2, phase: random() * TAU };
  }).filter((g) => g.y < shoreY(g.x) - 4);
})();

type Cloud = { y: number; w: number; h: number; speed: number; x0: number; seed: number };

const CLOUDS: Cloud[] = [
  { y: 22, w: 240, h: 70, speed: 5, x0: 100, seed: 101 },
  { y: 78, w: 170, h: 50, speed: 7, x0: 700, seed: 102 },
  { y: 40, w: 280, h: 80, speed: 4, x0: 1300, seed: 103 },
  { y: 120, w: 130, h: 40, speed: 9, x0: 450, seed: 104 },
  { y: 8, w: 200, h: 60, speed: 6, x0: 1900, seed: 105 },
  { y: 150, w: 110, h: 34, speed: 10, x0: 1650, seed: 106 },
  { y: 60, w: 220, h: 64, speed: 5, x0: 2700, seed: 107 },
  { y: 110, w: 160, h: 46, speed: 7, x0: 3500, seed: 108 },
  { y: 30, w: 260, h: 74, speed: 4, x0: 4300, seed: 109 },
  { y: 130, w: 140, h: 40, speed: 8, x0: 5000, seed: 110 },
];
const CLOUD_SPAN = RIGHT_EDGE - LEFT_EDGE + 700;

/* ---------- painting ---------- */

type View = {
  s: number;
  ox: number;
  oy: number;
  cw: number;
  ch: number;
  x0: number;
  x1: number;
  y0: number;
  /** Brush scale: when zoomed out, dabs grow so they stay the same size on screen. */
  k: number;
};

/**
 * The part of the scene that must always be on screen: the peaks, the lake,
 * the beach and the crowd. It is fitted inside the canvas whatever its
 * shape; any room left over shows more sky, slopes or shore around it.
 */
const FRAME = { x0: 500, x1: 1380, y0: -30, y1: 492 };

function view(cw: number, ch: number): View {
  const fw = FRAME.x1 - FRAME.x0;
  const fh = FRAME.y1 - FRAME.y0;
  // Fit the frame; on very wide, short canvases stop zooming out before
  // running past the painted width, and crop sky instead.
  const s = Math.max(Math.min(cw / fw, ch / fh), cw / (RIGHT_EDGE - LEFT_EDGE - 200));
  const ox = cw / 2 - ((FRAME.x0 + FRAME.x1) / 2) * s;
  // Centre vertically, but never lift the crowd off the bottom edge.
  const oy = Math.min(ch / 2 - ((FRAME.y0 + FRAME.y1) / 2) * s, ch - FRAME.y1 * s);
  // Device pixels per scene unit is s; keep dabs around the same size on screen.
  const dpr = Math.min(2, typeof devicePixelRatio === "number" ? devicePixelRatio : 1);
  const k = Math.min(2.4, Math.max(1, (0.8 * dpr) / s));
  return { s, ox, oy, cw, ch, x0: -ox / s - 20, x1: (cw - ox) / s + 20, y0: -oy / s - 20, k };
}

function canvas(cw: number, ch: number) {
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  return c;
}

function toPath(pts: Pt[], base: number) {
  const path = new Path2D();
  path.moveTo(pts[0].x, base);
  for (const p of pts) path.lineTo(p.x, p.y);
  path.lineTo(pts[pts.length - 1].x, base);
  path.closePath();
  return path;
}

function dab(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fill();
}

type Brush = {
  seed: number;
  sx: number;
  sy: number;
  rx: [number, number];
  ry: [number, number];
  rot: (h: number, x: number, y: number) => number;
  color: (x: number, y: number, h: number) => string;
};

/** Fills a clipped area with a grid of jittered dabs. */
function stipple(
  ctx: CanvasRenderingContext2D,
  v: View,
  clip: Path2D | null,
  box: { x0: number; x1: number; y0: number; y1: number },
  b: Brush,
) {
  const x0 = Math.max(box.x0, v.x0);
  const x1 = Math.min(box.x1, v.x1);
  const y0 = Math.max(box.y0, v.y0);
  if (x1 <= x0) return;
  b = {
    ...b,
    sx: b.sx * v.k,
    sy: b.sy * v.k,
    rx: [b.rx[0] * v.k, b.rx[1] * v.k],
    ry: [b.ry[0] * v.k, b.ry[1] * v.k],
  };
  ctx.save();
  if (clip) ctx.clip(clip);
  for (let gy = Math.floor(y0 / b.sy); gy * b.sy <= box.y1 + b.sy; gy++) {
    const shift = (gy & 1) * b.sx * 0.5;
    for (let gx = Math.floor(x0 / b.sx) - 1; gx * b.sx <= x1 + b.sx; gx++) {
      const h1 = hash(gx, gy, b.seed);
      const h2 = hash(gx, gy, b.seed + 1);
      const h3 = hash(gx, gy, b.seed + 2);
      const x = gx * b.sx + shift + (h1 - 0.5) * b.sx;
      const y = gy * b.sy + (h2 - 0.5) * b.sy;
      dab(
        ctx,
        x,
        y,
        b.rx[0] + h3 * (b.rx[1] - b.rx[0]),
        b.ry[0] + h1 * (b.ry[1] - b.ry[0]),
        b.rot(h2, x, y),
        b.color(x, y, h3),
      );
    }
  }
  ctx.restore();
}

/** A mountain: a flat underpaint, dabs inside it, then dabs along the ridge so the edge looks painted. */
function mountain(
  ctx: CanvasRenderingContext2D,
  v: View,
  pts: Pt[],
  base: number,
  under: string,
  brush: Brush,
) {
  const path = toPath(pts, base);
  ctx.fillStyle = under;
  ctx.fill(path);
  const top = Math.min(...pts.map((p) => p.y));
  stipple(ctx, v, path, { x0: pts[0].x, x1: pts[pts.length - 1].x, y0: top, y1: base }, brush);
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i];
    if (p.x < v.x0 || p.x > v.x1 || p.y >= base - 1) continue;
    const h = hash(i, 7, brush.seed);
    dab(
      ctx,
      p.x + (h - 0.5) * 3,
      p.y + 1.5,
      3.4,
      1.6,
      brush.rot(h, p.x, p.y),
      brush.color(p.x, p.y + 3, h),
    );
  }
}

function makeCloud(c: Cloud, pal: Palette, s: number) {
  const pad = 10;
  const el = canvas(Math.ceil((c.w + pad * 2) * s), Math.ceil((c.h + pad * 2) * s));
  const ctx = el.getContext("2d")!;
  ctx.setTransform(s, 0, 0, s, pad * s, pad * s);
  const random = rng(c.seed);
  const blobs = Array.from({ length: 5 }, (_, i) => ({
    x: c.w * (0.15 + 0.7 * (i / 4)) + (random() - 0.5) * 20,
    y: c.h * (0.55 + (random() - 0.5) * 0.3) - (i === 2 || i === 1 ? c.h * 0.15 : 0),
    r: c.h * (0.28 + random() * 0.18),
  }));
  ctx.globalAlpha = 0.92;
  for (let gy = 0; gy < c.h; gy += 4) {
    for (let gx = 0; gx < c.w; gx += 5.2) {
      const h1 = hash(gx * 10, gy * 10, c.seed);
      const h2 = hash(gx * 10, gy * 10, c.seed + 1);
      const x = gx + (h1 - 0.5) * 4;
      const y = gy + (h2 - 0.5) * 3;
      const inside = blobs.some(
        (b) => Math.hypot(x - b.x, (y - b.y) * 1.25) < b.r * (0.85 + h1 * 0.3),
      );
      if (!inside) continue;
      const low = y / c.h;
      const color =
        low > 0.6 && h2 > 0.25
          ? pick(pal.cloudShade, h1)
          : h2 > 0.82
            ? pick(pal.skyDabs, 0.6 + h1 * 0.4)
            : pick(pal.cloud, h1);
      dab(ctx, x, y, 3 + h2 * 2.4, 1.8 + h1 * 1.2, (h2 - 0.5) * 0.8, color);
    }
  }
  return { el, pad };
}

/** The same person after dark: everything they wear sinks toward the night. */
function dress(p: Person, pal: Palette): Person {
  const { night } = pal;
  if (!night) return p;
  return {
    ...p,
    coat: mix(p.coat, night, 0.6),
    pants: mix(p.pants, night, 0.6),
    head: mix(p.head, night, 0.55),
    hat: p.hat && mix(p.hat, night, 0.55),
  };
}

type Layers = {
  v: View;
  pal: Palette;
  sky: HTMLCanvasElement;
  land: HTMLCanvasElement;
  reflection: HTMLCanvasElement;
  lake: HTMLCanvasElement;
  fore: HTMLCanvasElement;
  clouds: { el: HTMLCanvasElement; pad: number }[];
  people: Person[];
};

function paint(cw: number, ch: number, pal: Palette): Layers {
  const v = view(cw, ch);
  const { s, ox, oy } = v;
  const waterPx = oy + WATER * s;

  /* sky, and the lake's base colour under it */
  const sky = canvas(cw, ch);
  {
    const ctx = sky.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, waterPx);
    g.addColorStop(0, pal.sky[0]);
    g.addColorStop(0.6, pal.sky[1]);
    g.addColorStop(1, pal.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, waterPx + 1);
    const lg = ctx.createLinearGradient(0, waterPx, 0, ch);
    lg.addColorStop(0, pal.lake[0]);
    lg.addColorStop(1, pal.lake[1]);
    ctx.fillStyle = lg;
    ctx.fillRect(0, waterPx, cw, ch - waterPx);

    ctx.setTransform(s, 0, 0, s, ox, oy);
    stipple(
      ctx,
      v,
      null,
      { x0: v.x0, x1: v.x1, y0: v.y0, y1: WATER },
      {
        seed: 200,
        sx: 9,
        sy: 6.5,
        rx: [3.6, 5.8],
        ry: [1.8, 2.8],
        rot: (h) => (h - 0.5) * 0.7,
        color: (x, y, h) => {
          const cloud = fbm(x * 0.007, y * 0.016, 3);
          if (cloud > 0.64 + (pal.dusk ? 0.04 : 0)) return pick(pal.cloud, h);
          const depth = clamp01((y - v.y0) / (WATER - v.y0));
          return pick(pal.skyDabs, depth * 0.7 + h * 0.3);
        },
      },
    );
    if (pal.dusk) {
      // A low moon with a halo.
      const mx = 1290;
      const my = 70;
      const halo = ctx.createRadialGradient(mx, my, 6, mx, my, 70);
      halo.addColorStop(0, "rgba(255,240,215,0.45)");
      halo.addColorStop(1, "rgba(255,240,215,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(mx - 70, my - 70, 140, 140);
      ctx.fillStyle = "#f8efd8";
      ctx.beginPath();
      ctx.arc(mx, my, 13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(220,205,180,0.5)";
      ctx.beginPath();
      ctx.arc(mx - 4, my - 3, 3, 0, TAU);
      ctx.arc(mx + 4, my + 4, 2, 0, TAU);
      ctx.fill();
    }
  }

  /* the mountains, back to front */
  const land = canvas(cw, ch);
  {
    const ctx = land.getContext("2d")!;
    ctx.setTransform(s, 0, 0, s, ox, oy);
    mountain(ctx, v, HAZE, WATER, pal.haze[0], {
      seed: 300,
      sx: 7,
      sy: 5,
      rx: [3, 4.6],
      ry: [1.4, 2.2],
      rot: (h) => (h - 0.5) * 1.2,
      color: (_x, _y, h) => pick(pal.haze, h),
    });
    mountain(ctx, v, RANGE, WATER, pal.range[2], {
      seed: 310,
      sx: 5.4,
      sy: 4,
      rx: [2.6, 4.2],
      ry: [1.2, 2],
      rot: (h) => (h - 0.5) * 1.8,
      color: (x, y, h) => {
        // Snow lies in streaks on the upper faces, not as a cap.
        const snowline = clamp01((245 - y) / 140);
        const patch = fbm(x * 0.05 + y * 0.03, y * 0.11, 21);
        if (patch + snowline * 0.32 > 0.8 && h > 0.15) return pick(pal.snow, h);
        const t =
          fbm(x * 0.02, y * 0.03, 11) * 0.7 + clamp01((y - 90) / 210) * -0.35 + 0.3 + h * 0.2;
        return pick(pal.range, t);
      },
    });
    const slope = (palette: string[], seed: number, lean: number, bias: number): Brush => ({
      seed,
      sx: 6,
      sy: 4.2,
      rx: [3, 4.8],
      ry: [1.3, 2.1],
      rot: (h) => lean + (h - 0.5) * 0.6,
      color: (x, y, h) => {
        // Streaks running down the slope, like gullies catching shade.
        const gully = fbm(x * 0.009 + y * 0.02 * Math.sign(lean), y * 0.012, seed);
        const low = clamp01((y - 200) / 100) * 0.2;
        return pick(palette, gully * 0.95 + bias - low + (h - 0.5) * 0.3);
      },
    });
    mountain(ctx, v, LEFT_BACK, WATER + 2, pal.left[2], slope(pal.left, 320, 0.55, -0.12));
    mountain(ctx, v, RIGHT_BACK, WATER + 2, pal.right[2], slope(pal.right, 330, -0.55, -0.1));
    mountain(ctx, v, LEFT_FRONT, WATER + 3, pal.left[3], slope(pal.left, 340, 0.6, 0.12));
    mountain(ctx, v, RIGHT_FRONT, WATER + 3, pal.right[3], slope(pal.right, 350, -0.6, 0.02));
  }

  /* the valley mirrored below the water line */
  const reflection = canvas(cw, ch);
  {
    const ctx = reflection.getContext("2d")!;
    ctx.setTransform(1, 0, 0, -1, 0, waterPx * 2);
    ctx.drawImage(sky, 0, 0);
    ctx.drawImage(land, 0, 0);
  }

  /* horizontal strokes of light over the water */
  const lake = canvas(cw, ch);
  {
    const ctx = lake.getContext("2d")!;
    ctx.setTransform(s, 0, 0, s, ox, oy);
    ctx.globalAlpha = 0.42;
    stipple(
      ctx,
      v,
      null,
      { x0: v.x0, x1: v.x1, y0: WATER + 3, y1: 520 },
      {
        seed: 400,
        sx: 15,
        sy: 4.4,
        rx: [5, 12],
        ry: [0.8, 1.4],
        rot: (h) => (h - 0.5) * 0.06,
        color: (_x, y, h) => pick(pal.lakeDabs, (h + (y - WATER) / 400) % 1),
      },
    );
    ctx.globalAlpha = 0.85;
    for (let x = Math.floor(v.x0); x < v.x1; x += 7) {
      const h = hash(x, 3, 410);
      dab(ctx, x, WATER + 1.2 + h * 1.5, 4 + h * 4, 0.9, 0, pal.bank);
    }
    ctx.globalAlpha = 1;
  }

  /* the spit with its tree, and the near shore with bushes */
  const fore = canvas(cw, ch);
  {
    const ctx = fore.getContext("2d")!;
    ctx.setTransform(s, 0, 0, s, ox, oy);
    const spit = new Path2D();
    spit.moveTo(SPIT[0].x, SPIT[0].y);
    for (const p of SPIT.slice(1)) spit.lineTo(p.x, p.y);
    spit.closePath();
    ctx.fillStyle = pal.shore[3];
    ctx.fill(spit);
    stipple(
      ctx,
      v,
      spit,
      { x0: 1040, x1: RIGHT_EDGE, y0: WATER - 6, y1: WATER + 26 },
      {
        seed: 500,
        sx: 6,
        sy: 3,
        rx: [3, 4.4],
        ry: [1, 1.6],
        rot: (h) => (h - 0.5) * 0.3,
        color: (_x, _y, h) => (h > 0.8 ? pick(pal.bush, h) : pick(pal.shore, 0.35 + h * 0.6)),
      },
    );
    for (let i = 0; i < 70; i++) {
      const h1 = hash(i, 1, 510);
      const h2 = hash(i, 2, 510);
      const a = h1 * TAU;
      const r = Math.sqrt(h2) * 15;
      dab(
        ctx,
        1228 + Math.cos(a) * r * 1.2,
        WATER - 14 + Math.sin(a) * r,
        2.6,
        1.8,
        h1,
        pick(pal.tree, h2),
      );
    }

    const shore = new Path2D();
    shore.moveTo(SHORE[0].x, 3000);
    for (const p of SHORE) shore.lineTo(p.x, p.y);
    shore.lineTo(RIGHT_EDGE, 3000);
    shore.closePath();
    ctx.fillStyle = pal.shore[2];
    ctx.fill(shore);
    stipple(
      ctx,
      v,
      shore,
      { x0: 540, x1: RIGHT_EDGE, y0: 340, y1: 600 },
      {
        seed: 520,
        sx: 6.5,
        sy: 4,
        rx: [3, 5],
        ry: [1.4, 2.2],
        rot: (h) => (h - 0.5) * 1.1,
        color: (x, y, h) => {
          const t = fbm(x * 0.02, y * 0.04, 61);
          if (t > 0.72 && h > 0.4) return pick(pal.bush, h);
          return pick(pal.shore, t * 0.8 + h * 0.35);
        },
      },
    );
    for (let i = 0; i < 18; i++) {
      const bx = 580 + hash(i, 1, 530) * 1100;
      const by = shoreY(bx) + 6 + hash(i, 2, 530) * 50;
      for (let j = 0; j < 16; j++) {
        const h = hash(i, j, 531);
        dab(
          ctx,
          bx + (h - 0.5) * 16,
          by + (hash(j, i, 532) - 0.5) * 6,
          2.4,
          1.6,
          h,
          pick(pal.bush, h),
        );
      }
    }
    for (let i = 0; i < SHORE.length - 1; i++) {
      const a = SHORE[i];
      const b = SHORE[i + 1];
      for (let x = a.x; x < b.x; x += 5) {
        const h = hash(Math.round(x), 9, 540);
        dab(
          ctx,
          x,
          shoreY(x) + 0.5,
          3.4,
          1.3,
          (b.y - a.y) / (b.x - a.x),
          pick(pal.shore, 0.5 + h * 0.5),
        );
      }
    }
  }

  const clouds = CLOUDS.map((c) => makeCloud(c, pal, s));
  const people = PEOPLE.map((p) => dress(p, pal));

  return { v, pal, sky, land, reflection, lake, fore, clouds, people };
}

/* ---------- moving parts ---------- */

type Ripple = { x: number; y: number; born: number };

/* ---------- what visitors add by clicking ---------- */

type Visitor = Person & { born: number };

type Fish = {
  x: number;
  y: number;
  born: number;
  /** Seconds between jumps. */
  period: number;
  tint: string;
  /** Last jump that already left its ripple. */
  landed: number;
};

type Climber = {
  /** Where the climb starts, and where the flag goes. */
  from: Pt;
  to: Pt;
  k: number;
  coat: string;
  helmet: string;
  born: number;
};

type Life = { ripples: Ripple[]; visitors: Visitor[]; fish: Fish[]; climbers: Climber[] };

/** Per kind. Past this the oldest one leaves, so endless clicking stays cheap. */
const MAX_LIFE = 40;
const JUMP = 0.9;
const CLIMB_SPEED = 9;
const STRIDE = 0.5;

const COATS = ["#e0533d", "#e8963a", "#f0c64a", "#3f9c8f", "#4a7fd0", "#c95f93", "#f2efe8"];
const FISH_TINTS = ["#7d8fb5", "#e58a5b", "#d9b24f", "#6fa7a0", "#c9788f"];
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** Front to back, so a click lands on the mountain that is actually showing there. */
const PEAKS = [
  { pts: LEFT_FRONT, k: 1 },
  { pts: RIGHT_FRONT, k: 1 },
  { pts: LEFT_BACK, k: 0.85 },
  { pts: RIGHT_BACK, k: 0.85 },
  { pts: RANGE, k: 0.75 },
];

function ridgeY(pts: Pt[], x: number) {
  const first = pts[0].x;
  const last = pts[pts.length - 1].x;
  if (x <= first || x >= last) return WATER;
  const at = ((x - first) / (last - first)) * (pts.length - 1);
  const i = Math.floor(at);
  return pts[i].y + (pts[i + 1].y - pts[i].y) * (at - i);
}

function onSpit(x: number, y: number) {
  let inside = false;
  for (let i = 0, j = SPIT.length - 1; i < SPIT.length; j = i++) {
    const a = SPIT[i];
    const b = SPIT[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

type Ground = { kind: "land"; near: boolean } | { kind: "lake" } | { kind: "peak"; index: number };

/** What is painted at a point. Null is sky. */
function groundAt(x: number, y: number): Ground | null {
  if (y >= shoreY(x)) return { kind: "land", near: true };
  if (onSpit(x, y)) return { kind: "land", near: false };
  if (y >= WATER) return { kind: "lake" };
  const index = PEAKS.findIndex((peak) => y >= ridgeY(peak.pts, x));
  return index < 0 ? null : { kind: "peak", index };
}

/**
 * The highest point of this mountain within reach that isn't hidden behind a
 * nearer one. `ceiling` keeps the summit below the part that fades out.
 */
function summit(index: number, x: number, y: number, ceiling: number): Pt {
  const { pts } = PEAKS[index];
  let best = { x, y: Math.max(ridgeY(pts, x), ceiling) };
  for (let dx = -90; dx <= 90; dx += 6) {
    const top = Math.max(ridgeY(pts, x + dx), ceiling);
    const hidden = PEAKS.slice(0, index).some((peak) => ridgeY(peak.pts, x + dx) <= top);
    if (!hidden && top < best.y - 2) best = { x: x + dx, y: top };
  }
  return best.y < y ? best : { x, y };
}

/** Grows from nothing past full size and settles: the "poinc", drawn. */
function pop(age: number) {
  const k = clamp01(age / 0.45);
  const back = k - 1;
  return Math.max(0.01, 1 + 2.9 * back ** 3 + 1.9 * back ** 2);
}

function drawFish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  dir: number,
  size: number,
  color: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * size, size);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 3.6, 1.4, 0, 0, TAU);
  ctx.moveTo(-3, 0);
  ctx.lineTo(-5.6, -1.6);
  ctx.lineTo(-5.6, 1.6);
  ctx.fill();
  ctx.restore();
}

/** Jumps back and forth over the spot that was clicked, for as long as it lives. */
function drawResident(
  ctx: CanvasRenderingContext2D,
  f: Fish,
  t: number,
  pal: Palette,
  ripples: Ripple[],
) {
  const age = t - f.born;
  const jump = Math.floor(age / f.period);
  const u = age - jump * f.period;
  const dir = jump % 2 ? -1 : 1;
  if (u < JUMP) {
    const k = u / JUMP;
    const x = f.x + dir * (k - 0.5) * 28;
    const y = f.y - Math.sin(k * Math.PI) * 24;
    const color = pal.night ? mix(f.tint, pal.night, 0.25) : f.tint;
    drawFish(ctx, x, y, (k - 0.5) * 2.2, dir, 1.7, color);
  } else if (f.landed < jump) {
    f.landed = jump;
    ripples.push({ x: f.x + dir * 14, y: f.y, born: t });
  }
}

function drawClimber(ctx: CanvasRenderingContext2D, c: Climber, t: number, pal: Palette) {
  const age = t - c.born;
  const dx = c.to.x - c.from.x;
  const dy = c.to.y - c.from.y;
  const distance = Math.hypot(dx, dy);
  // Climbs in pulls: a reach, then a rest.
  const strides = age / STRIDE;
  const eased = Math.floor(strides) + clamp01((strides % 1) * 1.7);
  const done = distance < 1 ? 1 : clamp01((eased * STRIDE * CLIMB_SPEED) / distance);
  const top = done >= 1;
  const x = c.from.x + dx * done;
  const y = c.from.y + dy * done;
  const shade = (color: string, by = 0.4) => (pal.night ? mix(color, pal.night, by) : color);
  const reach = top ? 0 : Math.sin(strides * Math.PI);

  ctx.lineCap = "round";
  // The rope back to where they set off.
  ctx.strokeStyle = shade("#fbf3df", 0.35);
  ctx.lineWidth = 0.8;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(c.from.x, c.from.y);
  ctx.quadraticCurveTo((c.from.x + x) / 2 + 3, (c.from.y + y) / 2 + 3, x, y - 8 * c.k);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(c.k * pop(age), c.k * pop(age));

  if (top) {
    const wave = Math.sin(t * 5 + c.born) * 1.2;
    ctx.strokeStyle = shade("#5b4636");
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(8, -22);
    ctx.stroke();
    ctx.fillStyle = shade("#e0533d", 0.15);
    ctx.beginPath();
    ctx.moveTo(8, -22);
    ctx.quadraticCurveTo(12, -22 + wave, 17, -19);
    ctx.quadraticCurveTo(12, -17 + wave, 8, -15);
    ctx.fill();
  }

  ctx.strokeStyle = shade("#2b3150");
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-1.6, -8);
  ctx.lineTo(-3, -2 - Math.max(0, reach) * 3);
  ctx.moveTo(1.6, -8);
  ctx.lineTo(3, -2 - Math.max(0, -reach) * 3);
  ctx.stroke();

  ctx.strokeStyle = shade(c.coat);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3.2, -15);
  ctx.lineTo(-5.4, top ? -22 + Math.sin(t * 7) * 1.4 : -18 - reach * 3.5);
  ctx.moveTo(3.2, -15);
  ctx.lineTo(5.4, top ? -10 : -18 + reach * 3.5);
  ctx.stroke();
  if (!top) {
    // Ice axe in the right hand.
    const hand = -18 + reach * 3.5;
    ctx.strokeStyle = shade("#dfe5ee", 0.25);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(5.4, hand + 2);
    ctx.lineTo(6.4, hand - 4);
    ctx.moveTo(4.2, hand - 3.6);
    ctx.lineTo(8.4, hand - 4.2);
    ctx.stroke();
  }

  ctx.fillStyle = shade(c.coat);
  ctx.beginPath();
  ctx.roundRect(-3.8, -17, 7.6, 10, 2.5);
  ctx.fill();
  ctx.fillStyle = shade("#3f4a3a");
  ctx.beginPath();
  ctx.roundRect(-2.7, -16, 5.4, 7, 1.6);
  ctx.fill();
  ctx.fillStyle = shade("#e8c3a0");
  ctx.beginPath();
  ctx.arc(0, -19.6, 2.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = shade(c.helmet, 0.25);
  ctx.beginPath();
  ctx.arc(0, -20, 3, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawPerson(ctx: CanvasRenderingContext2D, p: Person, t: number, pal: Palette) {
  const bob = Math.sin(t * 1.4 + p.phase) * 0.35;
  const sway = Math.sin(t * 0.7 + p.phase) * 0.3;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.k, p.k);
  ctx.fillStyle = pal.dusk ? "rgba(10,12,30,0.35)" : "rgba(60,50,70,0.18)";
  ctx.beginPath();
  ctx.ellipse(0.5, 0.4, 5.5, 1.3, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = p.pants;
  ctx.beginPath();
  ctx.roundRect(-2.9, -8, 2.4, 8, 1);
  ctx.roundRect(0.5, -8, 2.4, 8, 1);
  ctx.fill();

  ctx.translate(sway * 0.4, bob);
  ctx.fillStyle = p.coat;
  ctx.beginPath();
  ctx.roundRect(-3.9, -17.5, 7.8, 10.5, [3, 3, 1.5, 1.5]);
  ctx.fill();

  ctx.strokeStyle = p.coat;
  ctx.lineCap = "round";
  ctx.lineWidth = 2;
  const arm = (fromX: number, angle: number, length: number) => {
    ctx.beginPath();
    ctx.moveTo(fromX, -15.6);
    ctx.lineTo(fromX + Math.sin(angle) * length, -15.6 + Math.cos(angle) * length);
    ctx.stroke();
  };

  let cam: Pt | null = null;
  if (p.role === "wave") {
    arm(-3.6, 0.12, 7);
    arm(3.6, Math.PI - 0.5 + Math.sin(t * 7 + p.phase) * 0.45, 7);
  } else if (p.role === "photo") {
    ctx.beginPath();
    ctx.moveTo(-3.4, -15.4);
    ctx.lineTo(-1.2, -19.5);
    ctx.moveTo(3.4, -15.4);
    ctx.lineTo(1.2, -19.5);
    ctx.stroke();
    cam = { x: 0, y: -20.5 };
  } else if (p.role === "phone") {
    arm(-3.6, 0.1, 7);
    ctx.beginPath();
    ctx.moveTo(3.6, -15.4);
    ctx.lineTo(2.2, -12);
    ctx.stroke();
  } else {
    arm(-3.6, 0.1 + sway * 0.05, 7);
    arm(3.6, -0.1 - sway * 0.05, 7);
  }

  ctx.fillStyle = p.head;
  ctx.beginPath();
  ctx.arc(0, -20.3, 2.6, 0, TAU);
  ctx.fill();
  if (p.hat) {
    ctx.fillStyle = p.hat;
    ctx.beginPath();
    ctx.arc(0, -20.8, 2.75, Math.PI, 0);
    ctx.fill();
  }

  if (cam) {
    ctx.fillStyle = "#23283a";
    ctx.fillRect(cam.x - 2.2, cam.y - 1.4, 4.4, 2.8);
    const cycle = (t + p.phase) % 5.5;
    if (cycle < 0.18) {
      const glow = ctx.createRadialGradient(cam.x, cam.y, 0, cam.x, cam.y, 14);
      glow.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - cycle / 0.18)})`);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(cam.x - 14, cam.y - 14, 28, 28);
    }
  }
  if (p.role === "phone" && pal.dusk) {
    const glow = ctx.createRadialGradient(2, -11.5, 0, 2, -11.5, 9);
    glow.addColorStop(0, `rgba(255,225,170,${0.75 + Math.sin(t * 3 + p.phase) * 0.1})`);
    glow.addColorStop(1, "rgba(255,225,170,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-8, -21, 20, 20);
  }
  ctx.restore();
}

function drawDog(ctx: CanvasRenderingContext2D, t: number, pal: Palette) {
  const x = 1175 + Math.sin(t * 0.45) * 16;
  const dir = Math.cos(t * 0.45) >= 0 ? 1 : -1;
  const hop = Math.abs(Math.sin(t * 6)) * 0.8;
  const y = shoreY(1175) + 24;
  const fur = pal.dusk ? "#3b2e33" : "#9a6a45";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = pal.dusk ? "rgba(10,12,30,0.35)" : "rgba(60,50,70,0.16)";
  ctx.beginPath();
  ctx.ellipse(0, 0.3, 5.5, 1.1, 0, 0, TAU);
  ctx.fill();
  ctx.translate(0, -hop);
  ctx.fillStyle = fur;
  ctx.fillRect(-3.6, -3.4, 1.4, 3.4);
  ctx.fillRect(2.4, -3.4, 1.4, 3.4);
  ctx.beginPath();
  ctx.ellipse(0, -4.6, 4.6, 2.3, 0, 0, TAU);
  ctx.arc(4.6, -7, 2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -8.2, 0.9, 1.6, -0.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = fur;
  ctx.lineWidth = 1.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4.2, -5.4);
  ctx.lineTo(-6.6, -8 + Math.sin(t * 16) * 1.6);
  ctx.stroke();
  ctx.restore();
}

function frame(ctx: CanvasRenderingContext2D, L: Layers, t: number, life: Life) {
  const { ripples } = life;
  const { v, pal } = L;
  const { s, ox, oy, cw, ch } = v;
  const waterPx = oy + WATER * s;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(L.sky, 0, 0);

  ctx.setTransform(s, 0, 0, s, ox, oy);
  if (pal.dusk) {
    for (const star of STARS) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * star.speed + star.phase));
      ctx.fillStyle = "#fff8e6";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  CLOUDS.forEach((c, i) => {
    const span = CLOUD_SPAN;
    const x = ((((c.x0 + t * c.speed) % span) + span) % span) + LEFT_EDGE - 350;
    const sprite = L.clouds[i];
    ctx.drawImage(sprite.el, ox + (x - sprite.pad) * s, oy + (c.y - sprite.pad) * s);
  });

  // Three birds crossing every so often, flapping out of step.
  ctx.setTransform(s, 0, 0, s, ox, oy);
  ctx.strokeStyle = pal.bird;
  ctx.lineWidth = 1.3;
  ctx.lineCap = "round";
  const flight = (t * 26) % 2600;
  for (let i = 0; i < 3; i++) {
    const bx = -400 + flight - i * 16;
    const by = 95 + i * 7 + Math.sin(t * 0.6 + i) * 6;
    const flap = 2.6 * Math.sin(t * 8 + i * 1.3);
    ctx.beginPath();
    ctx.moveTo(bx - 5, by);
    ctx.quadraticCurveTo(bx - 2.5, by - flap, bx, by + 0.5);
    ctx.quadraticCurveTo(bx + 2.5, by - flap, bx + 5, by);
    ctx.stroke();
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(L.land, 0, 0);
  ctx.setTransform(s, 0, 0, s, ox, oy);
  for (const climber of life.climbers) drawClimber(ctx, climber, t, pal);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // The reflection, shifted row by row so it wavers like water.
  const band = Math.max(2, Math.round(s * 2.4));
  ctx.globalAlpha = 0.6;
  for (let y = Math.floor(waterPx); y < ch; y += band) {
    const depth = (y - waterPx) / s;
    const shift = Math.sin(depth * 0.12 - t * 1.7) * (0.5 + depth * 0.018) * s;
    ctx.drawImage(L.reflection, 0, y, cw, band, shift, y, cw, band);
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(L.lake, 0, 0);

  ctx.setTransform(s, 0, 0, s, ox, oy);
  if (pal.dusk) {
    // The moon's path on the water.
    for (let i = 0; i < 16; i++) {
      const w = 6 + i * 1.6 + Math.sin(t * 2.2 + i * 0.9) * 3;
      ctx.globalAlpha = 0.55 * (1 - i / 17);
      dab(ctx, 1290 + Math.sin(t * 1.3 + i) * 2, WATER + 5 + i * 8, w, 1.1, 0, "#f7e6c4");
    }
    ctx.globalAlpha = 1;
  }
  for (const g of GLINTS) {
    const a = Math.max(0, Math.sin(t * g.speed + g.phase)) ** 6;
    if (a < 0.02) continue;
    ctx.globalAlpha = a * 0.9;
    dab(ctx, g.x + Math.sin(t * 0.5 + g.phase) * 3, g.y, g.w, 0.8, 0, pal.glint);
  }
  ctx.globalAlpha = 1;

  // A fish jumps every few seconds, somewhere new each time.
  const period = 7;
  const cycle = Math.floor(t / period);
  const u = t - cycle * period;
  if (u < 0.9) {
    const fx = 300 + hash(cycle, 1, 600) * 900;
    const fy = WATER + 40 + hash(cycle, 2, 600) * 70;
    if (fy < shoreY(fx) - 10) {
      const k = u / 0.9;
      const x = fx + k * 26;
      const y = fy - Math.sin(k * Math.PI) * 16;
      drawFish(ctx, x, y, (k - 0.5) * 2.2, 1, 1, pal.dusk ? "#b8b4d8" : "#7d8fb5");
    }
  }
  if (u >= 0.9 && u < 0.9 + 1 / 30) {
    const fx = 300 + hash(cycle, 1, 600) * 900 + 26;
    const fy = WATER + 40 + hash(cycle, 2, 600) * 70;
    if (fy < shoreY(fx) - 10 && !ripples.some((r) => r.born > t - 0.5 && r.x === fx)) {
      ripples.push({ x: fx, y: fy, born: t });
    }
  }

  for (const fish of life.fish) drawResident(ctx, fish, t, pal, ripples);

  // Ripples, from the fish or the pointer.
  ctx.strokeStyle = pal.glint;
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i];
    const age = t - r.born;
    if (age > 2.2 || age < 0) {
      ripples.splice(i, 1);
      continue;
    }
    for (let ring = 0; ring < 2; ring++) {
      const a = age - ring * 0.35;
      if (a <= 0) continue;
      const radius = 4 + a * 22;
      ctx.globalAlpha = Math.max(0, 0.7 * (1 - a / 1.85));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, radius, radius * 0.26, 0, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(L.fore, 0, 0);

  ctx.setTransform(s, 0, 0, s, ox, oy);
  let dogDrawn = false;
  const newcomers = life.visitors.map((p) => {
    const worn = dress(p, pal);
    return { ...worn, k: worn.k * pop(t - p.born) };
  });
  // Far to near, so people overlap the way they would on the beach.
  const everyone = newcomers.length
    ? [...L.people, ...newcomers].sort((a, b) => a.y - b.y)
    : L.people;
  for (const p of everyone) {
    if (!dogDrawn && p.y > shoreY(1175) + 24) {
      drawDog(ctx, t, pal);
      dogDrawn = true;
    }
    if (p.x < v.x0 - 20 || p.x > v.x1 + 20) continue;
    drawPerson(ctx, p, t, pal);
  }
  if (!dogDrawn) drawDog(ctx, t, pal);
}

/** A spot on the snowed range in the middle, where `children` is pinned. */
const PINNED: Pt = { x: 905, y: 170 };

export function Mountains({
  className = "",
  onPlay,
  children,
}: {
  className?: string;
  /** Called the first time a click adds something to the painting. */
  onPlay?: () => void;
  /** Shown over the main mountain, wherever the framing puts it. */
  children?: ReactNode;
}) {
  const [pin, setPin] = useState<{ left: number; top: number } | null>(null);
  const played = useRef(onPlay);
  played.current = onPlay;
  const wrap = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = wrap.current;
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!host || !el || !ctx) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const life: Life = { ripples: [], visitors: [], fish: [], climbers: [] };
    const { ripples } = life;
    let layers: Layers | null = null;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    let t = 0;
    let rebuild = 0;

    const palette = () => (document.documentElement.dataset.theme === "dark" ? DUSK : DAY);

    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const rect = host.getBoundingClientRect();
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      el.width = cw;
      el.height = ch;
      layers = paint(cw, ch, palette());
      const { s, ox, oy } = layers.v;
      setPin({ left: (ox + PINNED.x * s) / dpr, top: (oy + PINNED.y * s) / dpr });
      frame(ctx, layers, t, life);
    };

    const loop = (now: number) => {
      raf = 0;
      t += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (layers) frame(ctx, layers, t, life);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (still || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const schedule = () => {
      clearTimeout(rebuild);
      rebuild = window.setTimeout(build, 120);
    };

    build();
    const resize = new ResizeObserver(schedule);
    resize.observe(host);
    const theme = new MutationObserver(build);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    seen.observe(host);
    const onVisibility = () => start();
    document.addEventListener("visibilitychange", onVisibility);

    const locate = (event: MouseEvent, { s, ox, oy }: View): Pt => {
      const rect = el.getBoundingClientRect();
      const dpr = el.width / rect.width;
      return {
        x: ((event.clientX - rect.left) * dpr - ox) / s,
        y: ((event.clientY - rect.top) * dpr - oy) / s,
      };
    };

    // Passing over the lake leaves ripples; a hand shows where a click does something.
    let lastRipple = 0;
    const onMove = (event: PointerEvent) => {
      if (!layers) return;
      const { x, y } = locate(event, layers.v);
      const ground = groundAt(x, y);
      el.style.cursor = ground ? "pointer" : "";
      if (still || ground?.kind !== "lake" || t - lastRipple < 0.14) return;
      lastRipple = t;
      ripples.push({ x, y, born: t });
      if (ripples.length > 60) ripples.shift();
    };

    const onClick = (event: MouseEvent) => {
      if (!layers) return;
      const { v } = layers;
      const { x, y } = locate(event, v);
      const ground = groundAt(x, y);
      if (!ground) return;

      const add = <T,>(list: T[], item: T) => {
        list.push(item);
        if (list.length > MAX_LIFE) list.shift();
      };

      if (ground.kind === "land") {
        add(life.visitors, {
          x,
          y,
          k: ground.near ? 1.2 : 0.75,
          coat: any(COATS),
          pants: "#2b3150",
          head: "#e8c3a0",
          hat: any(["#f4f1ea", "#c4573f", "#2f3d66", undefined]),
          // The camera fires when (t + phase) wraps at 5.5s: first shot right after arriving.
          phase: 5.5 - ((t + 0.7) % 5.5),
          role: "photo",
          born: still ? t - 1 : t,
        });
        plink("person");
      } else if (ground.kind === "lake") {
        const period = 2.2 + Math.random() * 1.4;
        add(life.fish, {
          x,
          y,
          period,
          tint: any(FISH_TINTS),
          landed: -1,
          // With motion reduced the one frame we draw catches it mid-jump.
          born: still ? t - JUMP / 2 : t,
        });
        if (!still) ripples.push({ x, y, born: t });
        plink("fish");
      } else {
        // The top of the canvas fades into the page; stop climbers short of it.
        const ceiling = (v.ch * 0.2 - v.oy) / v.s;
        add(life.climbers, {
          from: { x, y },
          to: summit(ground.index, x, y, ceiling),
          k: PEAKS[ground.index].k,
          coat: any(COATS),
          helmet: any(["#f0c64a", "#f4f1ea", "#e0533d"]),
          born: still ? t - 120 : t,
        });
        plink("climber");
      }
      played.current?.();
      if (still) frame(ctx, layers, t, life);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rebuild);
      resize.disconnect();
      theme.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div ref={wrap} className={`scene ${className}`} aria-hidden>
      <canvas ref={ref} className="absolute inset-0 block size-full" />
      {children && pin && (
        <div className="scene-pin" style={pin}>
          {children}
        </div>
      )}
    </div>
  );
}
