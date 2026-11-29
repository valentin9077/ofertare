// Produsele din toate listele (doar instalații), în formatul „Adaugă produse” al aplicației: {v, src, items:[[den, um, n, nl, fam, sz, null, 0]]}.
// Aceeași cheie ca aplicația (OF.keyOf(den) | OF.umFamily(um)); n = de câte ori apare, nl = în câte liste.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const OF = require(path.join(__dirname, "lib", "core.js"));
const recs = fs.readFileSync(path.join(OUT, "liste.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
const INST = /sanit|termic|hvac|ventil|gaz|canaliz|hidrant|incendi|climat|incalz|încălz|apa |apă|pluvial|menajer|psi|sprinkl|centrala|central|instalat/i;
const ELEC = /electr|curent|ilumin|cablu|tablou|priza|întrerup|intrerup|lampa|corp de iluminat|fibra|date si voce|cctv|detect.*fum/i;
const M = new Map(), items = []; let rows = 0, kept = 0, skipEl = 0, skipUnk = 0;
for (const r of recs) {
  if (!r.items || r.items.length < 3) continue;
  const seenHere = new Set();
  for (const it of r.items) {
    const [sheet, row, cod, den0, um0, cant, pret, cap0] = it; rows++;
    const den = String(den0 || "").replace(/\s+/g, " ").trim().slice(0, 160), um = um0 || "buc";
    if (den.length < 4 || !/[a-zăâîșț]{3}/i.test(den) || /^(categorie|capitol|subcapitol|total|subtotal|obiect|deviz|cap\.|sectiune|secțiune)\b/i.test(den)) continue;
    const ctx = String(sheet || "") + " " + String(cap0 || "");
    if (ELEC.test(den) || (ELEC.test(ctx) && !INST.test(ctx))) { skipEl++; continue; }
    const k = OF.keyOf(den) + "|" + OF.umFamily(um);
    let i = M.get(k);
    if (i == null) {
      let fam = null, sz = null;
      try { const c = OF.classify(den, um); fam = c.fam || null; const kd = fam ? OF.KINDOF(fam) : ""; sz = kd === "dn" ? (c.dn.length ? Math.max(...c.dn) : null) : kd === "rad" ? (c.rad && c.rad.l) || null : kd === "thick" ? c.thick : kd === "mm" ? c.mm : null; } catch (e) { }
      items.push([den, um, 0, 0, fam, sz, null, 0, INST.test(ctx) ? 1 : 0]); i = items.length - 1; M.set(k, i);
    }
    const y = items[i]; y[2]++; if (!seenHere.has(k)) { seenHere.add(k); y[3]++; } if (INST.test(ctx)) y[8] = 1;
  }
}
// păstrez: produse recunoscute (au familie) + cele nerecunoscute care vin din capitole de instalații și apar în cel puțin 2 liste
const out = items.filter(y => { const ok = y[4] || (y[8] && y[3] >= 2); if (!ok) skipUnk++; return ok; }).map(y => y.slice(0, 8));
out.sort((a, b) => (b[3] - a[3]) || (b[2] - a[2]));
fs.writeFileSync(path.join(OUT, "produse-liste.json"), JSON.stringify({ v: 1, src: [], items: out }));
console.log(JSON.stringify({ randuri: rows, unice: items.length, pastrate: out.length, cu_familie: out.filter(y => y[4]).length, electrice_sarite: skipEl, nerecunoscute_sarite: skipUnk, bytes: fs.statSync(path.join(OUT, "produse-liste.json")).size }));
