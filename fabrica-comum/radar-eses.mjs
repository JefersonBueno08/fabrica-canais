#!/usr/bin/env node
// Radar do canal de referência "E Se?" (@ESeocifial): lista os vídeos mais recentes com views por hora, duração, título e thumb.
// Grava radar/eseo.json e radar/eseo.md. Usa o token do YouTube do Nico (fabrica-nico/.env.local). Só leitura.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = Object.fromEntries(fs.readFileSync(path.join(RAIZ, "fabrica-nico/.env.local"), "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
const H = { authorization: `Bearer ${tk}` };
const get = async (u) => (await fetch("https://www.googleapis.com/youtube/v3/" + u, { headers: H })).json();
const HANDLE = process.argv[2] || "ESeocifial";
const ch = await get(`channels?part=contentDetails,snippet,statistics&forHandle=${HANDLE}`);
const c = ch.items?.[0]; if (!c) { console.log("canal não achado", JSON.stringify(ch).slice(0, 300)); process.exit(1); }
const up = c.contentDetails.relatedPlaylists.uploads;
const ids = []; let pt = "";
for (let i = 0; i < 8; i++) { const r = await get(`playlistItems?part=contentDetails&maxResults=50&playlistId=${up}${pt ? "&pageToken=" + pt : ""}`); ids.push(...(r.items || []).map((x) => x.contentDetails.videoId)); pt = r.nextPageToken; if (!pt) break; }
const vids = [];
for (let i = 0; i < ids.length; i += 50) { const r = await get(`videos?part=snippet,statistics,contentDetails&id=${ids.slice(i, i + 50).join(",")}`); vids.push(...(r.items || [])); }
const agora = Date.now();
const lista = vids.map((v) => { const h = Math.max(1, (agora - new Date(v.snippet.publishedAt)) / 36e5); const dur = (v.contentDetails.duration.match(/\d+/g) || []).map(Number); const seg = v.contentDetails.duration.includes("H") ? dur[0] * 3600 + (dur[1] || 0) * 60 + (dur[2] || 0) : v.contentDetails.duration.includes("M") ? dur[0] * 60 + (dur[1] || 0) : dur[0];
  return { id: v.id, titulo: v.snippet.title, publicado: v.snippet.publishedAt, horas: Math.round(h), views: +v.statistics.viewCount || 0, curtidas: +v.statistics.likeCount || 0, comentarios: +v.statistics.commentCount || 0, vph: Math.round((+v.statistics.viewCount || 0) / h), duracao_s: seg, thumb: v.snippet.thumbnails?.maxres?.url || v.snippet.thumbnails?.high?.url, descricao: (v.snippet.description || "").slice(0, 300), tags: (v.snippet.tags || []).slice(0, 10) }; });
lista.sort((a, b) => b.vph - a.vph);
fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true });
const saida = { canal: c.snippet.title, inscritos: c.statistics.subscriberCount, atualizado: new Date().toISOString(), por_vph: lista.slice(0, 15), recentes: [...lista].sort((a, b) => new Date(b.publicado) - new Date(a.publicado)).slice(0, 10) };
saida.top_geral = [...lista].sort((a, b) => b.views - a.views).slice(0, 40);
fs.writeFileSync(path.join(RAIZ, "radar/eseo.json"), JSON.stringify(saida, null, 1));
fs.writeFileSync(path.join(RAIZ, "radar/eseo-top-geral.md"), ["# E Se? — os 40 vídeos mais vistos de todos os tempos (premissa/título, duração, views, curtidas)", "Remodelar a PREMISSA no nosso universo (nunca copiar tema nem texto).", "", ...saida.top_geral.map((v, i) => `${i + 1}. ${v.titulo} — ${v.views} views, ${Math.round(v.duracao_s / 6) / 10} min, ${v.curtidas} curtidas · ${v.thumb}`)].join("\n"));
const md = ["# Radar E Se? (views por hora)", `Atualizado ${saida.atualizado} · inscritos ${saida.inscritos}`, "", ...lista.slice(0, 15).map((v) => `- **${v.titulo}** — ${v.vph} views/h (${v.views} views em ${v.horas} h), ${Math.round(v.duracao_s / 60 * 10) / 10} min, ${v.curtidas} curtidas · https://youtu.be/${v.id}`)];
fs.writeFileSync(path.join(RAIZ, "radar/eseo.md"), md.join("\n"));
console.log(md.slice(0, 12).join("\n"));
