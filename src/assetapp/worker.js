// Runs the heavy work off the page, so the screen stays live on a phone.
import { finishModel, inspectModel } from "./engine.js";
import { finishCar, finishMotorcycle } from "./car.js";
import { browserCodec } from "./codec.js";
import { browserMaterials } from "./materials.js";
import { validate } from "./validate.js";
import { buildCar } from "./carbuild.js";

self.onmessage = async (event) => {
  const { id, kind, bytes, options, name, choice } = event.data;
  const env = { codec: browserCodec, materials: browserMaterials(browserCodec, import.meta.env.BASE_URL), validate, onProgress: (label, fraction) => self.postMessage({ id, progress: { label, fraction } }) };
  try {
    let result;
    if (kind === "buildcar") { const { plan, ...car } = buildCar(choice); result = car; }
    else if (kind === "inspect") result = await inspectModel(bytes);
    else if (kind === "car") result = await finishCar(bytes, name, options, env);
    else if (kind === "motorcycle") result = await finishMotorcycle(bytes, name, options, env);
    else result = await finishModel(bytes, options, env);
    self.postMessage({ id, ok: true, result });
  } catch (error) {
    self.postMessage({ id, ok: false, error: String(error && error.message || error) });
  }
};
