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

const binSVG = color => `<svg viewBox="0 0 64 72" aria-hidden="true"><rect x="24" y="2" width="16" height="7" rx="3" fill="none" stroke="${color}" stroke-width="3"/><rect x="5" y="9" width="54" height="10" rx="3" fill="${color}"/><path d="M10 21h44l-4 45a5 5 0 0 1-5 4H19a5 5 0 0 1-5-4z" fill="${color}"/><path d="M24 30v30M32 30v30M40 30v30" stroke="#000" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/></svg>`;
const binIcon = color => `<span class="bin-icon">${binSVG(color)}</span>`;
const pct = p => new Intl.NumberFormat("de-DE", { style: "percent", maximumFractionDigits: 0 }).format(p);
const binOf = label => BIN_TYPES[BINS[label].type];
const icon = name => `<svg class="i" aria-hidden="true"><use href="#icon-${name}"/></svg>`;

async function predictBoth(canvas) {
  const settled = await Promise.allSettled([predictA(canvas), predictB(canvas)]);
  return settled.map((entry, i) => {
    if (entry.status === "fulfilled") return entry.value;
    console.warn(`Modell ${i === 0 ? "A" : "B"} konnte das Bild nicht auswerten`, entry.reason);
    return null;
  });
}

// Scanner
let stream = null;
let scanId = 0;
let cameraRequest = 0;
let modelsReady;
let emptyResult;

function setStage(media, mode) {
  const stage = $("#stage");
  stage.querySelector("canvas, video")?.remove();
  stage.querySelector(".ph").hidden = Boolean(media);
  if (media) stage.prepend(media);
  stage.classList.toggle("has-image", mode === "Foto ausgewählt");
  $("#capture-mode").textContent = mode;
}

function stopCamera() {
  cameraRequest++;
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
  if ($("#stage video")) setStage(null, "Foto-Scanner");
  $("#shutter").disabled = false;
  $("#shutter span").textContent = "Kamera öffnen";
}

function markSample(path) {
  $("#samples").querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.path === path));
  });
}

async function classify(src, id) {
  const canvas = toCanvas(src);
  stopCamera();
  setStage(canvas, "Foto ausgewählt");
  $("#stage").classList.add("working");
  $("#result").innerHTML = `<div class="empty"><span class="result-mark">${icon("model")}</span><h3>Bild wird ausgewertet …</h3><p>Die Modelle suchen die passende Tonne.</p></div>`;
  const [loadedA, loadedB] = await modelsReady;
  if (id !== scanId) return;
  const [a, b] = await predictBoth(canvas);
  if (id !== scanId) return;
  $("#stage").classList.remove("working");
  renderResult(a, b, loadedA || loadedB);
  if (activeView === "scan" && matchMedia("(max-width: 760px)").matches) {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("#result").scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "nearest" });
  }
}

function renderResult(a, b, modelLoaded) {
  const all = combine(a, b);
  if (!all) {
    const message = modelLoaded ? "Das Bild konnte nicht ausgewertet werden. Versuche es mit einem anderen Foto." : "Die Modelle konnten nicht geladen werden. Lade die Seite neu.";
    $("#result").innerHTML = `<p class="warn">${message}</p>`;
    return;
  }
  const top = all[0];
  const item = BINS[top.label];
  const bin = BIN_TYPES[item.type];
  const disagree = a && b && binOf(a[0].label) !== binOf(b[0].label);
  const second = all.find(entry => binOf(entry.label) !== bin);
  const warning = disagree
    ? `Die Modelle sind sich nicht einig. A empfiehlt <b>${binOf(a[0].label).label}</b>, B <b>${binOf(b[0].label).label}</b>.`
    : top.p < .6 ? `Das Ergebnis ist unsicher. Es könnte auch <b>${binOf(second.label).label}</b> sein.` : "";
  const row = (name, prediction) => !prediction
    ? `<tr><th scope="row">${name}</th><td colspan="2">Nicht verfügbar</td></tr>`
    : `<tr><th scope="row">${name}</th><td>${BINS[prediction[0].label].name}<small>${binOf(prediction[0].label).label}</small></td><td>${pct(prediction[0].p)}</td></tr>`;
  const labelScore = (prediction, label) => prediction ? pct(prediction.find(entry => entry.label === label).p) : "–";
  $("#result").innerHTML = `
    <div class="answer-card" style="--c:${bin.color}">
      <div class="answer">${binSVG(bin.color)}
        <div><div class="pre">${bin.prep}</div><h3 class="bin">${bin.label}</h3><div class="alt">${bin.alt}</div></div>
      </div>
      <dl class="facts">
        <dt>Erkannt</dt><dd>${item.name}</dd>
        <dt>Modellwert</dt><dd>${pct(top.p)}<div class="meter" aria-hidden="true"><i style="width:${top.p * 100}%"></i></div></dd>
      </dl>
    </div>
    ${warning ? `<p class="warn">${warning} Im Zweifel hilft dein Abfallkalender.</p>` : ""}
    <p class="tip">${item.tip}</p>
    <div class="models">
      <h3>Einzelergebnisse</h3>
      <table>${row("Modell A", a)}${row("Modell B", b)}</table>
      <details class="more"><summary>Alle Modellwerte</summary>
        <table class="probs"><tr><th scope="col">Klasse</th><th scope="col">A</th><th scope="col">B</th></tr>
        ${LABELS.map(label => `<tr><td>${BINS[label].name}</td><td>${labelScore(a, label)}</td><td>${labelScore(b, label)}</td></tr>`).join("")}</table>
      </details>
    </div>`;
}

async function startCamera() {
  if (stream) {
    const video = $("#stage video");
    if (video?.videoWidth) await classify(video, ++scanId);
    return;
  }
  const request = ++cameraRequest;
  $("#shutter").disabled = true;
  $("#status").textContent = "";
  let camera;
  try {
    camera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    if (request !== cameraRequest) return;
    const video = document.createElement("video");
    video.srcObject = camera;
    video.playsInline = true;
    video.muted = true;
    await video.play();
    if (request !== cameraRequest) return;
    scanId++;
    stream = camera;
    setStage(video, "Live-Kamera");
    $("#stage").classList.remove("working");
    markSample();
    $("#result").innerHTML = emptyResult;
    $("#shutter span").textContent = "Foto aufnehmen";
  } catch (error) {
    if (request === cameraRequest) $("#status").textContent = "Kein Zugriff auf die Kamera. Wähle stattdessen ein Bild.";
  } finally {
    if (camera !== stream) camera?.getTracks().forEach(track => track.stop());
    if (request === cameraRequest) $("#shutter").disabled = false;
  }
}

async function loadScanImage(src, sample) {
  // Let the current result finish until a replacement has actually decoded.
  const request = ++imageRequest;
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
  } catch (error) {
    if (request === imageRequest) $("#status").textContent = "Das Bild konnte nicht geöffnet werden. Wähle eine andere Datei.";
    return;
  }
  if (request !== imageRequest || activeView !== "scan") return;
  $("#status").textContent = "";
  markSample(sample);
  await classify(image, ++scanId);
}

let imageRequest = 0;
async function fromFile(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith("image/")) {
    imageRequest++;
    $("#status").textContent = "Wähle eine Bilddatei, zum Beispiel JPG oder PNG.";
    return;
  }
  const url = URL.createObjectURL(file);
  try { await loadScanImage(url); }
  finally { URL.revokeObjectURL(url); }
}

let testImages = [];
function renderSamples() {
  const examples = LABELS.map(label => testImages.find(path => path.startsWith(`${label}/`))).filter(Boolean);
  $("#examples").hidden = !examples.length;
  $("#samples").innerHTML = examples.map(path => {
    const item = BINS[path.split("/")[0]];
    return `<button type="button" data-path="${path}" aria-label="Beispielbild ${item.name}" aria-pressed="false"><img src="data/test/${path}" alt=""></button>`;
  }).join("");
  $("#samples").querySelectorAll("button").forEach(button => {
    button.onclick = () => loadScanImage(`data/test/${button.dataset.path}`, button.dataset.path);
  });
}

// Quiz
const quiz = { path: null, round: 0, right: 0, total: 0, streak: 0 };
const binButtons = () => $("#binpick").querySelectorAll("button");
function renderBinButtons() {
  $("#binpick").innerHTML = Object.entries(BIN_TYPES).map(([key, bin]) =>
    `<button class="binbtn" type="button" data-bin="${key}" style="--c:${bin.color}" disabled>${binIcon(bin.color)}<b>${bin.label}</b></button>`).join("");
  binButtons().forEach(button => { button.onclick = () => answer(button.dataset.bin); });
}

async function nextQuestion() {
  const round = ++quiz.round;
  const previous = quiz.path;
  quiz.path = null;
  const img = $("#qimg img");
  const message = $("#quiz-state");
  const shouldFocus = document.activeElement === $("#next");
  img.hidden = true;
  message.hidden = false;
  message.textContent = "Testfoto wird geladen …";
  $("#feedback").textContent = "";
  $("#next").hidden = true;
  binButtons().forEach(button => { button.disabled = true; button.className = "binbtn"; });
  if (!testImages.length) {
    message.textContent = "Die Testfotos sind gerade nicht verfügbar.";
    return;
  }
  const candidates = testImages.length > 1 ? testImages.filter(path => path !== previous) : testImages;
  const path = candidates[Math.floor(Math.random() * candidates.length)];
  img.src = `data/test/${path}`;
  try { await img.decode(); }
  catch (error) {
    if (round !== quiz.round) return;
    message.textContent = "Das Testfoto konnte nicht geöffnet werden.";
    $("#next").hidden = false;
    return;
  }
  if (round !== quiz.round) return;
  quiz.path = path;
  img.alt = "Müllstück zum Einsortieren";
  img.hidden = false;
  message.hidden = true;
  binButtons().forEach(button => { button.disabled = false; });
  if (shouldFocus && activeView === "quiz") binButtons()[0].focus({ preventScroll: true });
}

async function answer(choice) {
  if (!quiz.path) return;
  const round = quiz.round;
  const cls = quiz.path.split("/")[0];
  const item = BINS[cls];
  const correct = item.type;
  const ok = choice === correct;
  const canvas = toCanvas($("#qimg img"));
  quiz.total++;
  if (ok) quiz.right++;
  quiz.streak = ok ? quiz.streak + 1 : 0;
  binButtons().forEach(button => {
    button.disabled = true;
    if (button.dataset.bin === correct) button.classList.add("right");
    else if (button.dataset.bin === choice) button.classList.add("wrong");
  });
  $("#score").textContent = `${quiz.right} von ${quiz.total} richtig` + (quiz.streak > 1 ? ` · ${quiz.streak} in Folge` : "");
  $("#feedback").innerHTML = `<b>${ok ? "Richtig!" : `Richtig wäre: ${BIN_TYPES[correct].label}.`}</b> ${item.tip}<span class="ai">Modelle werten das Bild aus …</span>`;
  $("#next").hidden = false;
  $("#next").focus({ preventScroll: true });
  await modelsReady;
  if (round !== quiz.round) return;
  const [a, b] = await predictBoth(canvas);
  if (round !== quiz.round) return;
  const say = (name, prediction) => prediction ? `${name}: ${binOf(prediction[0].label).label} (${binOf(prediction[0].label) === BIN_TYPES[correct] ? "richtig" : "falsch"})` : `${name}: nicht verfügbar`;
  $("#feedback .ai").textContent = `Modelle: ${say("A", a)} · ${say("B", b)}`;
}

// Tonnen-Guide und Navigation
function renderGuide() {
  const bins = Object.entries(BIN_TYPES);
  $("#binrow").innerHTML = bins.map(([key, bin]) => `
    <a class="binchip" href="#tonne-${key}" style="--c:${bin.color}">${binIcon(bin.color)}<span><b>${bin.label}</b><small>${bin.alt}</small></span></a>`).join("");
  $("#guidegrid").innerHTML = bins.map(([key, bin]) => `
    <article class="panel guide-card" id="tonne-${key}" tabindex="-1" aria-labelledby="bin-title-${key}" style="--c:${bin.color}">
      <header>${binIcon(bin.color)}<div><h2 id="bin-title-${key}">${bin.label}</h2><small>${bin.alt}</small></div></header>
      <div class="guide-lists">
        <div><h3>Gehört hinein</h3><ul>${bin.yes.map(item => `<li>${item}</li>`).join("")}</ul></div>
        <div class="no"><h3>Gehört woanders hin</h3><ul>${bin.no.map(item => `<li>${item}</li>`).join("")}</ul></div>
      </div>
    </article>`).join("");
}

let activeView;
function route(focus = false) {
  const hash = location.hash.slice(1);
  if (hash === "app") return;
  const bin = hash.startsWith("tonne-") ? document.getElementById(hash) : null;
  const view = bin ? "guide" : ["scan", "quiz", "guide", "info"].includes(hash) ? hash : "scan";
  const changed = activeView !== view;
  if (changed && activeView === "scan") {
    imageRequest++;
    stopCamera();
  }
  activeView = view;
  document.querySelectorAll(".view").forEach(section => section.classList.toggle("on", section.id === view));
  document.querySelectorAll("[data-tab]").forEach(link => {
    if (link.dataset.tab === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (bin) {
    bin.focus({ preventScroll: true });
    bin.scrollIntoView({ block: "center" });
  } else {
    scrollTo(0, 0);
    if (focus) $(`#h-${view}`).focus({ preventScroll: true });
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  if (!$("#app")) return; // evaluate.html nutzt nur die Modellfunktionen
  emptyResult = $("#result").innerHTML;
  window.addEventListener("hashchange", () => route(true));
  $(".skip").onclick = event => { event.preventDefault(); $("#app").focus(); };
  $("#shutter").onclick = () => { imageRequest++; startCamera(); };
  $("#file").onchange = event => {
    const file = event.target.files[0];
    event.target.value = "";
    fromFile(file);
  };
  const stage = $("#stage");
  stage.ondragover = event => { event.preventDefault(); stage.classList.add("drag"); };
  stage.ondragleave = () => stage.classList.remove("drag");
  stage.ondrop = event => {
    event.preventDefault();
    stage.classList.remove("drag");
    fromFile(event.dataTransfer.files[0]);
  };
  window.addEventListener("paste", event => {
    if (activeView !== "scan") return;
    const file = [...(event.clipboardData?.files || [])].find(item => item.type.startsWith("image/"));
    if (file) fromFile(file);
  });
  $("#next").onclick = nextQuestion;
  renderBinButtons();
  renderGuide();
  route();
  modelsReady = Promise.all([loadA(), loadB()]);
  try {
    const response = await fetch("data/test/index.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    testImages = (await response.json()).filter(path => /^(cardboard|glass|metal|paper|plastic|trash)\/[\w-]+\.jpg$/.test(path));
  } catch (error) {
    console.warn("Testfotos fehlen", error);
  }
  renderSamples();
  nextQuestion();
  const test = new URLSearchParams(location.search).get("img")?.replace(/^data\/test\//, "");
  if (testImages.includes(test)) loadScanImage(`data/test/${test}`, test);
});
