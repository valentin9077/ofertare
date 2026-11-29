// Citește TOATE listele de pe laptop cu exact codul aplicației (imp.js de pe site-ul public).
// Doar citește fișierele lui Valentin; scrie rezultatele numai în folderul Temp\scvscan\liste.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const B = __dirname, OUT = path.join(B, "out");
global.self = global; global.window = global;
const XLSX = require(path.join(B, "lib", "xlsx.full.min.js"));
const P = require(path.join(B, "lib", "pdf.min.js")); P.GlobalWorkerOptions.workerSrc = path.join(B, "lib", "pdf.worker.min.js");
const IMP = require(path.join(B, "lib", "imp.js")).libs({ XLSX, pdfjsLib: P });
const H = "C:\\Users\\Admin";
const ROOTS = process.env.ROOTS ? process.env.ROOTS.split(";") : [H + "\\OneDrive\\Desktop", H + "\\Desktop", H + "\\Downloads", H + "\\Documents", H + "\\OneDrive\\Documents", H + "\\OneDrive\\Documente"];
const SKIPDIR = /^(angajati.*|angajari.*|banca|facturi.*|salari.*|diurne.*|personal|contracte.*|arhicore.*|node_modules|\.git|appdata|\$recycle\.bin|forex-lab|mt5-robot|ai-orchestrator.*|instrumente ai|venv|\.venv|__pycache__|extrase.*|state de plata.*|cheltuieli.*)$/i;
const EXT = /\.(xlsx|xlsm|xls|ods|csv|pdf|docx|doc)$/i;
const MAXB = 25 * 1024 * 1024;
fs.mkdirSync(OUT, { recursive: true });
const log = s => fs.appendFileSync(path.join(OUT, "log.txt"), new Date().toISOString().slice(11, 19) + " " + s + "\n");

function walk(d, acc) {
  let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
  for (const e of ents) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!SKIPDIR.test(e.name)) walk(p, acc); }
    else if (e.isFile() && EXT.test(e.name) && !/^~\$/.test(e.name)) acc.push(p);
  }
}
function indep(buf, name) {           // numărare independentă (fără imp.js): rânduri cu text lung + un număr > 0
  try {
    const wb = XLSX.read(buf, { type: "buffer", cellDates: false }), r = {};
    for (const sn of wb.SheetNames) {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, blankrows: false });
      let n = 0;
      for (const row of rows) { let t = false, q = false; for (const c of row) { if (typeof c === "string" && (c.match(/[A-Za-zĂÂÎȘȚăâîșț]/g) || []).length >= 12) t = true; if (typeof c === "number" && c > 0) q = true; } if (t && q) n++; }
      r[sn] = n;
    }
    return r;
  } catch (e) { return null; }
}
const withTimeout = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(() => ok({ notes: ["timeout"], tables: [] }), ms))]);

(async () => {
  const files = []; for (const r of ROOTS) if (fs.existsSync(r)) walk(r, files);
  log("fișiere găsite: " + files.length);
  const seen = new Map(), res = fs.createWriteStream(path.join(OUT, "liste.jsonl"));
  let k = 0, okf = 0, rows = 0;
  for (const f of files) {
    k++;
    let st; try { st = fs.statSync(f); } catch (e) { continue; }
    if (st.size > MAXB || st.size < 200) continue;
    let buf; try { buf = fs.readFileSync(f); } catch (e) { continue; }
    const h = crypto.createHash("sha1").update(buf).digest("hex").slice(0, 16);
    if (seen.has(h)) { seen.get(h).dup.push(f); continue; }
    const rec = { h, f, size: st.size, dup: [] }; seen.set(h, rec);
    let r; try { r = await withTimeout(IMP.readFile({ name: path.basename(f), data: buf }), 90000); } catch (e) { r = { notes: ["eroare: " + e.message], tables: [] }; }
    const ok = (r.tables || []).filter(t => t.ok && t.items && t.items.length);
    rec.kind = r.kind; rec.notes = (r.notes || []).join(" | ").slice(0, 300);
    rec.tables = ok.map(t => ({ name: t.name, n: t.items.length, warn: (t.warn || []).join(" | ").slice(0, 200) }));
    rec.items = []; ok.forEach(t => t.items.forEach(i => rec.items.push([i.sheet || t.name, i.row, i.cod || "", i.den || "", i.um || "", i.cant || 0, i.pret || 0, i.cap0 || "", i.hid ? 1 : 0])));
    if (/\.(xlsx|xlsm|xls|ods)$/i.test(f)) rec.indep = indep(buf, f);
    if (rec.items.length) { okf++; rows += rec.items.length; }
    if (k % 25 === 0) log(k + "/" + files.length + " liste cu rânduri: " + okf + " rânduri: " + rows);
  }
  for (const rec of seen.values()) res.write(JSON.stringify(rec) + "\n");
  res.end();
  log("GATA. fișiere: " + files.length + " unice: " + seen.size + " liste cu rânduri: " + okf + " rânduri: " + rows);
})().catch(e => log("EROARE " + e.stack));
