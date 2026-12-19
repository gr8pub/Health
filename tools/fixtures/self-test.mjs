// Proves the guard passes a clean article and catches every planted fault in a bad one.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
const guard = join(here, "..", "mvl-drift-guard.mjs");
const run = (f) => { try { return { code: 0, out: execFileSync("node", [guard, "--article", join(here, f), "--json"], { encoding: "utf8" }) }; } catch (e) { return { code: e.status, out: e.stdout }; } };
let bad = 0;
const good = run("good-article.txt");
if (good.code !== 0) { console.log("FAIL good article should pass:\n" + good.out); bad++; } else console.log("PASS good article passes");
const b = run("bad-article.txt"); const msgs = JSON.parse(b.out).results.filter((r) => r.level === "FAIL").map((r) => r.msg).join("\n");
for (const want of ["two and a third hours", "smallest", "counts as warm", "Firm", "Exercise snacks", "lasting", "10.1%", "I sell nothing", "dash", "never hold your breath", "999"]) {
  if (msgs.toLowerCase().includes(want.toLowerCase())) console.log("PASS caught " + want); else { console.log("FAIL missed " + want); bad++; }
}
if (b.code !== 1) { console.log("FAIL bad article should exit 1"); bad++; }
process.exit(bad ? 1 : 0);
