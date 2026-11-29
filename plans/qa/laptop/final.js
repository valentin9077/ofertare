// Tabelul final pentru Valentin: doar listele de cantități / ofertele reale, o singură dată fiecare (copiile identice la un loc).
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const R = JSON.parse(fs.readFileSync(path.join(OUT, "raport_liste.json"), "utf8")).filter(r => r.tip === "liste");
const JUNK = /ai-broker|etsy|\\vali\\|rezumat-lunar|prezenta-|zile de concediu|cheltuieli|munca copie|plăti și încasări|plati si incasari|manual_de_utilizare|instrucțiuni-pentru|instructiuni|db68-|eurusd|quantum|exemplu oferta scurta|\\arhitectura\\|parti desenate|\\planuri|_plan |plan parter|plan etaj|plan demisol|plan mansarda|plan mezanin|plan supanta|planuri-|\bschema\b|-is0|_is0|is01-10|ic0\d_|it0\d|c2-t\.|s0\d_|studiu|coordon/i;
const LISTA = /list|cantit|ofert|deviz|buget|antemas|centraliz|cerere|f3|f4|solicitare|manopera|hidranti|instalat|sanitar|termic|hvac|gaze|canaliz|ventil|climat|incalz|echipam|registru|pret/i;
const keep = R.filter(r => !JUNK.test(r.f) && r.n >= 3 && (LISTA.test(r.f) || r.pct >= 30));
const g = new Map();
for (const r of keep) {
  const k = [r.n, r.sig, r.est, r.norm, r.none, r.val].join("|");
  if (g.has(k)) { g.get(k).copii++; continue; }
  g.set(k, Object.assign({ copii: 1 }, r));
}
const U = [...g.values()].sort((a, b) => b.n - a.n);
const sp = f => { const p = f.split("\\"); if (/^desktop$/i.test(p[0])) p.shift(); const n = p.pop(); return [p.join(" / ") || "(rădăcină)", n]; };
const head = ["Dosar", "Fișier", "Poziții", "Prețul tău", "Estimat din prețurile tale", "Din normă de deviz", "Fără preț", "Acoperire %", "Total manoperă lei", "Total în fișier lei", "Aplicația pe aceleași poziții lei", "Copii identice"];
const lines = [head.join("\t")].concat(U.map(r => { const [d, n] = sp(r.f); return [d, n, r.n, r.sig, r.est, r.norm, r.none, r.pct, r.val, r.fp ? r.vFile : "", r.fp ? r.vApp : "", r.copii - 1 + r.dup].join("\t"); }));
fs.writeFileSync(path.join(OUT, "final.tsv"), lines.join("\n"));
const T = U.reduce((a, r) => { a.n += r.n; a.sig += r.sig; a.est += r.est; a.norm += r.norm; a.none += r.none; return a; }, { n: 0, sig: 0, est: 0, norm: 0, none: 0 });
console.log(JSON.stringify({ liste_unice: U.length, din: keep.length, ...T, acoperire: Math.round((T.sig + T.est + T.norm) / T.n * 100), bytes: lines.join("\n").length }));
