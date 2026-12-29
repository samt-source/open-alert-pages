"use strict";

const LANGS = {
  en: { name: "English", en: "English", dir: "ltr" },
  "zh-Hans": { name: "简体中文", en: "Chinese (Simplified)", dir: "ltr" },
  "zh-Hant": { name: "繁體中文", en: "Chinese (Traditional)", dir: "ltr" },
  fr: { name: "Français", en: "French", dir: "ltr" },
  de: { name: "Deutsch", en: "German", dir: "ltr" },
  ht: { name: "Kreyòl ayisyen", en: "Haitian Creole", dir: "ltr" },
  it: { name: "Italiano", en: "Italian", dir: "ltr" },
  ko: { name: "한국어", en: "Korean", dir: "ltr" },
  pt: { name: "Português", en: "Portuguese", dir: "ltr" },
  ru: { name: "Русский", en: "Russian", dir: "ltr" },
  es: { name: "Español", en: "Spanish", dir: "ltr" },
  tl: { name: "Tagalog", en: "Tagalog", dir: "ltr" },
  vi: { name: "Tiếng Việt", en: "Vietnamese", dir: "ltr" },
  ar: { name: "العربية", en: "Arabic", dir: "rtl" },
  hi: { name: "हिन्दी", en: "Hindi", dir: "ltr" },
};
const STATUS_LABEL = { active: "Active", updated: "Updated", lifted: "Lifted" };
const TOOL_VERSION = "0.3.9";

let index = [];
let tpl = null;
let prior = null;
let built = null;
let selected = new Set(Object.keys(LANGS));

// GSM 03.38 basic character set (plus the extension table); other characters may not display on some phones
const GSM = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà^{}\\[~]|€";

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fill(text, values, asHtml, showBlanks) {
  const map = { "SENDING AGENCY": values.agency, LOCATION: values.location, TIME: values.time, URL: values.url };
  return text.replace(/\[\s*(SENDING AGENCY|LOCATION|TIME|URL)\s*\]/g, (_, key) => {
    const v = map[key] || "";
    if (showBlanks && !v) return asHtml ? `<span class="blank">[${key}]</span>` : `[${key}]`;
    if (key === "URL") {
      if (!v) return "";
      return asHtml ? `<a href="${esc(v)}">${esc(v)}</a>` : v;
    }
    return asHtml ? `<span class="fill" lang="en" dir="ltr">${esc(v)}</span>` : v;
  }).replace(/\s+([.。])/g, "$1").trim();
}

async function loadIndex() {
  index = await (await fetch("../templates/index.json")).json();
  $("tpl").innerHTML = index.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
  await loadTemplate(index.find((t) => t.id === "test-alert") ? "test-alert" : index[0].id);
}

function pageLangs() {
  return tpl.languages.filter((l) => l === "en" || selected.has(l));
}

function renderLangChoices() {
  $("langs").innerHTML = tpl.languages.filter((l) => l !== "en").map((l) =>
    `<label><input type="checkbox" data-lang="${l}" ${selected.has(l) ? "checked" : ""}> <span>${esc(LANGS[l].en)} <span lang="${l}" dir="${LANGS[l].dir}">${esc(LANGS[l].name)}</span></span></label>`).join("");
  for (const cb of $("langs").querySelectorAll("input")) {
    cb.addEventListener("change", () => { cb.checked ? selected.add(cb.dataset.lang) : selected.delete(cb.dataset.lang); refresh(); });
  }
}

function currentValues() {
  return { agency: $("agency").value.trim(), location: $("location").value.trim(), time: $("time").value.trim(), url: $("pageurl").value.trim() };
}

function refresh() {
  if (!tpl) return;
  const values = currentValues();
  const langs = pageLangs();
  const others = tpl.languages.filter((l) => l !== "en");
  $("langAll").setAttribute("aria-pressed", String(others.every((l) => selected.has(l))));
  $("langNone").setAttribute("aria-pressed", String(others.every((l) => !selected.has(l))));
  // English WEA text and counter
  const wea = fill(tpl.text.en, values, false, true);
  $("wea").textContent = wea;
  const n = wea.length;
  $("weaCount").innerHTML = `<span class="${n > 360 ? "over" : ""}">${n} of 360 characters</span>${n > 90 ? " (longer than the 90 character limit of older phones)" : ""}. If your alert software offers the FCC template, choose it there and use this page's address for [URL]. Free-text alerts are limited to 360 characters, so send a short message with this page's link instead.`;
  // warnings
  const warns = [];
  const label = { agency: "sending agency", location: "location", time: "time" };
  for (const f of ["agency", "location", "time"]) {
    if (tpl.fields.includes(f) && !values[f]) warns.push(`The ${label[f]} is blank. It will show as [${({ agency: "SENDING AGENCY", location: "LOCATION", time: "TIME" })[f]}] until you fill it in.`);
  }
  if (!values.url) warns.push("No page address yet. The link at the end of each message will be left out.");
  for (const note of tpl.source_notes || []) {
    const code = note.split(":")[0];
    if (!langs.includes(code) || note.includes("transcribed")) continue;
    const rest = note.slice(code.length + 1).trim();
    warns.push(`${LANGS[code].en}: ${rest.replace(/^FCC text omits/, "the FCC's text does not include")}.`);
  }
  const odd = [...new Set([...wea].filter((c) => !GSM.includes(c)))];
  if (odd.length) warns.push(`The English text contains characters some phones may not display: ${odd.map((c) => JSON.stringify(c)).join(" ")}`);
  $("warnings").innerHTML = warns.map((w) => `<li>${esc(w)}</li>`).join("");
  $("langText").innerHTML = langs.map((l) => `
<div class="lp" lang="${l}" dir="${LANGS[l].dir}">
<h3>${esc(LANGS[l].name)}${l === "en" ? "" : ` <span class="hint" lang="en">(${esc(LANGS[l].en)})</span>`}</h3>
<p>${fill(tpl.text[l], values, true, true)}</p>
</div>`).join("");
  $("allLangs").querySelector("summary").textContent = `Show all languages (${langs.length})`;
}

async function copyText(text, what) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const t = document.createElement("textarea");
    t.value = text; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
  }
  $("copyMsg").textContent = `Copied ${what}.`;
}

async function loadTemplate(id) {
  tpl = await (await fetch(`../templates/${id}.json`)).json();
  $("tpl").value = id;
  for (const f of ["agency", "location", "time"]) {
    const used = tpl.fields.includes(f);
    $(f).disabled = !used;
    if (!used) $(f).value = "";
    const tag = $(`tag-${f}`);
    tag.textContent = used ? "Required" : "Not used for this alert";
    tag.className = used ? "tag req" : "tag na";
  }
  renderLangChoices();
  refresh();
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function validate() {
  if ($("modeUpdate").checked && !prior) return "Open the page file you published first.";
  const missing = [];
  for (const f of tpl.fields) {
    if (f === "url") continue;
    if (!$(f).value.trim()) missing.push({ agency: "sending agency", location: "location", time: "time" }[f]);
  }
  if (!$("publisher").value.trim()) missing.push("published by");
  if (missing.length) return `Enter ${missing.join(", ")} first.`;
  const u = $("pageurl").value.trim();
  if (u && !/^https:\/\//.test(u)) return "The page address must start with https://";
  if (!$("reviewed").checked) return "Confirm that you checked the page before publishing.";
  if (prior && $("status").value === "active" && prior.status !== "active") return "A lifted or updated page cannot go back to Active. Choose Updated.";
  return "";
}

function renderPage(state) {
  const values = state.values;
  const now = state.history[state.history.length - 1].at;
  const langs = state.languages || tpl.languages;
  const menu = langs.map((l) => `<a href="#${l}" lang="${l}">${esc(LANGS[l].name)}</a>`).join(" ");
  const sections = langs.map((l) => `
<section id="${l}" lang="${l}" dir="${LANGS[l].dir}">
<h2>${esc(LANGS[l].name)}</h2>
<p>${fill(tpl.text[l], values, true)}</p>
</section>`).join("");
  const history = state.history.slice().reverse().map((h) =>
    `<li><time datetime="${h.at}">${esc(new Date(h.at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }))}</time>: ${esc(STATUS_LABEL[h.status])}${h.note ? ". " + esc(h.note) : ""}</li>`).join("");
  const banner = state.status === "lifted"
    ? `<p class="status lifted">This alert has been lifted.</p>`
    : `<p class="status ${state.status}">Status: ${esc(STATUS_LABEL[state.status])}</p>`;
  const latestNote = state.history[state.history.length - 1].note;
  const data = JSON.stringify(state).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tpl.name)}: ${esc(values.location || values.agency)}</title>
<style>
body{font-family:system-ui,"Noto Sans",sans-serif;max-width:760px;margin:1.5rem auto;padding:0 1rem;line-height:1.6;color:#111}
nav{display:flex;flex-wrap:wrap;gap:.4rem .9rem;margin:1rem 0;padding:.75rem;background:#f3f3f3;border-radius:8px}
nav a{font-size:1.05rem}
.status{font-weight:700;padding:.6rem .8rem;border-radius:8px;border:2px solid #b00020;background:#fff0f0}
.status.lifted{border-color:#1b7a3a;background:#effaf2}
section{border-top:1px solid #ddd;padding-top:.5rem;margin-top:1rem}
.fill{font-weight:600}
.asl{font-size:1.1rem;font-weight:600}
footer{margin-top:2rem;font-size:.85rem;color:#444}
@media print{nav,.noprint{display:none}a{color:#000}}
</style>
</head>
<body>
<header>
<h1>${esc(tpl.name)}</h1>
${banner}
<p>Issued by <strong>${esc(values.agency || "")}</strong>. Last updated <time datetime="${now}">${esc(new Date(now).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }))}</time>.</p>
${latestNote ? `<p><strong>Update:</strong> <span lang="en">${esc(latestNote)}</span></p>` : ""}
<p class="asl"><a href="${esc(tpl.asl.video_url)}">American Sign Language (ASL) video</a></p>
</header>
<nav aria-label="Choose your language">${menu}</nav>
<main>${sections}
</main>
<section class="history" lang="en"><h2>History</h2><ul>${history}</ul></section>
<footer lang="en">
<p>Alert wording: official Wireless Emergency Alert templates from the Federal Communications Commission (FCC) (${esc(tpl.source.version)}), unchanged. Place names and times are shown in English. Arabic and Hindi text was transcribed from the FCC document images and has not yet been checked by a native speaker.</p>
<p>Page ID ${esc(state.page_id)}. Made with <a href="https://github.com/samt-source/open-alert-pages">Open Alert Pages: Multilingual Emergency Alert Page Builder</a> ${TOOL_VERSION}. Not affiliated with the FCC.</p>
<p class="noprint"><button onclick="window.print()">Print this page</button></p>
</footer>
<script type="application/json" id="oap-state">${data}</script>
</body>
</html>
`;
}

async function build() {
  $("err").textContent = "";
  const msg = validate();
  if (msg) { $("err").textContent = msg; return; }
  const values = currentValues();
  const status = $("status").value;
  const at = new Date().toISOString();
  const entry = { at, status, note: $("update").value.trim(), by: $("publisher").value.trim() };
  const pageId = prior ? prior.page_id : `${slug(values.agency || "agency")}-${tpl.id}-${at.slice(0, 10)}`;
  const state = {
    page_id: pageId,
    template: { id: tpl.id, version: tpl.source.version, source_sha256: tpl.source.sha256 },
    values,
    status,
    languages: pageLangs(),
    history: [...(prior ? prior.history : []), entry],
    tool: `open-alert-pages ${TOOL_VERSION}`,
  };
  const html = renderPage(state);
  const digest = await sha256(html);
  const record = {
    record_version: "0.1",
    page_id: pageId,
    revision: state.history.length,
    template: state.template,
    fields: values,
    status,
    note: entry.note,
    published_by: { role: entry.by },
    published_at: at,
    page_url: values.url || null,
    languages: state.languages,
    page_sha256: `sha256:${digest}`,
    previous_page_sha256: prior && prior._digest ? `sha256:${prior._digest}` : null,
    tool: state.tool,
  };
  built = { html, record, pageId };
  refresh();
  $("err").textContent = "";
  $("copyMsg").textContent = `Ready (revision ${record.revision}). Now download the page for your website and the record for your files.`;
  $("dlPage").disabled = false;
  $("dlRecord").disabled = false;
}

function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function openExisting(file) {
  $("existingErr").textContent = "";
  const html = await file.text();
  const m = html.match(/<script type="application\/json" id="oap-state">([\s\S]*?)<\/script>/);
  if (!m) { prior = null; $("existingErr").textContent = "This file is not an Open Alert Pages page. Open the page file you published."; return; }
  prior = JSON.parse(m[1]);
  prior._digest = await sha256(html);
  await loadTemplate(prior.template.id);
  $("tpl").disabled = true;
  for (const f of ["agency", "location", "time"]) { $(f).value = prior.values[f] || ""; $(f).disabled = true; }
  if (prior.languages) { selected = new Set(prior.languages); renderLangChoices(); }
  $("pageurl").value = prior.values.url || "";
  $("pageurl").disabled = true;
  $("status").value = "updated";
  refresh();
  $("existingErr").textContent = `Loaded ${prior.page_id}, revision ${prior.history.length}. Choose Updated or Lifted and add a note.`;
}

$("tpl").addEventListener("change", (e) => loadTemplate(e.target.value));
$("build").addEventListener("click", build);
$("dlPage").addEventListener("click", () => download(`${built.pageId}.html`, built.html, "text/html"));
$("dlRecord").addEventListener("click", () => download(`${built.pageId}.r${built.record.revision}.record.json`, JSON.stringify(built.record, null, 2), "application/json"));
$("existing").addEventListener("change", (e) => e.target.files[0] && openExisting(e.target.files[0]));
$("modeUpdate").addEventListener("change", () => { $("updateBox").hidden = false; });
$("modeNew").addEventListener("change", () => window.location.reload());
for (const id of ["agency", "location", "time", "publisher", "reviewed", "pageurl"]) {
  $(id).addEventListener("input", () => { $("err").textContent = ""; refresh(); });
}
$("langAll").addEventListener("click", () => { selected = new Set(tpl.languages); renderLangChoices(); refresh(); });
$("langNone").addEventListener("click", () => { selected = new Set(["en"]); renderLangChoices(); refresh(); });
$("copyWea").addEventListener("click", () => copyText($("wea").textContent, "the English text"));
loadIndex();
