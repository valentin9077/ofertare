// Strânge rezultatele: denumiri unice + pentru fiecare listă rândurile ca trimiteri la denumiri. Scrie out/compact.json și afișează mărimile.
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const OUT = path.join(__dirname, "out");
const recs = fs.readFileSync(path.join(OUT, "liste.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
const D = new Map(), dens = [], files = [];
let rows = 0, none = 0, scan = 0, fail = {};
for (const r of recs) {
  if (!r.items || r.items.length < 3) { if (/scanare|nu are text/i.test(r.notes || "")) scan++; else none++; const k = (r.kind || "?") + ":" + (r.notes || "").slice(0, 40); fail[k] = (fail[k] || 0) + 1; continue; }
  const sh = [], rr = [];
  for (const it of r.items) {
    const [sheet, row, cod, den, um, cant, pret, cap0, hid] = it;
    let si = sh.indexOf(sheet); if (si < 0) { sh.push(sheet); si = sh.length - 1; }
    let di = D.get(den); if (di == null) { di = dens.length; dens.push(den); D.set(den, di); }
    rr.push([si, row, di, um, cant, pret || 0, cod || "", cap0 || "", hid || 0]);
  }
  rows += rr.length;
  files.push({ h: r.h, f: r.f.replace(/^C:\\Users\\Admin\\(OneDrive\\)?/i, ""), kind: r.kind, size: r.size, dup: r.dup.length, dupf: r.dup.slice(0, 3).map(x => x.replace(/^C:\\Users\\Admin\\(OneDrive\\)?/i, "")), sh, indep: r.indep || null, tables: r.tables, notes: r.notes, rows: rr });
}
const C = { dens, files };
const js = JSON.stringify(C); fs.writeFileSync(path.join(OUT, "compact.json"), js);
const gz = zlib.gzipSync(js, { level: 9 }); fs.writeFileSync(path.join(OUT, "compact.json.gz"), gz);
const dj = JSON.stringify(dens);
console.log(JSON.stringify({ fisiere_unice: recs.length, liste_cu_randuri: files.length, randuri: rows, denumiri_unice: dens.length, caractere_denumiri: dj.length, compact_bytes: js.length, gzip_bytes: gz.length, fara_tabel: none, scanari: scan, cu_preturi: files.filter(f => f.rows.some(x => x[5] > 0)).length }));
console.log(JSON.stringify(Object.entries(fail).sort((a, b) => b[1] - a[1]).slice(0, 12)));
