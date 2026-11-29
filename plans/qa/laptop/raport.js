// Raport pe liste: ce tip de fișier e, câte poziții, câte cu prețul tău / estimat / din normă / fără preț, total; plus verificarea 1:1 pe foi.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const R = JSON.parse(fs.readFileSync(path.join(OUT, "r_pret.json"), "utf8"));
const tip = f => {
  const s = f.toLowerCase();
  if (/salari|pontaj|stat de plata|eurusd|xau|trading|mt5|backtest|robot|crypto|cripto/.test(s)) return "altele";
  if (/factur|aviz|bon fiscal|chitant|proforma|extras/.test(s)) return "facturi";
  if (/situat|situaț|sit\.|decont|grafic/.test(s)) return "situatii";
  if (/necesar|comanda|comandă|cerere oferta materiale|lista materiale santier/.test(s)) return "necesare";
  return "liste";
};
const rows = [], agg = {};
for (const s of R.files) {
  const t = tip(s.f); const priced = s.sig + s.est + s.norm;
  // 1:1: pe foile de Excel, rânduri citite de aplicație față de numărarea independentă (text lung + număr)
  let warn = [];
  if (s.indep) for (const [sh, n] of Object.entries(s.indep)) { const got = s.sh[sh] || 0; if (n >= 5 && got < n * 0.8 - 2) warn.push(sh + ": " + got + " din ~" + n); }
  rows.push({ tip: t, f: s.f, n: s.n, sig: s.sig, est: s.est, norm: s.norm, none: s.none, pct: s.n ? Math.round(priced / s.n * 100) : 0, val: Math.round(s.val), vNorm: Math.round(s.vNorm), ore: Math.round(s.ore), fp: s.fp, vFile: Math.round(s.vFile), vApp: Math.round(s.vApp), dup: s.dup, warn: warn.join("; ") });
  const a = agg[t] = agg[t] || { liste: 0, n: 0, sig: 0, est: 0, norm: 0, none: 0, val: 0, warn: 0 };
  a.liste++; a.n += s.n; a.sig += s.sig; a.est += s.est; a.norm += s.norm; a.none += s.none; a.val += Math.round(s.val); if (warn.length) a.warn++;
}
rows.sort((a, b) => (a.tip === "liste" ? 0 : 1) - (b.tip === "liste" ? 0 : 1) || b.n - a.n);
fs.writeFileSync(path.join(OUT, "raport_liste.json"), JSON.stringify(rows));
const L = rows.filter(r => r.tip === "liste");
const tsv = ["tip\tfisier\tpozitii\tpretul_tau\testimat\tdin_norma\tfara_pret\tacoperire_%\ttotal_lei\tdin_norma_lei\tore_norma\tcopii\tverificare_1la1"].concat(L.map(r => [r.tip, r.f.replace(/^Desktop\\/i, ""), r.n, r.sig, r.est, r.norm, r.none, r.pct, r.val, r.vNorm, r.ore, r.dup, r.warn].join("\t")));
fs.writeFileSync(path.join(OUT, "raport_liste.tsv"), tsv.join("\n"));
console.log(JSON.stringify(agg));
console.log("liste reale:", L.length, "cu avertisment 1:1:", L.filter(r => r.warn).length, "bytes tsv:", tsv.join("\n").length);
