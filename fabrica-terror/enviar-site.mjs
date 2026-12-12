#!/usr/bin/env node
// Manda o estado do calendário e as thumbnails pro site https://lendas.admei.cloud (Hostinger).
// Uso: node enviar-site.mjs   (o agendador chama no fim de cada rodada)
// Também: node enviar-site.mjs --referencias   → imprime as referências que o dono mandou pelo site (JSON)
//         node enviar-site.mjs --marcar <id> "<resposta>"   → marca a referência como usada
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SITE = "https://lendas.admei.cloud/api.php";
const env = {};
for (const l of fs.readFileSync(path.join(AQUI, ".env.local"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2]; }
const H = { "x-token": env.LENDAS_API_TOKEN };
const args = process.argv.slice(2);

if (args[0] === "--referencias") {
  const r = await fetch(`${SITE}?acao=referencias`, { headers: H });
  console.log(JSON.stringify(await r.json(), null, 1)); process.exit(0);
}
if (args[0] === "--marcar") {
  const r = await fetch(`${SITE}?acao=marcar&id=${encodeURIComponent(args[1])}`, { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify({ status: "usada", resposta: args.slice(2).join(" ") }) });
  console.log(r.status === 200 ? "marcada" : "erro " + r.status); process.exit(0);
}

if (args[0] === "--deploy") {
  // sobe a página do estúdio (fabrica-comum/painel/index.php) e confere se abriu sem erro
  const r = await fetch(`${SITE}?acao=deploy&arquivo=index.php`, { method: "POST", headers: H, body: fs.readFileSync(path.join(AQUI, "../fabrica-comum/painel/index.php")) });
  const t = await (await fetch("https://lendas.admei.cloud/")).text();
  console.log(r.ok && t.includes("LENDAS") ? "página publicada" : `erro: ${r.status} ${t.slice(0, 200)}`); process.exit(0);
}
const est = JSON.parse(fs.readFileSync(path.join(AQUI, "estado.json"), "utf8"));
// 2º canal (Grana com Nico): vai junto no mesmo painel, em est.nico
const NICO = path.resolve(AQUI, "../fabrica-nico");
const lerJ = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
for (const [k, dir] of [["lendas", AQUI], ["nico", NICO]]) {
  const alvo = k === "lendas" ? est : (est.nico = lerJ(path.join(NICO, "estado.json")) || { dias: [] });
  alvo.relatorio = lerJ(path.join(dir, "relatorio-semanal.json"));
  alvo.radar = lerJ(path.join(dir, "radar.json"));
  if (k === "nico") { alvo.metricas = lerJ(path.join(NICO, "metricas.json")); alvo.maratona = lerJ(path.join(NICO, "maratona.json")); }
}
const regPath = path.join(AQUI, "site-hostinger/thumbs-enviadas.json");
const enviadas = fs.existsSync(regPath) ? JSON.parse(fs.readFileSync(regPath, "utf8")) : {};
for (const d of [...est.dias, ...(est.nico?.dias || [])]) {
  if (!d.pasta) continue;
  const png = path.join(AQUI, "../motions", d.pasta, "thumb-youtube.png");
  if (!fs.existsSync(png)) continue;
  const mtime = fs.statSync(png).mtimeMs;
  if (enviadas[d.pasta] !== mtime) {
    const jpg = path.join(AQUI, "site-hostinger", "tmp-thumb.jpg");
    spawnSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "scale=640:-2", "-q:v", "4", jpg]);
    const r = await fetch(`${SITE}?acao=thumb&nome=${d.pasta}`, { method: "POST", headers: H, body: fs.readFileSync(jpg) });
    if (r.ok) enviadas[d.pasta] = mtime;
    fs.rmSync(jpg, { force: true });
  }
  if (enviadas[d.pasta]) d.thumb = `thumbs/${d.pasta}.jpg`;
}
fs.writeFileSync(regPath, JSON.stringify(enviadas, null, 1));
const mPath = path.join(AQUI, "metricas.json");
if (fs.existsSync(mPath)) est.metricas = JSON.parse(fs.readFileSync(mPath, "utf8"));
const marPath = path.join(AQUI, "maratona.json");
if (fs.existsSync(marPath)) est.maratona = JSON.parse(fs.readFileSync(marPath, "utf8"));
const r = await fetch(`${SITE}?acao=estado`, { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify(est) });
console.log(r.ok ? `site atualizado (${est.dias.length} dias)` : `erro ao atualizar o site: ${r.status}`);
