const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const pct = p => `${Math.round(p * 100)} %`;
const icon = name => `<svg class="i" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const binOf = label => BIN_TYPES[BINS[label].type];
// Handpicked examples: avoid asking users to put deposit bottles into recycling bins.
const examplePhotos = ["cardboard/cardboard164.jpg", "glass/glass463.jpg", "metal/metal95.jpg", "paper/paper531.jpg", "plastic/plastic205.jpg", "trash/trash31.jpg"];
const binSVG = (key, color) => key === "glas"
  ? `<svg viewBox="0 0 64 68" aria-hidden="true"><path d="M8 57V34a24 24 0 0 1 48 0v23a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" fill="${color}" stroke="#2c1727" stroke-width="2"/><circle cx="32" cy="30" r="8" fill="#2c1727"/><path d="M21 51h22" stroke="#2c1727" stroke-width="2" stroke-linecap="round"/></svg>`
  : `<svg viewBox="0 0 64 68" aria-hidden="true"><g fill="${color}" stroke="#2c1727" stroke-width="2" stroke-linejoin="round"><path d="M24 13V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4Z"/><path d="M11 23h42l-4 33a5 5 0 0 1-5 5H20a5 5 0 0 1-5-5Z"/><rect x="6" y="13" width="52" height="10" rx="3"/></g><path d="m23 32 2 17m7-17v17m9-17-2 17" fill="none" stroke="#2c1727" stroke-width="2" stroke-linecap="round"/></svg>`;

// Wait for both models, but allow an available model to finish if the other fails.
let modelsReady;
let predictionQueue = Promise.resolve();
function predictBoth(canvas, isCurrent) {
  const job = predictionQueue.then(async () => {
    await modelsReady;
    if (!isCurrent()) return [null, null];
    const outcomes = await Promise.allSettled([predictA(canvas), predictB(canvas)]);
    return outcomes.map(outcome => outcome.status === "fulfilled" ? outcome.value : null);
  });
  predictionQueue = job.catch(() => {});
  return job;
}

/* Scanner */
let stream = null;
let previousPhoto = null;
let scanVersion = 0;
let cameraVersion = 0;
let view = "scan";
const emptyStage = $("#stage .ph");
const initialResult = $("#result .empty").cloneNode(true);
const setStatus = text => { $("#status").textContent = text; };
const setMode = text => { $("#scan-mode").textContent = text; };

function setPreview(element, mode = "") {
  const stage = $("#stage");
  stage.querySelectorAll(".ph,video,canvas").forEach(item => item.remove());
  stage.prepend(element);
  stage.classList.toggle("live", mode === "live");
  stage.classList.toggle("captured", mode === "captured");
}

function stopCamera(restore = false) {
  cameraVersion++;
  const wasLive = $("#stage").classList.contains("live");
  stream?.getTracks().forEach(track => track.stop());
  stream = null;
  $("#shutter").disabled = false;
  $("#shutter span").textContent = "Kamera öffnen";
  $("#cancel-camera").hidden = true;
  if (restore && wasLive) {
    setPreview(previousPhoto || emptyStage, previousPhoto ? "captured" : "");
    setMode(previousPhoto ? "FOTO" : "BEREIT");
  }
}

async function startCamera() {
  if (stream) {
    await classify($("#stage video"), ++scanVersion);
    return;
  }
  const request = ++cameraVersion;
  $("#shutter").disabled = true;
  setStatus("");
  let candidate;
  try {
    candidate = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    if (request !== cameraVersion || view !== "scan") return;
    const video = document.createElement("video");
    video.srcObject = candidate;
    video.playsInline = true;
    video.muted = true;
    await video.play();
    if (request !== cameraVersion || view !== "scan") return;
    stream = candidate;
    setPreview(video, "live");
    setMode("LIVE");
    $("#shutter span").textContent = "Foto aufnehmen";
    $("#cancel-camera").hidden = false;
  } catch {
    if (request === cameraVersion) setStatus("Kein Zugriff auf die Kamera. Wähle stattdessen ein Bild.");
  } finally {
    if (candidate !== stream) candidate?.getTracks().forEach(track => track.stop());
    if (request === cameraVersion) $("#shutter").disabled = false;
  }
}

async function classify(source, version) {
  if (version !== scanVersion || view !== "scan") return;
  const stage = $("#stage");
  const result = $("#result");
  setStatus("");
  try {
    const photo = toCanvas(source);
    stopCamera();
    previousPhoto = photo;
    setPreview(photo, "captured");
    setMode("ANALYSE");
    stage.classList.add("working");
    result.innerHTML = '<div class="empty"><h3>Foto wird ausgewertet</h3><p>Die Modelle analysieren das Bild auf deinem Gerät.</p></div>';
    const current = () => version === scanVersion;
    const [a, b] = await predictBoth(photo, current);
    if (!current()) return;
    renderResult(a, b);
    if (view === "scan" && matchMedia("(max-width:760px)").matches) {
      result.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  } catch {
    if (version === scanVersion) {
      if (stream) stopCamera(true);
      setStatus("Das Foto konnte nicht verarbeitet werden. Versuch es mit einem anderen Bild.");
      result.replaceChildren(initialResult.cloneNode(true));
    }
  } finally {
    if (version === scanVersion) {
      stage.classList.remove("working");
      setMode(stream ? "LIVE" : previousPhoto ? "FOTO" : "BEREIT");
    }
  }
}

function readPhoto(url, release = () => {}) {
  const img = new Image();
  const version = ++scanVersion;
  stopCamera(true);
  $("#stage").classList.remove("working");
  setStatus("");
  img.onload = () => { release(); void classify(img, version); };
  img.onerror = () => {
    release();
    if (version !== scanVersion) return;
    setMode(previousPhoto ? "FOTO" : "BEREIT");
    setStatus("Das Bild konnte nicht geöffnet werden. Versuch es mit JPG, PNG oder WebP.");
    if (!$("#result .answer-card")) $("#result").replaceChildren(initialResult.cloneNode(true));
  };
  img.src = url;
}

function fromFile(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith("image/")) {
    setStatus("Bitte wähle eine Bilddatei, zum Beispiel JPG oder PNG.");
    return;
  }
  const url = URL.createObjectURL(file);
  readPhoto(url, () => URL.revokeObjectURL(url));
}

function renderResult(a, b) {
  const all = combine(a, b);
  if (!all) {
    $("#result").innerHTML = '<div class="empty"><h3>Erkennung nicht verfügbar</h3><p>Seite neu laden und erneut versuchen oder im <a href="#guide">Tonnen-Guide</a> nachschlagen.</p></div>';
    return;
  }
  const top = all[0], item = BINS[top.label], bin = BIN_TYPES[item.type];
  const disagree = a && b && BINS[a[0].label].type !== BINS[b[0].label].type;
  const second = all.find(x => BINS[x.label].type !== item.type);
  const warning = disagree
    ? `Die Modelle kommen zu verschiedenen Empfehlungen: A sagt <b>${binOf(a[0].label).label}</b>, B sagt <b>${binOf(b[0].label).label}</b>.`
    : top.p < .6 ? `Unsicher: Es könnte auch <b>${binOf(second.label).label}</b> sein.` : "";
  const row = (name, p) => `<tr><th scope="row">${name}</th>${p
    ? `<td>${BINS[p[0].label].name}<small>${binOf(p[0].label).label}</small></td><td>${pct(p[0].p)}</td>`
    : '<td>Nicht verfügbar</td><td>–</td>'}</tr>`;
  const probability = (values, label) => values ? pct(values.find(x => x.label === label).p) : "–";
  $("#result").innerHTML = `
    <div class="answer-card" style="--c:${bin.color}">
      <div class="answer">${binSVG(item.type, bin.color)}<div><div class="pre micro">${bin.prep}</div><h3 class="bin">${bin.label}</h3><div class="alt">${bin.alt}</div></div></div>
      <dl class="facts"><dt>Erkannt</dt><dd>${item.name}</dd><dt>Modellwert</dt><dd>${pct(top.p)}<div class="meter" aria-hidden="true"><i style="width:${top.p * 100}%"></i></div></dd></dl>
    </div>
    ${!a || !b ? '<p class="warn">Nur ein Modell konnte dieses Bild auswerten.</p>' : ''}
    ${warning ? `<p class="warn">${warning} Im Zweifel gilt dein Abfallkalender.</p>` : ''}
    <p class="tip"><b>Trenntipp:</b> ${item.tip}</p>
    <div class="models"><h3>Einzelergebnisse</h3><table aria-label="Beste Vorhersage je Modell">${row("Modell A", a)}${row("Modell B", b)}</table>
      <details class="more"><summary>Alle Klassenwerte</summary><table class="probs"><thead><tr><th scope="col">Klasse</th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>
      ${LABELS.map(label => `<tr><th scope="row">${BINS[label].name}</th><td>${probability(a, label)}</td><td>${probability(b, label)}</td></tr>`).join("")}</tbody></table></details></div>`;
}

/* Quiz */
let tests = [];
let datasetLoaded = false;
const quiz = { index: -1, round: 0, right: 0, total: 0, streak: 0, done: true };
const choices = () => $$("#binpick button");
function nextQuestion() {
  if (!tests.length) {
    if (datasetLoaded) $("#quiz-photo-status").textContent = "Keine Quizbilder verfügbar. Lade die Seite neu.";
    return;
  }
  const span = quiz.index < 0 ? tests.length : tests.length - 1;
  let index = Math.floor(Math.random() * span);
  if (quiz.index >= 0 && index >= quiz.index) index++;
  if (tests.length === 1) index = 0;
  quiz.index = index;
  const round = ++quiz.round;
  quiz.done = true;
  $("#quiz-round").textContent = `RUNDE ${String(round).padStart(2, "0")}`;
  $("#feedback").textContent = "";
  $("#next").hidden = true;
  choices().forEach(button => { button.disabled = true; button.className = "binbtn"; });
  const status = $("#quiz-photo-status");
  status.hidden = false;
  status.textContent = "Bild wird geladen …";
  const photo = new Image();
  photo.hidden = true;
  photo.alt = "Müllstück zum Sortieren";
  $("#qimg img").replaceWith(photo);
  photo.onload = () => {
    if (round !== quiz.round) return;
    status.hidden = true;
    photo.hidden = false;
    quiz.done = false;
    choices().forEach(button => { button.disabled = false; });
  };
  photo.onerror = () => {
    if (round !== quiz.round) return;
    status.textContent = "Dieses Bild konnte nicht geladen werden.";
    $("#next").hidden = false;
  };
  photo.src = `data/test/${tests[index]}`;
}

async function answer(choice) {
  if (quiz.done) return;
  quiz.done = true;
  const round = quiz.round;
  const cls = tests[quiz.index].split("/")[0], correct = BINS[cls].type, ok = choice === correct;
  quiz.total++;
  if (ok) { quiz.right++; quiz.streak++; } else quiz.streak = 0;
  choices().forEach(button => {
    button.disabled = true;
    if (button.dataset.bin === correct) button.classList.add("right");
    else if (button.dataset.bin === choice) button.classList.add("wrong");
  });
  $("#score").textContent = `${quiz.right} von ${quiz.total} richtig${quiz.streak > 1 ? ` · ${quiz.streak} in Folge` : ""}`;
  $("#feedback").innerHTML = `${ok ? '<b>Richtig!</b>' : `<b>Nicht ganz:</b> ${BIN_TYPES[correct].label}.`} ${BINS[cls].tip}<span class="ai">Modelle werten das Bild aus …</span>`;
  $("#next").hidden = false;
  $("#next").focus({ preventScroll: true });
  const summary = $("#feedback .ai");
  try {
    const [a, b] = await predictBoth(toCanvas($("#qimg img")), () => round === quiz.round);
    if (round !== quiz.round) return;
    const say = (name, p) => p ? `Modell ${name}: ${binOf(p[0].label).label} (${BINS[p[0].label].type === correct ? "richtig" : "falsch"})` : `Modell ${name}: nicht verfügbar`;
    summary.textContent = `${say("A", a)} · ${say("B", b)}`;
  } catch {
    summary.textContent = "Die Modellvorhersage ist für dieses Bild nicht verfügbar.";
  }
}

/* Guide and navigation */
function renderBins() {
  const bins = Object.entries(BIN_TYPES);
  $("#binrow").innerHTML = bins.map(([key, b]) => `<a class="binchip" href="#guide/${key}" style="--c:${b.color}">${binSVG(key, b.color)}<span><b>${b.label}</b><small>${b.alt}</small></span>${icon("arrow")}</a>`).join("");
  $("#guidegrid").innerHTML = bins.map(([key, b], i) => `
    <article class="guide-card" style="--c:${b.color}" aria-labelledby="bin-${key}"><header>${binSVG(key, b.color)}
      <div><h2 id="bin-${key}" tabindex="-1">${b.label}</h2><small>${b.alt}</small></div><span class="micro" aria-hidden="true">0${i + 1}</span></header>
      <div class="rules"><div><h3><span aria-hidden="true">+</span> Gehört rein</h3><ul>${b.yes.map(x => `<li>${x}</li>`).join("")}</ul></div>
      <div class="no"><h3><span aria-hidden="true">−</span> Gehört nicht rein</h3><ul>${b.no.map(x => `<li>${x}</li>`).join("")}</ul></div></div></article>`).join("");
  $("#binpick").innerHTML = bins.map(([key, b]) => `<button type="button" class="binbtn" data-bin="${key}" style="--c:${b.color}" disabled>${binSVG(key, b.color)}<span><b>${b.label}</b></span></button>`).join("");
  choices().forEach(button => button.onclick = () => answer(button.dataset.bin));
}

function route(focus = false) {
  const [routeName, key] = location.hash.slice(1).split("/");
  if (routeName === "app") return;
  view = ["scan", "quiz", "guide", "info"].includes(routeName) ? routeName : "scan";
  $$(".view").forEach(section => { section.hidden = section.id !== view; });
  $$('[data-tab]').forEach(link => {
    if (link.dataset.tab === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (view !== "scan") stopCamera(true);
  if (view === "quiz" && quiz.round === 0) nextQuestion();
  const target = view === "guide" && Object.hasOwn(BIN_TYPES, key) ? document.getElementById(`bin-${key}`) : null;
  if (target) {
    target.focus({ preventScroll: true });
    target.closest("article").scrollIntoView({ block: "start" });
  } else {
    window.scrollTo(0, 0);
    if (focus) $(`#h-${view}`).focus({ preventScroll: true });
  }
}

async function loadExamples() {
  try {
    const response = await fetch("data/test/index.json");
    if (!response.ok) throw new Error("Bildliste fehlt");
    const list = await response.json();
    tests = list.filter(path => typeof path === "string" && /^[a-z]+\/[a-z0-9_-]+\.(?:jpg|jpeg|png)$/i.test(path) && Object.hasOwn(BINS, path.split("/")[0]));
  } catch {
    tests = [];
  }
  datasetLoaded = true;
  const samples = examplePhotos.filter(path => tests.includes(path));
  $("#samples").innerHTML = samples.length ? samples.map(path => {
    const label = BINS[path.split("/")[0]].name;
    return `<button type="button" data-p="${path}" aria-label="Beispielbild ${label}"><img src="data/test/${path}" alt="" loading="lazy" width="90" height="46"><span>${label}</span></button>`;
  }).join("") : "<p>Keine Beispielbilder verfügbar.</p>";
  $$("#samples button").forEach(button => button.onclick = () => readPhoto(`data/test/${button.dataset.p}`));
  if (view === "quiz" && quiz.round === 0) nextQuestion();
  const test = new URLSearchParams(location.search).get("img")?.replace(/^data\/test\//, "");
  if (view === "scan" && tests.includes(test) && scanVersion === 0) readPhoto(`data/test/${test}`);
}

modelsReady = Promise.all([loadA(), loadB()]);
renderBins();
route();
void loadExamples();
window.addEventListener("hashchange", () => route(true));
window.addEventListener("pagehide", () => stopCamera(true));
$("#shutter").onclick = startCamera;
$("#cancel-camera").onclick = () => { stopCamera(true); $("#shutter").focus(); };
$("#file").onchange = e => { fromFile(e.currentTarget.files[0]); e.currentTarget.value = ""; };
$("#next").onclick = () => { nextQuestion(); $("#h-question").focus({ preventScroll: true }); };
const stage = $("#stage");
stage.ondragover = e => { e.preventDefault(); stage.classList.add("drag"); };
stage.ondragleave = e => { if (!stage.contains(e.relatedTarget)) stage.classList.remove("drag"); };
stage.ondrop = e => { e.preventDefault(); stage.classList.remove("drag"); fromFile(e.dataTransfer.files[0]); };
window.addEventListener("paste", e => {
  if (view !== "scan") return;
  const image = [...(e.clipboardData?.items || [])].find(item => item.type.startsWith("image/"));
  if (image) { e.preventDefault(); fromFile(image.getAsFile()); }
});
