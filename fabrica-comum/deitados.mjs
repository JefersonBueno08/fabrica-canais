#!/usr/bin/env node
// Vídeos deitados dos 3 canais em radar/deitados.json: quantas vezes a capa apareceu, cliques, de onde vêm as views e em que ponto as pessoas saem. Só lê. Repositório público: nenhum dado de pessoa.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { lerEnv } from "./metricas.mjs";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), saida = { quando: new Date().toISOString(), canais: {} };
const pega = async (u, tk, o = {}) => { const r = await fetch(u, { ...o, headers: tk ? { authorization: `Bearer ${tk}` } : {}, signal: AbortSignal.timeout(30000) }), j = await r.json(); if (!r.ok) throw new Error(`HTTP ${r.status} ${String(j.error?.message || j.error).slice(0, 160)}`); return j; };
for (const [canal, fab] of [["lendas", "fabrica-terror"], ["nico", "fabrica-nico"], ["juca", "fabrica-juca"]]) try {
  const env = lerEnv(fab), c = saida.canais[canal] = { avisos: [] };
  const tk = (await pega("https://oauth2.googleapis.com/token", null, { method: "POST", body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).access_token;
  const an = async (nome, q) => { try { return (await pega(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=2026-12-01&endDate=${new Date().toISOString().slice(0, 10)}&${q}`, tk)).rows || []; } catch (e) { c.avisos.push(`${nome}: ${e.message}`); return []; } };
  const V3 = "https://www.googleapis.com/youtube/v3/", up = (await pega(V3 + "channels?part=contentDetails&mine=true", tk)).items[0].contentDetails.relatedPlaylists.uploads, ids = []; let pg = "";
  do { const j = await pega(`${V3}playlistItems?part=contentDetails&maxResults=50&playlistId=${up}${pg}`, tk); ids.push(...j.items.map((i) => i.contentDetails.videoId)); pg = j.nextPageToken ? "&pageToken=" + j.nextPageToken : ""; } while (pg && ids.length < 300);
  const vs = []; for (let i = 0; i < ids.length; i += 50) vs.push(...(await pega(`${V3}videos?part=snippet,statistics,contentDetails,status&id=${ids.slice(i, i + 50)}`, tk)).items);
  const L = vs.filter((v) => v.status.privacyStatus === "public" && v.snippet.publishedAt >= "2026-12-01" && /PT(\d+H|([3-9]|\d\d)M)/.test(v.contentDetails.duration)).sort((a, b) => b.statistics.viewCount - a.statistics.viewCount).slice(0, 40);   // 3 min ou mais
  if (!L.length) continue;
  const so = "filters=video==" + L.map((v) => v.id);
  c.origem = Object.fromEntries((await an("origem", `metrics=views&dimensions=insightTrafficSourceType&sort=-views&${so}`)));
  const ret = Object.fromEntries((await an("retencao", `metrics=averageViewPercentage,averageViewDuration&dimensions=video&${so}`)).map(([id, p, s]) => [id, { assistiu_pct: Math.round(p), assistiu_segundos: s }]));
  const imp = Object.fromEntries((await an("capa", `metrics=videoThumbnailImpressions,videoThumbnailImpressionsClickRate&dimensions=video&${so}`)).map(([id, n, r]) => [id, { capa_apareceu: n, capa_cliques_pct: +(+r).toFixed(2) }]));
  c.videos = L.map((v) => ({ id: v.id, titulo: v.snippet.title, dia: v.snippet.publishedAt.slice(0, 10), views: +v.statistics.viewCount || 0, ...imp[v.id], ...ret[v.id] }));
  for (const v of c.videos.slice(0, 3)) v.curva = (await an("curva " + v.id, `metrics=audienceWatchRatio&dimensions=elapsedVideoTimeRatio&filters=video==${v.id}`)).filter((_, i) => i % 5 === 0).map(([t, r]) => [Math.round(t * 100), Math.round(r * 100)]);   // [% do vídeo, % ainda assistindo]
} catch (e) { saida.canais[canal] = { erro: e.message }; }
fs.writeFileSync(path.join(RAIZ, "radar/deitados.json"), JSON.stringify(saida, null, 1));
for (const [k, c] of Object.entries(saida.canais)) console.log(k, c.erro || `${c.videos?.length || 0} deitado(s)`, c.avisos?.join(" | ") || "");
