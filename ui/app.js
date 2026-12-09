const $ = s => document.querySelector(s);
const LABELS = window.CLASSES;
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];
let modelA = null, sessionB = null;

// =====================================================================
// Modelle (auch von evaluate.html genutzt)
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

// =====================================================================
// Bausteine
// =====================================================================
const binSVG = color => `<svg viewBox="0 0 64 72" aria-hidden="true"><rect x="24" y="2" width="16" height="7" rx="3" fill="none" stroke="${color}" stroke-width="3"/><rect x="5" y="9" width="54" height="10" rx="3" fill="${color}"/><path d="M10 21h44l-4 45a5 5 0 0 1-5 4H19a5 5 0 0 1-5-4z" fill="${color}"/><path d="M24 30v30M32 30v30M40 30v30" stroke="#000" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/></svg>`;
const sureWord = p => p >= .85 ? "sicher" : p >= .6 ? "ziemlich sicher" : "unsicher";
const pct = p => Math.round(p * 100) + " %";
const binOf = label => BIN_TYPES[BINS[label].type];

// =====================================================================
// Scannen
// =====================================================================
let stream = null, runId = 0;
function setStage(el) { const s = $("#stage"); s.querySelectorAll("img,video,canvas,.ph").forEach(x => x.remove()); s.prepend(el); }

async function classify(src) {
  const c = toCanvas(src); stopCamera(); setStage(c);
  $("#stage").classList.add("working");
  const run = ++runId, [a, b] = await Promise.all([predictA(c), predictB(c)]);
  if (run !== runId) return; // inzwischen neues Foto
  $("#stage").classList.remove("working"); renderResult(a, b);
  navigator.vibrate?.(20);
  if (matchMedia("(max-width:860px)").matches) $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
}

// Hauptantwort = Mittelwert beider Modelle. Im Test war das über beide Testsätze am stabilsten
// (A allein 84 / 93 %, B allein 95 / 61 %, Mittelwert 95 / 94 %).
function renderResult(a, b) {
  const all = combine(a, b);
  if (!all) { $("#result").innerHTML = '<p class="warn">Die Erkennung konnte nicht geladen werden. Lade die Seite neu.</p>'; return; }
  const top = all[0], item = BINS[top.label], bin = BIN_TYPES[item.type];
  const disagree = a && b && BINS[a[0].label].type !== BINS[b[0].label].type; // a === undefined: A rechnet noch
  const runner = all[1], sameBin = BINS[runner.label].type === item.type; // zweite Klasse: gleiche Tonne oder nicht?
  const zweifel = top.p < .6 && !sameBin;
  const warn = disagree
    ? `Die Modelle sind sich nicht einig: A sagt <b>${binOf(a[0].label).label}</b>, B sagt <b>${binOf(b[0].label).label}</b>.`
    : top.p < .6 ? (sameBin
        ? `Nicht sicher, aber ${item.name} und ${BINS[runner.label].name} gehören beide in die ${bin.label}.`
        : `Nicht sicher. Es könnte auch <b>${binOf(runner.label).label}</b> sein.`) : "";
  const row = (name, p) => p === undefined ? `<tr><td>${name}</td><td>wird berechnet …</td><td></td></tr>`
    : !p ? `<tr><td>${name}</td><td>nicht verfügbar</td><td></td></tr>`
    : `<tr${disagree ? ' class="diff"' : ""}><td>${name}</td><td>${BINS[p[0].label].name}<small>${binOf(p[0].label).label}</small></td><td>${pct(p[0].p)}</td></tr>`;
  $("#result").innerHTML = `
    <div class="answer-card" style="--c:${bin.color}"><div class="answer">${binSVG(bin.color)}
      <div><div class="pre">${bin.prep}</div><div class="bin">${bin.label}</div><div class="alt">${bin.alt}</div></div></div>
    <dl class="facts"><dt>Erkannt</dt><dd>${item.name}</dd>
      <dt>Sicherheit</dt><dd>${pct(top.p)}, ${sureWord(top.p)}<div class="meter"><i style="width:${top.p * 100}%"></i></div></dd></dl></div>
    ${warn ? `<p class="warn">${warn}${zweifel ? " Im Zweifel: Restmüll." : ""}</p>` : ""}
    <p class="tip">${item.tip}</p>
    <div class="models"><h3>Einzelergebnisse</h3>
      <table>${row("Modell A", a)}${row("Modell B", b)}</table>
      <details class="more"><summary>Alle Werte</summary>
        <table class="probs"><tr><th>Klasse</th><th>A</th><th>B</th></tr>
        ${LABELS.map(l => { const f = p => p ? Math.round(p.find(x => x.label === l).p * 100) + " %" : "–";
          return `<tr><td>${BINS[l].name}</td><td>${f(a)}</td><td>${f(b)}</td></tr>`; }).join("")}</table></details></div>`;
}

async function startCamera() {
  if (stream) return classify($("#stage video"));
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    const v = document.createElement("video"); v.srcObject = stream; v.playsInline = true; v.muted = true; await v.play();
    setStage(v); $("#stage").classList.add("live"); $("#shutter span").textContent = "Foto aufnehmen";
  } catch (e) { $("#status").textContent = "Kein Zugriff auf die Kamera. Wähle stattdessen ein Bild."; }
}
function stopCamera() {
  stream?.getTracks().forEach(t => t.stop()); stream = null;
  $("#stage")?.classList.remove("live"); const s = $("#shutter span"); if (s) s.textContent = "Kamera öffnen";
}
function fromFile(f) { if (!f || !f.type.startsWith("image/")) return; const i = new Image(); i.onload = () => classify(i); i.src = URL.createObjectURL(f); }
function loadSample(p) { const i = new Image(); i.onload = () => classify(i); i.src = "data/test/" + p; }

// =====================================================================
// Quiz (Testbilder, die nicht im Training waren)
// =====================================================================
let TEST = [];
const quiz = { i: 0, right: 0, total: 0, streak: 0, done: false };
function renderBinButtons() {
  $("#binpick").innerHTML = Object.entries(BIN_TYPES).map(([k, b]) =>
    `<button class="binbtn" data-bin="${k}" style="--c:${b.color}">${binSVG(b.color)}<span><b>${b.label}</b></span></button>`).join("");
  $("#binpick").querySelectorAll("button").forEach(btn => btn.onclick = () => answer(btn.dataset.bin));
}
function nextQuestion() {
  if (!TEST.length) return;
  quiz.i = Math.floor(Math.random() * TEST.length); quiz.done = false;
  const img = $("#qimg img"); img.src = "data/test/" + TEST[quiz.i]; img.alt = "Müllstück";
  $("#feedback").textContent = ""; $("#next").hidden = true;
  $("#binpick").querySelectorAll("button").forEach(b => { b.disabled = false; b.className = "binbtn"; });
}
async function answer(choice) {
  if (quiz.done) return; quiz.done = true;
  const cls = TEST[quiz.i].split("/")[0], correct = BINS[cls].type, ok = choice === correct;
  quiz.total++; if (ok) { quiz.right++; quiz.streak++; } else quiz.streak = 0;
  $("#binpick").querySelectorAll("button").forEach(b => { b.disabled = true; if (b.dataset.bin === correct) b.classList.add("right"); else if (b.dataset.bin === choice) b.classList.add("wrong"); });
  $("#score").textContent = `${quiz.right} von ${quiz.total} richtig` + (quiz.streak > 1 ? ` · ${quiz.streak} in Folge` : "");
  $("#feedback").innerHTML = (ok ? "<b>Richtig.</b> " : `<b>Falsch.</b> Das gehört in: ${BIN_TYPES[correct].label}. `) + BINS[cls].tip + '<span class="ai"></span>';
  $("#next").hidden = false; $("#next").focus({ preventScroll: true });
  const c = toCanvas($("#qimg img")), [a, b] = await Promise.all([predictA(c), predictB(c)]);
  const say = (n, p) => p ? `${n}: ${binOf(p[0].label).label} (${BINS[p[0].label].type === correct ? "richtig" : "falsch"})` : `${n}: –`;
  const ai = $("#feedback .ai"); if (ai) ai.textContent = "Modelle: " + say("A", a) + ", " + say("B", b);
}

// =====================================================================
// Tonnen
// =====================================================================
function renderGuide() {
  $("#binrow").innerHTML = Object.values(BIN_TYPES).map(b => `<a class="binchip" href="#guide" style="--c:${b.color}">${binSVG(b.color)}<span><b>${b.label}</b><small>${b.alt}</small></span></a>`).join("");
  $("#guidegrid").innerHTML = Object.values(BIN_TYPES).map(b => `
    <div class="grow-row" style="--c:${b.color}"><div class="name">${binSVG(b.color)}<div><h3 style="margin:0">${b.label}</h3><small>${b.alt}</small></div></div>
      <div><h4>Gehört rein</h4><ul>${b.yes.map(x => `<li>${x}</li>`).join("")}</ul></div>
      <div class="no"><h4>Gehört nicht rein</h4><ul>${b.no.map(x => `<li>${x}</li>`).join("")}</ul></div></div>`).join("");
}

// =====================================================================
// Navigation
// =====================================================================
function route() {
  const h = (location.hash || "#scan").slice(1), v = ["scan", "quiz", "guide", "info"].includes(h) ? h : "scan";
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === v));
  document.querySelectorAll("[data-tab]").forEach(a => a.dataset.tab === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
  if (v !== "scan") stopCamera();
  if (v === "quiz" && !$("#qimg img").getAttribute("src")) nextQuestion();
}

window.addEventListener("DOMContentLoaded", async () => {
  if (!$("#app")) return; // evaluate.html nutzt nur die Modellfunktionen
  window.addEventListener("hashchange", route);
  $("#shutter").onclick = startCamera;
  $("#file").onchange = e => fromFile(e.target.files[0]);
  const st = $("#stage");
  st.ondragover = e => { e.preventDefault(); st.classList.add("drag"); };
  st.ondragleave = () => st.classList.remove("drag");
  st.ondrop = e => { e.preventDefault(); st.classList.remove("drag"); fromFile(e.dataTransfer.files[0]); };
  window.addEventListener("paste", e => { const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith("image/")); if (it) fromFile(it.getAsFile()); });
  $("#next").onclick = nextQuestion;
  renderBinButtons(); renderGuide();
  try { TEST = await (await fetch("data/test/index.json")).json(); } catch (e) { TEST = []; }
  $("#samples").innerHTML = TEST.slice(0, 12).map(p => `<button type="button" data-p="${p}" aria-label="Beispielbild ${BINS[p.split("/")[0]].name}"><img src="data/test/${p}" alt="" loading="lazy"></button>`).join("");
  $("#samples").querySelectorAll("button").forEach(b => b.onclick = () => loadSample(b.dataset.p));
  route();
  const [oa, ob] = await Promise.all([loadA(), loadB()]);
  if (!oa || !ob) $("#status").textContent = !oa && !ob ? "Die Erkennung konnte nicht geladen werden." : `Modell ${oa ? "B" : "A"} fehlt, es wird nur Modell ${oa ? "A" : "B"} genutzt.`;
  const test = new URLSearchParams(location.search).get("img"); // Testhilfe: ?img=plastic/plastic131.jpg
  if (test) loadSample(test.replace(/^data\/test\//, ""));
});
