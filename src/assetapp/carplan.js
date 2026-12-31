// The measures of a car, and what they become: every line of the body from tail to nose.
// z runs along the car (front is +), y is up, x is across. Everything is in meters.

const by = (a, b) => a[0] - b[0];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const span = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

// a smooth line through points that never runs past them (monotone cubic)
export function carCurve(points) {
  const q = [];
  for (const p of points.map(([a, b]) => [+a, +b]).sort(by)) if (!q.length || p[0] - q[q.length - 1][0] > 0.004) q.push(p);
  const n = q.length, h = [], d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h.push(q[i + 1][0] - q[i][0]); d.push((q[i + 1][1] - q[i][1]) / h[i]); }
  for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
  if (n > 1) { m[0] = d[0]; m[n - 1] = d[n - 2]; }
  return (x) => {
    x = clamp(x, q[0][0], q[n - 1][0]);
    let i = 0; while (i < n - 2 && x > q[i + 1][0]) i++;
    const t = (x - q[i][0]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * q[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (3 * t2 - 2 * t3) * q[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

const BASE = {
  r: 0.33, tire: 0.205, nose: 0.62, hood: 0.78, cowl: [1.10, 0.96], roof: [0.40, -0.82], back: [-1.62, 1.02], deck: 0.98, tail: 0.82, belt: 0.90, low: 0.215, tumble: 0.70, box: 0,
  crease: [0.66, 0.60, 0.665], pillars: [-0.29], last: null, doors: 2, round: [0.22, 0.18], tip: [0.70, 0.74], lamp: [0.36, 0.82, 0.10], tailLamp: [0.40, 0.83, 0.17], grille: [0.31, 0.10], amber: 0.13,
  plate: [0.455, 0.735], strip: 0.515, rim: "alloy", rails: false, bed: null, chrome: false, spoiler: null, bar: false, sign: false, doorEnd: null, sideLines: null, rearGlass: null, wrap: 0.30, wrapRear: 0.24
};

export const BODIES = [
  { id: "sedan", name: "Sedan", paint: "#1d4a86", L: 4.75, W: 0.885, H: 1.43, front: 1.335, rear: -1.345 },
  { id: "classic", name: "Classic sedan", paint: "#8d8069", L: 5.0, W: 0.915, H: 1.44, front: 1.52, rear: -1.38, r: 0.335, box: 0.72, nose: 0.70, hood: 0.86, cowl: [1.12, 0.985], roof: [0.44, -0.80], back: [-1.42, 1.03], deck: 1.0, tail: 0.90, belt: 0.915, tumble: 0.735, crease: [0.63, 0.58, 0.62], pillars: [-0.22, -1.0], last: -1.16, tip: [0.88, 0.88], round: [0.14, 0.12], lamp: [0.42, 0.80, 0.13], tailLamp: [0.38, 0.86, 0.20], grille: [0.38, 0.13], rim: "steel", plate: [0.45, 0.74] },
  { id: "executive", name: "Executive sedan", paint: "#111214", L: 5.25, W: 0.935, H: 1.44, front: 1.58, rear: -1.45, r: 0.345, tire: 0.225, box: 0.45, nose: 0.70, hood: 0.87, cowl: [1.10, 0.985], roof: [0.42, -0.95], back: [-1.62, 1.04], deck: 1.02, tail: 0.88, belt: 0.925, tumble: 0.71, crease: [0.66, 0.60, 0.65], pillars: [-0.30, -1.12], last: -1.32, tip: [0.80, 0.80], round: [0.20, 0.18], lamp: [0.42, 0.80, 0.12], tailLamp: [0.30, 0.86, 0.19], grille: [0.36, 0.15], plate: [0.46, 0.50] },
  { id: "coupe", name: "Sport coupe", paint: "#b3161a", L: 4.5, W: 0.880, H: 1.31, front: 1.30, rear: -1.22, r: 0.325, tire: 0.215, box: 0.12, nose: 0.58, hood: 0.74, cowl: [1.02, 0.905], roof: [0.24, -0.55], back: [-1.60, 0.985], deck: 0.965, tail: 0.84, belt: 0.86, tumble: 0.68, crease: [0.62, 0.56, 0.63], pillars: [-0.62], last: -1.12, doors: 1, doorEnd: -0.62, tip: [0.70, 0.76], round: [0.24, 0.18], lamp: [0.42, 0.80, 0.085], tailLamp: [0.34, 0.84, 0.13], grille: [0.24, 0.06], strip: null, spoiler: [-2.05, 1.09], plate: [0.43, 0.47] },
  { id: "wagon", name: "Wagon", paint: "#1b6f73", L: 4.05, W: 0.845, H: 1.42, front: 1.22, rear: -1.24, r: 0.305, tire: 0.185, box: 0.30, nose: 0.64, hood: 0.82, cowl: [0.98, 0.97], roof: [0.26, -1.30], back: null, belt: 0.90, tumble: 0.735, crease: [0.64, 0.58, 0.64], pillars: [-0.36, -1.18], last: -1.60, tip: [0.76, 0.86], round: [0.20, 0.16], lamp: [0.40, 0.77, 0.11], tailLamp: [0.52, 0.82, 0.24], grille: [0.28, 0.07], rim: "steel", plate: [0.44, 0.74] },
  { id: "lowrider", name: "Lowrider", paint: "#4b1f7a", L: 5.35, W: 0.955, H: 1.34, front: 1.62, rear: -1.42, tire: 0.165, box: 0.80, nose: 0.70, hood: 0.86, cowl: [0.98, 0.955], roof: [0.36, -0.62], back: [-1.22, 0.985], deck: 0.955, tail: 0.86, belt: 0.885, crease: [0.62, 0.57, 0.62], pillars: [-0.46], last: -0.98, doors: 1, doorEnd: -0.46, tip: [0.94, 0.94], round: [0.08, 0.08], lamp: [0.52, 0.90, 0.15], tailLamp: [0.42, 0.90, 0.15], grille: [0.50, 0.13], amber: 0, low: 0.19, strip: 0.70, chrome: true, rim: "wire", plate: [0.42, 0.46] },
  { id: "minivan", name: "Minivan", paint: "#6d1424", L: 4.85, W: 0.915, H: 1.72, front: 1.55, rear: -1.36, r: 0.325, box: 0.28, nose: 0.68, hood: 0.90, cowl: [1.36, 1.05], roof: [0.42, -1.95], back: null, belt: 1.03, tumble: 0.80, crease: [0.68, 0.62, 0.70], pillars: [0.02, -1.10], last: -2.14, tip: [0.74, 0.90], round: [0.24, 0.14], lamp: [0.42, 0.82, 0.12], tailLamp: [0.70, 0.90, 0.30], grille: [0.30, 0.07], rim: "steel", plate: [0.46, 0.84], low: 0.235 },
  { id: "pickup", name: "Pickup", paint: "#a11a17", L: 5.3, W: 0.955, H: 1.77, front: 1.62, rear: -1.42, r: 0.375, tire: 0.235, box: 0.68, nose: 0.86, hood: 1.05, cowl: [1.16, 1.14], roof: [0.58, -0.12], back: [-0.47, 1.24], deck: 1.14, tail: 1.08, belt: 1.10, tumble: 0.80, crease: [0.78, 0.72, 0.78], pillars: [], last: -0.25, doors: 1, doorEnd: -0.286, tip: [0.90, 0.97], round: [0.13, 0.06], lamp: [0.46, 0.86, 0.16], tailLamp: [0.82, 0.95, 0.30], grille: [0.42, 0.15], low: 0.35, strip: null, bed: [-0.63, 1.12, -2.56, 0.82, 0.50], rearGlass: [[0, 1.665], [0.50, 1.66], [0.62, 1.63], [0.70, 1.33], [0.66, 1.30], [0, 1.295]], chrome: true, rim: "steel", plate: [0.58, 0.60], sideLines: [[[-0.555, 0.45], [-0.555, 1.10]]] },
  { id: "suv", name: "SUV", paint: "#16452f", L: 4.85, W: 0.925, H: 1.76, front: 1.42, rear: -1.34, r: 0.37, tire: 0.235, box: 0.70, nose: 0.84, hood: 1.03, cowl: [1.02, 1.12], roof: [0.40, -1.90], back: null, belt: 1.08, tumble: 0.80, crease: [0.76, 0.70, 0.78], pillars: [-0.16, -1.10], last: -2.10, tip: [0.90, 0.94], round: [0.13, 0.10], lamp: [0.44, 0.84, 0.15], tailLamp: [0.74, 0.92, 0.36], grille: [0.40, 0.14], low: 0.33, strip: 0.60, rails: true, plate: [0.56, 0.90] },
  { id: "van", name: "Work van", paint: "#e4e4e0", L: 5.3, W: 0.985, H: 2.08, front: 1.72, rear: -1.42, r: 0.355, tire: 0.225, box: 0.50, nose: 0.96, hood: 1.16, cowl: [2.04, 1.26], roof: [1.42, -2.20], back: null, belt: 1.18, tumble: 0.87, crease: [0.80, 0.72, 0.80], pillars: [], last: 0.72, doors: 1, doorEnd: 0.684, tip: [0.88, 0.94], round: [0.16, 0.10], lamp: [0.50, 0.90, 0.17], tailLamp: [0.80, 0.97, 0.34], grille: [0.44, 0.17], low: 0.33, strip: null, rim: "steel", plate: [0.56, 0.92], sideLines: [[[0.50, 0.46], [0.50, 1.86], [-0.70, 1.86], [-0.70, 0.46], [0.50, 0.46]], [[-0.70, 1.10], [-1.9, 1.10]]] },
  { id: "limo", name: "Limo", paint: "#0e0f11", L: 6.8, W: 0.955, H: 1.48, front: 2.32, rear: -2.14, r: 0.36, tire: 0.235, box: 0.45, nose: 0.72, hood: 0.90, cowl: [1.82, 1.02], roof: [1.14, -1.64], back: [-2.36, 1.07], deck: 1.05, tail: 0.90, belt: 0.95, tumble: 0.715, crease: [0.67, 0.61, 0.66], pillars: [0.42, -0.60, -1.60], last: -2.04, tip: [0.80, 0.80], round: [0.20, 0.18], lamp: [0.42, 0.82, 0.12], tailLamp: [0.30, 0.88, 0.19], grille: [0.36, 0.15], plate: [0.47, 0.50], strip: 0.52 }
];
const classic = BODIES[1];
BODIES.push({ ...classic, id: "police", name: "Police", paint: "#0d0e10", bar: true, twoTone: true });
BODIES.push({ ...classic, id: "taxi", name: "Taxi", paint: "#e0a313", sign: true });

export const bodyById = (id) => BODIES.find((b) => b.id === id) || BODIES[0];

// What the sliders can change. Each one moves the measures it touches together, so the car stays one car.
export const SHAPES = [
  { id: "length", name: "Length", min: -0.5, max: 0.8, step: 0.05, unit: "m" },
  { id: "width", name: "Width", min: -0.12, max: 0.2, step: 0.02, unit: "m" },
  { id: "height", name: "Height", min: -0.2, max: 0.35, step: 0.01, unit: "m" },
  { id: "wheels", name: "Wheel size", min: -0.05, max: 0.07, step: 0.005, unit: "m" },
  { id: "ride", name: "Ride height", min: -0.06, max: 0.2, step: 0.01, unit: "m" },
  { id: "rake", name: "Windshield lean", min: -0.2, max: 0.2, step: 0.02, unit: "m" },
  { id: "square", name: "Squareness", min: -0.7, max: 0.7, step: 0.05, unit: "" }
];

export function measures(id, change = {}) {
  const b = structuredClone({ ...BASE, ...bodyById(id) }), c = { length: 0, width: 0, height: 0, wheels: 0, ride: 0, rake: 0, square: 0, ...change };
  const fz = 1 + c.length / b.L, fx = 1 + c.width / (b.W * 2), fy = 1 + c.height / b.H, z = (v) => v * fz, x = (v) => v * fx;
  // up from the ground: the height stretches the body, the ride height lifts it off its wheels
  const lift = c.ride + c.wheels * 0.6, y = (v) => v * fy + lift, tall = (v) => v * fy;
  b.L = z(b.L); b.W = x(b.W); b.H = y(b.H); b.front = z(b.front); b.rear = z(b.rear); b.r = b.r + c.wheels; b.tire = b.tire * (1 + c.wheels * 1.5);
  for (const k of ["nose", "hood", "deck", "tail", "belt", "low"]) b[k] = y(b[k]);
  b.cowl = [z(b.cowl[0]), y(b.cowl[1])]; b.roof = [z(b.roof[0]) - c.rake, z(b.roof[1])]; if (b.back) b.back = [z(b.back[0]), y(b.back[1])];
  b.crease = b.crease.map(y); b.pillars = b.pillars.map(z); if (b.last !== null) b.last = z(b.last); if (b.doorEnd !== null) b.doorEnd = z(b.doorEnd);
  b.lamp = [x(b.lamp[0]), x(b.lamp[1]), tall(b.lamp[2])]; b.tailLamp = [x(b.tailLamp[0]), x(b.tailLamp[1]), tall(b.tailLamp[2])]; b.grille = [x(b.grille[0]), tall(b.grille[1])]; b.plate = b.plate.map(y);
  if (b.strip !== null) b.strip = y(b.strip);
  if (b.spoiler) b.spoiler = [z(b.spoiler[0]), y(b.spoiler[1])];
  if (b.bed) b.bed = [z(b.bed[0]), y(b.bed[1]), z(b.bed[2]), x(b.bed[3]), tall(b.bed[4])];
  if (b.rearGlass) b.rearGlass = b.rearGlass.map(([p, q]) => [x(p), y(q)]);
  if (b.sideLines) b.sideLines = b.sideLines.map((l) => l.map(([p, q]) => [z(p), y(q)]));
  b.box = clamp(b.box + c.square, 0, 1);
  if (c.square) { b.round = b.round.map((v) => clamp(v - c.square * 0.12, 0.05, 0.3)); b.tip = b.tip.map((v) => clamp(v + c.square * 0.2, 0.66, 0.97)); }
  // the wheel wells must stay under the hood and the body
  const most = Math.min(b.hood, b.deck, b.belt) - 0.10 - 0.052; if (b.r * 2 > most) b.r = most / 2;
  for (const k of ["rim", "rails", "chrome"]) if (change[k] !== undefined) b[k] = change[k];
  if (change.spoiler !== undefined) b.spoiler = change.spoiler ? (b.spoiler || (b.back && !b.bed ? [-b.L / 2 + 0.20, b.deck + 0.125] : [b.roof[1] - 0.12, b.H + 0.045])) : null;
  if (change.strip !== undefined) b.strip = change.strip ? (b.strip ?? y(0.55)) : null;
  return b;
}

// the measures drawn out: the lines the body is stretched over, and the outline of every window, lamp and panel
export function carLines(b) {
  const { L, W, H, front, rear, r, nose, hood, deck, tail, belt, low, tumble, box, crease, pillars } = b;
  const h = L / 2, sq = 1 - box, drop = 0.062 * sq + 0.022, hd = 0.050 * sq + 0.016, [zf, zr] = b.roof, [zc, yc] = b.cowl;
  let zb, yb, tailLine;
  if (b.back) { [zb, yb] = b.back; tailLine = [[-h, tail - 0.02], [-h + 0.05, deck - 0.07 * sq - 0.012], [-h + 0.18, deck - 0.02 * sq], [zb - 0.30, deck + 0.005], [zb - 0.04, yb - 0.012], [zb, yb], [zr - 0.20, H - 0.10 - 0.02 * sq], [zr, H - 0.035]]; }
  else { zb = -h + 0.06; yb = belt + 0.10; tailLine = [[-h, belt + 0.03], [-h + 0.03, belt + 0.16], [-h + 0.10 + 0.06 * sq, H - 0.20], [-h + 0.17 + 0.10 * sq, H - 0.075], [-h + 0.34 + 0.1 * sq, H - 0.03]]; }
  const top = tailLine.concat([[(zr + zf) / 2, H], [zf - 0.10, H - 0.012], [zf, H - 0.045], [zc - 0.06, yc + 0.025], [zc, yc]],
    [[0.25, 0.20], [0.50, 0.46], [0.74, 0.80]].map(([f, g]) => [zc + (h - zc) * f, yc + (hood - yc) * g]), [[h - 0.14, hood - 0.028], [h - 0.05, nose + (hood - nose) * 0.42], [h, nose]]);
  const T = carCurve(top);
  const atEdge = (z) => { const k = zb < z && z < zc ? clamp(Math.min((z - zb) / 0.25, (zc - z) / 0.25), 0, 1) : 0; return T(z) - (hd * (1 - k) + drop * k) * (Math.abs(z) < h - 0.1 ? 1 : 0.6); };
  const edge = [...new Set(top.map(([z]) => +z.toFixed(3)))].sort((p, q) => p - q).map((z) => [z, atEdge(z)]), E = carCurve(edge);
  const wr = W * tumble, hw = W * (0.865 + 0.06 * box), bw = W * (0.955 + 0.02 * box);
  const wEdge = (b.back ? [[-h, hw * 0.98], [zb - 0.3, hw], [zb - 0.06, hw], [zb + 0.14, hw * 0.80 + wr * 0.20], [zr - 0.05, wr + 0.012]] : [[-h, wr + 0.03], [-h + 0.3, wr + 0.01]])
    .concat([[(zr + zf) / 2, wr], [zf, wr + 0.006], [(zf + zc) / 2, wr * 0.55 + hw * 0.45], [zc - 0.04, hw * 0.985], [zc + 0.12, hw], [Math.max(h - 0.5, zc + 0.2), hw * 0.985], [h - 0.2, hw * 0.95], [h, hw * 0.90]]);
  const rail = (f, m, a) => [[-h, a], [-h * 0.55, m], [0, m], [h * 0.55, m * 0.992], [h, f]];
  const s = {
    length: L, wheelR: r, tireW: b.tire, track: W * 0.985 - b.tire / 2, front, rear, arch: r + 0.052, top, edge, wEdge, width: W, box,
    belt: [[-h, Math.min(belt, tail - 0.068 - hd * 0.6)], [-h + 0.3, belt + 0.008], [0, belt], [zc - 0.1, belt - 0.012], [Math.max(h - 0.5, zc + 0.1), Math.min(belt - 0.03, hood - 0.07)], [h - 0.2, Math.min(belt - 0.06, hood - 0.115)], [h, nose - 0.05]],
    crease: [[-h, crease[2] - 0.035], [rear - 0.45, crease[2] - 0.025], [rear, crease[0] + 0.02], [0, crease[0]], [front, crease[0] - 0.015], [front + 0.42, crease[1]], [h, crease[1] - 0.025]],
    low: [[-h, low + 0.10], [-h + 0.1, low + 0.03], [rear, low + 0.01], [front, low], [h - 0.1, low + 0.015], [h, low + 0.08]],
    wCrease: rail(W * 0.93, W, W * 0.965), wBelt: rail(W * 0.88, bw, W * 0.925), wLow: rail(W * 0.90, W * 0.945, W * 0.92),
    round: b.round, tip: b.tip, bumper: [front + r + 0.13, rear - r - 0.15, 0.024 + 0.012 * box], bow: 0.012 * sq + 0.004, soft: 0.012 + 0.03 * sq
  };
  const y0 = belt + 0.035, up = (z) => E(z) - (box > 0.5 ? 0.050 : 0.042), ok = span(-h + 0.1, zc, 400).filter((z) => up(z) > y0 + 0.05);
  const a0 = Math.max(...ok) - 0.02; let a1 = Math.min(...ok) + 0.02; if (!b.back) a1 = -h + 0.16; if (b.last !== null) a1 = Math.max(a1, b.last);
  const inner = pillars.filter((p) => p < a0 - 0.15 && p > a1 + 0.08), cuts = [a0, ...inner.flatMap((p) => [p + 0.036, p - 0.036]), a1];
  s.sideGlass = []; for (let i = 0; i < cuts.length; i += 2) s.sideGlass.push([[cuts[i], y0], ...span(cuts[i], cuts[i + 1], cuts[i] - cuts[i + 1] > 0.3 ? 9 : 4).map((z) => [z, up(z)]), [cuts[i + 1], y0]]);
  const WE = carCurve(wEdge);
  const pane = (z0, z1) => { const g = span(z1, z0, 8).map((z) => [WE(z) - 0.035, T(z) - (z === z1 ? 0.030 : 0)]), t = g[0], f = g[7]; return [[0, t[1] + 0.0135], [t[0] * 0.6, t[1] + 0.009], ...g.map(([x, y]) => [x, y - drop * 0.55 * (y === f[1] ? 0 : 1)]), [f[0] * 0.6, f[1] + 0.004], [0, f[1] + 0.006]]; };
  s.frontGlass = pane(zc - 0.07, zf - 0.02);
  s.rearGlass = b.rearGlass || (b.back ? pane(zb + 0.09, zr + 0.02) : [[0, H - 0.16], [wr * 0.6, H - 0.165], [wr - 0.10, H - 0.185], [W * 0.86 - 0.06, belt + 0.14], [0, belt + 0.13]]);
  const o = W * 0.97, [lx0, lx1, lh] = b.lamp, ly = crease[1] + 0.012 + lh / 2, [tx0, tx1, th] = b.tailLamp, ty = crease[2] + 0.012 + th / 2, [gx, gh] = b.grille, iy = low + 0.11;
  s.headlamp = [[lx0, ly - lh / 2], [lx0 + 0.005, ly + lh / 2], [lx1 * 0.8, ly + lh / 2 + 0.012 * sq], [o, ly + lh / 2], [o, ly - lh / 2]]; s.amber = b.amber ? lx1 - b.amber : null; s.lampAt = [lx0, b.amber ? lx1 - b.amber : lx1, ly, lh]; s.wrap = b.wrap; s.wrapRear = b.wrapRear;
  s.taillamp = [[tx0, ty - th / 2], [tx0, ty + th / 2], [o, ty + th / 2 - 0.008], [o, ty - th / 2]]; s.reverse = [ty - th * 0.16, ty + th * 0.16, tx0 + (tx1 - tx0) * 0.5];
  s.grille = [[0, ly + gh / 2], [gx, ly + gh / 2], [gx + 0.008, ly + gh / 2 - 0.015], [gx - 0.012, ly - gh / 2], [0, ly - gh / 2]]; s.intake = [[0, iy + 0.042], [W * 0.50, iy + 0.042], [W * 0.54, iy + 0.02], [W * 0.50, iy - 0.042], [0, iy - 0.042]];
  s.fog = box < 0.5 ? [W * 0.69, iy + 0.015, 0.042] : null; s.plateFront = [Math.min(b.plate[0], crease[1] - 0.075), 0.13]; s.plateRear = [b.plate[1], 0.14];
  // the doors: from behind the front wheel to under each pillar, round the back wheel where they meet it
  const fz = front - r - 0.055, sill = low + 0.085, wheelBack = rear + r + 0.05; s.doors = []; const ends = []; let a = fz;
  const stops = b.doors > 1 ? [...inner.slice(0, b.doors - 1), null] : [null];
  stops.forEach((p, i) => {
    const line = i === 0 ? [[a, sill], [a + 0.014, belt * 0.62], [a, belt - 0.02]] : [[a, sill]], z0 = i === 0 ? Math.min(a0 + 0.02, a - 0.10) : a;
    if (p === null) p = b.doorEnd !== null ? b.doorEnd : Math.max(a1 - 0.03, a - 1.05);
    if (i === 0) line.push([z0, y0 - 0.005]);
    for (const z of span(z0, p, 8)) line.push([z, Math.min(up(z) + 0.034, E(z) - 0.004)]);
    if (p < wheelBack + 0.02) line.push([p, belt + 0.02], [rear + (r + 0.052) * 0.80, r + (r + 0.052) * 0.75], [wheelBack + 0.012, r + 0.06], [wheelBack + 0.02, sill]); else line.push([p, sill]);
    s.doors.push(line); ends.push(p); a = p - 0.012;
  });
  s.handles = ends.map((p) => [p + 0.125, belt - 0.055]);
  s.trunk = b.back && !b.bed ? [[zb - 0.09, 0], [zb - 0.08, hw * 0.68], [zb - 0.14, hw * 0.845], [-h + 0.45, hw * 0.87], [-h + 0.06, hw * 0.84]] : null;
  s.sideLines = b.sideLines || (b.back && !b.bed ? [[[zb - 0.02, belt - 0.10], [zb - 0.02, belt - 0.01], [zb - 0.15, belt - 0.01], [zb - 0.15, belt - 0.10], [zb - 0.02, belt - 0.10]]] : []);
  s.backLines = b.bed ? [[[W * 0.84, b.bed[1] - 0.05], [W * 0.84, crease[2] + 0.01], [0, crease[2] + 0.01]]] : b.back ? [] : [[[0, H - 0.10], [wr - 0.03, H - 0.115], [W * 0.86, belt + 0.12], [W * 0.88, crease[2] + 0.02], [0, crease[2] + 0.018]]];
  s.hood = [[zc + 0.02, hw * 0.80], [zc + 0.04, hw * 0.88], [zc + Math.min(0.4, 0.35 * (h - zc)), hw * 0.875], [Math.max(h - 0.40, zc + 0.55 * (h - zc)), hw * 0.845], [h - 0.22, hw * 0.80], [h - 0.15, hw * 0.66], [h - 0.13, 0.36], [h - 0.128, 0]];
  s.mirror = [a0 - 0.05, belt + 0.055]; s.strip = b.strip ? [b.strip, 0.036, fz - 0.03, rear + r + 0.10] : null; s.bed = b.bed;
  for (const k of ["rim", "rails", "chrome", "spoiler", "bar", "sign", "twoTone"]) s[k] = b[k] || null;
  s.beltAt = belt; s.creaseAt = crease;
  return s;
}
