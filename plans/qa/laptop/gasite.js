// Caută în ofertele lui vechi (fișiere cu prețuri) prețuri pentru lucrările din foaia „Prețuri de completat”.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const OF = require(path.join(__dirname, "lib", "core.js"));
const recs = fs.readFileSync(path.join(OUT, "liste.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
const MINE = /oferta|ofert|preturi manopera|manopera|deviz/i, NOT = /lista-beneficiar|lista-cantitati-oferta|centralizator-20|completat-20|factur|situat|necesar|aviz/i;
const W = [
  ["distribuitor", /distribuitor|colector/i, /buc/], ["ventilator", /ventilator/i, /buc/], ["ui_clima", /unitate (int|interioar)|split|caseta/i, /buc/],
  ["ue_clima", /unitate (ext|exterioar)/i, /buc/], ["freon", /freon|agent frigorific/i, /kg/], ["cablu_ic", /cablu.*interconect/i, /ml|m$/],
  ["cupru", /cupru.*(frigori|freon)|traseu frigorific/i, /ml|m$/], ["boiler", /boiler|puffer|rezervor|acumulator/i, /buc/],
  ["tub_rect", /rectangular/i, /mp|ml|m$/], ["tub_circ", /circular|spiro|tub(ulatura)? flexibil/i, /ml|m$/], ["clapeta", /clapet/i, /buc/],
  ["elastomer", /elastomer|armaflex|k-?flex/i, /ml|m$|mp/], ["sapatura", /sapatur/i, /mc/], ["umplutura", /umplutur/i, /mc/],
  ["suporti", /suport|dispozitiv.*(fixare|sustinere)/i, /kg/], ["placa_nuturi", /placa cu nuturi|nuturi/i, /mp/], ["banda_perim", /banda perimetral|rost de dilatare/i, /ml|m$/],
  ["proba", /proba/i, /ans|buc|sist/], ["pif", /punere in functiune|pif\b/i, /ans|buc|sist/], ["rigola", /rigol/i, /buc|ml|m$/],
  ["antifoc", /antifoc|protectie la foc/i, /buc|ans|sist/], ["vana_3cai", /van[ae].*(3|trei) cai|servomotor/i, /buc/], ["aerisitor", /aerisi/i, /buc/]];
const g = {};
for (const r of recs) {
  if (!r.items || !MINE.test(r.f) || NOT.test(r.f)) continue;
  for (const it of r.items) {
    const [sheet, row, cod, den, um, cant, pret] = it; if (!(pret > 0)) continue;
    const d = OF.strip(den), u = OF.strip(um || "");
    for (const [k, re, ure] of W) if (re.test(d) && ure.test(u)) { (g[k] = g[k] || []).push([Math.round(pret * 100) / 100, um, den.slice(0, 70), r.f.split("\\").slice(-2).join("/").slice(0, 60)]); break; }
  }
}
const out = [];
for (const [k] of W) { const a = (g[k] || []).sort((x, y) => x[0] - y[0]); if (!a.length) { out.push(k + " | -"); continue; }
  const med = a[Math.floor(a.length / 2)][0]; out.push(k + " | n=" + a.length + " | min " + a[0][0] + " | median " + med + " | max " + a[a.length - 1][0] + " | ex: " + a.slice(0, 3).map(x => x[0] + " " + x[1] + " " + x[2] + " (" + x[3] + ")").join(" ;; ")); }
fs.writeFileSync(path.join(OUT, "r_gasite.txt"), out.join("\n")); console.log(out.join("\n"));
