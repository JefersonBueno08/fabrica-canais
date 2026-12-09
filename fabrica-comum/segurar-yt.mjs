#!/usr/bin/env node
// Segura vídeos agendados: tira o horário de publicação e deixa PRIVADO (não apaga nada). Lê fila/segurar.json { nico:[ids], lendas:[ids] }.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lista = JSON.parse(fs.readFileSync(path.join(RAIZ, "fila/segurar.json"), "utf8"));
for (const [canal, fab] of [["lendas", "fabrica-terror"], ["nico", "fabrica-nico"]]) {
  const ids = lista[canal] || []; if (!ids.length) continue;
  const f = path.join(RAIZ, fab, ".env.local");
  const env = Object.fromEntries(fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
  const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
  const H = { authorization: `Bearer ${tk}`, "content-type": "application/json" };
  for (const id of ids) {
    const g = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${id}`, { headers: H })).json();
    const st = g.items?.[0]?.status; if (!st) { console.log(canal, id, "não achei"); continue; }
    if (st.privacyStatus !== "private") { console.log(canal, id, "JÁ PUBLICADO (" + st.privacyStatus + "), não mexi"); continue; }
    delete st.publishAt; st.privacyStatus = "private";
    const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=status", { method: "PUT", headers: H, body: JSON.stringify({ id, status: st }) });
    const j = await r.json(); console.log(canal, id, r.ok ? "segurado (privado, sem horário)" : "ERRO " + JSON.stringify(j.error?.message || j).slice(0, 160));
  }
}
