# Sovereign Draft

**Open it:** [sovereign-draft-one.vercel.app](https://sovereign-draft-one.vercel.app) (also on [GitHub Pages](https://matpcul-tech.github.io/Sovereign-draft/))

**Issued 2D, touchable 3D, free. One plan becomes a documented building.**

[![CI](https://github.com/matpcul-tech/Sovereign-draft/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/matpcul-tech/Sovereign-draft/actions/workflows/ci.yml) · v1.8.0 · MIT · no account · no seat

The CAD you open without a license, and shouldn't need one.

Browser CAD: 2D drafting for the 80% of drawings that are plans, elevations, and diagrams, plus a mesh 3D kernel where every volume is exact. Decimal feet, Y-up, dimensions to the nearest ½″. JSON lives in git next to the code. A sentence can become a sheet set; four commands turn a floor plan into a dormered multi-story building with a numbered drawing set. The drawing stays on the device until you export.

This is how we democratize CAD: the cheapest go-to for a developer who needs a real issued sheet, not a $2,000 seat.

## Open it

```
npx --yes github:matpcul-tech/Sovereign-draft --sample --pdf cabin.pdf
```

```js
import { open, sheetset, toPDF, toDXF, toDWG, toJSON } from 'sovereign-draft'

const doc = open(dxfText, 'plan.dxf')
const set = sheetset(doc)
writeFileSync('plan.pdf', toPDF(set), 'latin1')
writeFileSync('plan.dxf', toDXF(set))           // R2000: AutoCAD Open path
writeFileSync('plan.dwg', Buffer.from(toDWG(set)))
```

The editor is a PWA. The kernel is the product (`src/api.js`). No DOM.

New here? The **[Field Guide](https://matpcul-tech.github.io/Sovereign-draft/guide.html)** walks the whole app in ten short sections, from first tap to issued sheet set. It ships with the app: type `HELP` in the editor, or open it from the menu.

Starters in `examples/`:

| File | What it is | What it is not |
|------|------------|----------------|
| `cabin.json` | 24×36 plan, walls, rooms, G-001 / A-101 set | |
| `part.json` | 12″×8″ plate with GD&T | |
| `ga.json` | General arrangement + parts table | A build spec |

## What it is

| You get | You don’t |
|---|---|
| 2D drafting in the browser (PWA) | CATIA, Fusion, or CAM |
| Command line (`L`, `TR`, `@8<45`, F8) | Invented materials or tolerances |
| Issued sheets: title block, copyright, ISO lineweights, 24×36 PDF | A substitute for a professional of record |
| Associative dims that follow stretch / move | |
| R2000 DXF AutoCAD Open path + DWG this app reopens; native HATCH with islands, DIMENSION, MTEXT, SPLINE; every entity type has a stated, tested round trip | ODA-grade DWG every AutoCAD opens without Recover |
| Cutting planes (`SE`) that hatch a true section + a sheet | Pretending 8'-0" is a known story height |
| 3D modelling: `BOX` `CYL` `EXTRUDE` `REVOLVE` `LOFT` `SWEEP`, CSG, push-pull, STL in/out, OBJ/glTF | B-rep, NURBS, Parasolid, STEP, or a PE stamp |
| One model, whole set: `MODEL` `STACK` `ROOF` `DORMER` `DRAWINGS SHEETS` | Parametric BIM objects or a worksharing server |
| Generated plans per storey, roof plan, 4 hidden-line elevations, sections that see beyond the cut | Hidden line removal of every edge of every mass |
| Wing roofs with real valleys over L / T / U plans; gabled dormers by point and width | A framing package |
| Model takeoff (`QTO`): footprint, surface, volume per solid, straight from the meshes | A cost estimate |
| Feature control frames, datums, ± tolerances (`FCF` / `DATUM`) | A frame without a number |
| Isolated detail sheets (`DET`): a tighter viewport, not a copy | |
| Grok drafts for free (optional Anthropic fallback) | |
| `XREF` / `BIND`, JSON in git, share link in the URL hash | A server that holds your drawings |
| Millimetres or metres on the glass | A CAD license |

A cabin floor plan with walls, doors, rooms, dims, and a G-001/A-101 set is the job. A rocket silhouette with a parts table is a general arrangement, not a build spec: we will not pretend otherwise.

You can sell prints you drew. You cannot stamp them as a PE unless you are one. The software does not become the stamp.

## Cost

The editor is free. MIT licensed. Geometry is local. Grok drafts in this app with no key. The only optional network call is `api.anthropic.com` with **your** key as a fallback. No seat, no trial, no watermark.

Tap **FT** in the status bar to cycle feet → millimetres → metres. World coordinates stay decimal feet; the glass and the command line follow you. Type `2400mm` or `3.6m` in any mode.

Copy share link (Sheet menu) puts a gzipped drawing in the URL hash. No server. If it is too big, export HTML instead.

## Draw

| Key | Command | Key | Command |
|-----|---------|-----|---------|
| `L` | Line | `P` | Polyline |
| `R` | Rectangle | `C` | Circle |
| `A` | 3-point arc | `D` | Linear dimension |
| `T` | Text | `K` | Hatch (ANSI31) |
| `S` | Symbols / blocks | `M` | Measure |
| `Q` | Erase | `V` | Select |
| `H` | Pan | `F` | Zoom fit |
| `/` | Focus command line | `EL` | Ellipse |
| `RC` | Revision cloud | `LE` | Leader |
| `IMG` | Image underlay | `XL` | Construction line |
| `GRID` | Column grid | `OPEN` | Open DXF / JSON / DWG |
| `DXFIN` | Insert DXF (merge) | `XREF` | Attach xref |
| `BIND` | Bind xref | `SHEETSET` | Generate sheet set |
| `SE` | Section cut | `DET` | Isolated detail |
| `3D` | Model in 3D | `HT` | Story height |
| `BOX` | Box solid | `CYL` | Cylinder |
| `SPHERE` / `CONE` / `WEDGE` | More primitives | `SWEEP` | Sweep a section along a path |
| `EXTRUDE` | Extrude sketch | `REVOLVE` | Revolve profile |
| `U3D` / `SUB3D` | Union / subtract | `DWGOUT` | Export DWG |
| `MODEL` | Plan becomes named solids | `STACK n` | Replicate the storey upward |
| `ROOF HIP 6` | Roof the massing, valleys included | `DORMER x y w` | Gabled dormer on the slope |
| `DRAWINGS HIP 6 SHEETS` | The whole set on numbered sheets | `PLANS` | A cut plan per storey |
| `ELEV S` | Hidden-line elevation | `SLICE NAME y 12` | Section, poche and beyond |
| `ROOFPLAN` | Ridges, hips, valleys from above | `QTO` | Model takeoff table |
| `SUN JUN 21 14 40.7` | Real solar position, shadow study | `MAT ROOF #7a3b2a` | Material per solid / layer / kind |
| `RENDER 1920 [PLACE] [LEVEL]` | High-res PNG; LEVEL keeps verticals vertical | `VIEW SAVE HERO` / `VIEW HERO` | Named cameras, saved with the project |
| `TURNTABLE 8` | One-orbit webm of the model | `VIEWS` | List the saved cameras |
| `WALK 12` | Flythrough of the saved views, to webm | `WALK A C 8` | Same, named stops in order |
| `2D` | Back to plan | `FCF` | Feature control frame |
| `DATUM` | Datum feature | `SF` | Surface finish |
| `JS` | Script sheet (`sd.*` API) | `RUN` | Run a saved script |
| `KEYMAP ACAD` | AutoCAD keys: E erase, M move, U undo, X explode | `KEYMAP SD` | The native map |

A first visit walks the sample cabin through MODEL and ROOF once, skippable and undoable, so the building pipeline introduces itself. The tool rail shows one row at a time behind Draw / Modify / Issue / Build tabs; the tab you leave it on survives reloads, and picking a tool by key or command pulls its row forward. In 3D the Build row is pinned.

**Wall mode** draws two parallel faces + caps. Thickness chip: 4″ / 6″ / 8″. Walls **heal as you draw**: L-corners miter and T-junctions recut automatically. Doors and windows are **dynamic INSERT blocks**: stretch the width grip, tap the diamond to flip swing, type `2'6"` with the door selected. They recut the host wall. **Explode** (`XP`) yields ordinary lines and arcs. Fixtures (stove, bed, …) are the same INSERT type with rotate + flip grips.

**Live rooms** (`ROOMS`): closed wall loops become named rooms with live SF. Turn auto-rooms on and the labels follow as walls move. Text inside a loop names the room.

**Column grid** (`GRID`): tap two corners. Letter bubbles along X, numbers along Y, CENTER linetype. Explode to lines + circles + text.

## Modify

| Key | Command | Key | Command |
|-----|---------|-----|---------|
| `O` | Offset | `X` | Trim |
| `E` | Extend | `B` | Fillet (incl. r=0) |
| `N` | Chamfer | `I` | Mirror |
| `G` | Scale | `W` | Move |
| `U` | Copy | `Y` | Rectangular array |
| `ARP` | Polar array | `J` | Join |
| `XP` | Explode block | `ST` | Stretch |
| `MA` | Match properties | `AA` | Area |
| `LI` | List object | `CLN` | Heal wall joints |
| `OV` | Overkill | `TO` | Quantity takeoff |
| `LAYISO` | Isolate layers | `UNISO` | Unisolate |

Fillet / chamfer / offset / scale accept a typed radius or factor at the command line before the second pick. Live prompt example: `FILLET Specify radius <0'-6">:`.

## Command-line numeric input

While a command is live:

| Typed | Meaning |
|-------|---------|
| `10` | Distance along the rubber-band (feet) |
| `12'6"` | 12 feet 6 inches |
| `@8<45` | Relative polar: 8 ft at 45° |
| `#24,36` | Absolute coordinates |
| `10,20` | Absolute coordinates |

`F3` SNAP · `F8` ORTHO · `F10` POLAR (15°) · `Esc` cancel · `Enter` / `Space` finish polyline, or **repeat last command** when idle.

## Dim styles

Named styles (`ARCH` tick / `ARROW` / `DECIMAL`) with text height, offset, tick vs arrow, precision (½″ / ¼″ / decimal) and layer. Tools: aligned, continue, baseline, **angular** (`DAN`), **radius** (`DRA`), **diameter** (`DDI`).

Linear dims **bind to wall ends** (and to circle radius / diameter) and **follow stretch and move**. Stretch skips associative dim endpoints so the witness stays on the geometry.

Default DXF is **R2000**: native `DIMENSION` objects, not exploded. R12 still explodes to LINE+TEXT (byte-stable for old pipelines).

## Construction documents

Door / window / room **schedules** (`SCH` or Sheet → Place schedules) auto-tag inserts `D01`, `W01` and drop a live `table` entity. Explode a table into lines + text. Export a door takeoff as CSV from the Sheet menu.

**Image underlay** (`IMG` / Trace image): pick a photo, tap two corners. `CAL` then two taps + a typed length scales the raster to a known dimension. Underlays live on the `UNDERLAY` layer (`plot` off so they don't print).

**Stretch** (`ST`): crossing-window the vertices to move, then pick a displacement. Walls, polylines, hatches, ellipses and inserts all stretch. Associative dims stay tied.

**Match properties** (`MA`): tap a source, then tap destinations to copy layer / linetype / lineweight.

**Inquiry:** `AA` area (including hatches and ellipses), `LI` list, `ID` coordinates.

**Revision cloud** (`RC`) and **leader** (`LE`) for review sets. **Ellipse** (`EL`) for round rooms / tubs.

**Clean / heal walls** (`CLN`) miters L-corners onto the centerline intersection and recuts T-junctions.

**Overkill** (`OV`) drops zero-length and duplicate lines without touching walls, inserts, dims, hatches or rooms.

**Quantity takeoff** (`TO`) places a live table: wall LF, door/window counts, room SF.

**Layer isolate** (`LAYISO` / `UNISO`) hides every layer except the selection.

The sample cabin includes live rooms, a 12′ column grid, tagged doors, a door / window / room schedule, associative overall dims, and a dashed centerline.

**SVG** export (`SVG` or Sheet menu) for Illustrator / web. Object snaps include **TAN** from the last point onto a circle.

Layers lock (click the padlock: locked objects can't be selected) and a **P** plot flag (off = skip in PDF / SVG).

## Paper space

One model space + N layouts. Each layout has a sheet (Letter / Tabloid / Arch D / Arch D portrait), plot scale, and viewports that clip + scale model geometry. PDF export plots an **issued sheet**: double border, ISO 128 lineweights (WALLS 0.50 mm, DIMS 0.18 mm), a scale bar, a title block (ISSUED BY / PROJECT / DRAWING TITLE / SCALE / SHEET), and your company copyright. Set the firm name, copyright line and “drawn by” in the Sheet menu: they stamp every page and stay on this device.

**Sheet set** (`SHEETSET` / `SS`, or Sheet → Generate sheets) is the generator that turns one model into a print set:

- **G-001** cover: drawing index plus a **parts schedule** (`MARK` / `QTY` / `DESCRIPTION` / `SIZE` / `MATL` when a material was named) or a room schedule on floor plans. Marks (`P-01`, or the mark on the callout) are assigned here.
- **A-101** overall: the full model, with envelope height and width stamped only if the drawing had no dims of its own
- **A-102…** one sheet per room or labeled station, except that a room sheet whose printed window an earlier sheet at the same scale already shows in full folds into that sheet and lends it its name. That sheet’s spec table lists only the parts in that window. Mark bubbles sit on the view.

**Marks.** An entity can carry `mark` plus `attributes` (`type`, `material`, `size`, `qty`, `label`). AI drafting writes them; `SHEETSET` writes them from callouts; JSON can carry them. Sheet → **Keynote legend** lists what this sheet actually shows. Sheet → **Mark schedule** tabulates `MARK` / `QTY` / `TYPE` / `MATERIAL` / `SIZE`.

`SIZE` is measured from that mark’s geometry: the same bbox path as stretch / `AA` / `LI`. Nine copies of one mark measure **one instance**, not the envelope of all nine. Authored `attributes.size` wins. A constant stamped onto every different part (`X x 14'-0` on the nose, the tank, and the engines) loses to the measurement.

Envelope dims stay on the overall sheet. A dim belongs to a view only when **both origins** sit in that window, so a 230 ft overall does not leak onto A-105: not in the plot, and not in that sheet’s legend or schedule.

Quantities come from marks and `x9`-style labels. Materials stay blank unless named. Export all sheets as one PDF from the Sheet menu. PageUp / PageDown walks the set.

A sheet set is a general arrangement plus a schedule. It is not a manufacturing package.


**Section** (`SE`): two picks draw a cutting plane. Walls and profiles the plane crosses become hatched bars at true thickness. Height is 8'-0" ASSUMED unless a wall carries `attrs.height`: we will not pretend a floor plan knew a story. A new S-A sheet opens on that view.

**Detail** (`DET`): two corners open D-1 as a tighter viewport onto the same model (geometry is not copied) and stamp a bubble on the current sheet.

**GD&T** (`FCF`, `DATUM`, `SF`): feature control frames, datum triangles, surface-finish checks. A frame without a tolerance is refused. Linear dims accept `tolPlus` / `tolMinus` and print ±.

## Kernel, CLI, embed

The editor is the app. The kernel is the product.

```
npx --yes github:matpcul-tech/Sovereign-draft --sample --pdf cabin.pdf
npx sovereign-draft plan.json --pdf plan.pdf
npx sovereign-draft plan.json --dxf plan.dxf --dwg plan.dwg
npx sovereign-draft plan.dxf --sheets --pdf set.pdf --svg set.svg --html set.html
npx sovereign-draft plan.json --html plan.html
npx sovereign-draft plan.json --share
npx sovereign-draft site.json --xref cabin.json --pdf site.pdf
npx sovereign-draft plan.json --units mm --pdf plan.pdf
npx sovereign-draft drawing.dwg --json drawing.json
npx sovereign-draft examples/part.json --dxf part.dxf
```

`examples/cabin.json` is the sample, committed so it diffs in git. CI plots it to PDF on every push.

From any repo:

```yaml
- uses: matpcul-tech/Sovereign-draft/.github/actions/plot@main
  with:
    file: drawings/cabin.json
    pdf: cabin.pdf
```

Embed a drawing in your page (chrome off), or email `--html`: a single file with the SVG, the schedule, and the JSON so it can be opened again. No server.

```html
<iframe src="embed.html?src=plan.json"></iframe>
<!-- or -->
<script type="module" src="/src/embed.js"></script>
<sovereign-draft src="plan.json"></sovereign-draft>
```

`postMessage({ type: 'sovereign-draft', action: 'load', project })` into the iframe. `pdf` / `dxf` / `dwg` / `json` / `sheetset` come back the same way.

## Files

The project JSON is the source of truth: plain objects, diffable in git, next to the repo. DXF, DWG and PDF are exports.

**Open** (`OPEN`, Sheet → Open drawing, or drop a file) replaces the sheet. **Insert DXF** (`DXFIN`) merges into the current drawing. `.json` project files open the same way. **DWG** opens in the browser: misnamed DXF files are read directly; real DWG is parsed via LibreDWG wasm, loaded only when you open a `.dwg` (GPL parser, not bundled). If the wasm is blocked, Save As DXF in the other program and Open here. Paperspace (VIEWPORT, LAYOUT, group 67=1) is kept: it is not dropped on open.

**Units.** World units are decimal feet, Y-up. The writer stamps `$INSUNITS=2`. The reader honors `$INSUNITS` (inches, mm, cm, meters → feet). If the header is missing and coordinates look like millimetres (max > 2000), they are scaled to feet; otherwise feet are assumed. A 36 ft cabin is never auto-scaled.

**In:** LINE, ARC, CIRCLE, ELLIPSE, TEXT, MTEXT (flattened), LWPOLYLINE, POLYLINE, SPLINE (as polyline), SOLID / 3DFACE, INSERT (block geometry), HATCH, XLINE, RAY, DIMENSION (aligned), LEADER, VIEWPORT, LAYOUT.

**Out:** Default **R2000 DXF** (`$ACADVER AC1015`): TABLES (VPORT, LTYPE, LAYER, STYLE, DIMSTYLE, BLOCK_RECORD), `*MODEL_SPACE` / `*PAPER_SPACE`, DIMENSION objects (codes 10/11/13/14/70), LAYOUT + VIEWPORT so paperspace survives. R12 is still available and still explodes inserts, rooms and dims to ordinary geometry.

**DWG** (`DWGOUT`) writes AC1015 this app reopens, with the same R2000 DXF inside and 3DFACE from the extrusion. Autodesk’s native DWG is still proprietary: if their Open refuses the binary, the DXF R2000 is the interchange they document. We do not rename a DXF and call it a DWG.

## One model, whole set

Draw a floor plan. Then:

```
MODEL                  the plan becomes named solids: WALL, DOOR, WINDOW, FLOOR
STACK 3                three storeys, upper windows and doors named per level
ROOF HIP 6             a hip at 6:12 over the massing; L, T and U plans get
                       wing roofs whose CSG union makes the real valleys
DORMER 12 19 6         a gabled dormer seats itself on the slope at that point
DRAWINGS HIP 6 SHEETS  the whole set, one undo step
```

The set: a cut plan per storey (4 ft above each floor, poche hatched, voids respected), a roof plan with ridge, hip and valley lines, four elevations with hidden lines removed and only the openings you would actually see, at their true sills, and a section that shows the cut material **and** everything visible beyond it, tied back to the plan by a tagged section marker. Every view arrives titled and dimensioned, framed on numbered sheets: plans on A-101 up, elevations on A-201 up, sections on A-301, at honest standard architectural scales. `buildAllSheetsPDF` prints the package one page per sheet.

Walls carry their headers over doors and sill walls under windows, so a section through a doorway shows the header, not a void. `QTO` lands a takeoff table: footprint, surface area and volume per solid, totals included, every figure straight from the meshes.

Every generated number is held by a closed-form test. The hidden line pass runs on a gridded depth probe, so a 100-building campus (29k faces) produces its full set in about five seconds (`scripts/drawbench.mjs` reproduces the measurement).

## 3D

`3D` is a modelling view. Drag `BOX` / `CYL` / `SPHERE` / `CONE` on the workplane, or `EXTRUDE` / `REVOLVE` / `LOFT` / `SWEEP` a closed 2D sketch. Pick two solids and `U3D` / `SUB3D`. `STL` opens as welded meshes; `STL` / `OBJ` / GLB out. Sample 3D bracket is in the Sheet menu.

## Street assets

`ASSET` opens a meters space for hard-surface game pieces. It does not use the drawing's feet. `SEDAN`, `SHOP`, and `BIN` are built-in meshes. `LEVEL` lays out one city block (shops, cars, lamps, bins) and `ARTIST` builds one piece. `GLB` downloads the mesh. The artist calls xAI when an xAI key is saved under AI settings; without a key, `LEVEL` opens a built-in sample block. No people.

`VEHICLE` in that space finishes an imported GLB. Import keeps the source bytes unchanged. The panel shows the real triangle, material, and texture counts, the bounds in meters, and geometry warnings (zero area triangles, repeated corners, edges shared by more than two triangles, scale, ground). Gold dots on a built-in sedan are pivot markers. Tap one to read its name. They do not edit the mesh.

`FINISH` in that space opens a GLB picker and a profile for CAR, BUILDING, CHARACTER, or PROP. The type is a guess from proportions and every number can change. Run finish logs scale, ground, weld, wheel islands, and simplify on a copy. It issues READY only when every declared check passes. That is not a gameplay or phone test. CAR targets 4.5 m on Z, a triangle target of 30,000, and a ceiling of 40,000. Only a count over 40,000 fails the budget. The eight installed Street Empire cars measure 28,913 to 31,296 triangles, one material each, none named paint or body. CAR export keeps that one material, the original base color image, and the original UVs. A 1024 px mask is stored on the same material as emissiveTexture with emissiveFactor 0, 0, 0 and extras.kitMask. Street Empire src/kit.js does not read that mask. It does not split paint, glass, trim, or doors. The only geometry split is the four wheels: `body`, `wheel_fl`, `wheel_fr`, `wheel_rl`, `wheel_rr`, all on that same material, with `extras.kitWheel` on the wheel nodes. Draw calls target 5 to 7 exported primitives. More than 8 fails. A file with several materials is NOT READY for CAR export, because this step will not bake a new atlas. `fixtures/vehicle/sedan-review.glb` is one of those files. VEHICLE still has manual Paint, Glass, Trim, and Lights for other work. BUILDING uses a height you type, or 4 m per storey, with a ceiling of 8,000 triangles and 1024 px maps. CHARACTER targets 1.8 m, 15,000 triangles, 1024 px maps, and a T pose. This app does not rig a character. PROP uses a longest side you type, 4,000 triangles, and 512 px maps. File caps (8, 12, 16, and 4 MB) and the 5 percent size band are defaults, not requested limits.

Face tools: tap, add, remove, Grow (connected faces under a crease angle; it also stops at a wheel surface before any part is assigned, at an assigned part, a sampled texture edge, and a UV island edge), Island (the whole connected patch on that mesh). Assign the selection to `door_fl`, `door_fr`, `door_rl`, `door_rr`, or `wheel_fl`, `wheel_fr`, `wheel_rl`, `wheel_rr`. A second row gives those faces their own material: Paint, Glass, Trim, or Lights. Paint faces leave the shared atlas, get a box UV layout, and use material `se_paint` with a plain texture plus a color factor. Glass, trim, lights, and unassigned faces keep their textures. Tint material is separate: it recolors every face that already uses the material you pick, and the panel says so. One material on the whole shell cannot be split by that tint.

Set hinge, then tap a point. Center wheels puts each spin origin on that wheel's bounds center without moving the mesh. The door slider opens left and right outward around the hinge already in the file. Spin and Steer preview motion and are not written into the file. Part buttons show triangles already in the file separately from faces you assign in this session. Apply scale and Sit on ground are explicit. Ground and scale keep the source mesh names, sharing, and compression, and only change the scene root transforms. That is still not a drop-in: the root origin moved. Face, paint, tint, and pivot edits rewrite the file, copy shared meshes, and drop meshopt and WebP, so the file gets larger. Export GLB then writes plain glTF with the edited names. Export ZIP adds `mapping.json`, `validation.txt`, and four PNG review views. Failed checks stay listed. Nothing in the panel is a game ready badge. The tools do not rebuild topology or invent an interior.


The model is touchable, and touch is precise:

- **Click** a solid to select it by name. **Drag** moves it in plan, shift lifts it. The drag infers against the real geometry of every other solid: corners lock corner-to-corner and edge midpoints lock the same way, exactly, with the HUD naming the inference (vertex, midpoint), so a box corner lands on a roof ridge end or an off-grid CSG corner without typing a number. Where no point is near it falls back to face-and-centre alignment and the half-foot grid (alt frees it entirely). The live delta reads out in feet and inches; **type a number, Enter** sets the distance exactly. **Ctrl-drag** commits a copy.
- **R** rotates about the solid's own centre in 15° steps (shift 1°, typed degrees exact).
- **P** is push-pull: grab any planar face and drag it along its own normal. The face's coplanar patch is found through CSG T-junctions, holes ride along, and the edit is exact by construction: volume changes by patch area × distance. A ghost prism previews; typed distance commits.
- **M** measures: two clicks give the true 3D distance with the per-axis breakdown. The same point twice reads zero.
- Every touch is one undo step. Escape cancels a drag without touching the document.

The plan is still the issued print. A floor plan with no solids extrudes to story height and is stamped **ASSUMED** until you set `HEIGHT`. Solids you placed do not carry that stamp.

This is a mesh modeler, not Fusion. Not B-rep, not STEP, not a PE stamp. Faces are triangles; CSG booleans are held to vol(A)+vol(B) = vol(A∪B)+vol(A∩B) in the test suite rather than eyeballed. `scripts/csgbench.mjs` publishes the measured performance ceiling.

**Sun, materials, renders.** `SUN JUN 21 14 40.7` puts the real sun in the sky: azimuth and elevation from the standard declination and hour-angle formulas, held to almanac values in the tests (solstice noon at 40N, due south at solar noon, exactly on the horizon at equinox six o'clock). The model throws true shadows on itself and the ground, which makes the 3D view a shadow study, the thing planning boards ask for. `MAT ROOF #7a3b2a 0.85` paints a solid, its stacked levels, a layer or a kind with PBR colour, roughness and metalness; materials and the sun are document data, saved with the project and one undo away. `RENDER 1920` draws the scene offscreen at print resolution and downloads a PNG; `RENDER 1920 PLACE` sets the rendering beside the drawing as an image entity, the perspective a real set opens with, and it prints: placed renders and IMG underlays enter the document as baseline JPEG and the PDF writer embeds each unique one verbatim as a DCTDecode image object, drawn at true position, size and rotation. DXF keeps an honest dashed frame, since a data URL has no file for an IMAGEDEF to reference. The saved project file always carries every image; the autosave and share link carry what fits (each image up to ~220 KB, ~1.9 MB together, largest dropped first), and a stripped image keeps a labeled frame on the canvas plus a toast saying where its pixels live. This is a raster study renderer, not Cycles: no path tracing, no textures, stated plainly. `VIEW SAVE HERO` names the current 3D camera and stores it in the project file; `VIEW HERO` walks back to it exactly, `VIEWS` lists them. `RENDER 1600 LEVEL` levels the camera and recovers the framing with a film offset, the two point perspective of an architectural rendering where verticals stay vertical. `TURNTABLE 8` records one full orbit of the model to a webm, straight off the canvas. `WALK 12` rides a Catmull-Rom spline through the saved views in order (or `WALK A C 8` through named stops), eased at both ends, and records the flythrough the same way; the spline passes through every saved camera exactly and reproduces a straight dolly exactly, both held in the tests.

Esc once returns to orbit. Esc again returns to plan.

## Sovereign Asset

`/asset.html` is its own app: load any 3D model, see what is wrong with it, finish it, download it. It runs on the device. No file is uploaded.

**Build a car** makes one from nothing. Pick a body (sedan, classic or executive sedan, coupe, wagon, lowrider, minivan, pickup, SUV, van, limo, police, taxi), change its length, width, height, wheels, ride height, windshield lean and squareness, pick paint, wheels, trim and the plate, and download a GLB in meters with the front to +Z. The body is stretched over its lines, the windows, lamps and doors are cut into it with real gaps, and the four wheels are parts of their own on their hubs. No scan and no picture goes in. The code is `src/assetapp/carplan.js` (the measures), `carbuild.js` (the car) and `buildcar.js` (the screen).

It opens GLB and glTF directly, and converts FBX, OBJ (with its MTL and textures), DAE, 3DS, 3MF, USDZ, STL and PLY to GLB on load. A ZIP is opened first and the model inside is read with its textures, whatever folder they are in, so a download can be picked as it came. TGA and BMP textures are read. A model that names a texture file that did not come with it still loads: the texture is left off and named, and nothing is fetched from the network. A file with no mesh in it, an unknown format and a damaged ZIP each get a plain message. On load it reports triangles, size, textures and every defect it found. `Finish` then:

- removes triangles with no area and repeated triangles
- removes small pieces that float free of the model (and leaves them when there are so many they must be intentional)
- turns inside-out shells the right way round, without flipping a hollow inside a closed shell
- closes small holes, or every simple hole when asked
- adds missing normals, and fixes only the normals that are wrong; the model's own normals are kept
- presses crumpled walls flat when Flatten walls is on (Light or Strong; on at Light in the Street Empire building preset): a large area whose triangles all sit close to one plane is moved onto that plane and lit as one face, with a hard edge where it meets anything else. Areas that are nearly flat but curved, and parts with a skeleton or morph targets, are left alone
- takes baked light back out of the color texture when Remove baked light is on (Light or Strong). Light that was painted in shows up as brightness that follows the direction a face points and how high it sits. That is measured across the whole model, one paint color at a time, so a black tire next to a bright door is not mistaken for shadow, and then divided out. The log gives the lit side against the dark side before and after. A texture with none is left byte for byte. A building is left as painted too: it is flat walls facing a few ways, and there a dirtier wall or a darker painted base looks exactly like light. Local painted shadows (a blotch under an arm) are not this and are not touched. Tiling textures are skipped
- gives a building's walls a clean texture of their own when Clean wall texture is on (Auto, Stucco, Block or Brick). A generator shreds every wall across thousands of scraps of one small texture and paints the crumple of its mesh into the color, so up close a wall is smeared and creased. The broad color it painted is good, so that is kept and only the fine detail is replaced. Each large flat upright wall gets one rectangle in a new texture (up to 2048 px), all at one even scale. The old paint is copied across and smoothed until thin lines and creases are gone and only areas of color are left: stains, a darker base course, brick at the corners. A sharp new surface made at the new scale is laid over it, tinted by that color, with a normal and a roughness map to match. Auto reads the old paint: level courses mean block (brick if the wall is red); none means stucco. When a Size is set, courses are laid at their real height (200 mm for block, 75 mm for brick) and the grain at its real scale; with no size the new courses follow the old painted ones. Stucco is kept faint, and fainter still on pale paint, so it never reads as static. The walls become a material named `walls`. Positions are not touched. The patterns are made in code; block and brick look cleaner than a scan would
- uses scanned photographs for those surfaces when a Size is set: stucco, brick and clay roof tile from Poly Haven (block is drawn in code, because its courses read cleaner at street distance than the scan's; the block scan is bundled but not used). The scans are CC0 (in `public/asset-materials/`) and are laid at true scale and tinted to the wall's own paint, with the scan's normal and roughness maps. On a block wall the parts painted brick red get the brick scan. With no Size the true scale is unknown, so the surface is drawn in code as before
- treats smaller solid patches of wall the same way (a brick pier, a band over a shopfront), but not thin trim or the ring of a frame, and not a door leaf (tall, standing on the ground, set back from the wall it is in)
- finds the slopes of a pitched roof and gives them the roof tile. A tiled roof is modeled with every tile raised, so no part of it is flat: each slope is found as the plane most of the upward surface above the walls lies near. Level surface (a flat roof, a slab) is not a slope. Each slope is lit as one plane, with the tiles coming from the normal map; positions stay, so the eaves keep their shape
- keeps what is only painted on a wall: where a wall is far darker than its own usual color (a window, a vent, a door with no step in the mesh) the old paint is left as it was, with a margin for the frame, so it is not smoothed into a blot A solid block of other paint half a meter or more across (a pale window, a brown door) is kept whole the same way, judged against the usual color of its own level so a painted band or grime along the ground is not taken for one, and faded into the new wall at its edge.
- takes each wall whole: a generator leaves a wall in loose sheets that share a plane but not an edge, some lying on each other, and triangles that reach from the wall into a painted window. Left out, they kept the old paint in long diagonal wedges across the new wall and cut windows corner to corner. Every such triangle now joins its wall, a plane of loose sheets with enough solid area is a wall too (the back wall of a porch), and where two sheets lie on each other the one in front shows. When they are level, the paint further from the wall's color shows, so a window beats a plain sheet.
- lights each wall as one plane. A generator's wall is crumpled a little, and in low light every crumple catches the light its own way, so the wall breaks into triangles at dusk. Every corner of a wall now carries the wall's own normal. A wall wound backwards (the back wall of a porch) is found by looking from both sides, and turned to face out.
- evens painted glass. Where a window is only painted on, the grey parts well darker than the wall are glass and are brought to one glass color, so a pane is not cut corner to corner into light and dark. Bars, wooden doors and curtains have color and stay as painted.
- draws a striped shop awning again. A generator's stripes wander and tear, and stripes are the one pattern where that shows at any distance. An awning is found by shape (a flat sloping panel hanging off a wall, below the roofline, with its valance and sides) and by paint (two or three strong, different colors). Its stripes are redrawn straight and even in its own colors, about 0.2 m wide when the building has a Size, with white set between two colors. It becomes material `awning`. A plain awning and a shingle porch roof are left alone.
- reads fine brick. Brick courses are too small to measure in a generator's paint, but mortar lines still make the paint change more going up a wall than along it (stucco measures 0.75 to 1.4 on that scale, brick and block 1.6 to 4.2). Such walls are brick or block, not stucco. The brick scan is laid at 75 mm a course, with its light and dark eased and only a third of its own color, so yellow brick stays yellow.
- finds signs and doors along with the windows. A sign is a wide painted panel up off the ground, proud of the wall or set in a frame, and not a band the whole width of the building. It becomes material `sign_lit`, which glows with its own paint. A door is set back like a window but reaches the ground, or is painted and tall. It becomes material `door`, unchanged in look, so a game can find it
- finds a building's windows when Light the windows is on, and gives the glass its own two materials: `windows_lit` (a warm emissive color) and `windows_dark`. About two windows in three are lit, in a scatter that is always the same for the same building. A generator paints windows into the same shredded texture as the walls, so the texture cannot say what is glass, and picking dark pixels lights up stains instead. The mesh can: a pane is a small flat upright rectangle set back inside a frame. A wall panel is not set back, a sign stands proud, a door reaches the ground or is painted. Panes either side of a mullion are one window, and so are the strips of glass behind a row of bars, crumpled facets included. The glass shares its vertices with the wall, so nothing moves and no seam opens, and it is split off before the triangle target so its edges are held. By day the building looks as it did. A game switches `windows_lit` on at night. Glass that is only painted on a flat wall, with no step in the mesh, is not found The biggest window on the ground floor (the shop window, the front room) is always lit, so no shop reads as shut. Dark glass that has picked up the wall's color is still glass, not a painted door. A pane is whole: every window gets one flat sheet just behind its glass, the full size of the pane, so holes and shards in the glass never show as dark wedges across a lit window; leftover glass facets inside the outline join the pane; and a wall-sized triangle painted as glass that lies across the opening is cut along the outline. A file that was finished before has its window, sign and door parts put back and found again.
- holds color to one shared standard when Hold color to the shared standard is on: no surface darker than 2 percent reflectance or brighter than 82, and no color more vivid than 90 percent. Blacks are eased up, whites eased off, pure primaries eased back, hue kept, and the whole middle of the range is not touched. Every asset finished this way sits in the same range, so one set of game lights treats them alike. A texture already inside the range is left byte for byte
- makes a normal map and a roughness map from the color texture when Make surface maps is on, only for materials that have none. Dark lines read as grooves and are a little rougher. The edge of every UV piece stays flat, so no seam is lit. A normal map the model came with is always kept, and an even color with nothing to read makes no map
- turns, sizes, grounds and centers the model
- reduces triangles to a target, and fails the budget check when the shape would be damaged
- resizes textures, optionally to WebP
- keeps skeletons, animations, materials, morph targets and part pivots

Every finish also reports Color range (darkest, middle and brightest surface, peak vividness, and whether the asset is inside the shared standard; a pass or fail when the standard is on) and Texture detail: texture pixels per meter across most of the surface, and the share of the surface stretched to under half that. Assets that stand next to each other in a game should be close on this number. `minTexelDensity` turns it into a pass or fail.

The verdict is READY or NOT READY. Every check is measured on the finished file after it is read back, including the Khronos glTF validator. A failed check names the one thing that fixes it. The source bytes are never changed.

- makes distance copies when Distance copies (LODs) is set to One or Two. Every mesh over 300 triangles gets a lighter copy at half its triangles, and a second at a fifth, as nodes named `name_LOD0`, `name_LOD1`, `name_LOD2` in the same file, which is the naming Unity builds a LOD Group from. Each copy keeps only the corners it uses, with the same materials and skeleton. A copy that would not come out clearly lighter is not made. The report lists the triangles at each level and the screen height to switch at in Unity: LOD1 under 35 percent, LOD2 under 12 percent, hidden under 2 percent.
- reports memory when loaded: textures unpacked with their mip chain, plus the mesh, before and after.

Presets: Clean up, Game ready, two for phones (Mobile mid: 20,000 triangles and 1024 px; Mobile high: 40,000 and 2048 px; both with two distance copies), 3D print check, three for Unity (building, prop, character: 2048 px textures in PNG or JPEG, color held to the shared standard, surface maps made; the building one also cleans the walls and lights the windows), and four for Street Empire (car, motorcycle, building, character). The Street Empire car preset runs the `FINISH` wheel split and window mask from the section above, then completes the mask so it covers the whole body, and names the file `<slot>@keep.glb` for that game's `kit-inbox`. Slot lengths are sedan 4.9 m, coupe 4.7 m (the 4.6 to 4.8 m coupe, not the muscle length), muscle 4.8 m, suv 4.8 m, van 5.2 m, taxi 4.9 m, police 5.2 m, lowrider 5.4 m, pickup 5.2 m. UV pieces packed closer than 8 px are a note. Edges shared by three faces are a note only when every one of them was already in the source. An edge the cut creates is a failure. After the mask is complete, glass texels already in the mask are painted to one near-black, RGB 24, 24, 25, without moving UVs. Pale windows the mask missed (gray texels above the belt line on a car with a body color) are then marked as glass, and every glass texel gets one dark, slightly blue tone (`glass.js`), so a windshield with a painted reflection no longer comes out white or patchy. It also paints tail lamps red when the generator left them an unlit gray, and leaves lamps that already have a color alone (`lamps.js`). Motorcycles are not given invented glass by that pale-window step.

Touch up: after a car finish, tools appear under the 3D view for what no rule can find. Pick Glass, Paint, Chrome or Trim and drag on the car to mark that area in the mask; pick Clean and tap a speck to give it the color around it. The brush is a ball on the car, not a circle on the texture, so it does not spill onto parts that only sit next to the spot in the atlas, and with Similar colors only it keeps to the color first touched. Show areas tints the mask, the swatches preview the car repainted the way a game would, Undo steps back a stroke, and the download carries the edits. `node scripts/asset-touch.mjs finished-car.glb` drives it in a real browser.

Street Empire motorcycle (`se-motorcycle`, `finishMotorcycle`) is a separate preset. It does not borrow the four-wheel car path. The contract:

- Nodes `body`, `wheel_f`, `wheel_r`. Each wheel has `extras.kitWheel` true and its pivot at that wheel's center.
- One material, named `atlas`. Never `paint` or `body`. Metallic factor 0. The original albedo and UVs are kept.
- 1024 px base texture. A 1024 px kit mask on `emissiveTexture`, factor 0, 0, 0, `extras.kitMask` true. R is glass, G is paint, B is chrome and lamps.
- +Y up, +Z forward, ground at Y = 0. Length 2.2 m, inside the 2.1 to 2.3 m band. About 30,000 triangles, ceiling 40,000.
- Wheels are taken only from islands that are already separate tires. If a bike's wheels cannot be separated that way, the finish fails and says no wheel was invented. It does not cut a wheel out of a solid frame.

Slots are cruiser, dirt, and sport. All three use 2.2 m. A finished car or bike that already has its wheels and a mask is repaired in place: no second split, parts and pivots stay.

Code is in `src/assetapp/`. `engine.js` is bytes in, bytes out, and runs the same in the browser, a worker and Node. `surface.js` is the pixel and light math. `windows.js` finds window glass, signs and doors. `walls.js` retextures walls and roofs. `materials.js` loads the scanned surfaces. Tests: `tests/assetapp-engine.test.js`, `tests/assetapp-surface.test.js`, `tests/assetapp-windows.test.js`, `tests/assetapp-walls.test.js`, `tests/assetapp-car.test.js`, `tests/assetapp-street.test.js`. Browser check: `npm run asset:browser` against `vite preview`.

Not done here: unwrapping UVs, rigging, retexturing, Draco-compressed input, and sending the file to a game repo from the app.

### Openings redrawn by hand

Some openings are past finding. A window that is only torn paint, a door with a sheet of wall across it, a sign board with nothing on it: nothing in the mesh says what was meant, so running the file again finds the same nothing. For those, a plan says what goes where, and the file is worked on after it is finished:

```
node scripts/asset-redraw.mjs finished.glb plan.json out.glb
```

```json
{ "openings": [
  { "kind": "sign",   "face": "+z", "at": 2.249, "span": [-2.23, 2.13], "y": [3.22, 3.86], "text": "PAWN * LOANS * GOLD" },
  { "kind": "window", "face": "+z", "at": 3.815, "span": [-2.45, -1.23], "y": [0.97, 2.03], "lit": true },
  { "kind": "door",   "face": "+z", "at": 2.46,  "span": [0.17, 1.31],  "y": [0.12, 2.13] },
  { "kind": "wall",   "face": "+z", "at": 3.815, "span": [-2.62, -1.06], "y": [0.03, 0.99] }
] }
```

`face` is the way the wall faces (`+z`, `-z`, `+x`, `-x`), `at` is where the wall stands on that axis (left out, the wall under the rectangle is found), `span` is the stretch along the wall and `y` is bottom and top, all in meters in the finished file. Each kind takes the wall out of its rectangle and puts its own piece there:

- `window`: one whole pane (`windows_lit`, or `windows_dark` with `"lit": false`) behind a frame, a sill and sash bars that are real pieces standing off the wall (material `trim`)
- `door`: a paneled wooden leaf painted here (material `door`) in a frame. A door found before goes back to plain paint
- `sign`: a board lettered in block capitals that glows with its own paint (material `sign_lit`). `*` is a bullet between words. A sign found before goes back to plain paint
- `wall`: a clean patch of the wall's own paint, copied from the cleanest stretch of that wall, shifted to the tone round the patch and faded into it at the edge, painted into a free corner of the wall's own texture, color and surface maps alike
- `cut`: the wall is only taken away (a wedge of wall across an open porch)
- `clear`: loose triangles lying flat on the wall in old paint are taken off it, so no streak of old paint crosses a clean wall

A window or a door also empties its opening first: whatever the generator left wholly inside the rectangle, from 0.4 m behind the wall to 0.25 m in front of it (torn glass, bent bars, shutters), is taken out. `"clear": 0` on the opening keeps it. `"bars": true` on a window puts straight iron bars on two rails in front of it (material `bars`).

`"rooms": true` in a plan (with openings or alone) gives every pane in the file a room. Each window's glass, sashes together, becomes one clean rectangle painted from a small sheet of windows drawn here: curtains drawn back with a lamp behind, a blind half down, a sheer curtain, a closed blind, two shopfronts with shelves, frosted door glass, small pebbled glass. A big pane near the ground is a shopfront; the rest are picked by where the pane sits, so a file always comes out the same. By day a pane is dark glass with the sky in it and the blind seen through it. `windows_lit` carries the night sheet as its emission at full strength, for the game's clock to scale; `windows_dark` carries the day sheet only.

The written file gets the same checks a finished file gets, measured on its own bytes, and a `verdict.json` beside it. The plans for the two Street Empire buildings done this way are in `examples/asset-plans/`. This is not in the app's screen yet: it runs from the command line.

## AI drafting

Grok drafts in this app: tap AI, describe the building or part, no key. Optional Anthropic key in settings is a fallback only. **Adds only**: undo drops a pass. Sheet-context mode reads existing walls and appends. Invalid JSON is retried once, then toasted. Never deletes user entities.

The model is asked for a constrained schema (not leftover raw lines): walls, openings, fixtures, rooms, dims, profiles, centerlines, callouts, GD&T frames, cutting planes. `drawingType` (`plan` / `elevation` / `section` / `part` / `diagram`) gates what is legal: a rocket does not get door swings; a floor plan does not get a nose cone.

Mark repeated parts (`"mark":"M1D"`, `"attrs":{"qty":9,"size":"…","material":"…"}`) so they schedule. Include material only when the user named one. A drawing with no dimensions cannot be built from: the model is told to emit overall height, width, and stations. A feature control frame without a tolerance is dropped.

The app snaps to a 6″ grid, fillets wall corners, hatches rooms, and places overall + room dimensions.

## Status & properties

Status bar: X, Y, last length, last angle, SNAP / ORTHO / POLAR / WALL. Context chips **LT**, **LW**, **DIM**, and **DXF** (R2000 / R12) cycle current linetype, millimetre lineweight, dim style, and DXF version: they also apply to the selection. Properties (the sheet button): edit layer, linetype, lineweight, dim style; length and area are read-only. Command history in the Sheet menu. Draw vs Modify are two independently swipeable rows so the toolstrip stays usable on a phone.

**Hatch (`K`):** tap a closed polyline or tap *inside* a closed shape / circle. Tap an existing hatch to cycle ANSI31 → ANSI32 → NET → SOLID. Or draw a boundary and Close.

## Dynamic blocks

Doors, windows and symbols are live `insert` entities (no frozen `g` group). Grips:

| Grip | Shape | Action |
|------|-------|--------|
| Move | square | Slide along the host wall, or free-move a fixture |
| Stretch | circle | Door leaf / window width (snaps to 1″) |
| Flip | diamond | Door swing L↔R, or mirror a fixture |
| Rotate | circle (red) | Fixture / user-block angle |

Type a length (`3`, `2'6"`) with a door or window selected to set width. Properties sheet also edits width and swing. Copy of a hosted insert detaches it (does not punch a second opening). PDF and R12 DXF expand inserts to ordinary geometry. R2000 writes DIMENSION and paperspace; inserts still explode.

## Privacy

Autosave to `localStorage`. No account, no backend. Grok drafting uses the app owner's xAI key on the server. The only optional browser network call is `api.anthropic.com` with your key.

## Status

**v1.8.0**: Issued 2D, touchable 3D, one plan becomes a documented building.

Shipped: kernel + CLI + embed, honest AI, Grok drafting with no key, R2000 DXF AutoCAD Open path (island hatches round-trip both ways), DWG this app reopens, paperspace kept on open, associative dims that follow a stretch, issued 24×36 PDF with ISO lineweights and embedded fonts, cutting-plane sections, isolated details, feature control frames, ± tolerances. Mesh 3D on an exact CSG kernel: primitives, extrude / revolve / loft / sweep, push-pull face editing, edit mode (E, Tab, or the EDIT button on the 3D rail, then grab any vertex, edge or face of a solid and drag it, snapped and typed), precision touch (vertex and midpoint inference snapping, typed distances, rotate, copy), measure, STL both ways, OBJ/glTF out. The building pipeline: MODEL, STACK, wing roofs with valleys, dormers, per-storey plans, roof plan, hidden-line elevations, sections that see beyond the cut, DRAWINGS SHEETS, QTO. The archviz layer: almanac-tested SUN with true shadows, MAT materials, RENDER to print-resolution PNG or placed on the drawing, saved named cameras, two-point perspective, TURNTABLE orbit video, WALK flythroughs along a spline of saved views. Starters: cabin, plate, GA, 3D bracket.

Three layers of proof, all in the repo: unit tests against closed forms (`npm test`), a headless smoke check that the built app paints (`npm run smoke` equivalent via `scripts/smoke.mjs`), and a full acceptance run that drives every feature in one continuous session with real pointer events (`npm run accept`). Performance claims are reproducible: `scripts/csgbench.mjs` and `scripts/drawbench.mjs`.
- `npm run job`: the one real job, timed. Walls, openings, rooms, MODEL, ROOF, DORMER, DRAWINGS, Export PDF, driven through the built app by pointer, chip and menu the way a person does it. Any step that changes nothing and says nothing fails the run.

Still ahead: ODA-grade DWG that every AutoCAD build opens without Recover, B-rep solids, a hosted share link (maybe), inference-grade 3D snapping. Collaboration only after the kernel is something you can import: it already is.

```
npm test
node bin/sovereign-draft.js --sample --pdf cabin.pdf
node bin/sovereign-draft.js examples/part.json --dxf part.dxf
node bin/sovereign-draft.js examples/ga.json --pdf ga.pdf
```

## Development

```
npm test          # vitest (geometry, modify, dxf, pdf, AI schema, sheet sets, 3D kernel)
npm run dev       # Vite, browser CAD
npm run build     # static PWA + embed.html
npm run accept    # the whole program in one pass, against the built app
npm run examples  # rewrite examples/*.json from the kernel
node scripts/smoke.mjs      # the built app loads, paints, no page errors
node scripts/csgbench.mjs   # CSG boolean performance, verified against closed forms
node scripts/drawbench.mjs  # DRAWINGS at campus scale
node bin/sovereign-draft.js --sample --pdf cabin.pdf
```

`src/api.js` is the kernel. No DOM. `src/core` is plain JS. That is the split.

## License

MIT. Use it, sell prints you drew, ship it in your repo. Do not pretend it is a PE stamp.
