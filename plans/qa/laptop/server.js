// Server mic, doar pe acest laptop (127.0.0.1): dă aplicației deschise în browser fișierele din out/ și primește înapoi rezultatele (r_*.json).
const http = require("http"), fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "out");
const H = { "Access-Control-Allow-Origin": "https://valentin9077.github.io", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Private-Network": "true" };
http.createServer((q, s) => {
  if (q.method === "OPTIONS") { s.writeHead(204, H); return s.end(); }
  const m = /^\/(get|save)\/([\w.\-]+)$/.exec(q.url || "");
  if (!m) { s.writeHead(404, H); return s.end(); }
  const f = path.join(OUT, m[2]);
  if (m[1] === "get") { if (!fs.existsSync(f)) { s.writeHead(404, H); return s.end(); } s.writeHead(200, Object.assign({ "Content-Type": "application/json; charset=utf-8" }, H)); return fs.createReadStream(f).pipe(s); }
  if (q.method !== "POST" || !/^r_/.test(m[2])) { s.writeHead(405, H); return s.end(); }
  const ch = []; q.on("data", c => ch.push(c)); q.on("end", () => { fs.writeFileSync(f, Buffer.concat(ch)); s.writeHead(200, H); s.end("ok"); });
}).listen(8799, "127.0.0.1", () => console.log("pornit 127.0.0.1:8799"));
