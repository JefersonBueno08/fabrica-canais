#!/usr/bin/env node
// Radar de referências no YouTube: para cada canal/vídeo da lista radar/refs-lista.json mede idade do canal, inscritos,
// frequência de postagem, % de Shorts, duração, e os vídeos que mais crescem (views por hora). Só leitura (API oficial).
// Grava radar/refs.json e radar/refs.md. Usa o token do YouTube do Nico (fabrica-nico/.env.local).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// qualquer erro vira um relatório legível (nunca derruba o resto do radar)
process.on("uncaughtException", (e) => { fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true }); fs.writeFileSync(path.join(RAIZ, "radar/refs.md"), "# ERRO ao ler as referências\n" + String(e && e.stack || e).slice(0, 1500)); console.log("erro:", e && e.message); process.exit(0); });
const lista = JSON.parse(fs.readFileSync(path.join(RAIZ, "radar/refs-lista.json"), "utf8"));
const env = Object.fromEntries(fs.readFileSync(path.join(RAIZ, "fabrica-nico/.env.local"), "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
const get = async (u) => (await fetch("https://www.googleapis.com/youtube/v3/" + u, { headers: { authorization: `Bearer ${tk}` }, signal: AbortSignal.timeout(30000) })).json();
const segDe = (d) => { const m = String(d).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
const agora = Date.now();
const resumoVideo = (v) => {
  const h = Math.max(1, (agora - new Date(v.snippet.publishedAt)) / 36e5), s = segDe(v.contentDetails.duration);
  return { id: v.id, titulo: v.snippet.title, publicado: v.snippet.publishedAt, horas: Math.round(h), views: +v.statistics.viewCount || 0, curtidas: +v.statistics.likeCount || 0, comentarios: +v.statistics.commentCount || 0, vph: Math.round((+v.statistics.viewCount || 0) / h), duracao_s: s, tipo: s <= 180 ? "short" : "longo", canal: v.snippet.channelTitle, thumb: v.snippet.thumbnails?.maxres?.url || v.snippet.thumbnails?.high?.url, descricao: (v.snippet.description || "").slice(0, 400), tags: (v.snippet.tags || []).slice(0, 12) };
};
const saida = { gerado: new Date().toISOString(), canais: [], videos: [] };

for (const ref of lista.canais || []) {
  try {
    const q = ref.handle ? `forHandle=${ref.handle}` : `id=${ref.id}`;
    const ch = (await get(`channels?part=snippet,statistics,contentDetails&${q}`)).items?.[0];
    if (!ch) { saida.canais.push({ ref, erro: "canal não encontrado" }); continue; }
    const ids = []; let pt = "";
    for (let i = 0; i < 4; i++) { const r = await get(`playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${pt ? "&pageToken=" + pt : ""}`); ids.push(...(r.items || []).map((x) => x.contentDetails.videoId)); pt = r.nextPageToken; if (!pt) break; }
    const vids = [];
    for (let i = 0; i < ids.length; i += 50) vids.push(...((await get(`videos?part=snippet,statistics,contentDetails&id=${ids.slice(i, i + 50).join(",")}`)).items || []));
    const lv = vids.map(resumoVideo);
    const dias30 = lv.filter((v) => v.horas <= 24 * 30), dias7 = lv.filter((v) => v.horas <= 24 * 7);
    const idadeDias = Math.round((agora - new Date(ch.snippet.publishedAt)) / 864e5);
    saida.canais.push({
      ref, titulo: ch.snippet.title, link: ch.snippet.customUrl ? "https://youtube.com/" + ch.snippet.customUrl : "https://youtube.com/channel/" + ch.id,
      criado: ch.snippet.publishedAt, idade_dias: idadeDias, inscritos: +ch.statistics.subscriberCount, videos_total: +ch.statistics.videoCount, views_total: +ch.statistics.viewCount,
      videos_ultimos_30_dias: dias30.length, videos_ultimos_7_dias: dias7.length, pct_shorts: lv.length ? Math.round(lv.filter((v) => v.tipo === "short").length / lv.length * 100) : null,
      duracao_media_longos_min: (() => { const l = lv.filter((v) => v.tipo === "longo"); return l.length ? Math.round(l.reduce((s, v) => s + v.duracao_s, 0) / l.length / 6) / 10 : null; })(),
      duracao_media_shorts_s: (() => { const l = lv.filter((v) => v.tipo === "short"); return l.length ? Math.round(l.reduce((s, v) => s + v.duracao_s, 0) / l.length) : null; })(),
      top_vph: [...lv].sort((a, b) => b.vph - a.vph).slice(0, 8), top_views: [...lv].sort((a, b) => b.views - a.views).slice(0, 5), recentes: [...lv].sort((a, b) => new Date(b.publicado) - new Date(a.publicado)).slice(0, 8),
    });
  } catch (e) { saida.canais.push({ ref, erro: String(e.message).slice(0, 200) }); }
}
for (const id of lista.videos || []) {
  try { const v = (await get(`videos?part=snippet,statistics,contentDetails&id=${id}`)).items?.[0]; if (v) saida.videos.push(resumoVideo(v)); } catch (e) { saida.videos.push({ id, erro: String(e.message).slice(0, 120) }); }
}
fs.writeFileSync(path.join(RAIZ, "radar/refs.json"), JSON.stringify(saida, null, 1));
const md = ["# Referências no YouTube (engenharia reversa)", `Gerado ${saida.gerado}`, ""];
for (const c of saida.canais) {
  if (c.erro) { md.push(`## ${JSON.stringify(c.ref)}: ${c.erro}`); continue; }
  md.push(`## ${c.titulo} — ${c.inscritos} inscritos, canal com ${c.idade_dias} dias, ${c.videos_ultimos_7_dias} vídeos/7d, ${c.videos_ultimos_30_dias}/30d, ${c.pct_shorts}% Shorts (média ${c.duracao_media_shorts_s}s), longos ${c.duracao_media_longos_min} min`, c.link, "Mais rápidos (views/hora):",
    ...c.top_vph.map((v) => `- ${v.titulo} — ${v.vph}/h, ${v.views} views em ${v.horas} h, ${v.tipo} ${v.duracao_s}s, ${v.curtidas} curtidas · https://youtu.be/${v.id} · ${v.thumb}`), "");
}
md.push("## Vídeos avulsos", ...saida.videos.map((v) => `- ${v.titulo} (${v.canal}) — ${v.vph}/h, ${v.views} views, ${v.tipo} ${v.duracao_s}s · https://youtu.be/${v.id} · ${v.thumb}`));
fs.writeFileSync(path.join(RAIZ, "radar/refs.md"), md.join("\n"));
console.log(md.slice(0, 40).join("\n"));
