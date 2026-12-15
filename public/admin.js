const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let INFO = null;
const urls = {};

function headers() {
  const h = { "content-type": "application/json", "x-admin-code": $("admin").value.trim() };
  if ($("beta").value.trim()) h["x-beta-code"] = $("beta").value.trim();
  return h;
}
async function api(path, opts = {}) {
  const res = await fetch(path, { ...opts, headers: headers() });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw data;
  return data;
}
// Waits for a picture or clip. Clips can sit in the video service's queue for a while, so they
// get up to 30 minutes, and onTick reports how long it's been and where the job is.
async function poll(job, every, onTick, maxMs = 10 * 60 * 1000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    await new Promise((r) => setTimeout(r, every));
    let r;
    try { r = await api(`/api/media?job=${encodeURIComponent(job)}`); }
    catch (e) { if (e.error === "bad_job") throw e; continue; } // a network blip: keep waiting
    if (r.status === "done") return r;
    if (r.status === "error") throw r;
    if (onTick) onTick(Math.floor((Date.now() - t0) / 60000), r.stage);
  }
  throw { message: "Still not finished after 30 minutes. Check Replicate's Predictions page; the job is saved, so refreshing this page keeps waiting for it instead of paying again." };
}
const jobKey = (kind, id) => `st-admin-job:${INFO.story}:${kind}:${id}`;
const saveJob = (kind, id, job) => { try { job ? localStorage.setItem(jobKey(kind, id), job) : localStorage.removeItem(jobKey(kind, id)); } catch { /* ignore */ } };
const savedJob = (kind, id) => { try { return localStorage.getItem(jobKey(kind, id)); } catch { return null; } };

const KIND = { cast: "cast", shot: "shared", clip: "clip" };
function showMedia(img, kind, url, alt, bust) {
  img.textContent = "";
  if (kind === "clip") {
    const v = document.createElement("video");
    Object.assign(v, { src: url + (bust ? `?v=${Date.now()}` : ""), controls: true, muted: true, loop: true, autoplay: true, playsInline: true });
    img.append(v);
  } else {
    const i = new Image(); i.src = url + (bust ? `?v=${Date.now()}` : ""); i.alt = alt; img.append(i);
  }
}

function card(kind, item) {
  const c = el("div", `card ${kind === "cast" ? "cast" : ""}`);
  const img = el("div", "img", kind === "clip" ? "Not filmed yet" : "Not drawn yet");
  const meta = el("div", "meta");
  meta.append(el("b", null, kind === "cast" ? item.name : item.id), el("span", null, kind === "cast" ? item.look : item.text));
  const draw = el("button", "btn", kind === "clip" ? "Film" : "Draw");
  const redo = el("button", "btn", kind === "clip" ? "Refilm" : "Redraw");
  const row = el("div", "btnrow"); row.append(draw, redo);
  meta.append(row);
  c.append(img, meta);
  const wait = (job) => {
    saveJob(kind, item.id, job);
    img.textContent = kind === "clip" ? "Filming… usually 1 to 5 minutes." : "Drawing… about 20 seconds.";
    return poll(job, kind === "clip" ? 5000 : 2500, (min, stage) => {
      if (kind !== "clip" || min < 1) return;
      img.textContent = stage === "starting"
        ? `Waiting in the video service's queue… ${min} min. Busy times can take 10 to 20 minutes; you can leave this page and come back.`
        : `Filming… ${min} min.`;
    }, kind === "clip" ? 30 * 60 * 1000 : 10 * 60 * 1000);
  };
  const finish = (r, force) => {
    saveJob(kind, item.id, null);
    if (!r.url) { img.textContent = "Demo mode: no video service connected."; return; }
    urls[`${kind}:${item.id}`] = r.url;
    showMedia(img, kind, r.url, item.name || item.id, force);
  };
  const run = async (force) => {
    draw.disabled = redo.disabled = true;
    img.textContent = force ? (kind === "clip" ? "Refilming…" : "Redrawing…") : "Checking…";
    try {
      // A job already running for this card (e.g. before a refresh): keep waiting for it instead of paying again.
      const pendingJob = !force && savedJob(kind, item.id);
      if (pendingJob) { finish(await wait(pendingJob), false); return; }
      let r = await api("/api/media", { method: "POST", body: JSON.stringify({ kind: KIND[kind], story: INFO.story, id: item.id, force }) });
      if (r.status === "pending") r = await wait(r.job);
      finish(r, force);
      return;
    } catch (e) {
      if (e.status === "error" || e.error === "bad_job") saveJob(kind, item.id, null);
      img.textContent = e.message || "Failed.";
    } finally { draw.disabled = redo.disabled = false; }
  };
  draw.onclick = () => run(false);
  redo.onclick = () => run(true);
  c.run = run;
  // Shows a saved picture without drawing (and without any cost).
  c.peek = async () => {
    try {
      const r = await api("/api/media", { method: "POST", body: JSON.stringify({ kind: KIND[kind], story: INFO.story, id: item.id, check: true }) });
      if (r.status === "done" && r.url) {
        saveJob(kind, item.id, null);
        urls[`${kind}:${item.id}`] = r.url;
        showMedia(img, kind, r.url, item.name || item.id, false);
      } else if (savedJob(kind, item.id)) run(false); // resume waiting on a job started before a refresh
    } catch { /* leave "Not drawn yet" */ }
  };
  return c;
}

$("login").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("msg").textContent = "";
  try {
    INFO = await api(`/api/admin?id=${encodeURIComponent($("storySel").value)}`);
  } catch (err) {
    $("msg").textContent = err.message || "Couldn't open the admin page.";
    return;
  }
  const s = INFO.setup;
  const checks = [
    [s.anthropic, "Narrator", s.anthropic ? `Connected (${s.models.story})` : "Add ANTHROPIC_API_KEY. Until then the narrator is a stand-in."],
    [s.replicate, "Pictures", s.replicate ? `Connected (${s.models.image}, portraits from photos: ${s.models.sheet}, video: ${s.models.video})` : "Add REPLICATE_API_TOKEN. Until then pictures are placeholders."],
    [s.blob, "Storage", s.blob ? "Connected. Pictures and clips are kept permanently." : "Add a Vercel Blob store. Until then pictures disappear after an hour."],
    [s.betaCode, "Beta gate", s.betaCode ? "On. Players need the beta code." : "Off. Anyone with the link can spend your credits. Set BETA_CODE."],
    [s.appSecret, "Secret", s.appSecret ? "Set." : "Set APP_SECRET to any long random string."],
  ];
  const ul = $("checks"); ul.textContent = "";
  for (const [ok, name, text] of checks) {
    const li = el("li"); li.append(el("b", ok ? "ok" : "no", ok ? "READY" : "TO DO"), el("span", null, `${name}: ${text}`)); ul.append(li);
  }
  const cast = $("cast"), shots = $("shots"), clips = $("clips");
  cast.textContent = ""; shots.textContent = ""; clips.textContent = "";
  const castCards = INFO.cast.map((c) => card("cast", c));
  const shotCards = INFO.shots.map((s) => card("shot", s));
  const clipCards = (INFO.clips || []).map((c) => card("clip", c));
  cast.append(...castCards); shots.append(...shotCards); clips.append(...clipCards);
  $("allCast").onclick = async () => { for (const c of castCards) await c.run(false); };
  $("allShots").onclick = async () => { for (const c of shotCards) await c.run(false); };
  // Clips are started together, so one slow clip doesn't hold up the rest.
  $("allClips").onclick = () => Promise.all(clipCards.map((c) => c.run(false)));
  $("panel").hidden = false;
  for (const c of [...castCards, ...shotCards, ...clipCards]) c.peek();
});

$("testVideo").onclick = async () => {
  const box = $("videoCard"); box.textContent = "";
  const msg = el("div", "img", "Getting the first shared picture…"); box.append(msg);
  $("testVideo").disabled = true;
  try {
    let r = await api("/api/media", { method: "POST", body: JSON.stringify({ kind: "shared", story: INFO.story, id: INFO.shots[0].id }) });
    if (r.status === "pending") r = await poll(r.job, 2500);
    msg.textContent = "Filming… this can take a few minutes.";
    let v = await api("/api/media", { method: "POST", body: JSON.stringify({ kind: "video", story: INFO.story, image: r.url, prompt: "The scene comes alive: wind, light and water move; the camera drifts slowly forward." }) });
    if (v.status === "pending") v = await poll(v.job, 5000);
    box.textContent = "";
    if (!v.url) { box.append(el("div", "img", "Demo mode: no video service connected.")); return; }
    const vid = document.createElement("video"); Object.assign(vid, { src: v.url, controls: true, muted: true, loop: true, autoplay: true, playsInline: true });
    box.append(vid);
  } catch (e) {
    msg.textContent = e.message || "The clip failed.";
  } finally { $("testVideo").disabled = false; }
};
