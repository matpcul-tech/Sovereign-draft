// Builds a car from nothing: the body is stretched over its lines, the windows, lamps and doors are cut into it,
// and the wheels, bumpers and trim are made part by part. No scan and no picture goes in. Returns a GLB.
import { carCurve, measures, carLines } from "./carplan.js";

const PI = Math.PI, span = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// a corner is [x, y, z, nx, ny, nz, u, v]; a triangle is three corners
const corner = (p, n, uv = [0, 0]) => [p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1]];
const flat = (t) => unit(cross(sub(t[1], t[0]), sub(t[2], t[0])));
const mid = (t) => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, (t[0][2] + t[1][2] + t[2][2]) / 3];
function tri(a, b, c, n) { let f = unit(cross(sub(b, a), sub(c, a))); if (n && dot(f, n) < 0) { [b, c] = [c, b]; f = [-f[0], -f[1], -f[2]]; } const w = n ? unit(n) : f; return [corner(a, w), corner(b, w), corner(c, w)]; }

export const STUFF = {
  paint: { color: null, metal: 0.35, rough: 0.26, coat: true }, second: { color: [0.80, 0.80, 0.78], metal: 0.05, rough: 0.28, coat: true }, glass: { color: [0.012, 0.016, 0.018], metal: 0, rough: 0.05 },
  black: { color: [0.018, 0.018, 0.020], metal: 0, rough: 0.5 }, chrome: { color: [0.75, 0.76, 0.78], metal: 1, rough: 0.12 }, head: { color: [0.72, 0.75, 0.78], metal: 0.4, rough: 0.08 }, tail: { color: [0.35, 0.008, 0.01], metal: 0, rough: 0.1 },
  amber: { color: [0.75, 0.25, 0.01], metal: 0, rough: 0.1 }, grille: { color: [0.03, 0.03, 0.032], metal: 0, rough: 0.4 }, plate: { color: [0.7, 0.7, 0.66], metal: 0, rough: 0.4 }, mirror: { color: [0.6, 0.65, 0.7], metal: 1, rough: 0.03 },
  under: { color: [0.012, 0.012, 0.012], metal: 0, rough: 0.9 }, reverse: { color: [0.8, 0.82, 0.84], metal: 0.3, rough: 0.1 }, steel: { color: [0.55, 0.56, 0.57], metal: 0.9, rough: 0.28 }, rubber: { color: [0.022, 0.022, 0.022], metal: 0, rough: 0.85 },
  disc: { color: [0.10, 0.10, 0.10], metal: 0.6, rough: 0.5 }, blue: { color: [0.01, 0.05, 0.55], metal: 0, rough: 0.08 }, sign: { color: [0.85, 0.82, 0.70], metal: 0, rough: 0.3 }
};

// ---- the body ----
const SEG = [2, 2, 1, 1, 3, 2, 1, 1, 5, 1, 2, 3];
function through(P, seg) {
  const first = P[0][0] > 1e-6 ? [-P[0][0], P[0][1]] : [2 * P[0][0] - P[1][0], P[1][1]], Q = [P[0][0] > 1e-6 ? first : [-P[1][0], P[1][1]], ...P, [-P[P.length - 2][0], P[P.length - 2][1]]], out = [];
  const d = (a, b) => Math.sqrt(Math.max(1e-4, Math.hypot(b[0] - a[0], b[1] - a[1]))), mix = (a, b, s, t, u) => [((t - u) * a[0] + (u - s) * b[0]) / (t - s), ((t - u) * a[1] + (u - s) * b[1]) / (t - s)];
  for (let i = 0; i < P.length - 1; i++) {
    const [p0, p1, p2, p3] = Q.slice(i, i + 4), t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = 0; k < seg[i]; k++) { const t = t1 + (t2 - t1) * k / seg[i], a1 = mix(p0, p1, 0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t); out.push(mix(mix(a1, a2, 0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t)); }
  }
  out.push(P[P.length - 1]); return out;
}

function sheet(s) {
  const L = s.length / 2, f = {}; for (const k of ["top", "edge", "belt", "crease", "low", "wCrease", "wBelt", "wEdge", "wLow"]) f[k] = carCurve(s[k]);
  const ring = (z) => {
    const g = {}; for (const k in f) g[k] = f[k](z);
    const q = z > 0 ? 0 : 1, e = L - Math.abs(z), R = s.round[q];
    if (e < R) { const full = Math.pow(1 - Math.pow(1 - e / R, 2.6), 1 / 2.6), k = s.tip[q] + (1 - s.tip[q]) * full; for (const w of ["wCrease", "wBelt", "wEdge", "wLow"]) g[w] = f[w](Math.sign(z) * (L - R)) * k * (w !== "wEdge" ? 1 : 0.97 + 0.03 * full); }
    return [[0, g.low + 0.012], [g.wLow * 0.55, g.low], [g.wLow - 0.035, g.low + 0.004], [g.wLow, g.low + 0.045], [g.wLow * 0.4 + g.wCrease * 0.6 + 0.003, (g.low + 0.045) * 0.45 + g.crease * 0.55], [g.wCrease, g.crease], [g.wBelt + 0.006, g.belt - 0.03],
      [g.wBelt - 0.006, g.belt + 0.004], [(g.wBelt + g.wEdge) / 2 + s.bow, (g.belt + g.edge) / 2], [g.wEdge, g.edge], [g.wEdge - 0.05, g.edge + (g.top - g.edge) * 0.45], [g.wEdge * 0.52, g.edge + (g.top - g.edge) * 0.87], [0, g.top]];
  };
  const ends = [0, 0.012, 0.03, 0.055, 0.09, 0.135, 0.19, 0.25].map((e) => L - e), all = [...ends.map((e) => -e), ...ends, ...s.top.map(([z]) => z).filter((z) => Math.abs(z) < L - 0.27)].sort((a, b) => a - b), keys = [];
  for (const z of all) if (!keys.length || z - keys[keys.length - 1] > 0.006) keys.push(z);
  const zs = [keys[0]]; for (let i = 1; i < keys.length; i++) { const n = Math.max(1, Math.round((keys[i] - keys[i - 1]) / 0.055)); for (let k = 1; k <= n; k++) zs.push(keys[i - 1] + (keys[i] - keys[i - 1]) * k / n); }
  // each row starts at the top, goes down the left, under, and up the right; the row at the crease is drawn twice, for the shoulder of the bumpers
  const rows = [], [b0, b1, out] = s.bumper, cr = SEG.slice(0, 5).reduce((a, b) => a + b, 0); let j0 = 0, j1 = 0;
  for (const z of zs) {
    const R = through(ring(z), SEG), m = R.length; j0 = m - 1 - cr; j1 = m - 1 + cr;
    let P = [...R.slice().reverse().map(([x, y]) => [-x, y, z]), ...R.slice(1).map(([x, y]) => [x, y, z])]; P = [...P.slice(0, j0 + 1), ...P.slice(j0, j1 + 1), ...P.slice(j1)].map((p) => p.slice());
    if (z > b0 || z < b1) { const cz = Math.min(L - 0.55, Math.max(-L + 0.55, z)); for (let j = j0 + 1; j <= j1 + 1; j++) { const p = P[j], dx = p[0], dz = p[2] - cz, l = Math.hypot(dx, dz) || 1e-9, k = Math.min(1, Math.max(0, (p[1] - s.low[2][1] + 0.02) / 0.06)) * out; p[0] += dx / l * k; p[2] += dz / l * k; } P[j0 + 1][1] -= 0.006; P[j1 + 1][1] -= 0.006; }
    rows.push(P);
  }
  const n = rows.length, W = rows[0].length, N = rows.map((r) => r.map(() => [0, 0, 0])), at = (i, j) => rows[Math.min(n - 1, Math.max(0, i))][j], c = [0, s.beltAt * 0.7, 0];
  const across = (i, j) => { const side = j <= j0 ? [0, j0] : j <= j1 + 1 ? [j0 + 1, j1 + 1] : [j1 + 2, W - 1]; return sub(rows[i][Math.min(side[1], j + 1)], rows[i][Math.max(side[0], j - 1)]); };      // each side of the shoulder keeps its own way of facing
  for (let i = 0; i < n; i++) for (let j = 0; j < W; j++) { let v = cross(sub(at(i + 1, j), at(i - 1, j)), across(i, j)); if (j === 0 || j === W - 1) v[0] = 0; v = unit(v); if (dot(v, sub(rows[i][j], [c[0], c[1], rows[i][j][2] * 0.8])) < 0) v = v.map((q) => -q); N[i][j] = v; }
  const S = [], C = (i, j) => corner(rows[i][j], N[i][j]), put = (a, b, d) => { const t = [a, b, d], x = cross(sub(b, a), sub(d, a)); if (len(x) < 1e-9) return; const w = [a[3] + b[3] + d[3], a[4] + b[4] + d[4], a[5] + b[5] + d[5]]; S.push(dot(x, w) < 0 ? [a, d, b] : t); };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < W - 1; j++) { const a = C(i, j), b = C(i + 1, j), d = C(i + 1, j + 1), e = C(i, j + 1); put(a, b, d); put(a, d, e); }
  for (const [i, sg] of [[0, -1], [n - 1, 1]]) for (let j = 0; j < Math.floor(W / 2); j++) for (let q = 0; q < 6; q++) {       // the flat of the tail and of the nose
    const across2 = (k, u) => { const p = rows[i][W - 1 - k], r = rows[i][k], w = [p[0] * (1 - u) + r[0] * u, p[1] * (1 - u) + r[1] * u, p[2]]; return corner(w, unit([w[0] * 0.5, (w[1] - 0.5) * 0.3, sg])); };
    const a = across2(j, q / 6), b = across2(j, (q + 1) / 6), d = across2(j + 1, (q + 1) / 6), e = across2(j + 1, q / 6); put(a, b, d); put(a, d, e);
  }
  return { S, f, L };
}

// ---- cutting ----
export function soft(poly, r = 0.035, n = 4) {
  const out = [];
  poly.forEach((b, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], c = poly[(i + 1) % poly.length], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    if (lu < 1e-6 || lv < 1e-6) return;
    if ((u[0] * v[0] + u[1] * v[1]) / (lu * lv) < -0.97) { out.push(b); return; }
    const k = Math.min(r, 0.4 * lu, 0.4 * lv), p = [b[0] + u[0] / lu * k, b[1] + u[1] / lu * k], q = [b[0] + v[0] / lv * k, b[1] + v[1] / lv * k];
    for (const t of span(0, 1, n)) out.push([0, 1].map((x) => (1 - t) ** 2 * p[x] + 2 * t * (1 - t) * b[x] + t * t * q[x]));
  });
  return out;
}
const both = (half) => half.concat(half.filter(([x]) => x).reverse().map(([x, y]) => [-x, y]));
const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const area2 = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const isConvex = (P) => P.every((p, i) => turn(P[(i + P.length - 1) % P.length], p, P[(i + 1) % P.length]) >= -1e-7);
// an outline as convex pieces: ears cut off, then joined back while they stay convex
export function convexPieces(poly) {
  let P = poly.filter((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; }); if (area2(P) < 0) P = P.slice().reverse();
  if (isConvex(P)) return [P];
  const ears = [], left = P.slice(); let guard = 0;
  while (left.length > 3 && guard++ < 5000) {
    let cut = -1;
    for (let i = 0; i < left.length; i++) { const a = left[(i + left.length - 1) % left.length], b = left[i], c = left[(i + 1) % left.length]; if (turn(a, b, c) <= 1e-12) continue; if (left.some((p) => p !== a && p !== b && p !== c && turn(a, b, p) >= 0 && turn(b, c, p) >= 0 && turn(c, a, p) >= 0)) continue; cut = i; ears.push([a, b, c]); break; }
    if (cut < 0) cut = left.findIndex((b, i) => turn(left[(i + left.length - 1) % left.length], b, left[(i + 1) % left.length]) <= 1e-12); if (cut < 0) break; left.splice(cut, 1);
  }
  ears.push(left); const pieces = ears;
  for (let again = true; again;) {
    again = false;
    outer: for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
      const A = pieces[i], B = pieces[j];
      for (let a = 0; a < A.length; a++) { const b = B.indexOf(A[(a + 1) % A.length]); if (b < 0 || B[(b + 1) % B.length] !== A[a]) continue; const M = [...Array.from({ length: A.length }, (_, k) => A[(a + 1 + k) % A.length]), ...Array.from({ length: B.length - 2 }, (_, k) => B[(b + 2 + k) % B.length])]; if (M.length > 3 && !isConvex(M)) continue; pieces[i] = M; pieces.splice(j, 1); again = true; break outer; }
    }
  }
  return pieces;
}
const between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function split(P, d) { const pos = [], neg = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], x = d(a), y = d(b); if (x >= 0) pos.push(a); if (x <= 0) neg.push(a); if ((x > 0 && y < 0) || (x < 0 && y > 0)) { const m = between(a, b, x / (x - y)); pos.push(m); neg.push(m); } } return [pos, neg]; }
const fan = (P, to) => { for (let i = 1; i < P.length - 1; i++) { const t = [P[0], P[i], P[i + 1]]; if (len(cross(sub(t[1], t[0]), sub(t[2], t[0]))) > 1e-10) to.push(t); } };
/** The chosen triangles cut along an outline drawn in two of the axes: what is inside it, and the rest. */
export function carve(S, poly, axes, pick) {
  const [a, b] = axes, pieces = Array.isArray(poly[0][0]) ? poly.flatMap(convexPieces) : convexPieces(poly); let box = [1e9, 1e9, -1e9, -1e9];
  for (const P of pieces) for (const [x, y] of P) box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
  const inside = [], rest = [];
  for (const t of S) {
    const x = t.map((c) => c[a]), y = t.map((c) => c[b]);
    if (Math.min(...x) >= box[2] || Math.max(...x) <= box[0] || Math.min(...y) >= box[3] || Math.max(...y) <= box[1] || !pick(t)) { rest.push(t); continue; }
    if (Math.abs(area2(t.map((c) => [c[a], c[b]]))) < 2e-9) { const m = mid(t), q = [m[a], m[b]]; (pieces.some((P) => P.every((p, i) => turn(p, P[(i + 1) % P.length], q) >= 0)) ? inside : rest).push(t); continue; }      // seen edge on: in or out as a whole
    let left = [t], hit = false; const got = [];
    for (const P of pieces) {
      const next = [];
      for (const poly2 of left) {
        let cur = poly2; const off = [];
        for (let i = 0; i < P.length && cur.length > 2; i++) { const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = (c) => { const v = ((q[0] - p[0]) * (c[b] - p[1]) - (q[1] - p[1]) * (c[a] - p[0])) / l; return Math.abs(v) < 1e-7 ? 0 : v; }, [pos, neg] = split(cur, d); if (neg.length > 2) off.push(neg); cur = pos; }
        const real = cur.length > 2 && Math.abs(area2(cur.map((c) => [c[a], c[b]]))) > 1e-9;
        if (real) { hit = true; got.push(cur); next.push(...off); } else next.push(poly2);
      }
      left = next;
    }
    if (!hit) { rest.push(t); continue; }
    for (const P of got) fan(P, inside); for (const P of left) fan(P, rest);
  }
  return [inside, rest];
}
const toLine = (x, y, p, q) => { const u = q[0] - p[0], v = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * u + (y - p[1]) * v) / (u * u + v * v || 1))); return Math.hypot(x - p[0] - u * t, y - p[1] - v * t); };
/** A patch let into the sheet by d, and the wall round it: only the edges that lie on the outline get one. */
function sink(S, d, poly, axes, along) {
  const [a, b] = axes, wall = [], on = (x, y) => { for (let i = 0; i < poly.length; i++) if (toLine(x, y, poly[i], poly[(i + 1) % poly.length]) < 2e-5) return true; return false; }, m = S.reduce((s, t) => add(s, mid(t), 1 / S.length), [0, 0, 0]);
  const down = (c) => { const n = along || c.slice(3, 6), o = c.slice(); for (let i = 0; i < 3; i++) o[i] -= n[i] * d; return o; };
  for (const t of S) for (let i = 0; i < 3; i++) {
    const p = t[i], q = t[(i + 1) % 3], h = [(p[a] + q[a]) / 2, (p[b] + q[b]) / 2]; if (Math.hypot(p[a] - q[a], p[b] - q[b]) < 1e-6 || !on(p[a], p[b]) || !on(...h) || !on(q[a], q[b])) continue;
    const r = down(p), s = down(q); let n = cross(sub(q, p), sub(r, p)); const c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; if (dot(n, sub(m, c)) < 0) n = n.map((v) => -v); wall.push(tri(p, q, s, n), tri(p, s, r, n));
  }
  return [S.map((t) => t.map(down)), wall];
}
// a drawn line as a thin band to cut: one small box per stretch
const band = (line, w = 0.0032) => line.slice(1).map((q, i) => { const p = line[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-u[1] * w, u[0] * w], e = w * 0.6; return [[p[0] - u[0] * e - n[0], p[1] - u[1] * e - n[1]], [q[0] + u[0] * e - n[0], q[1] + u[1] * e - n[1]], [q[0] + u[0] * e + n[0], q[1] + u[1] * e + n[1]], [p[0] - u[0] * e + n[0], p[1] - u[1] * e + n[1]]]; });
const roundLine = (P, r = 0.045) => { const s = soft([...P, P[P.length - 1]].slice(0, P.length), r, 5); return [P[0], ...s.filter((q) => !P.slice(0, 1).concat(P.slice(-1)).some((e) => Math.hypot(e[0] - q[0], e[1] - q[1]) < r * 1.2)), P[P.length - 1]]; };

// ---- small parts ----
/** Triangles given smooth ways of facing where they meet at less than the angle. */
function smooth(T, angle = 40) {
  const k = Math.cos(angle * PI / 180), at = new Map(), F = T.map((t) => { const c = cross(sub(t[1], t[0]), sub(t[2], t[0])); return [unit(c), len(c)]; }), key = (c) => Math.round(c[0] * 2e4) + "," + Math.round(c[1] * 2e4) + "," + Math.round(c[2] * 2e4);
  T.forEach((t, i) => t.forEach((c) => { const q = key(c); if (!at.has(q)) at.set(q, []); at.get(q).push(i); }));
  return T.map((t, i) => t.map((c) => { let n = [0, 0, 0]; for (const j of at.get(key(c))) if (dot(F[i][0], F[j][0]) > k) n = add(n, F[j][0], F[j][1]); return corner(c, unit(n), [c[6] || 0, c[7] || 0]); }));
}
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]].filter((t) => len(cross(sub(t[1], t[0]), sub(t[2], t[0]))) > 1e-12);
/** (x, r) turned round the x axis. out: which way it faces, +1 away from the axis when x grows. */
function lathe(prof, n = 32, angle = 35) { const T = [], p = ([x, r], i) => [x, r * Math.sin(2 * PI * i / n), r * Math.cos(2 * PI * i / n)]; for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++) T.push(...quad(p(prof[k], i), p(prof[k + 1], i), p(prof[k + 1], i + 1), p(prof[k], i + 1))); return smooth(T, angle); }
const flip = (S) => S.map(([a, b, c]) => [a, c, b].map((q) => corner(q, [-q[3], -q[4], -q[5]], [q[6], q[7]])));
const facing = (S, want) => S.map((t) => (dot(flat(t), want(mid(t))) < 0 ? flip([t])[0] : t));
const move = (S, by) => S.map((t) => t.map((c) => [c[0] + by[0], c[1] + by[1], c[2] + by[2], ...c.slice(3)]));
const toFront = (S, sg = 1) => S.map((t) => t.map((c) => [c[2] * sg, c[1], c[0] * sg, c[5] * sg, c[4], c[3] * sg, c[6], c[7]])).map(([a, b, c]) => [a, c, b]);
function tube(P, r, n = 8) {
  P = P.filter((p, i) => !i || len(sub(p, P[i - 1])) > 1e-5); if (P.length < 2) return []; const T = [], rings = P.map((p, i) => { const d = unit(sub(P[Math.min(i + 1, P.length - 1)], P[Math.max(0, i - 1)])), u = unit(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), w = cross(d, u); return Array.from({ length: n }, (_, k) => add(add(p, u, Math.cos(2 * PI * k / n) * r), w, Math.sin(2 * PI * k / n) * r)); });
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) T.push(...quad(rings[i][k], rings[i][(k + 1) % n], rings[i + 1][(k + 1) % n], rings[i + 1][k]));
  const S = smooth(T, 60).map((t) => { const m = mid(t); let best = 0, bd = 1e9; P.forEach((p, i) => { const d = len(sub(m, p)); if (d < bd) { bd = d; best = i; } }); const a = P[Math.max(0, best - 1)], b = P[Math.min(P.length - 1, best + 1)], u = unit(sub(b, a)), c = add(a, u, dot(sub(m, a), u)); return dot(flat(t), sub(m, c)) < 0 ? flip([t])[0] : t; });
  for (const [i, s] of [[0, -1], [rings.length - 1, 1]]) { const d = unit(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])).map((v) => v * s); for (let k = 0; k < n; k++) S.push(tri(P[i], rings[i][k], rings[i][(k + 1) % n], d)); }
  return S;
}
/** A box with rounded edges. */
function rbox(at, size, r = 0.01, turned = [0, 0], seg = 3) {
  r = Math.min(r, Math.min(...size) * 0.49); const T = [], h = size.map((v) => v / 2 - r);
  const line = (v) => [...Array.from({ length: seg + 1 }, (_, i) => [-v, -Math.tan(PI / 4 * (1 - i / seg))]), ...Array.from({ length: seg + 1 }, (_, i) => [v, Math.tan(PI / 4 * (i / seg))])];
  for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) {
    const u = (ax + 1) % 3, v = (ax + 2) % 3, U = line(h[u]), V = line(h[v]), p = (i, j) => { const n = [0, 0, 0]; n[ax] = sg; n[u] = U[i][1]; n[v] = V[j][1]; const q = unit(n), o = [0, 0, 0]; o[ax] = sg * h[ax]; o[u] = U[i][0]; o[v] = V[j][0]; return corner(add(o, q, r), q); };
    for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) { const x = cross(sub(t[1], t[0]), sub(t[2], t[0])); if (len(x) > 1e-13) T.push(x[ax] * sg < 0 || dot(x, t[0].slice(3, 6)) < 0 ? [t[0], t[2], t[1]] : t); } }
  }
  const [ty, tx] = turned.map((d) => d * PI / 180), rot = (x, y, z) => { let a = y * Math.cos(tx) - z * Math.sin(tx), b = y * Math.sin(tx) + z * Math.cos(tx); return [x * Math.cos(ty) + b * Math.sin(ty), a, -x * Math.sin(ty) + b * Math.cos(ty)]; };
  return T.map((t) => t.map((c) => corner(add(rot(c[0], c[1], c[2]), at), rot(c[3], c[4], c[5]))));
}

export function wheel(R, W, style = "alloy") {
  const K = {}, put = (k, S) => { (K[k] = K[k] || []).push(...S); }, w = W / 2, r = R * 0.66, ahead = () => [1, 0, 0], ringAt = (m) => { const l = Math.hypot(m[1], m[2]) || 1; return [m[0], m[1] - m[1] / l * R * 0.82, m[2] - m[2] / l * R * 0.82]; };
  put("rubber", facing(lathe([[-w * 0.55, r], [-w * 0.86, r * 1.03], [-w * 0.99, r + (R - r) * 0.45], [-w * 0.93, R * 0.965], [-w * 0.80, R * 0.992], [-w * 0.46, R], [-w * 0.45, R * 0.978], [-w * 0.38, R * 0.978], [-w * 0.37, R], [-0.006, R], [-0.005, R * 0.978], [0.005, R * 0.978], [0.006, R], [w * 0.37, R], [w * 0.38, R * 0.978], [w * 0.45, R * 0.978], [w * 0.46, R], [w * 0.80, R * 0.992], [w * 0.93, R * 0.965], [w * 0.99, r + (R - r) * 0.45], [w * 0.93, r * 1.10], [w * 0.86, r * 1.03], [w * 0.78, r * 0.995]], 40, 28), ringAt));
  put("steel", facing(lathe([[w * 0.76, r], [w * 0.84, r * 1.012], [w * 0.85, r * 0.985], [w * 0.74, r * 0.955]], 40, 40), ahead));
  put("steel", facing(lathe([[w * 0.74, r * 0.955], [w * 0.60, r * 0.925], [w * 0.1, r * 0.90], [-w * 0.7, r * 0.90]], 40, 40), (m) => [0.3, -m[1], -m[2]]));
  put("disc", facing(lathe([[-w * 0.1, 0.001], [-w * 0.1, r * 0.9]], 24), ahead)); put("disc", facing(lathe([[w * 0.12, r * 0.30], [w * 0.12, r * 0.76], [w * 0.05, r * 0.77]], 32), ahead));
  put("disc", facing(lathe([[-w * 0.55, 0.001], [-w * 0.55, r]], 24), () => [-1, 0, 0]));
  if (style === "steel") { put("steel", facing(lathe([[w * 0.72, r * 0.955], [w * 0.30, r * 0.86], [w * 0.34, r * 0.78], [w * 0.52, r * 0.70], [w * 0.54, r * 0.46], [w * 0.40, r * 0.34]], 40, 40), ahead)); for (let i = 0; i < 8; i++) { const c = 2 * PI * i / 8; put("under", move(facing(lathe([[0, 0.001], [0, r * 0.085]], 12), ahead), [w * 0.548, Math.cos(c) * r * 0.58, Math.sin(c) * r * 0.58])); } }
  if (style === "wire") { for (let i = 0; i < 36; i++) { const c = 2 * PI * i / 36, d = c + (i % 2 ? 0.32 : -0.32); put("chrome", tube([[w * (i % 3 ? 0.78 : 0.55), Math.cos(c) * r * 0.10, Math.sin(c) * r * 0.10], [w * 0.35, Math.cos(d) * r * 0.92, Math.sin(d) * r * 0.92]], 0.0045, 4)); } put("chrome", facing(lathe([[w * 1.02, 0.001], [w * 1.02, r * 0.10], [w * 0.5, r * 0.12]], 16), (m) => [0.5, m[1], m[2]])); }
  if (style === "alloy") for (let i = 0; i < 5; i++) {
    const a = 2 * PI * i / 5, T = [], rows = span(0, 1, 7).map((u) => { const q = r * 0.12 + r * 0.845 * u, h = r * (0.17 + 0.05 * Math.abs(u - 0.45) + 0.11 * Math.max(0, u - 0.72) / 0.28), x = w * (0.70 - 0.20 * Math.pow(Math.sin(u * PI), 1.5) * 0.55 + (u > 0.9 ? 0.06 : 0)); return [[-h, -0.03], [-h * 0.93, -0.006], [-h * 0.5, 0], [h * 0.5, 0], [h * 0.93, -0.006], [h, -0.03]].map(([t, dx]) => [x + dx, Math.sin(a) * q + Math.cos(a) * t, Math.cos(a) * q - Math.sin(a) * t]); });
    for (let k = 0; k < 6; k++) for (let j = 0; j < 5; j++) T.push(...quad(rows[k][j], rows[k][j + 1], rows[k + 1][j + 1], rows[k + 1][j])); put("steel", facing(smooth(T, 50), ahead));
    const c = a + PI / 5; put("chrome", move(facing(lathe([[0.012, 0.0005], [0.012, 0.0085], [0.010, 0.0095], [-0.01, 0.0095]], 6), (m) => [0.02, m[1], m[2]]), [w * 0.62, Math.cos(c) * r * 0.235, Math.sin(c) * r * 0.235]));
  }
  if (style !== "wire") put("steel", facing(lathe([[w * 0.74, 0.001], [w * 0.74, r * 0.13], [w * 0.70, r * 0.155], [w * 0.62, r * 0.30], [w * 0.50, r * 0.33]], 24, 40), (m) => [1, m[1], m[2]]));
  return K;
}

/** Every part of a car, by what it is made of, and its one wheel. */
export function buildParts(s) {
  let { S, f, L } = sheet(s); const K = {}, put = (k, T) => { (K[k] = K[k] || []).push(...T); }, whole = S, R = s.wheelR, W = s.width, any = () => true;
  const boxes = whole.map((t) => [Math.min(t[0][0], t[1][0], t[2][0]), Math.max(t[0][0], t[1][0], t[2][0]), Math.min(t[0][1], t[1][1], t[2][1]), Math.max(t[0][1], t[1][1], t[2][1]), Math.min(t[0][2], t[1][2], t[2][2]), Math.max(t[0][2], t[1][2], t[2][2])]);
  const on = (p, d) => {      // where a line from p first meets the body, and the way the body faces there
    let best = 1e9, hit = null; const e = add(p, d, 12), lo = [0, 1, 2].map((i) => Math.min(p[i], e[i]) - 1e-6), hi = [0, 1, 2].map((i) => Math.max(p[i], e[i]) + 1e-6);
    for (let i = 0; i < whole.length; i++) { const b = boxes[i]; if (b[0] > hi[0] || b[1] < lo[0] || b[2] > hi[1] || b[3] < lo[1] || b[4] > hi[2] || b[5] < lo[2]) continue; const t = whole[i], u = sub(t[1], t[0]), v = sub(t[2], t[0]), h = cross(d, v), k = dot(u, h); if (Math.abs(k) < 1e-12) continue; const q = sub(p, t[0]), x = dot(q, h) / k; if (x < -1e-6 || x > 1.000001) continue; const w = cross(q, u), y = dot(d, w) / k; if (y < -1e-6 || x + y > 1.000001) continue; const l = dot(v, w) / k; if (l > 1e-6 && l < best) { best = l; const n = flat(t); hit = { p: add(p, d, l), n: dot(n, d) > 0 ? n.map((c) => -c) : n }; } }
    return hit;
  };
  const side = (z, y, sg = 1) => on([sg * 3, y, z], [-sg, 0, 0]), nose = (x, y, sg = 1) => on([x, y, sg * 6], [0, 0, -sg]), above = (x, z) => on([x, 4, z], [0, -1, 0]);
  const M = mid, N = flat; let g, w;
  // wheel arches: the hole, a lip turned in, the well
  for (const zw of [s.front, s.rear]) {
    const ar = s.arch, cy = R + 0.012, lo = f.low(zw) + 0.02, e = -Math.asin(Math.min(0.95, Math.max(0, (cy - lo) / ar))), an = span(e, PI - e, 25), arc = an.map((a) => [zw + Math.cos(a) * ar, cy + Math.sin(a) * ar]), hole = [...arc, [arc[24][0], -0.2], [arc[0][0], -0.2]];
    for (const sg of [1, -1]) {
      [, S] = carve(S, hole, [2, 1], (t) => M(t)[0] * sg > 0.5 && N(t)[0] * sg > 0.1); [, S] = carve(S, [[sg * 0.5, zw - ar * 0.93], [sg * 1.3, zw - ar * 0.93], [sg * 1.3, zw + ar * 0.93], [sg * 0.5, zw + ar * 0.93]], [0, 2], (t) => M(t)[1] < lo + 0.3 && N(t)[1] < -0.1);
      const ring = arc.map(([z, y]) => { const h = side(z, Math.max(y, lo + 0.004), sg); return [h ? h.p[0] : sg * W * 0.92, y, z]; }), c = [0, cy, zw], pull = (p, dx, dr) => [p[0] - sg * dx, cy + (p[1] - cy) * (1 - dr / ar), zw + (p[2] - zw) * (1 - dr / ar)];
      const rows = [ring, ...[[0.012, 0.006], [0.030, 0.004], [0.045, -0.03]].map(([dx, dr]) => ring.map((p) => pull(p, dx, dr))), ring.map((p) => [sg * 0.5, ...pull(p, 0, -0.001).slice(1)])];
      rows.slice(1).forEach((r1, j) => { const r0 = rows[j], T = []; for (let i = 0; i < 24; i++) { const [p, q, r, t] = [r0[i], r0[i + 1], r1[i + 1], r1[i]], n = sub(c, [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (p[2] + r[2]) / 2]); n[0] = sg * 0.02; T.push(tri(p, q, r, n), tri(p, r, t, n)); } put(j < 2 ? "paint" : "under", T); });
      const b = rows[4], T = []; for (let i = 0; i < 24; i++) T.push(tri(b[i], b[i + 1], [sg * 0.5, R, zw], [sg, 0, 0])); put("under", T);
    }
  }
  // glass, let in a little behind black rubber
  for (const poly of s.sideGlass) { const p = soft(poly, s.soft); for (const sg of [1, -1]) { [g, S] = carve(S, p, [2, 1], (t) => M(t)[0] * sg > 0.3 && N(t)[0] * sg > 0.3); if (!g.length) continue; [g, w] = sink(g, 0.007, p, [2, 1]); put("glass", g); put("black", w); } }
  for (const [half, sg] of [[s.frontGlass, 1], [s.rearGlass, -1]]) { const p = soft(both(half), 0.05), y0 = Math.min(...half.map((q) => q[1])); [g, S] = carve(S, p, [0, 1], (t) => M(t)[2] * sg > 0 && M(t)[1] > y0 - 0.03 && N(t)[2] * sg > 0.12); if (!g.length) continue; [g, w] = sink(g, 0.006, p, [0, 1]); put("glass", g); put("black", w); }
  // lamps drawn from ahead and ended on the flank by a clean slanted line; the grille and the opening under the bumper
  const near = (sg) => (t) => M(t)[2] * sg > L - 0.72 && N(t)[2] * sg > -0.2 && Math.abs(N(t)[1]) < 0.93, ahead = (t) => M(t)[2] > L - 0.72 && N(t)[2] > 0.02;
  const lamp = (half, sg, end, wrap) => { const ys = half.map((q) => q[1]), y0 = Math.min(...ys) - 0.03, y1 = Math.max(...ys) + 0.05, E = L * end, p = half.map(([x, y]) => [(x < W * 0.96 ? x : W * 2) * sg, y]); let a, r; [a, S] = carve(S, p, [0, 1], (t) => near(end)(t) && M(t)[0] * sg > 0); const q = [[E + end, y0], [E - end * (wrap - 0.05), y0], [E - end * wrap, y1], [E + end, y1]]; [a, r] = carve(a, q, [2, 1], any); S = S.concat(r); const [d, wall] = sink(a, 0.005, p, [0, 1]), [, wall2] = sink(a, 0.005, q, [2, 1]); put("black", wall); put("black", wall2); return d; };
  for (const sg of [1, -1]) {
    let a; g = lamp(s.headlamp, sg, 1, s.wrap); if (s.amber !== null) { [a, g] = carve(g, [[sg * s.amber, 0], [sg * 3, 0], [sg * 3, 3], [sg * s.amber, 3]], [0, 1], any); put("amber", a); } put("head", g);
    g = lamp(s.taillamp, sg, -1, s.wrapRear); const [v0, v1, v2] = s.reverse; [a, g] = carve(g, [[0, v0], [sg * v2, v0], [sg * v2, v1], [0, v1]], [0, 1], any); put("reverse", a); put("tail", g);
    // two round reflectors behind each lens
    const [x0, x1, ly, lh] = s.lampAt, rr = Math.min(lh * 0.42, (x1 - x0) * 0.23); for (const u of [0.27, 0.73]) { const h = nose(sg * (x0 + (x1 - x0) * u), ly); if (h) { put("chrome", move(toFront(facing(lathe([[0.002, rr], [0.004, rr * 0.86], [-0.001, rr * 0.80]], 24, 30), () => [1, 0, 0])), add(h.p, [0, 0, 1], -0.001))); put("reverse", move(toFront(facing(lathe([[0.003, 0.0005], [0.002, rr * 0.45]], 20, 30), () => [1, 0, 0])), add(h.p, [0, 0, 1], -0.001))); } }
  }
  for (const half of [s.grille, s.intake]) { const p = both(half); [g, S] = carve(S, p, [0, 1], ahead); [g, w] = sink(g, 0.06, p, [0, 1], [0, 0, 1]); put("under", g); put("black", w); }
  const gx = Math.max(...s.grille.map((p) => p[0])), gy = s.grille.map((p) => p[1]), y0 = Math.min(...gy), y1 = Math.max(...gy), row = (y, x, n, back) => span(-x, x, n).map((q) => nose(q, y)).filter(Boolean).map((h) => add(h.p, [0, 0, 1], -back));
  for (const y of span(y0 + 0.02, y1 - 0.02, 5)) put("grille", tube(row(y, gx - 0.012, 9, 0.016), 0.0068, 6));
  for (const x of span(-gx * 0.7, gx * 0.7, 5)) put("grille", tube(span(y0 + 0.004, y1 - 0.004, 4).map((y) => nose(x, y)).filter(Boolean).map((h) => add(h.p, [0, 0, 1], -0.024)), 0.004, 5));
  const frame = both(s.grille).map(([x, y]) => nose(x, y)).filter(Boolean).map((h) => add(h.p, h.n, 0.002)); put("chrome", tube([...frame, frame[0]], 0.0075, 7));
  const iy = s.intake.map((p) => p[1]), ix = Math.max(...s.intake.map((p) => p[0])); for (const u of [0.3, 0.7]) put("grille", tube(row(Math.min(...iy) + (Math.max(...iy) - Math.min(...iy)) * u, ix - 0.03, 7, 0.02), 0.006, 6));
  if (s.bed) { const [b0, by, b1, bx, bd] = s.bed, p = soft([[-bx, b0], [-bx, b1], [bx, b1], [bx, b0]], 0.04); [g, S] = carve(S, p, [0, 2], (t) => N(t)[1] > 0.5 && M(t)[1] > by - 0.25); [g, w] = sink(g, bd, p, [0, 2], [0, 1, 0]); put("paint", g.map((t) => t.map((c) => corner([c[0], by - bd, c[2]], [0, 1, 0])))); put("paint", w); for (const sg of [1, -1]) put("paint", rbox([sg * (bx - 0.17), by - bd + 0.115, s.rear], [0.34, 0.27, 0.92], 0.06)); for (const x of span(-bx + 0.1, bx - 0.1, 11)) put("paint", rbox([x, by - bd + 0.004, (b0 + b1) / 2], [0.05, 0.014, b0 - b1 - 0.04], 0.004, [0, 0], 1)); }
  // the gaps: doors, hood, trunk, tailgate, fuel flap
  const gap = (lines, axes, pick) => { const p = lines.flatMap((l) => band(l)); [g, S] = carve(S, p, axes, pick); if (!g.length) return; put("black", g.map((t) => t.map((c) => { const o = c.slice(); for (let i = 0; i < 3; i++) o[i] -= c[3 + i] * 0.004; return o; }))); };
  for (const sg of [1, -1]) {
    const flank = (t) => M(t)[0] * sg > 0.3 && N(t)[0] * sg > 0.25;
    if (s.twoTone) { let d; for (const door of s.doors) { [d, S] = carve(S, door, [2, 1], (t) => flank(t) && M(t)[1] < s.beltAt + 0.03); put("second", d); } }
    gap([...s.doors.map((l) => roundLine([...l, l[0]], 0.03)), ...s.sideLines.map((l) => roundLine(l))], [2, 1], flank);
  }
  if (s.twoTone) { const zc = s.hood[0][0] - 0.02, zb = (s.trunk ? s.trunk[0][0] : -L) + 0.05; let roof; [roof, S] = carve(S, [[-W * 1.2, zb], [W * 1.2, zb], [W * 1.2, zc], [-W * 1.2, zc]], [0, 2], (t) => M(t)[1] > s.beltAt + 0.02); put("second", roof); }
  gap([...(s.trunk ? [s.trunk] : []), s.hood].map((l) => { const h = l.map(([z, x]) => [x, z]); return roundLine(both(h).filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4), 0.05); }), [0, 2], (t) => N(t)[1] > 0.3);
  if (s.backLines.length) gap(s.backLines.map((l) => { const right = l.map(([x, y]) => [-x, y]); return l[0][0] ? roundLine([...l, ...right.reverse().slice(1)], 0.05) : roundLine([...right.reverse(), ...l.slice(1), right[0]], 0.05); }), [0, 1], (t) => N(t)[2] < -0.12 && M(t)[2] < 0);
  put("paint", S);
  for (const sg of [1, -1]) {
    if (s.fog) { const h = nose(sg * s.fog[0], s.fog[1]); if (h) put("reverse", move(toFront(facing(lathe([[0, 0.0005], [0.004, s.fog[2] * 0.8], [0.004, s.fog[2]], [-0.012, s.fog[2] * 1.08]], 20, 30), (m) => [1, m[1], m[2]])), add(h.p, h.n, 0.001))); }
    s.handles.forEach(([z, y]) => { const h = side(z, y, sg); if (!h) return; put("paint", rbox(add(h.p, h.n, 0.021), [0.015, 0.024, 0.148], 0.007)); put("black", rbox(add(h.p, h.n, 0.001), [0.006, 0.045, 0.120], 0.003, [0, 0], 1)); for (const d of [-0.055, 0.055]) put("paint", rbox(add(add(h.p, h.n, 0.010), [0, 0, d]), [0.024, 0.018, 0.018], 0.004, [0, 0], 1)); });
    const m = side(s.mirror[0], s.mirror[1], sg); if (m) { put("black", rbox(add(m.p, [sg * 0.035, 0.012, 0]), [0.11, 0.035, 0.055], 0.014)); put("paint", rbox(add(m.p, [sg * 0.140, 0.055, -0.004]), [0.175, 0.112, 0.085], 0.034, [-sg * 8, 0], 4)); put("mirror", rbox(add(m.p, [sg * 0.137, 0.055, -0.047]), [0.150, 0.090, 0.006], 0.003, [-sg * 8, 0], 1)); }
    if (s.strip) { const [y, h, z1, z0] = s.strip, T = [], line = [-h / 2, h / 2].map((d) => span(z0, z1, 22).map((z) => side(z, y + d, sg))), o = (q) => add(q.p, [sg, 0, 0], 0.009); for (let i = 0; i < 21; i++) { const [a, b, c, d] = [line[0][i], line[0][i + 1], line[1][i + 1], line[1][i]]; if (!(a && b && c && d)) continue; T.push(tri(o(a), o(b), o(c), [sg, 0, 0]), tri(o(a), o(c), o(d), [sg, 0, 0]), tri(d.p, c.p, o(c), [0, 1, 0]), tri(d.p, o(c), o(d), [0, 1, 0]), tri(a.p, b.p, o(b), [0, -1, 0]), tri(a.p, o(b), o(a), [0, -1, 0])); } put(s.chrome ? "chrome" : "black", T); }
  }
  const foot = Math.min(...s.frontGlass.map((p) => p[1])); for (const [x0, x1] of [[0.02, 0.56], [-0.52, -0.02]]) { const P = span(x0 + 0.04, x1 - 0.02, 7).map((x, i) => on([x, foot + 0.020 + 0.022 * i / 6, 9], [0, 0, -1])), a = on([x0, foot - 0.03, 9], [0, 0, -1]); if (P.some((q) => !q) || !a) continue; put("black", tube(P.map((h) => add(h.p, h.n, 0.012)), 0.0065, 5)); const q = P[3], b = add(a.p, a.n, 0.008), c = add(q.p, q.n, 0.02); put("black", tube([b, add([(b[0] + c[0]) / 2, (b[1] + c[1]) / 2, (b[2] + c[2]) / 2], q.n, 0.015), c], 0.0055, 5)); }
  for (const [[y, h], sg] of [[s.plateFront, 1], [s.plateRear, -1]]) { const q = nose(0, y, sg); if (!q) continue; const at = add(q.p, [0, 0, sg], 0.008); put("black", rbox(at, [0.29, h + 0.01, 0.010], 0.004, [0, 0], 1)); const z = at[2] + sg * 0.0056, X = 0.14 * sg, Y = h / 2, c = (x, yy, u, v) => corner([x, y + yy, z], [0, 0, sg], [u, v]); put("plate", [[c(-X, -Y, 0, 1), c(X, -Y, 1, 1), c(X, Y, 1, 0)], [c(-X, -Y, 0, 1), c(X, Y, 1, 0), c(-X, Y, 0, 0)]]); }
  const ey = f.low(-L + 0.2) + 0.012; put("chrome", tube([[0.42, ey, -L + 0.18], [0.42, ey, -L - 0.02]], 0.024, 14)); put("under", tube([[0.42, ey, -L - 0.019], [0.42, ey, -L - 0.021]], 0.019, 14));
  if (s.chrome) for (const sg of [1, -1]) {      // bright bumpers of their own, felt for all the way round the corner
    const y = f.crease(sg * (L - 0.1)) - 0.085, C = [0, y, sg * (L - 0.55)], reach = (d) => on(add(C, d, 4), d.map((v) => -v)); let P = span(-1.42, 1.42, 41).map((a) => unit([Math.sin(a), 0, Math.cos(a) * sg * 0.55])).map((d) => { const h = reach(d); return h && add(h.p, unit([h.n[0], 0, h.n[2]]), 0.022); }).filter(Boolean);
    for (let k = 0; k < 8; k++) { for (let q = 0; q < 3; q++) P = P.map((p, i) => (i && i < P.length - 1 ? [0, 1, 2].map((c) => (P[i - 1][c] + p[c] * 2 + P[i + 1][c]) / 4) : p)); P = P.map((p) => { const d = sub(p, C), l = len(d), u = unit(d), h = reach(u); return h ? add(C, u, Math.max(l, len(sub(h.p, C)) + 0.020)) : p; }); }
    const sec = [[-0.075, 0], [-0.068, 0.022], [-0.02, 0.040], [0.02, 0.040], [0.052, 0.026], [0.062, 0]], T = [], rows = P.map((p, i) => { const d = sub(P[Math.min(i + 1, P.length - 1)], P[Math.max(0, i - 1)]); let o = unit([d[2], 0, -d[0]]); if (dot(o, sub(p, C)) < 0) o = o.map((v) => -v); return { o, r: sec.map(([dy, q]) => add(add(p, o, q), [0, dy, 0])) }; });
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < 5; j++) for (const t of quad(rows[i].r[j], rows[i + 1].r[j], rows[i + 1].r[j + 1], rows[i].r[j + 1])) { const n = add(rows[i].o, [0, (sec[j][0] + sec[j + 1][0]) * 6, 0]); T.push(dot(flat(t), n) < 0 ? [t[0], t[2], t[1]] : t); } put("chrome", smooth(T, 34));
    for (const e of [rows[0], rows[rows.length - 1]]) { const n = [0, 0, -sg]; for (let j = 1; j < 5; j++) put("chrome", [tri(e.r[0], e.r[j], e.r[j + 1], n)]); }
  }
  const roofFlat = s.top.filter(([, y]) => y > Math.max(...s.top.map((p) => p[1])) - 0.05).map(([z]) => z), rf = Math.max(...roofFlat), rb = Math.min(...roofFlat);
  if (s.rails) for (const sg of [1, -1]) { const P = span(rf - 0.35, rb + 0.15, 9).map((z) => above(sg * (f.wEdge((rf + rb) / 2) - 0.09), z)).filter(Boolean).map((h) => h.p); if (P.length > 3) put("black", tube(P.map((p, i) => add(p, [0, 1, 0], i && i < P.length - 1 ? 0.045 : 0.004)), 0.013, 8)); }
  if (s.spoiler) { const [z, y] = s.spoiler, wide = f.wEdge(z), under = above(wide * 0.72, z), d = under ? Math.max(0.03, y - under.p[1]) : 0.11; put("paint", rbox([0, y, z], [wide * 1.9, 0.026, 0.17], 0.012, [0, 5])); for (const sg of [1, -1]) put("paint", rbox([sg * wide * 0.72, y - d / 2, z], [0.03, d + 0.02, 0.11], 0.01)); }
  const roof = above(0, (rf + rb) / 2 + 0.05);
  if (s.bar && roof) { const p = roof.p; put("black", rbox(add(p, [0, 0.035, 0]), [1.16, 0.05, 0.20], 0.012)); put("tail", rbox(add(p, [0.335, 0.105, 0]), [0.47, 0.10, 0.27], 0.035)); put("blue", rbox(add(p, [-0.335, 0.105, 0]), [0.47, 0.10, 0.27], 0.035)); put("reverse", rbox(add(p, [0, 0.10, 0]), [0.18, 0.085, 0.25], 0.02)); }
  if (s.sign && roof) { const p = roof.p; put("black", rbox(add(p, [0, 0.02, 0]), [0.50, 0.03, 0.16], 0.01)); put("sign", rbox(add(p, [0, 0.105, 0]), [0.52, 0.15, 0.13], 0.02)); }
  return { body: K, wheel: wheel(R, s.tireW, s.rim) };
}

const count = (K) => Object.values(K).reduce((n, t) => n + t.length, 0);
const linear = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

/** { bytes, triangles, size } of a car. choice: { body, change, paint: "#rrggbb", plate: PNG bytes for the license plate } */
export function buildCar(choice = {}) {
  const m = measures(choice.body, choice.change), s = carLines(m), { body, wheel: rolling } = buildParts(s), paint = linear(choice.paint || m.paint);
  const chunks = [], views = [], accessors = [], meshes = [], nodes = []; let at = 0;
  const store = (array, target) => { const b = new Uint8Array(array.buffer, array.byteOffset, array.byteLength); views.push({ buffer: 0, byteOffset: at, byteLength: b.length, ...(target ? { target } : {}) }); chunks.push(b); at += b.length; const pad = (4 - at % 4) % 4; if (pad) { chunks.push(new Uint8Array(pad)); at += pad; } return views.length - 1; };
  const access = (array, type, componentType, target, extra = {}) => { accessors.push({ bufferView: store(array, target), componentType, count: array.length / { VEC3: 3, VEC2: 2, SCALAR: 1 }[type], type, ...extra }); return accessors.length - 1; };
  const names = [...new Set([...Object.keys(body), ...Object.keys(rolling)])], plateImage = choice.plate ? store(choice.plate) : -1;
  const materials = names.map((k) => { const q = STUFF[k], c = q.color || paint; return { name: k === "second" ? "paint_white" : k, pbrMetallicRoughness: { baseColorFactor: [...(k === "plate" && plateImage >= 0 ? [1, 1, 1] : c), 1], metallicFactor: q.metal, roughnessFactor: q.rough, ...(k === "plate" && plateImage >= 0 ? { baseColorTexture: { index: 0 } } : {}) }, ...(q.coat ? { extensions: { KHR_materials_clearcoat: { clearcoatFactor: 1, clearcoatRoughnessFactor: 0.06 } } } : {}) }; });
  const mesh = (name, K) => {
    meshes.push({ name, primitives: Object.entries(K).filter(([, T]) => T.length).map(([k, T]) => {
      const seen = new Map(), P = [], N = [], U = [], I = [];
      for (const t of T) for (const c of t) { const n = unit([c[3], c[4], c[5]]), key = [c[0] * 1e5, c[1] * 1e5, c[2] * 1e5, n[0] * 200, n[1] * 200, n[2] * 200, c[6] * 1e4, c[7] * 1e4].map(Math.round).join(); let i = seen.get(key); if (i === undefined) { i = P.length / 3; seen.set(key, i); P.push(c[0], c[1], c[2]); N.push(...n); U.push(c[6], c[7]); } I.push(i); }
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const F = new Float32Array(P); for (let i = 0; i < F.length; i++) { lo[i % 3] = Math.min(lo[i % 3], F[i]); hi[i % 3] = Math.max(hi[i % 3], F[i]); }
      return { attributes: { POSITION: access(F, "VEC3", 5126, 34962, { min: lo, max: hi }), NORMAL: access(new Float32Array(N), "VEC3", 5126, 34962), ...(k === "plate" ? { TEXCOORD_0: access(new Float32Array(U), "VEC2", 5126, 34962) } : {}) }, indices: access(P.length / 3 < 65535 ? new Uint16Array(I) : new Uint32Array(I), "SCALAR", P.length / 3 < 65535 ? 5123 : 5125, 34963), material: names.indexOf(k) };
    }) }); return meshes.length - 1;
  };
  nodes.push({ name: "body", mesh: mesh("body", body) }); const wm = mesh("wheel", rolling);
  for (const [zw, a] of [[s.front, "f"], [s.rear, "r"]]) for (const [sg, l] of [[1, "l"], [-1, "r"]]) nodes.push({ name: "wheel_" + a + l, mesh: wm, translation: [sg * s.track, s.wheelR, zw], ...(sg < 0 ? { rotation: [0, 1, 0, 0] } : {}) });
  nodes.push({ name: "car", children: nodes.map((_, i) => i) });
  const json = { asset: { version: "2.0", generator: "Sovereign Asset, Build a car" }, extensionsUsed: ["KHR_materials_clearcoat"], scene: 0, scenes: [{ nodes: [nodes.length - 1] }], nodes, meshes, materials, accessors, bufferViews: views, buffers: [{ byteLength: at }], ...(plateImage >= 0 ? { images: [{ name: "plate", bufferView: plateImage, mimeType: "image/png" }], textures: [{ source: 0 }] } : {}) };
  let head = new TextEncoder().encode(JSON.stringify(json)); const padded = new Uint8Array(Math.ceil(head.length / 4) * 4).fill(32); padded.set(head); head = padded;
  const bytes = new Uint8Array(28 + head.length + at), v = new DataView(bytes.buffer); v.setUint32(0, 0x46546C67, true); v.setUint32(4, 2, true); v.setUint32(8, bytes.length, true); v.setUint32(12, head.length, true); v.setUint32(16, 0x4E4F534A, true); bytes.set(head, 20); v.setUint32(20 + head.length, at, true); v.setUint32(24 + head.length, 0x004E4942, true); let o = 28 + head.length; for (const c of chunks) { bytes.set(c, o); o += c.length; }
  return { bytes, triangles: count(body) + count(rolling) * 4, size: { length: m.L, width: m.W * 2, height: m.H }, plan: s };
}
