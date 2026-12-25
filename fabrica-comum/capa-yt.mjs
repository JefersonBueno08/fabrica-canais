#!/usr/bin/env node
// Define a capa (thumbnail) de vídeos já enviados. Pedido em capas/pedido.json: [{"canal":"nico","item":"nico/2026-12-02-x","id":"VIDEOID"}]
// Usa fila/<item>/thumb.png; se não existir, gera pelo thumb.mjs do canal a partir do roteiro.json (sem gastar voz).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FAB = { lendas: "fabrica-terror", nico: "fabrica-nico", juca: "fabrica-juca" };
const pedidos = JSON.parse(fs.readFileSync(path.join(RAIZ, "capas/pedido.json"), "utf8"));
const lerEnv = (f) => Object.fromEntries(fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const resultado = [];
for (const p of pedidos) {
  const dirFila = path.join(RAIZ, "fila", p.item);
  let png = path.join(dirFila, "thumb.png");
  if (p.regenerar) fs.rmSync(png, { force: true });
  try {
    if (!fs.existsSync(png)) {
      const rot = JSON.parse(fs.readFileSync(path.join(dirFila, "roteiro.json"), "utf8"));
      const tmp = path.join(RAIZ, "motions", "capa-" + p.id); fs.mkdirSync(tmp, { recursive: true });
      const c0 = rot.trechos[0].cena || {};
      fs.writeFileSync(path.join(tmp, "episodio.json"), JSON.stringify({ titulo: rot.titulo, cenas: [{ ini: 0, ...c0 }], thumb: rot.thumb, textos: rot.textos }));
      const r = spawnSync(process.execPath, [path.join(RAIZ, FAB[p.canal], "thumb.mjs"), tmp], { encoding: "utf8", cwd: path.join(RAIZ, FAB[p.canal]) });
      if (!fs.existsSync(path.join(tmp, "thumb-youtube.png"))) throw new Error("thumb não gerou: " + (r.stderr || r.stdout || "").slice(-300));
      fs.copyFileSync(path.join(tmp, "thumb-youtube.png"), png);
    }
    if (p.sem_enviar) { resultado.push({ ...p, ok: true, resposta: "gerada, não enviada (prévia)" }); continue; }
    const env = lerEnv(path.join(RAIZ, FAB[p.canal], ".env.local"));
    const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
    const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${p.id}&uploadType=media`, { method: "POST", headers: { authorization: `Bearer ${tk}`, "content-type": "image/png" }, body: fs.readFileSync(png) });
    resultado.push({ ...p, status: r.status, ok: r.ok, resposta: r.ok ? "capa definida" : (await r.text()).slice(0, 300) });
  } catch (e) { resultado.push({ ...p, ok: false, resposta: String(e.message).slice(0, 400) }); }
}
fs.writeFileSync(path.join(RAIZ, "capas/resultado.json"), JSON.stringify(resultado, null, 1));
console.log(JSON.stringify(resultado));
