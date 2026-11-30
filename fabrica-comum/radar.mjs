#!/usr/bin/env node
// Radar viral: acha no YouTube os vídeos do nicho que mais cresceram nas últimas horas (views por hora),
// pega título, canal, duração e a 1ª frase da descrição, e grava <fabrica>/radar.json.
// A produção diária lê o radar.json e faz a engenharia reversa (estrutura, gancho, ritmo), nunca cópia.
// Uso: node radar.mjs lendas|nico [--horas 72]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const canal = process.argv[2] === "nico" ? "nico" : "lendas";
const FAB = path.resolve(AQUI, "..", canal === "nico" ? "fabrica-nico" : "fabrica-terror");
const iH = process.argv.indexOf("--horas"); const HORAS = iH > 0 ? +process.argv[iH + 1] : 72;
const env = {};
for (const l of fs.readFileSync(path.join(FAB, ".env.local"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2]; }
const BUSCAS = canal === "nico"
  ? ["como juntar dinheiro", "educação financeira", "juros compostos", "salário mínimo dinheiro", "cartão de crédito dívida", "rico pobre dinheiro diferença", "reserva de emergência", "investir pouco dinheiro"]
  : ["lenda brasileira", "folclore brasileiro terror", "história de terror real", "lenda urbana brasil", "assombração interior", "mula sem cabeça", "lobisomem história", "relato sobrenatural"];
const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
const H = { authorization: `Bearer ${tk}` };
const desde = new Date(Date.now() - HORAS * 3600e3).toISOString();
const ids = new Set();
for (const q of BUSCAS) {
  const r = await (await fetch(`https://www.googleapis.com/youtube/v3/search?part=id&type=video&maxResults=15&order=viewCount&regionCode=BR&relevanceLanguage=pt&publishedAfter=${desde}&q=${encodeURIComponent(q)}`, { headers: H })).json();
  for (const it of r.items || []) ids.add(it.id.videoId);
}
const lista = [...ids];
const vids = [];
for (let i = 0; i < lista.length; i += 50) {
  const r = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${lista.slice(i, i + 50).join(",")}`, { headers: H })).json();
  for (const v of r.items || []) {
    const horas = Math.max(1, (Date.now() - new Date(v.snippet.publishedAt)) / 3600e3);
    const m = v.contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
    const dur = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
    const views = +v.statistics.viewCount || 0;
    // só português: idioma do áudio pt, ou título com cara de português (sem outros alfabetos nem espanhol óbvio)
    const lang = (v.snippet.defaultAudioLanguage || v.snippet.defaultLanguage || "").toLowerCase();
    const tt = v.snippet.title;
    const pt = lang.startsWith("pt") || (!lang && /[ãõç]|\b(você|não|dinheiro|como|que|pra|meu|minha|nunca|história)\b/i.test(tt) && !/[぀-鿿가-힯]|\b(del|lo|el|los|las|cómo|dinero|nunca mires)\b/i.test(tt));
    if (!pt) continue;
    vids.push({ id: v.id, link: `https://youtu.be/${v.id}`, titulo: v.snippet.title, canal: v.snippet.channelTitle, publicado: v.snippet.publishedAt,
      formato: dur <= 70 ? "Shorts" : "Longo", duracao_s: dur, views, por_hora: Math.round(views / horas), likes: +v.statistics.likeCount || 0, comentarios: +v.statistics.commentCount || 0,
      descricao: (v.snippet.description || "").split("\n").find((l) => l.trim().length > 15)?.slice(0, 200) || "", thumb: v.snippet.thumbnails?.medium?.url || "" });
  }
}
vids.sort((a, b) => b.por_hora - a.por_hora);
const antigo = fs.existsSync(path.join(FAB, "radar.json")) ? JSON.parse(fs.readFileSync(path.join(FAB, "radar.json"), "utf8")) : {};
const saida = { atualizado: new Date().toISOString(), janela_horas: HORAS, buscas: BUSCAS, top: vids.slice(0, 15), analise: antigo.analise || null };
fs.writeFileSync(path.join(FAB, "radar.json"), JSON.stringify(saida, null, 1));
console.log(`radar ${canal}: ${vids.length} vídeos; topo: ${vids.slice(0, 3).map((v) => `${v.titulo.slice(0, 40)} (${v.por_hora}/h)`).join(" | ")}`);
