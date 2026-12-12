#!/usr/bin/env node
// Conta os votos A/B nos comentários do último episódio publicado de cada série e grava radar/votos.json (a rotina lê pra escrever o próximo).
// Guarda só a contagem: nenhum nome nem texto de comentário vai pro repositório (ele é público). Teste da contagem: node votos.mjs --teste
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// "A" sozinho, "letra b", "opção A", "voto b" ou começo com a letra MAIÚSCULA seguida de pontuação/emoji. "A padaria é linda" não é voto.
export function voto(txt) {
  const s = String(txt).trim(), so = s.normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase();
  if (/^a+$/.test(so) || /^b+$/.test(so)) return so[0].toUpperCase();
  const m = s.match(/\b(?:letra|op[cç][aã]o|voto(?: na| no)?|team|time)\s+([ab])(?![a-zà-ú])/i) || s.match(/^([AB])\s*[^\sA-Za-zÀ-ú0-9]/);
  return m ? m[1].toUpperCase() : null;
}
if (process.argv.includes("--teste")) {
  for (const [t, v] of [["A", "A"], ["b", "B"], ["B!!! 🐺", "B"], ["letra a com certeza", "A"], ["Voto na B", "B"], ["A, porque a verdade vale mais", "A"], ["A padaria é linda", null], ["a vó merece", null], ["bom demais", null], ["letra bonita", null], ["", null]]) assert.equal(voto(t), v, t);
  console.log("contagem de votos ok"); process.exit(0);
}
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const PLAYLIST = { lendas: "PLbOiLujPITRI", nico: "PLLd_Foum46WE" };
const saida = { quando: new Date().toISOString() };
for (const [canal, fab] of [["lendas", "fabrica-terror"], ["nico", "fabrica-nico"]]) {
  const eps = fs.readdirSync(path.join(RAIZ, "fila", canal)).map((id) => { const d = path.join(RAIZ, "fila", canal, id), r = lerJ(path.join(d, "roteiro.json")), y = lerJ(path.join(d, "feito.json"))?.publicado?.youtube_shorts; return ["pensao", "padaria"].includes(r?.serie) && !r.avulso && y?.id ? { r, y } : null; })
    .filter((e) => e && new Date(e.y.agendado || e.y.quando) < new Date()).sort((a, b) => new Date(a.y.agendado || a.y.quando) - new Date(b.y.agendado || b.y.quando));
  const u = eps.at(-1); if (!u) { saida[canal] = { erro: "nenhum episódio da série publicado ainda" }; continue; }
  const base = saida[canal] = { episodio: u.r.episodio, A: 0, B: 0, opcaoA: u.r.votacao.A.fala, opcaoB: u.r.votacao.B.fala };
  try {
    const env = Object.fromEntries(fs.readFileSync(path.join(RAIZ, fab, ".env.local"), "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
    const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
    // cada episódio publicado entra na playlist da série; falhar aqui não pode estragar a contagem
    try {
      const H = { authorization: `Bearer ${tk}`, "content-type": "application/json" }, P = "https://www.googleapis.com/youtube/v3/playlistItems?part=", tem = new Set(); let pg = "";
      do { const r = await fetch(`${P}contentDetails&maxResults=50&playlistId=${PLAYLIST[canal]}${pg}`, { headers: H }), j = await r.json(); if (!r.ok) throw new Error("HTTP " + r.status); for (const i of j.items) tem.add(i.contentDetails.videoId); pg = j.nextPageToken ? "&pageToken=" + j.nextPageToken : ""; } while (pg);
      for (const e of eps) if (!tem.has(e.y.id)) { const r = await fetch(P + "snippet", { method: "POST", headers: H, body: JSON.stringify({ snippet: { playlistId: PLAYLIST[canal], resourceId: { kind: "youtube#video", videoId: e.y.id } } }) }); if (!r.ok) throw new Error("HTTP " + r.status); }
    } catch (e) { console.log(`playlist ${canal}:`, e.message); }
    const por = new Map(); let pag = "";   // um voto por pessoa; vale o mais recente (a lista vem do mais novo pro mais antigo)
    for (let i = 0; i < 10; i++) {
      const r = await fetch(`https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&textFormat=plainText&order=time&maxResults=100&videoId=${u.y.id}${pag}`, { headers: { authorization: `Bearer ${tk}` } }), j = await r.json();
      if (!r.ok) throw new Error(`HTTP ${r.status} ${j.error?.errors?.[0]?.reason || ""}`);
      for (const c of j.items || []) { const s = c.snippet.topLevelComment.snippet, v = voto(s.textDisplay), q = s.authorChannelId?.value || c.id; if (v && !por.has(q)) por.set(q, v); }
      if (!j.nextPageToken) break; pag = "&pageToken=" + j.nextPageToken;
    }
    for (const v of por.values()) base[v]++;
    base.vencedor = base.A === base.B ? null : base.A > base.B ? "A" : "B";
  } catch (e) { base.erro = String(e.message).slice(0, 150); }
}
fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true }); fs.writeFileSync(path.join(RAIZ, "radar/votos.json"), JSON.stringify(saida, null, 1)); console.log(JSON.stringify(saida));
