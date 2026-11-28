import { describe, expect, it } from "vitest";
import { finishModel, LODS } from "../src/assetapp/engine.js";
import { boxData, io, modelBytes, sphereData } from "./assetapp-helpers.js";

const check = (result, id) => result.checks.find((c) => c.id === id);
const read = async (bytes) => (await io()).readBinary(bytes);
const tris = (mesh) => mesh.listPrimitives().reduce((n, p) => n + p.getIndices().getCount() / 3, 0);

describe("Sovereign Asset: distance copies", () => {
  it("makes LOD1 and LOD2 beside the full mesh, named for Unity, each clearly lighter", async () => {
    const bytes = await modelBytes(sphereData(1, 32));
    const result = await finishModel(bytes, { lods: 2 });
    expect(result.ready).toBe(true);
    const doc = await read(result.bytes);
    const names = doc.getRoot().listNodes().map((n) => n.getName()).sort();
    expect(names).toEqual(["model_LOD0", "model_LOD1", "model_LOD2"]);
    const by = Object.fromEntries(doc.getRoot().listNodes().map((n) => [n.getName(), n]));
    const full = tris(by.model_LOD0.getMesh()), one = tris(by.model_LOD1.getMesh()), two = tris(by.model_LOD2.getMesh());
    expect(one).toBeLessThan(full * 0.6);
    expect(two).toBeLessThan(one * 0.6);
    // a copy carries only the corners it uses, with the same attributes and material as the full mesh
    const p0 = by.model_LOD0.getMesh().listPrimitives()[0], p2 = by.model_LOD2.getMesh().listPrimitives()[0];
    expect(p2.listSemantics().sort()).toEqual(p0.listSemantics().sort());
    expect(p2.getAttribute("POSITION").getCount()).toBeLessThan(p0.getAttribute("POSITION").getCount() * 0.6);
    expect(p2.getMaterial().getName()).toBe(p0.getMaterial().getName());
    // the report counts the full model as the model, and lists the copies with their Unity screen heights
    expect(result.after.triangles).toBe(full);
    expect(result.after.lods.map((l) => l.level)).toEqual([1, 2]);
    expect(result.after.lods[0].triangles).toBe(one);
    expect(result.after.lods[0].screen).toBe(LODS[0].screen);
    expect(check(result, "lods").status).toBe("pass");
    expect(check(result, "lods").detail).toContain("LOD1 under 35 percent");
    expect(result.after.defects.degenerate + result.after.defects.duplicate).toBe(0);
  });

  it("the copies follow the sizing and the triangle target", async () => {
    const bytes = await modelBytes(sphereData(1, 40));
    const result = await finishModel(bytes, { lods: 1, triangles: 1500, size: { axis: "height", meters: 4 } });
    const doc = await read(result.bytes);
    const by = Object.fromEntries(doc.getRoot().listNodes().map((n) => [n.getName(), n]));
    expect(result.after.triangles).toBeLessThanOrEqual(1530);
    expect(check(result, "budget").status).toBe("pass");
    const ys = by.model_LOD1.getMesh().listPrimitives()[0].getAttribute("POSITION").getArray().filter((_, i) => i % 3 === 1);
    const s = by.model_LOD1.getScale()[1];
    expect((Math.max(...ys) - Math.min(...ys)) * s).toBeGreaterThan(3.8);
    expect(check(result, "size").status).toBe("pass");
  });

  it("leaves a light mesh alone and says so", async () => {
    const result = await finishModel(await modelBytes(boxData([0, 0, 0], [1, 1, 1])), { lods: 2 });
    const doc = await read(result.bytes);
    expect(doc.getRoot().listNodes().map((n) => n.getName())).toEqual(["model"]);
    expect(result.after.lods).toEqual([]);
    expect(check(result, "lods").status).toBe("note");
    expect(result.ready).toBe(true);
  });

  it("reports memory when loaded, before and after", async () => {
    const result = await finishModel(await modelBytes(sphereData(1, 16)), {});
    expect(result.after.memory.geometry).toBeGreaterThan(0);
    expect(check(result, "memory").detail).toMatch(/About .* on the graphics card/);
    expect(check(result, "lods")).toBeUndefined();
  });
});
