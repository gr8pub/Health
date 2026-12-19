#!/usr/bin/env node
// Recompute the sha256 hashes of every inline <script> in floor/index.html and write them into
// its Content-Security-Policy meta tag, so script-src needs no 'unsafe-inline'.
// Run after any edit to the page's scripts: node tools/csp-hash.mjs  (add --check to only verify).
// No dependencies, no network.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "floor", "index.html");
const html = readFileSync(FILE, "utf8");

export function inlineHashes(src) {
  const out = [];
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(src))) out.push("'sha256-" + createHash("sha256").update(m[1], "utf8").digest("base64") + "'");
  return out;
}

const want = inlineHashes(html);
const POLICY = "default-src 'none'; script-src " + want.join(" ") +
  "; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'";
const meta = '<meta http-equiv="Content-Security-Policy" content="' + POLICY + '">';
const reMeta = /<meta http-equiv="Content-Security-Policy" content="[^"]*">/i;

if (process.argv.includes("--check")) {
  const cur = (html.match(reMeta) || [""])[0];
  const ok = want.every((h) => cur.includes(h)) && !/script-src[^;]*'unsafe-inline'/.test(cur);
  console.log(ok ? "CSP hashes match the inline scripts." : "CSP hashes do not match. Run: node tools/csp-hash.mjs");
  process.exit(ok ? 0 : 1);
}
if (!reMeta.test(html)) { console.error("No CSP meta tag found in floor/index.html"); process.exit(2); }
writeFileSync(FILE, html.replace(reMeta, meta));
console.log("Updated CSP with " + want.length + " script hash(es).");
