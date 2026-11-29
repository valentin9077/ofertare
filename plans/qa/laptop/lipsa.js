// Ce lipsește: pozițiile fără preț și fără normă, grupate pe familia de lucrări (cum le recunoaște aplicația).
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const OF = require(path.join(__dirname, "lib", "core.js"));
const R = JSON.parse(fs.readFileSync(path.join(OUT, "r_pret.json"), "utf8"));
const g = {};
for (const [den, um, n] of R.top) {
  let fam = ""; try { fam = OF.classify(den, um).fam || ""; } catch (e) { }
  const k = fam || "(nerecunoscut)"; const e = g[k] = g[k] || { n: 0, d: 0, ex: [] }; e.n += n; e.d++; if (e.ex.length < 3) e.ex.push(den.slice(0, 70) + " [" + um + "]");
}
const out = Object.entries(g).sort((a, b) => b[1].n - a[1].n).slice(0, 45).map(([k, e]) => k + " | " + e.n + " rânduri, " + e.d + " denumiri | " + e.ex.join(" ; "));
fs.writeFileSync(path.join(OUT, "r_lipsa.txt"), out.join("\n"));
console.log(out.join("\n"));
console.log("normele folosite (top 15):", JSON.stringify(R.normUse.slice(0, 15)));
