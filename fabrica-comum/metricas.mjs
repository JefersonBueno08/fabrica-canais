// Números dos canais pro painel: YouTube (Data + Analytics) de cada canal e Instagram do Nico (que recebe as duas séries).
// Só lê. Falha em uma rede vira "erro" naquela rede e não derruba as outras.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const lerEnv = (fab) => { const f = path.join(RAIZ, fab, ".env.local"); return Object.fromEntries((fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")])); };
export const hashtags = (t) => [...new Set((String(t || "").match(/#[\p{L}\p{N}_]{2,30}/gu) || []).map((x) => x.toLowerCase()))].slice(0, 12);
async function pega(url, token, o = {}) {
  const r = await fetch(url, { ...o, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...o.headers }, signal: AbortSignal.timeout(25000) }), j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`HTTP ${r.status} ${String(j.error?.message || j.error || "").slice(0, 160)}`);
  return j;
}
const seg = (d) => { const m = (d || "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
const INICIO = "2026-11-01"; // começo dos canais novos: vídeos pessoais de antes ficam fora

export async function youtube(env, longosIds = new Set()) {
  const s = {};
  try {
    const tk = (await pega("https://oauth2.googleapis.com/token", null, { method: "POST", body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).access_token;
    const V3 = "https://www.googleapis.com/youtube/v3/", AN = `https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${INICIO}&endDate=${new Date().toISOString().slice(0, 10)}`;
    const c = (await pega(V3 + "channels?part=snippet,statistics,contentDetails&mine=true", tk)).items[0];
    s.canal = { nome: c.snippet.title, inscritos: +c.statistics.subscriberCount, views: +c.statistics.viewCount, videos: +c.statistics.videoCount };
    const ids = []; let pg = "";
    do { const j = await pega(`${V3}playlistItems?part=contentDetails&maxResults=50&playlistId=${c.contentDetails.relatedPlaylists.uploads}${pg}`, tk); ids.push(...j.items.map((i) => i.contentDetails.videoId)); pg = j.nextPageToken ? "&pageToken=" + j.nextPageToken : ""; } while (pg && ids.length < 1000);
    const det = []; for (let i = 0; i < ids.length; i += 50) det.push(...(await pega(`${V3}videos?part=snippet,statistics,contentDetails,status&id=${ids.slice(i, i + 50)}`, tk)).items);
    const por = {}; // o Analytics demora 1 a 2 dias: sem ele, as views do próprio vídeo continuam certas
    try { const a = await pega(`${AN}&metrics=views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,shares&dimensions=video&sort=-views&maxResults=200`, tk); for (const [id, , min, dur, ret, insc, comp] of a.rows || []) por[id] = { minutos_assistidos: min, duracao_media_s: dur, retencao_pct: ret, inscritos_ganhos: insc, compart: comp }; } catch (e) { s.aviso_analytics = e.message; }
    const lista = det.filter((v) => v.snippet.publishedAt >= INICIO).map((v) => ({ id: v.id, titulo: v.snippet.title, publicado: v.status.publishAt || v.snippet.publishedAt, duracao_s: seg(v.contentDetails.duration), privacidade: v.status.privacyStatus,
      views: +v.statistics.viewCount || 0, likes: +v.statistics.likeCount || 0, comentarios: +v.statistics.commentCount || 0, ...por[v.id] })).sort((a, b) => b.views - a.views);
    const longo = (v) => longosIds.has(v.id) || v.duracao_s > 180, no_ar = lista.filter((v) => v.privacidade === "public");
    s.shorts = no_ar.filter((v) => !longo(v)); s.longos = no_ar.filter(longo); s.privacidade = Object.fromEntries(lista.map((v) => [v.id, v.privacidade]));
    try { s.diario = ((await pega(`${AN}&metrics=views,subscribersGained,subscribersLost,estimatedMinutesWatched&dimensions=day&sort=day`, tk)).rows || []).map(([dia, views, ganhos, perdidos, minutos]) => ({ dia, views, ganhos, perdidos, minutos })); } catch (e) { s.aviso_analytics = e.message; }
  } catch (e) { s.erro = e.message; }
  return s;
}

export async function instagram({ IG_USER_ID, IG_TOKEN }) {
  if (!IG_USER_ID || !IG_TOKEN) return { erro: "sem chave" };
  const G = "https://graph.facebook.com/v27.0/";
  try {
    const p = await pega(`${G}${IG_USER_ID}?fields=username,followers_count,media_count`, IG_TOKEN);
    const m = (await pega(`${G}${IG_USER_ID}/media?fields=id,caption,permalink,timestamp,like_count,comments_count&limit=100`, IG_TOKEN)).data || [];
    const videos = []; let aviso;
    for (const v of m) {
      let views = null; // views pede a permissão instagram_manage_insights; sem ela, fica vazio em vez de zero
      if (!aviso) try { views = (await pega(`${G}${v.id}/insights?metric=views`, IG_TOKEN)).data?.[0]?.values?.[0]?.value ?? null; } catch (e) { aviso = e.message; }
      videos.push({ link: v.permalink, titulo: (v.caption || "").split("\n")[0].slice(0, 120), publicado: v.timestamp, views, likes: v.like_count || 0, comentarios: v.comments_count || 0 });
    }
    return { nome: p.username, seguidores: p.followers_count, posts: p.media_count, videos, ...(aviso ? { aviso } : {}) };
  } catch (e) { return { erro: e.message }; }
}
