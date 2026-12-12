#!/usr/bin/env node
// Leva os episódios das séries que já saíram no YouTube pro TikTok e pro Instagram (Reels), de graça, pelas APIs oficiais.
// O Instagram não agenda pela API: por isso isto roda depois das 18h (.github/workflows/redes.yml) e repete se algo falhar.
// Rede sem chave em <fabrica>/.env.local é pulada. Registro em fila/<canal>/<id>/redes.json: nunca publica duas vezes.
// Uso: node redes.mjs [--teste]   (--teste: confere as contas e mostra o que faria, sem enviar nada)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), TESTE = process.argv.includes("--teste");
const GRAPH = "https://graph.facebook.com/v27.0", REPO = process.env.GITHUB_REPOSITORY || "JefersonBueno08/fabrica-canais";
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(url, o) { const r = await fetch(url, o), j = await r.json().catch(() => ({})); if (!r.ok || j.error) throw new Error(`HTTP ${r.status} ${String(j.error?.message || j.debug_info?.message || "").slice(0, 200)}`); return j; }

async function instagram(env, arquivo, legenda, marcar) {
  const H = { authorization: `Bearer ${env.IG_TOKEN}`, "content-type": "application/json" };
  const c = await api(`${GRAPH}/${env.IG_USER_ID}/media`, { method: "POST", headers: H, body: JSON.stringify({ media_type: "REELS", upload_type: "resumable", caption: legenda.slice(0, 2200), share_to_feed: true, thumb_offset: 1500 }) });
  const dados = fs.readFileSync(arquivo);
  await api(`https://rupload.facebook.com/ig-api-upload/v27.0/${c.id}`, { method: "POST", headers: { authorization: `OAuth ${env.IG_TOKEN}`, offset: "0", file_size: String(dados.length) }, body: dados });
  for (let i = 0; ; i++) {
    const s = await api(`${GRAPH}/${c.id}?fields=status_code,status`, { headers: H });
    if (s.status_code === "FINISHED") break;
    if (s.status_code === "ERROR" || i > 60) throw new Error("o Instagram não processou o vídeo: " + String(s.status || "").slice(0, 200));
    await espera(5000);
  }
  marcar({ status: "PUBLICANDO", quando: new Date().toISOString() });   // se a resposta se perder depois daqui, não repete sozinho
  const m = await api(`${GRAPH}/${env.IG_USER_ID}/media_publish`, { method: "POST", headers: H, body: JSON.stringify({ creation_id: c.id }) });
  const link = await api(`${GRAPH}/${m.id}?fields=permalink`, { headers: H }).catch(() => ({}));
  return { id: m.id, link: link.permalink, status: "PUBLICADO", quando: new Date().toISOString() };
}

const lerEnv = (fab) => { const f = path.join(RAIZ, fab, ".env.local"); return Object.fromEntries((fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")])); };
// ordem do dono (12/12/2026): as duas séries vão pro mesmo Instagram, o do Nico
const { IG_USER_ID, IG_TOKEN } = lerEnv("fabrica-nico");
if (!TESTE && fs.existsSync(path.join(RAIZ, "PAUSADO.md"))) { console.log("pausado pelo dono (PAUSADO.md): nada publicado"); process.exit(0); }
let falhas = 0;
for (const [canal, fab] of [["lendas", "fabrica-terror"], ["nico", "fabrica-nico"]]) {
  const env = { ...lerEnv(fab), IG_USER_ID, IG_TOKEN };
  const temIG = !!(env.IG_USER_ID && env.IG_TOKEN), temTT = !!(env.TT_CLIENT_KEY && env.TT_CLIENT_SECRET && env.TT_REFRESH_TOKEN);
  console.log(`== ${canal}: Instagram ${temIG ? "ligado" : "sem chave"}, TikTok ${temTT ? "ligado" : "sem chave"}`);
  if (temIG && TESTE) await api(`${GRAPH}/${env.IG_USER_ID}?fields=username`, { headers: { authorization: `Bearer ${env.IG_TOKEN}` } }).then((j) => console.log("  Instagram ok:", j.username), (e) => { falhas++; console.log("  Instagram ERRO", e.message); });
  for (const id of fs.readdirSync(path.join(RAIZ, "fila", canal))) {
    const d = path.join(RAIZ, "fila", canal, id), rot = lerJ(path.join(d, "roteiro.json")), yt = lerJ(path.join(d, "feito.json"))?.publicado?.youtube_shorts;
    if (!["pensao", "padaria"].includes(rot?.serie) || !yt?.id) continue;
    const idade = Date.now() - new Date(yt.agendado || yt.quando); if (!TESTE && (idade < 0 || idade > 48 * 3600e3)) continue;
    const regF = path.join(d, "redes.json"), reg = lerJ(regF, {}), marcar = (rede, v) => { reg[rede] = v; fs.writeFileSync(regF, JSON.stringify(reg, null, 1)); };
    const falta = [temIG && "instagram", temTT && "tiktok"].filter((r) => r && !["PUBLICADO", "PUBLICANDO", "RASCUNHO"].includes(reg[r]?.status) && (reg[r]?.tentativas || 0) < 3);
    if (TESTE) { console.log(`  ${id}: faltaria ${falta.join(" e ") || "nada"}`); continue; }
    if (!falta.length) continue;
    const nome = `${canal}-${id}`, arquivo = path.join(RAIZ, "resultados", `${nome}-9x16.mp4`), legenda = rot.textos.tiktok || rot.textos.descricao;
    for (const rede of falta) {
      try {
        if (!fs.existsSync(arquivo)) { const r = await fetch(`https://github.com/${REPO}/releases/download/videos/${nome}-9x16.mp4`); if (!r.ok) throw new Error("vídeo não está no link público: HTTP " + r.status); fs.mkdirSync(path.dirname(arquivo), { recursive: true }); fs.writeFileSync(arquivo, Buffer.from(await r.arrayBuffer())); }
        if (rede === "instagram") marcar(rede, await instagram(env, arquivo, legenda, (v) => marcar(rede, v)));
        else {
          const pasta = path.join(RAIZ, "motions", nome); fs.mkdirSync(pasta, { recursive: true });
          fs.writeFileSync(path.join(pasta, "episodio.json"), JSON.stringify({ titulo: rot.titulo, textos: { ...rot.textos, tiktok: legenda } }));
          const r = spawnSync(process.execPath, [path.join(RAIZ, fab, "publicar.mjs"), pasta, "--tiktok"], { encoding: "utf8" }), p = lerJ(path.join(pasta, "publicado.json"))?.tiktok;
          if (r.status !== 0 || !p || p.status === "FAILED") throw new Error((p?.motivo || (r.stdout || "") + (r.stderr || "")).trim().slice(-300));
          marcar(rede, { status: p.privacidade === "rascunho na caixa de entrada" ? "RASCUNHO" : "PUBLICADO", publish_id: p.publish_id, quando: p.quando });
        }
        console.log(`  ${id}: ${rede} ok`);
      } catch (e) {
        falhas++; console.log(`  ${id}: ${rede} ERRO`, e.message);
        if (reg[rede]?.status !== "PUBLICANDO") marcar(rede, { status: "ERRO", tentativas: (reg[rede]?.tentativas || 0) + 1, erro: e.message.slice(0, 300), quando: new Date().toISOString() });
      }
    }
  }
}
process.exit(falhas ? 1 : 0);
