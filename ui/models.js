const LABELS = window.CLASSES;
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];
let modelA = null, sessionB = null;

// =====================================================================
// Gemeinsame Bilderkennung für Scanner, Quiz und Modell-Labor
// =====================================================================
async function loadA() {
  try { modelA = await tmImage.load("models/a/model.json", "models/a/metadata.json"); return true; }
  catch (e) { console.warn("Modell A fehlt", e); return false; }
}
async function loadB() {
  try {
    ort.env.wasm.wasmPaths = "vendor/";
    ort.env.wasm.numThreads = 1; // kein COOP/COEP nötig
    sessionB = await ort.InferenceSession.create("models/b/model.onnx", { executionProviders: ["wasm"] });
    return true;
  } catch (e) { console.error(e); return false; }
}
async function predictA(canvas) {
  if (!modelA) return null;
  const p = await modelA.predict(canvas); // schneidet intern mittig quadratisch zu (wie im Training)
  return p.map(x => ({ label: x.className, p: x.probability })).sort((a, b) => b.p - a.p);
}
async function predictB(canvas) {
  if (!sessionB) return null;
  const c = document.createElement("canvas"); c.width = c.height = 224;
  const ctx = c.getContext("2d"); ctx.drawImage(canvas, 0, 0, 224, 224); // direkt 224x224, ohne Crop (wie Modellkarte)
  const d = ctx.getImageData(0, 0, 224, 224).data, n = 224 * 224, x = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let ch = 0; ch < 3; ch++) x[ch * n + i] = (d[i * 4 + ch] / 255 - MEAN[ch]) / STD[ch];
  const out = await sessionB.run({ [sessionB.inputNames[0]]: new ort.Tensor("float32", x, [1, 3, 224, 224]) });
  const logits = Array.from(out[sessionB.outputNames[0]].data), m = Math.max(...logits);
  const e = logits.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b);
  return e.map((v, i) => ({ label: LABELS[i], p: v / s })).sort((a, b) => b.p - a.p);
}
function toCanvas(src) {
  const c = document.createElement("canvas");
  c.width = src.videoWidth || src.naturalWidth || src.width; c.height = src.videoHeight || src.naturalHeight || src.height;
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); return c;
}
// Gemeinsames Ergebnis: Mittelwert beider Modelle; fehlt eines, zählt das andere.
function combine(a, b) {
  const list = [a, b].filter(Boolean); if (!list.length) return null;
  return LABELS.map(l => ({ label: l, p: list.reduce((s, x) => s + (x.find(y => y.label === l)?.p || 0), 0) / list.length })).sort((x, y) => y.p - x.p);
}
