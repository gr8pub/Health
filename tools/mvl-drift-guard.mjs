#!/usr/bin/env node
// MVL drift guard. Checks that the Floor Check page (and, if given, the MVL article)
// agree with floor/claims.json, follow the house style, and stay private and offline-safe.
// No dependencies, no network. Node 18 or later.
// Usage: node tools/mvl-drift-guard.mjs [--article path/to/article.txt] [--base <git ref>] [--json]
// Exit code 0 = pass (warnings allowed), 1 = at least one FAIL, 2 = could not run.

import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FLOOR = join(ROOT, "floor");
const results = [];
const add = (level, id, msg) => results.push({ level, id, msg });

function load(p) { try { return readFileSync(p, "utf8"); } catch { return null; } }
function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'")
    .replace(/\s+/g, " ").trim();
}
const rx = (p) => new RegExp(p, "i");

const claimsRaw = load(join(FLOOR, "claims.json"));
const pageHtml = load(join(FLOOR, "index.html"));
if (!claimsRaw || !pageHtml) { console.error("Cannot read floor/claims.json or floor/index.html"); process.exit(2); }
let C;
try { C = JSON.parse(claimsRaw); } catch (e) { console.error("claims.json is not valid JSON: " + e.message); process.exit(2); }
const page = textOf(pageHtml);
const articlePath = opt("--article");
let article = null;
if (articlePath) {
  article = load(articlePath);
  if (article === null) { console.error("Cannot read article: " + articlePath); process.exit(2); }
}
const docs = [["page", page]].concat(article !== null ? [["article", article]] : []);

// 1. Arithmetic: parts add up to the total, and the page shows that total.
const sum = C.parts.reduce((a, p) => a + p.minutes, 0);
if (sum !== C.total.minutes) add("FAIL", "arith", `Parts add to ${sum} min but claims.json total is ${C.total.minutes}.`);
else add("PASS", "arith", `Parts add to ${sum} min.`);
const h = Math.floor(sum / 60), m = sum % 60;
if (!page.includes(`${sum} min`)) add("FAIL", "arith-page", `Page does not show "${sum} min".`);
if (!page.includes(`${h} h ${m} min`)) add("FAIL", "arith-page", `Page does not show "${h} h ${m} min".`);

// 2. Each part: page phrases, trust label on the page, article phrases.
for (const p of C.parts) {
  for (const s of p.page) if (!page.includes(s)) add("FAIL", `page-${p.id}`, `Page missing "${s}".`);
  if (!rx(`\\b${p.name}\\s+${p.label}\\b(?!\\s+to\\b)`).test(page)) add("FAIL", `label-${p.id}`, `Page does not label ${p.name} as "${p.label}".`);
  if (article !== null) for (const s of p.article) if (!rx(s).test(article)) add("FAIL", `article-${p.id}`, `Article missing /${s}/ for ${p.name}.`);
}
for (const s of C.total.page) if (!page.includes(s)) add("FAIL", "total-page", `Page missing "${s}".`);
if (article !== null) for (const s of C.total.article) if (!rx(s).test(article)) add("FAIL", "total-article", `Article missing /${s}/.`);

// 3. Required and banned wording in every document.
for (const [name, t] of docs) {
  for (const r of C.required_both) {
    if (!rx(r.pattern).test(t)) add(name === "page" && r.page_optional ? "WARN" : "FAIL", `req-${r.id}`, `${name}: missing /${r.pattern}/. ${r.why}`);
  }
  for (const b of C.banned_both) {
    const hit = t.match(rx(b.pattern));
    if (hit) add("FAIL", "banned", `${name}: "${hit[0]}" found. ${b.why}`);
  }
}

// 4. House style in every document.
const AI_WORDS = ["leverage", "utilize", "utilise", "delve", "unpack", "navigate", "landscape", "tapestry", "robust", "seamless", "game-changer", "unlock", "moreover", "furthermore", "in conclusion", "in today's fast-paced", "in the realm of", "it's important to note"];
for (const [name, t] of docs) {
  const dash = t.match(/[\u2013\u2014]/g);
  if (dash) add("FAIL", "style-dash", `${name}: ${dash.length} em or en dash(es).`);
  if (/={4,}/.test(t)) add("FAIL", "style-equals", `${name}: more than 3 "=" in a row.`);
  if (/\p{Extended_Pictographic}/u.test(t)) add("WARN", "style-emoji", `${name}: emoji found.`);
  for (const w of AI_WORDS) if (rx(`\\b${w.replace(/[-']/g, ".")}\\b`).test(t)) add("WARN", "style-ai", `${name}: "${w}".`);
  const notX = (t.match(/\bnot (just |only )?[a-z][^.;]{0,40}[,;] (it's|it is|but)\b/gi) || []).length;
  if (notX > 1) add("WARN", "style-notx", `${name}: "not X, it's Y" pattern ${notX} times (max 1).`);
}
if (article !== null) {
  const open = article.match(/\[(CONFIRM|GATE|PUBLISH DATE)[^\]]*\]/g) || [];
  add(open.length ? (args.includes("--release") ? "FAIL" : "WARN") : "PASS", "article-brackets", open.length ? `Article has ${open.length} open bracket(s): ${[...new Set(open)].slice(0, 6).join(", ")}` : "No open brackets.");
}

// 5. Privacy and offline safety of the page code.
const extLoad = pageHtml.match(/<(script|link|img|iframe|source|audio|video)\b[^>]*\b(src|href)\s*=\s*["']?\s*(https?:)?\/\/[^"'\s>]+/gi) || [];
const extMore = pageHtml.match(/\bsrcset\s*=\s*["'][^"']*(https?:)?\/\/|url\(\s*["']?(https?:)?\/\/|@import\s+["']?(url\()?\s*["']?(https?:)?\/\/|\bimport\s*(\(|[^;]*from)\s*["']https?:/gi) || [];
extLoad.push(...extMore);
if (extLoad.length) add("FAIL", "priv-external", `Page loads from another site: ${extLoad[0].slice(0, 90)}`);
else add("PASS", "priv-external", "Page loads nothing from other sites.");
const net = pageHtml.match(/\b(fetch\s*\(|XMLHttpRequest|sendBeacon|new\s+WebSocket|EventSource)/g) || [];
if (net.length) add("FAIL", "priv-network", `Page code has network calls: ${[...new Set(net)].join(", ")}`);
const cspMeta = (pageHtml.match(/<meta http-equiv=["']Content-Security-Policy["'] content="([^"]*)"/i) || [, ""])[1];
if (cspMeta) {
  const scriptSrc = (cspMeta.match(/script-src([^;]*)/) || [, ""])[1];
  if (/'unsafe-inline'/.test(scriptSrc)) add("WARN", "sec-csp", "script-src allows 'unsafe-inline'. Run node tools/csp-hash.mjs to use hashes instead.");
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi; let mm, missing = 0;
  while ((mm = re.exec(pageHtml))) { const h = "'sha256-" + createHash("sha256").update(mm[1], "utf8").digest("base64") + "'"; if (!/'unsafe-inline'/.test(scriptSrc) && !scriptSrc.includes(h)) missing++; }
  if (missing) add("FAIL", "sec-csp-hash", `${missing} inline script(s) have no matching CSP hash, so the browser will block them. Run node tools/csp-hash.mjs.`);
  else add("PASS", "sec-csp", "CSP present and matches the inline scripts.");
  if (/\son[a-z]+\s*=\s*["']/i.test(pageHtml.replace(/<script[\s\S]*?<\/script>/gi, ""))) add("FAIL", "sec-inline-handler", "Inline event handler found (onclick= etc.); the CSP blocks it. Use addEventListener.");
}
if (!cspMeta) add("WARN", "sec-csp", "No Content-Security-Policy meta tag. Suggested: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
if (/\binnerHTML\s*=\s*[^;]*\b(value|location|hash|search|localStorage|JSON\.parse)\b/.test(pageHtml)) add("WARN", "sec-innerhtml", "innerHTML is set from user-controlled input; check for escaping.");

// 6. Service worker: every pre-cached file exists, and the cache name moved when the page changed.
const sw = load(join(FLOOR, "sw.js"));
if (sw) {
  const assets = (sw.match(/ASSETS\s*=\s*\[([^\]]*)\]/) || [, ""])[1].match(/["']([^"']+)["']/g) || [];
  for (const a of assets.map((s) => s.slice(1, -1))) {
    const f = a === "./" ? "index.html" : a.replace(/^\.\//, "");
    if (!existsSync(join(FLOOR, f))) add("FAIL", "sw-asset", `sw.js pre-caches "${a}" but floor/${f} does not exist, so the offline copy never installs.`);
  }
  const base = opt("--base");
  if (base) {
    try {
      const changed = execFileSync("git", ["diff", "--name-only", base, "--", "floor/"], { cwd: ROOT, encoding: "utf8" }).split("\n");
      const pageChanged = changed.some((f) => /^floor\/.*\.(html|webmanifest|png)$/.test(f));
      if (changed.includes("floor/claims.json")) add("WARN", "claims-changed", "floor/claims.json changed in this pull request. An owner must review it, because weakening it weakens every check.");
      if (pageChanged && !changed.includes("floor/sw.js")) add("FAIL", "sw-bump", "Floor files changed but floor/sw.js (CACHE name) did not. Returning visitors would keep the old page.");
      else add("PASS", "sw-bump", "Cache name rule respected.");
    } catch { add("WARN", "sw-bump", `Could not diff against ${base}.`); }
  }
} else add("WARN", "sw", "No floor/sw.js found.");

// 7. Claims housekeeping.
if (C.review_by && new Date(C.review_by) < new Date()) add("FAIL", "review-date", `claims.json review date ${C.review_by} has passed. Re-open the sources.`);
for (const s of C.sources) if (s.url && !/^https:\/\//.test(s.url)) add("FAIL", "source-url", `Source ${s.id} is not https.`);

// Report.
const fails = results.filter((r) => r.level === "FAIL").length;
const warns = results.filter((r) => r.level === "WARN").length;
if (args.includes("--json")) console.log(JSON.stringify({ fails, warns, results }, null, 2));
else {
  console.log(`MVL drift guard, claims ${C.version}, checked ${docs.map((d) => d[0]).join(" and ")}`);
  for (const r of results.filter((r) => r.level !== "PASS")) console.log(`${r.level}  ${r.id}  ${r.msg}`);
  console.log(`Result: ${fails ? "FAIL" : "PASS"} (${fails} fail, ${warns} warn, ${results.length - fails - warns} pass)`);
}
process.exit(fails ? 1 : 0);
