// The Build a car screen: pick a body, change its shape and paint, watch it change, download it.
import { BODIES, SHAPES, bodyById } from "./carplan.js";
import { createViewer } from "./viewer.js";

const PAINTS = ["#b3161a", "#1d4a86", "#111214", "#e4e4e0", "#8f9499", "#16452f", "#6d1424", "#4b1f7a", "#1b6f73", "#e0a313", "#8d8069", "#d4a843"];
const RIMS = [["alloy", "Alloy"], ["steel", "Steel"], ["wire", "Wire"]];
const EXTRAS = [["chrome", "Chrome bumpers"], ["spoiler", "Spoiler"], ["rails", "Roof rails"], ["strip", "Side strips"]];

/** The license plate as a PNG, drawn on this device. */
async function platePng(text) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#f1efe6"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#1c2f63"; g.fillRect(0, 0, 512, 38); g.textAlign = "center"; g.textBaseline = "middle";
  let size = 150; do { size -= 4; g.font = "700 " + size + "px Outfit, Arial, sans-serif"; } while (g.measureText(text).width > 460 && size > 40);
  g.fillText(text, 256, 152); const blob = await new Promise((r) => c.toBlob(r, "image/png")); return new Uint8Array(await blob.arrayBuffer());
}

export function createCarBuilder({ host, build, save, finish, close }) {
  const $ = (q) => host.querySelector(q), pick = { body: "sedan", change: {}, paint: bodyById("sedan").paint, plate: "SOVEREIGN" };
  host.innerHTML = `
    <div class="buildview"><canvas></canvas></div>
    <div class="buildpanel">
      <div class="buildhead"><h2>Build a car</h2><button class="btn" data-act="close">Close</button></div>
      <h3>Body</h3><div class="chips" data-list="body">${BODIES.map((b) => `<button class="btn" data-body="${b.id}">${b.name}</button>`).join("")}</div>
      <h3>Paint</h3><div class="paints">${PAINTS.map((p) => `<button class="paint" data-paint="${p}" style="background:${p}" aria-label="Paint ${p}"></button>`).join("")}<label class="paint any" title="Any color"><input type="color" aria-label="Any color"></label></div>
      <h3>Shape</h3><div class="shape">${SHAPES.map((s) => `<label class="slide"><span>${s.name}</span><input type="range" data-shape="${s.id}" min="${s.min}" max="${s.max}" step="${s.step}" value="0"><b></b></label>`).join("")}</div>
      <h3>Wheels and trim</h3><div class="chips">${RIMS.map(([id, name]) => `<button class="btn" data-rim="${id}">${name}</button>`).join("")}</div>
      <div class="chips">${EXTRAS.map(([id, name]) => `<button class="btn" data-extra="${id}">${name}</button>`).join("")}</div>
      <label class="field platefield">License plate<input type="text" maxlength="9" autocomplete="off" spellcheck="false"></label>
      <p class="status" role="status"></p>
      <div class="row"><button class="btn gold" data-act="save" disabled>Download the car</button><button class="btn" data-act="finish" disabled>Check and finish it</button><button class="btn" data-act="reset">Reset the shape</button></div>
      <p class="lead">Built on this device from measurements, in meters, front to +Z. The wheels are separate parts that turn on their hubs.</p>
    </div>`;
  const status = $(".status"), viewer = createViewer($("canvas")); let made = null, again = false, busy = false, shown = "", timer = 0;

  function paintControls() {
    const base = bodyById(pick.body), has = (k) => (pick.change[k] !== undefined ? pick.change[k] : k === "rim" ? base.rim || "alloy" : k === "strip" ? base.strip !== null : !!base[k]);
    host.querySelectorAll("[data-body]").forEach((b) => { const on = b.dataset.body === pick.body; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    host.querySelectorAll("[data-paint]").forEach((b) => b.classList.toggle("on", b.dataset.paint === pick.paint)); $("input[type=color]").value = pick.paint;
    host.querySelectorAll("[data-rim]").forEach((b) => b.classList.toggle("on", b.dataset.rim === has("rim")));
    host.querySelectorAll("[data-extra]").forEach((b) => { const on = !!has(b.dataset.extra); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    for (const s of SHAPES) { const v = pick.change[s.id] || 0, i = $(`[data-shape="${s.id}"]`); i.value = v; i.nextElementSibling.textContent = (v > 0 ? "+" : "") + (s.unit === "m" ? Math.round(v * 100) + " cm" : Math.round(v * 100)); }
    $(".platefield input").value = pick.plate;
  }
  async function make() {
    if (busy) { again = true; return; }
    busy = true; status.className = "status"; if (!made) status.textContent = "Building the car.";
    try {
      const choice = { body: pick.body, change: { ...pick.change }, paint: pick.paint, plate: pick.plate.trim() ? await platePng(pick.plate.trim().toUpperCase()) : null };
      const car = await build(choice); made = car; await viewer.show(car.bytes, shown !== pick.body); shown = pick.body;
      status.textContent = `${car.size.length.toFixed(2)} m long, ${car.size.width.toFixed(2)} m wide, ${car.size.height.toFixed(2)} m tall. ${car.triangles.toLocaleString("en-US")} triangles, ${(car.bytes.length / 1048576).toFixed(1)} MB.`;
      for (const a of ["save", "finish"]) $(`[data-act="${a}"]`).disabled = false;
    } catch (error) { status.className = "status err"; status.textContent = "That shape could not be built: " + String(error && error.message || error) + " Move the last slider back."; }
    busy = false; if (again) { again = false; void make(); }
  }
  const soon = () => { paintControls(); clearTimeout(timer); timer = setTimeout(make, 120); };
  const fileName = () => bodyById(pick.body).name.toLowerCase().replace(/\s+/g, "-") + ".glb";
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.body) { pick.body = d.body; pick.paint = bodyById(d.body).paint; pick.change = {}; soon(); }
    else if (d.paint) { pick.paint = d.paint; soon(); }
    else if (d.rim) { pick.change.rim = d.rim; soon(); }
    else if (d.extra) { pick.change[d.extra] = !b.classList.contains("on"); soon(); }
    else if (d.act === "reset") { for (const s of SHAPES) delete pick.change[s.id]; soon(); }
    else if (d.act === "save" && made) save(made.bytes, fileName());
    else if (d.act === "finish" && made) finish(made.bytes, fileName());
    else if (d.act === "close") close();
  });
  host.addEventListener("input", (e) => {
    const i = e.target; if (i.dataset.shape) { pick.change[i.dataset.shape] = +i.value; soon(); } else if (i.type === "color") { pick.paint = i.value; soon(); } else if (i.type === "text") { pick.plate = i.value; clearTimeout(timer); timer = setTimeout(make, 350); }
  });
  paintControls(); void make();
  return { pick, refresh: soon, get made() { return made; } };
}
