import { describe, expect, it } from "vitest";
import { validateBytes } from "gltf-validator";
import { BODIES, SHAPES, measures, carLines } from "../src/assetapp/carplan.js";
import { buildCar, carve, convexPieces } from "../src/assetapp/carbuild.js";

const read = (bytes) => { const v = new DataView(bytes.buffer), n = v.getUint32(12, true); return JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + n))); };

describe("Build a car", () => {
  it.each(BODIES.map((b) => b.id))("builds a clean %s", async (body) => {
    const car = buildCar({ body }), j = read(car.bytes), report = await validateBytes(car.bytes);
    expect(report.issues.numErrors).toBe(0);
    expect(j.nodes.map((n) => n.name)).toEqual(["body", "wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr", "car"]);
    const names = j.materials.map((m) => m.name); for (const k of ["paint", "glass", "head", "tail", "rubber", "plate"]) expect(names).toContain(k);
    expect(car.triangles).toBeGreaterThan(20000); expect(car.triangles).toBeLessThan(90000);
    // it stands on its wheels, and it is as long as it says
    const box = j.meshes[0].primitives.map((p) => j.accessors[p.attributes.POSITION]), z = [Math.min(...box.map((a) => a.min[2])), Math.max(...box.map((a) => a.max[2]))];
    expect(z[1] - z[0]).toBeGreaterThan(car.size.length - 0.02); expect(z[1] - z[0]).toBeLessThan(car.size.length + 0.2);
    expect(j.nodes[1].translation[1]).toBeCloseTo(car.plan.wheelR, 5); expect(Math.min(...box.map((a) => a.min[1]))).toBeGreaterThan(0.05);
  }, 30000);

  it("has no broken corners at either end of any slider", () => {
    for (const body of ["sedan", "pickup", "van"]) for (const s of SHAPES) for (const v of [s.min, s.max]) {
      const j = read(buildCar({ body, change: { [s.id]: v } }).bytes);
      for (const p of j.meshes[0].primitives) for (const e of [...j.accessors[p.attributes.POSITION].min, ...j.accessors[p.attributes.POSITION].max]) expect(Number.isFinite(e) && Math.abs(e) < 6, `${body} ${s.id} ${v}`).toBe(true);
    }
  }, 120000);

  it("changes what a slider says and keeps the wheels inside the body", () => {
    expect(measures("sedan", { length: 0.5 }).L).toBeCloseTo(5.25); expect(measures("sedan", { height: 0.1 }).H).toBeCloseTo(1.53);
    for (const b of BODIES) { const s = carLines(measures(b.id, { wheels: 0.07 })); expect(s.wheelR * 2 + 0.05).toBeLessThan(Math.min(...s.hood.map(() => 9), s.beltAt)); }
  });

  it("cuts a patch without losing any of the sheet", () => {
    const c = (x, y) => [x, y, 0, 0, 0, 1, 0, 0], S = [[c(0, 0), c(4, 0), c(4, 4)], [c(0, 0), c(4, 4), c(0, 4)]], L = [[1, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3]];
    const area = (T) => T.reduce((s, [a, b, d]) => s + Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / 2, 0), [inside, rest] = carve(S, L, [0, 1], () => true);
    expect(area(inside)).toBeCloseTo(3, 6); expect(area(rest)).toBeCloseTo(13, 6); expect(convexPieces(L).length).toBe(2);
  });
});
