// Pune preț pe toate rândurile din toate listele, exact ca aplicația (aceleași funcții ca în app.js: tarif(), normOf(), normFill(), autoPrice()),
// cu datele contului exportate din aplicație (out/date.json). Nu scrie nimic în afara folderului out/.
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const OF = require(path.join(__dirname, "lib", "core.js"));
const D = JSON.parse(fs.readFileSync(path.join(OUT, "date.json"), "utf8"));
OF.HIST = D.hist || {};
const r2 = n => Math.round(n * 100) / 100, fp1 = n => (Math.round(n * 10) / 10).toString().replace(".", ",");
const catalog = D.catalog || [];
function ref2Items() { const d = D.ref2 || {}, src = d.src || []; return (d.items || []).concat((d.rows || []).map(r => { const z = src[r[3]] || {}; return { d: r[0], u: r[1], p: r[2], pr: z.pr || "", an: z.an || "", s: "s" }; })); }
const REF = ((D.ref && D.ref.items) || []).concat(ref2Items()).filter(r => r.s === "s");
const idxOn = () => !!(D.firma && D.firma.idx);
const idxPct = f => fp1((f - 1) * 100);
function idxUp(e, y) { const f = OF.iccFactor(y); if (f === 1 || !(+e.pret > 0)) return e; e.pret = r2(+e.pret * f); e.lab = (e.lab || "") + " · adus la zi cu indicele INS: +" + idxPct(f) + "% față de " + parseInt(y, 10); return e; }
let TAR = null;
function tarif() {
  if (TAR) return TAR; const S = [], up = idxOn() ? idxUp : (e => e);
  catalog.forEach(c => S.push(up({ den: c.den, desc: c.desc, um: c.um, pret: c.pret, q: c.learned ? OF.QUAL.mine : OF.QUAL.cat, an: c.an || 2026, lab: c.learned ? (c.sec ? "prețul tău (" + String(c.sec).trim() + ")" : "prețul tău") : "lista ta de prețuri", dom: c.dom, sec: c.sec, id: c.id, learned: !!c.learned && !c.imp, fam: c.fam || undefined, sz: c.sz, vars: c.vars }, c.an || (c.h && c.h[0] && String(c.h[0].d || "").slice(0, 4)) || 0)));
  REF.forEach((r, i) => S.push(up({ den: r.d, um: r.u, pret: r.p, q: r.s === "s" ? OF.QUAL.ref : OF.QUAL.weak, an: r.an, lab: (r.pr || "ofertă veche") + (r.an ? ", " + r.an : ""), id: "r" + i }, r.an)));
  return TAR = OF.buildTarif(S);
}
const NORME = D.norme && Array.isArray(D.norme.items) ? D.norme : null;
let TNM = null;
function normTarif() {
  if (TNM) return TNM.T; const S = [];
  ((NORME && NORME.items) || []).forEach((x, i) => { if (x && x[4] && +x[3] > 0) (Array.isArray(x[5]) ? x[5] : [x[5]]).forEach(z => S.push({ den: String(x[1] || ""), fam: x[4], sz: z, vars: x[6] || [], um: x[2], pret: +x[3], q: OF.QUAL.cat, lab: "normă", id: "n" + i })); });
  TNM = { T: OF.buildTarif(S), c: new Map() }; return TNM.T;
}
let NSYM = null;
const SYMRE = /^((?:R[Pp])?[A-Za-z][A-Za-z]{1,4}\d{2}[A-Za-z]{1,3}\d{0,3}[A-Za-z0-9]{0,3}[#%+]?)(?=\s|$|[,;:(])/;
const UMB = u => { const s = OF.strip(String(u || "")).replace(/\./g, "").trim(); if (/^km$/.test(s)) return ["ml", 1000]; if (/^(zeci|10) ?(de )?(m|ml|metri)$/.test(s)) return ["ml", 10]; if (/^(sute|suta|100) ?(de )?(m|ml|metri)$/.test(s)) return ["ml", 100]; if (/^(sute|suta|100) ?(de )?mp$/.test(s)) return ["mp", 100]; if (/^(sute|suta|100) ?(de )?mc$/.test(s)) return ["mc", 100]; if (/^(to|t|tona|tone)$/.test(s)) return ["kg", 1000]; return [OF.umFamily(u), 1]; };
function normBySym(it) {
  if (!NORME) return null;
  if (!NSYM) { const m = new Map(); NORME.items.forEach((x, i) => { if (x && +x[3] > 0) m.set(String(x[0]).toUpperCase(), i); }); NORME.items.forEach((x, i) => { if (x && +x[3] > 0 && Array.isArray(x[8])) x[8].forEach(a => { const k = String(a).toUpperCase(); if (!m.has(k)) m.set(k, i); }); }); NSYM = { m }; }
  for (const src of [it.cod, it.den]) {
    const g = SYMRE.exec(String(src || "").trim()); if (!g) continue;
    const s = g[1].toUpperCase(); let i = NSYM.m.get(s);
    if (i == null && !/[#%+]$/.test(s)) i = NSYM.m.get(s + "#") ?? NSYM.m.get(s + "%") ?? NSYM.m.get(s + "+");
    if (i == null) continue;
    const x = NORME.items[i], a = UMB(it.um), b = UMB(x[2]);
    if (a[0] !== b[0]) continue;
    return { ore: +x[3] * a[1] / b[1], x, lv: 1, why: "simbolul " + x[0] + " din listă" };
  }
  return null;
}
function normOf(it) {
  if (!NORME || !it || !String(it.den || "").trim()) return null;
  const T = normTarif(), key = it.den + "|" + it.um + "|" + (it.cod || "") + "|" + (it.cap0 || it.cap || "");
  if (TNM.c.has(key)) return TNM.c.get(key);
  const bs = normBySym(it); if (bs) { TNM.c.set(key, bs); return bs; }
  let r = null, o = null; try { r = OF.priceItem({ den: it.den, um: it.um, cod: it.cod, cap: it.cap, cap0: it.cap0 }, T); } catch (e) { }
  if (r && typeof r.id === "string" && r.id[0] === "n" && (r.lv <= 2 || (r.lv === 3 && !/preț general|socotit după/.test(r.why || "")))) { const x = NORME.items[+r.id.slice(1)]; if (x && (!r.fam || r.fam === x[4]) && r.p > 0 && !(/^(fiting|proba|teava:pehd)$/.test(x[4]) && /altă variantă/.test(r.why || ""))) o = { ore: r.p, x, lv: r.lv, why: r.why }; }
  TNM.c.set(key, o); return o;
}
const F = (() => { const t = (D.firma && D.firma.tarif) || {}, cost = OF.costZi(t), ts = +t.tinta > 0 && isFinite(+t.tinta); return { cost, tinta: ts ? +t.tinta : cost ? cost.zi : 0, tintaSet: ts }; })();
const normLei = n => { const t = F.tinta; return n && n.ore > 0 && t > 0 ? OF.prodPret(t, 1, 8 / n.ore) : 0; };
const APC = new Map();
function normFill(it) {
  if (!NORME || !it || !String(it.den || "").trim()) return null; const T = tarif(); if (!F.tintaSet || !(F.tinta > 0)) return null;
  const key = it.den + "|" + it.um + "|" + (it.cod || "") + "|" + (it.cap0 || it.cap || ""); if (APC.has(key)) return APC.get(key);
  let r = null, o = null; try { r = OF.priceItem(it, T); } catch (e) { r = 1; }
  if (!r) { const n = normOf(it), L = normLei(n); if (n && L > 0) o = { p: L, lv: 6, why: "norma de deviz " + n.x[0], lab: "normă de deviz", id: null, sym: n.x[0], ore: n.ore }; }
  APC.set(key, o); return o;
}
const autoPrice = it => OF.priceItem(it, tarif()) || normFill(it);
const IDEMRE = /^\W*(?:idem|dtto|ditto|ca mai sus|la fel)\b[\s,.:;-]*/i;
const SZRE = /\b(?:dn|de|d|ø|φ|diam(?:etrul)?|diametru)\s*[=:.]?\s*\d+(?:[.,]\d+)?(?:\s*(?:x|×)\s*\d+(?:[.,]\d+)?)?\s*(?:mm)?\b|\d+(?:\s+\d\/\d|\/\d)?\s*(?:''|"|”|toli|inch)|\b\d+(?:[.,]\d+)?\s*(?:x|×)\s*\d+(?:[.,]\d+)?\s*mm\b|\b\d+\s*mm\b/gi;

if (process.argv[2] === "proba") {          // potrivire cu aplicația: aceleași rânduri, prețurile trebuie să iasă la fel
  const S = JSON.parse(fs.readFileSync(path.join(OUT, "proba_in.json"), "utf8"));
  const o = S.map(it => { const x = autoPrice(it); return x ? [r2(x.p), x.lv] : null; });
  fs.writeFileSync(path.join(OUT, "proba_node.json"), JSON.stringify(o)); console.log(JSON.stringify(o)); process.exit(0);
}

const C = JSON.parse(fs.readFileSync(path.join(OUT, "compact.json"), "utf8"));
const res = [], miss = new Map(), normUse = new Map();
const t0 = Date.now();
for (const Fi of C.files) {
  const s = { h: Fi.h, f: Fi.f, kind: Fi.kind, dup: Fi.dup, n: 0, hid: 0, sig: 0, est: 0, norm: 0, none: 0, val: 0, vSig: 0, vEst: 0, vNorm: 0, ore: 0, fp: 0, vFile: 0, vApp: 0, sh: {}, indep: Fi.indep, tables: Fi.tables };
  let base = "";
  for (const r of Fi.rows) {
    const [si, row, di, um, cant, pret, cod, cap0, hid] = r;
    const d0 = String(C.dens[di] || ""); let dm = d0;
    if (IDEMRE.test(d0)) { if (base) dm = base.replace(SZRE, " ").replace(/\s+/g, " ").trim() + " " + d0.replace(IDEMRE, ""); } else if (d0.trim().length > 6) base = d0;
    if (hid) { s.hid++; continue; }
    s.n++; const shn = Fi.sh[si]; s.sh[shn] = (s.sh[shn] || 0) + 1;
    let x = null; try { x = autoPrice({ den: dm, um, cod, cap0, cap: cap0 }); } catch (e) { }
    const q = +cant || 0;
    if (!x || !(x.p > 0)) { s.none++; const kk = di + "|" + um; miss.set(kk, (miss.get(kk) || 0) + 1); continue; }
    if (x.lv === 6) { s.norm++; s.vNorm += q * x.p; s.ore += q * (x.ore || 0); normUse.set(x.sym, (normUse.get(x.sym) || 0) + 1); }
    else if (x.lv <= 2) { s.sig++; s.vSig += q * x.p; } else { s.est++; s.vEst += q * x.p; }
    s.val += q * x.p; if (pret > 0) { s.fp++; s.vFile += q * pret; s.vApp += q * x.p; }
  }
  res.push(s);
}
const top = [...miss.entries()].sort((a, b) => b[1] - a[1]).slice(0, 1500).map(([kk, n]) => { const [di, um] = kk.split("|"); return [C.dens[+di].slice(0, 160), um, n]; });
fs.writeFileSync(path.join(OUT, "r_pret.json"), JSON.stringify({ nrm: D.nrm, tinta: F.tinta, files: res, top, normUse: [...normUse.entries()].sort((a, b) => b[1] - a[1]) }));
const T = res.reduce((a, s) => { for (const k of ["n", "hid", "sig", "est", "norm", "none", "val", "vSig", "vEst", "vNorm", "ore", "fp", "vFile", "vApp"]) a[k] = (a[k] || 0) + s[k]; return a; }, {});
for (const k in T) T[k] = Math.round(T[k]);
console.log(JSON.stringify({ liste: res.length, sec: Math.round((Date.now() - t0) / 1000), tot: T, nedistincte_fara_pret: miss.size }));
