#!/usr/bin/env node
// Lista os últimos uploads do NOSSO canal (id, título, privacidade, publishAt, duração) -> radar/youtube-<canal>.json. Só leitura.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
for (const [canal, fab] of [["lendas", "fabrica-terror"], ["nico", "fabrica-nico"]]) {
  const f = path.join(RAIZ, fab, ".env.local"); if (!fs.existsSync(f)) continue;
  const env = Object.fromEntries(fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
  const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
  const get = async (u) => (await fetch("https://www.googleapis.com/youtube/v3/" + u, { headers: { authorization: `Bearer ${tk}` } })).json();
  const ch = await get("channels?part=contentDetails&mine=true"); const up = ch.items?.[0]?.contentDetails.relatedPlaylists.uploads; if (!up) { console.log(canal, "sem canal"); continue; }
  const pl = await get(`playlistItems?part=contentDetails&maxResults=40&playlistId=${up}`);
  const ids = (pl.items || []).map((x) => x.contentDetails.videoId);
  const vs = await get(`videos?part=snippet,status,contentDetails&id=${ids.join(",")}`);
  const lista = (vs.items || []).map((v) => ({ id: v.id, titulo: v.snippet.title, privacidade: v.status.privacyStatus, publishAt: v.status.publishAt || null, enviado: v.snippet.publishedAt, duracao: v.contentDetails.duration }));
  fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, "radar", `youtube-${canal}.json`), JSON.stringify(lista, null, 1));
  console.log(canal, lista.length, "vídeos");
}
