// Doar pe cele 196 de liste reale: ce poziții rămân fără preț, pe familii, și cât ar crește acoperirea dacă fiecare familie ar avea preț.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const OF = require(path.join(__dirname, "lib", "core.js"));
const R = JSON.parse(fs.readFileSync(path.join(OUT, "raport_liste.json"), "utf8")).filter(r => r.tip === "liste");
const JUNK = /ai-broker|etsy|\\vali\\|rezumat-lunar|prezenta-|zile de concediu|cheltuieli|munca copie|plăti și încasări|plati si incasari|manual_de_utilizare|instrucțiuni-pentru|instructiuni|db68-|eurusd|quantum|exemplu oferta scurta|\\arhitectura\\|parti desenate|\\planuri|_plan |plan parter|plan etaj|plan demisol|plan mansarda|plan mezanin|plan supanta|planuri-|\bschema\b|-is0|_is0|is01-10|ic0\d_|it0\d|c2-t\.|s0\d_|studiu|coordon/i;
const LISTA = /list|cantit|ofert|deviz|buget|antemas|centraliz|cerere|f3|f4|solicitare|manopera|hidranti|instalat|sanitar|termic|hvac|gaze|canaliz|ventil|climat|incalz|echipam|registru|pret/i;
const keep = R.filter(r => !JUNK.test(r.f) && r.n >= 3 && (LISTA.test(r.f) || r.pct >= 30));
const seen = new Set(), files = new Set();
for (const r of keep) { const k = [r.n, r.sig, r.est, r.norm, r.none, r.val].join("|"); if (seen.has(k)) continue; seen.add(k); files.add(r.f); }
// rândurile fără preț le iau din pret.js rulat din nou doar pe aceste fișiere
process.argv[2] = "x";
const C = JSON.parse(fs.readFileSync(path.join(OUT, "compact.json"), "utf8"));
const P = JSON.parse(fs.readFileSync(path.join(OUT, "r_pret.json"), "utf8"));
const byH = new Map(P.files.map(s => [s.h, s]));
const short = f => f.replace(/^C:\\Users\\Admin\\(OneDrive\\)?/i, "");
const D = JSON.parse(fs.readFileSync(path.join(OUT, "date.json"), "utf8"));
// același tarif ca în pret.js (refolosesc fișierul ca modul)
const src = fs.readFileSync(path.join(__dirname, "pret.js"), "utf8").split("\nif (process.argv[2] === \"proba\")")[0];
const autoPrice = new Function("require", "__dirname", "process", src + "\nreturn autoPrice;")(require, __dirname, process);
const g = {}; let tot = 0, none = 0;
for (const F of C.files) {
  if (!files.has(F.f)) continue;
  for (const r of F.rows) {
    const [si, row, di, um, cant, pret, cod, cap0, hid] = r; if (hid) continue; tot++;
    const it = { den: C.dens[di], um, cod, cap0, cap: cap0 }; let x = null; try { x = autoPrice(it); } catch (e) { }
    if (x && x.p > 0) continue; none++;
    let fam = ""; try { fam = OF.classify(it.den, um).fam || ""; } catch (e) { }
    const k = fam || "(nerecunoscut)"; const e = g[k] = g[k] || { n: 0, ex: [] }; e.n++; if (e.ex.length < 4) e.ex.push(it.den.slice(0, 60) + " [" + um + "]");
  }
}
const out = Object.entries(g).sort((a, b) => b[1].n - a[1].n);
let cum = tot - none; const lines = [`poziții ${tot}, cu preț ${tot - none} (${Math.round((tot - none) / tot * 100)}%), fără preț ${none}`];
for (const [k, e] of out.slice(0, 40)) { cum += e.n; lines.push(`${k} | ${e.n} | acoperire dacă ar avea preț: ${Math.round(cum / tot * 100)}% | ${e.ex.join(" ; ")}`); }
fs.writeFileSync(path.join(OUT, "r_lipsa2.txt"), lines.join("\n"));
console.log(lines.join("\n"));
