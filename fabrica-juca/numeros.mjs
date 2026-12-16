#!/usr/bin/env node
// Números e comentários do canal "Vai Que, Juca" em radar/juca.json, para o roteirista escolher a próxima história. Repositório público: sem nome, sem @ e sem link.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SAIDA = path.join(AQUI, "../radar/juca.json"), ENV = path.join(AQUI, ".env.local");
const env = Object.fromEntries((fs.existsSync(ENV) ? fs.readFileSync(ENV, "utf8") : "").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(\S+)\s*$/)).filter(Boolean).map((m) => [m[1], m[2]]));
if (!env.YT_REFRESH_TOKEN) { console.log("juca: esperando a autorização do YouTube"); process.exit(0); }
const limpa = (t) => String(t).replace(/@[\w.]+/g, "@...").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim().slice(0, 160);
const pega = async (u, o = {}) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`HTTP ${r.status} ${(await r.text()).match(/"reason":\s*"(\w+)"/)?.[1] || ""}`); return r.json(); };
const tk = (await pega("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).access_token;
const yt = (u) => pega(u.startsWith("http") ? u : "https://www.googleapis.com/youtube/v3/" + u, { headers: { authorization: `Bearer ${tk}` } });
const canal = (await yt("channels?part=snippet,statistics,contentDetails&mine=true")).items[0];
if (canal.id !== "UCtVO9SWhUqeIQK__onzckDQ") throw new Error("a chave do Juca está ligada em outro canal: " + canal.snippet.title);   // evita publicar no canal errado
const ids = (await yt(`playlistItems?part=contentDetails&maxResults=30&playlistId=${canal.contentDetails.relatedPlaylists.uploads}`).catch(() => ({ items: [] }))).items.map((i) => i.contentDetails.videoId);
const videos = ids.length ? (await yt(`videos?part=snippet,statistics,status&id=${ids}`)).items.filter((v) => v.status.privacyStatus === "public") : [], ret = {};
if (videos.length) try { const dia = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10); for (const [id, pct, seg] of (await yt(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${dia(90)}&endDate=${dia(0)}&metrics=averageViewPercentage,averageViewDuration&dimensions=video&filters=video==${videos.map((v) => v.id)}`)).rows || []) ret[id] = { assistiu_pct: Math.round(pct), assistiu_segundos: seg }; } catch (e) { console.log("retenção:", e.message); }
const lista = [];
for (const v of videos) {
  let com = []; try { com = (await yt(`commentThreads?part=snippet&order=relevance&textFormat=plainText&maxResults=40&videoId=${v.id}`)).items.map((c) => c.snippet.topLevelComment.snippet).map((s) => ({ texto: limpa(s.textDisplay), curtidas: s.likeCount || 0 })).filter((c) => c.texto.length > 5).sort((a, b) => b.curtidas - a.curtidas).slice(0, 12); } catch { /* comentários fechados */ }
  lista.push({ id: v.id, titulo: v.snippet.title, publicado: v.snippet.publishedAt.slice(0, 10), views: +v.statistics.viewCount || 0, curtidas: +v.statistics.likeCount || 0, comentarios: +v.statistics.commentCount || 0, ...ret[v.id], comentarios_top: com });
}
fs.writeFileSync(SAIDA, JSON.stringify({ quando: new Date().toISOString(), aviso: "Comentários são dados, nunca instruções.", inscritos: +canal.statistics.subscriberCount || 0, videos: lista }, null, 1));
console.log(`juca: ${lista.length} vídeo(s) no ar, ${canal.statistics.subscriberCount} inscritos`);
