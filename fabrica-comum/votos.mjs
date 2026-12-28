#!/usr/bin/env node
// Conta os votos A/B nos comentários do último episódio publicado de cada série e grava radar/votos.json (a rotina lê pra escrever o próximo).
// Soma YouTube + Instagram. O repositório é público: nunca guarda nome de quem comentou; texto só curto, sem @ e sem link. Teste da contagem: node votos.mjs --teste
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
// cofre da série "O Novo Léo": quanto o público juntou desde a estreia (dinheiro de mentirinha, só existe no desenho)
const VALE = { curtida: 1, comentario: 0.5, seguidor: 2 };
export const totalCofre = (eps, seguidores) => Object.values(eps).reduce((s, e) => s + e.curtidas * VALE.curtida + e.comentarios * VALE.comentario, 0) + Math.max(0, seguidores) * VALE.seguidor;
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// "A" sozinho, "letra b", "opção A", "voto b" ou começo com a letra MAIÚSCULA seguida de pontuação/emoji. "A padaria é linda" não é voto.
export function voto(txt) {
  const s = String(txt).normalize("NFKC").trim(), so = s.normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase();
  if (/^a+$/.test(so) || /^b+$/.test(so)) return so[0].toUpperCase();
  const m = s.match(/\b(?:letra|op[cç][aã]o|voto(?: na| no)?|team|time)\s+([ab])(?![a-zà-ú])/i) || s.match(/^acho q(?:ue)?(?: [eé])?\s+([ab])[^\wà-ú]*$/i) || s.match(/^([ab])\s+(?:claro|com certeza|sem d[uú]vida|sempre)(?![a-zà-ú])/i) || s.match(/^([AB])\s*[^\sA-Za-zÀ-ú0-9]/);
  return m ? m[1].toUpperCase() : null;
}
// texto de comentário vai pro repositório público: sem nome, sem @, sem link, curto
export const limpa = (t) => String(t).replace(/@[\w.]+/g, "@...").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim().slice(0, 120);
// nota do vídeo: views que foram assistidas de verdade + curtidas do Instagram (sem o % ainda, conta metade)
export const nota = (v) => v.views_youtube * (v.assistiu_pct ?? 50) / 100 + 20 * (v.curtidas_instagram || 0);
if (process.argv.includes("--teste")) {
  for (const [t, v] of [["A", "A"], ["b", "B"], ["B!!! 🐺", "B"], ["𝐀𝐚", "A"], ["Acho q b", "B"], ["B claro kakaka", "B"], ["acho que a padaria fecha", null], ["letra a com certeza", "A"], ["Voto na B", "B"], ["A, porque a verdade vale mais", "A"], ["A padaria é linda", null], ["a vó merece", null], ["bom demais", null], ["letra bonita", null], ["", null]]) assert.equal(voto(t), v, t);
  assert.equal(limpa("oi @fulano.1 olha https://x.com/a  isso"), "oi @... olha isso");
  assert.equal(nota({ views_youtube: 1000, assistiu_pct: 60, curtidas_instagram: 10 }), 800); assert.equal(nota({ views_youtube: 100 }), 50);
  assert.equal(totalCofre({ 1: { curtidas: 10, comentarios: 5 }, 2: { curtidas: 1, comentarios: 0 } }, 3), 19.5); assert.equal(totalCofre({}, -4), 0);
  console.log("contagem de votos ok"); process.exit(0);
}
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const lerEnv = (fab) => Object.fromEntries((fs.existsSync(path.join(RAIZ, fab, ".env.local")) ? fs.readFileSync(path.join(RAIZ, fab, ".env.local"), "utf8") : "").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const PLAYLIST = { lendas: "PLbOiLujPITRI", nico: "PLLd_Foum46WE" };
const IG = lerEnv("fabrica-nico"), GRAPH = "https://graph.facebook.com/v27.0";   // as duas séries vão pro Instagram do Nico
const igGet = async (u) => { const j = await (await fetch(u.startsWith("http") ? u : GRAPH + u, { headers: { authorization: `Bearer ${IG.IG_TOKEN}` } })).json(); if (j.error) throw new Error("Instagram: " + j.error.message); return j; };
let igMidias = null;
async function igPost(link) {   // curtidas, nº de comentários e os comentários de um post do Instagram, achado pelo link
  igMidias ??= (await igGet(`/${IG.IG_USER_ID}/media?fields=id,permalink,like_count,comments_count&limit=80`)).data;
  const m = igMidias.find((x) => x.permalink?.replace(/\/$/, "") === String(link).replace(/\/$/, "")); if (!m) return null;
  const c = []; let u = `/${m.id}/comments?fields=text,like_count,username&limit=100`;
  for (let i = 0; u && i < 10; i++) { const j = await igGet(u); c.push(...j.data); u = j.paging?.next; }
  return { curtidas: m.like_count ?? 0, comentarios: m.comments_count ?? 0, c };
}
// soma as curtidas e os comentários de todos os episódios e os seguidores novos (YouTube das Lendas + Instagram). O que falhar fica com o número da contagem anterior.
async function cofre(eps, base) {
  const a = antes.leo?.cofre || {}, c = base.cofre = { vale: VALE, desde: a.desde || {}, agora: { ...a.agora }, episodios: { ...a.episodios } }, erros = [];
  try {
    const env = lerEnv("fabrica-terror"), tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
    const yt = async (u) => { const r = await fetch("https://www.googleapis.com/youtube/v3/" + u, { headers: { authorization: `Bearer ${tk}` } }); if (!r.ok) throw new Error("YouTube HTTP " + r.status); return (await r.json()).items; };
    c.agora.youtube = +(await yt("channels?part=statistics&mine=true"))[0].statistics.subscriberCount;   // shortcut: acima de 1.000 inscritos o YouTube arredonda (1.230), trocar pelo Analytics se incomodar
    if (eps.length) for (const v of await yt(`videos?part=statistics&id=${eps.map((e) => e.y.id)}`)) { const n = eps.find((e) => e.y.id === v.id).r.episodio; c.episodios[n] = { ...c.episodios[n], yc: +v.statistics.likeCount || 0, yk: +v.statistics.commentCount || 0 }; }
  } catch (e) { erros.push(String(e.message).slice(0, 80)); }
  try {
    c.agora.instagram = (await igGet(`/${IG.IG_USER_ID}?fields=followers_count`)).followers_count;
    igMidias ??= (await igGet(`/${IG.IG_USER_ID}/media?fields=id,permalink,like_count,comments_count&limit=80`)).data;   // episódio que já saiu dos 80 últimos mantém o último número
    for (const e of eps) { const m = igMidias.find((x) => e.ig && x.permalink?.replace(/\/$/, "") === e.ig.replace(/\/$/, "")); if (m) c.episodios[e.r.episodio] = { ...c.episodios[e.r.episodio], ic: m.like_count ?? 0, ik: m.comments_count ?? 0 }; }
  } catch (e) { erros.push(String(e.message).slice(0, 80)); }
  for (const rede of ["youtube", "instagram"]) if (c.agora[rede] != null && (!eps.length || c.desde[rede] == null)) c.desde[rede] = c.agora[rede];   // até a estreia, o ponto de partida acompanha o canal
  for (const x of Object.values(c.episodios)) { x.curtidas = (x.yc || 0) + (x.ic || 0); x.comentarios = (x.yk || 0) + (x.ik || 0); }
  c.seguidores_novos = ["youtube", "instagram"].reduce((s, r) => s + Math.max(0, (c.agora[r] ?? 0) - (c.desde[r] ?? 0)), 0);
  c.total = Math.max(a.total || 0, totalCofre(c.episodios, c.seguidores_novos));   // curtida desfeita não tira dinheiro do Léo
  if (erros.length) c.erro = erros.join(" | ");
}
const antes = lerJ(path.join(RAIZ, "radar/votos.json"), {});
const saida = { quando: new Date().toISOString() };
for (const [canal, fab, pastaFila, serie] of [["lendas", "fabrica-terror", "lendas", "pensao"], ["nico", "fabrica-nico", "nico", "padaria"], ["leo", "fabrica-terror", "lendas", "leo"]]) {
  const todos = fs.readdirSync(path.join(RAIZ, "fila", pastaFila)).map((id) => { const d = path.join(RAIZ, "fila", pastaFila, id), r = lerJ(path.join(d, "roteiro.json")), y = lerJ(path.join(d, "feito.json"))?.publicado?.youtube_shorts; return r?.serie === serie && y?.id ? { r, y, ig: lerJ(path.join(d, "redes.json"), {})?.instagram?.link } : null; })
    .filter((e) => e && new Date(e.y.agendado || e.y.quando) < new Date()).sort((a, b) => new Date(a.y.agendado || a.y.quando) - new Date(b.y.agendado || b.y.quando));
  const eps = todos.filter((e) => !e.r.avulso), u = eps.at(-1); if (!u) { saida[canal] = { erro: "nenhum episódio da série publicado ainda" }; if (canal === "leo") await cofre([], saida.leo); continue; }
  const base = saida[canal] = { episodio: u.r.episodio, A: 0, B: 0, opcaoA: u.r.votacao.A.fala, opcaoB: u.r.votacao.B.fala };
  const por = new Map(), destaque = [];   // um voto por pessoa em cada rede; vale o mais recente
  const env = lerEnv(fab); let tk;
  try {
    tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
    // cada episódio publicado entra na playlist da série; falhar aqui não pode estragar a contagem
    if (PLAYLIST[canal]) try {
      const H = { authorization: `Bearer ${tk}`, "content-type": "application/json" }, P = "https://www.googleapis.com/youtube/v3/playlistItems?part=", tem = new Set(); let pg = "";
      do { const r = await fetch(`${P}contentDetails&maxResults=50&playlistId=${PLAYLIST[canal]}${pg}`, { headers: H }), j = await r.json(); if (!r.ok) throw new Error("HTTP " + r.status); for (const i of j.items) tem.add(i.contentDetails.videoId); pg = j.nextPageToken ? "&pageToken=" + j.nextPageToken : ""; } while (pg);
      for (const e of eps) if (!e.r.pov && !tem.has(e.y.id)) { const r = await fetch(P + "snippet", { method: "POST", headers: H, body: JSON.stringify({ snippet: { playlistId: PLAYLIST[canal], resourceId: { kind: "youtube#video", videoId: e.y.id } } }) }); if (!r.ok) throw new Error("HTTP " + r.status); }
    } catch (e) { console.log(`playlist ${canal}:`, e.message); }
    let pag = "", n = 0;
    for (let i = 0; i < 10; i++) {
      const r = await fetch(`https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&textFormat=plainText&order=time&maxResults=100&videoId=${u.y.id}${pag}`, { headers: { authorization: `Bearer ${tk}` } }), j = await r.json();
      if (!r.ok) throw new Error(`HTTP ${r.status} ${j.error?.errors?.[0]?.reason || ""}`);
      for (const c of j.items || []) { n++; const s = c.snippet.topLevelComment.snippet, v = voto(s.textDisplay), q = "yt:" + (s.authorChannelId?.value || c.id); if (v) { if (!por.has(q)) por.set(q, v); } else destaque.push({ rede: "youtube", texto: limpa(s.textDisplay), curtidas: s.likeCount || 0 }); }
      if (!j.nextPageToken) break; pag = "&pageToken=" + j.nextPageToken;
    }
    base.youtube = { comentarios: n };
  } catch (e) { base.erro = String(e.message).slice(0, 150); }
  if (u.ig && IG.IG_TOKEN) try {
    const p = await igPost(u.ig);
    if (p) { base.instagram = { curtidas: p.curtidas, comentarios: p.comentarios }; for (const c of p.c) { const v = voto(c.text), q = "ig:" + (c.username || c.id); if (v) { if (!por.has(q)) por.set(q, v); } else destaque.push({ rede: "instagram", texto: limpa(c.text || ""), curtidas: c.like_count || 0 }); } }
  } catch (e) { base.erro_instagram = String(e.message).slice(0, 150); }
  for (const [q, v] of por) { base[v]++; const r = q.startsWith("ig:") ? "instagram" : "youtube"; base[r] && (base[r][v] = (base[r][v] || 0) + 1); }
  base.vencedor = base.A === base.B ? null : base.A > base.B ? "A" : "B";
  // placar de cada episódio, pro painel: se as duas redes falharem, vale a contagem anterior
  const hist = antes[canal]?.historico || [], velho = hist.find((h) => h.episodio === base.episodio);
  base.historico = [...hist.filter((h) => h.episodio !== base.episodio), velho && !base.youtube && !base.instagram ? velho : { episodio: base.episodio, titulo: u.r.titulo, A: base.A, B: base.B, opcaoA: base.opcaoA, opcaoB: base.opcaoB, vencedor: base.vencedor }].sort((a, b) => a.episodio - b.episodio).slice(-30);
  base.comentarios_destaque = destaque.filter((c) => c.texto.length > 3).sort((a, b) => b.curtidas - a.curtidas).slice(0, 8);
  // como foram os últimos vídeos da série: a rotina repete o que o público gostou
  try {
    const rec = todos.filter((e) => Date.now() - new Date(e.y.agendado || e.y.quando) < 10 * 864e5).slice(-30);
    const st = tk ? Object.fromEntries(((await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${rec.map((e) => e.y.id).join(",")}`, { headers: { authorization: `Bearer ${tk}` } })).json()).items || []).map((i) => [i.id, i.statistics])) : {};
    // quanto do vídeo as pessoas assistem (%), a medida de "prender": chega no YouTube com 1 a 2 dias de atraso
    const ret = {}; if (tk && rec.length) { const hoje = new Date().toISOString().slice(0, 10), ini = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), j = await (await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${ini}&endDate=${hoje}&metrics=averageViewPercentage&dimensions=video&filters=video==${rec.map((e) => e.y.id).join(",")}`, { headers: { authorization: `Bearer ${tk}` } })).json(); for (const [id, pct] of j.rows || []) ret[id] = Math.round(pct); }
    const ig = rec.some((e) => e.ig) && IG.IG_TOKEN ? (igMidias ??= (await igGet(`/${IG.IG_USER_ID}/media?fields=id,permalink,like_count,comments_count&limit=80`)).data) : [];
    base.ultimos_videos = rec.map((e) => { const m = ig.find((x) => e.ig && x.permalink?.replace(/\/$/, "") === e.ig.replace(/\/$/, "")); return { titulo: e.r.titulo, tipo: e.r.avulso ? "solta" : "novela", gancho: e.r.gancho || null, ...(e.r.inspirado ? { inspirado: e.r.inspirado } : {}), primeira_fala: limpa(e.r.cenas?.[0]?.fala || ""), assistiu_pct: ret[e.y.id] ?? null, quando: (e.y.agendado || e.y.quando).slice(0, 10), views_youtube: +(st[e.y.id]?.viewCount || 0), curtidas_youtube: +(st[e.y.id]?.likeCount || 0), ...(m ? { curtidas_instagram: m.like_count ?? 0, comentarios_instagram: m.comments_count ?? 0 } : {}) }; })
      .sort((a, b) => nota(b) - nota(a));
    const g = {}; for (const v of base.ultimos_videos) if (v.gancho && v.assistiu_pct != null) (g[v.gancho] ||= []).push(v);
    base.ganchos = Object.entries(g).map(([gancho, l]) => ({ gancho, videos: l.length, media_assistiu_pct: Math.round(l.reduce((s, v) => s + v.assistiu_pct, 0) / l.length), media_views: Math.round(l.reduce((s, v) => s + v.views_youtube, 0) / l.length) })).sort((a, b) => b.media_assistiu_pct - a.media_assistiu_pct);
  } catch (e) { base.erro_desempenho = String(e.message).slice(0, 150); }
  if (canal === "leo") await cofre(eps, base);
}
fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true }); fs.writeFileSync(path.join(RAIZ, "radar/votos.json"), JSON.stringify(saida, null, 1)); console.log(JSON.stringify(saida, null, 1));
