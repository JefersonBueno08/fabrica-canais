#!/usr/bin/env node
// Leva os episódios das séries pro TikTok e pro Instagram (Reels), de graça.
// Com BUFFER_API_KEY: agenda no Buffer na mesma hora do YouTube assim que o vídeo fica pronto (buffer.mjs).
// Sem ela (ou conta desligada no Buffer): APIs oficiais, depois que o vídeo sai no YouTube (TikTok chega como rascunho).
// Rede sem chave em <fabrica>/.env.local é pulada. Registro em fila/<canal>/<id>/redes.json: nunca publica duas vezes.
// Uso: node redes.mjs [--teste]   (--teste: confere as contas e mostra o que faria, sem enviar nada)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { contasBuffer, acharConta, contaOk, agendarBuffer, situacaoBuffer } from "./buffer.mjs";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), TESTE = process.argv.includes("--teste");
const GRAPH = "https://graph.facebook.com/v27.0", REPO = process.env.GITHUB_REPOSITORY || "JefersonBueno08/fabrica-canais";
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
// ordem do dono (28/12/2026): tudo dos 3 canais vai pro Instagram. São uns 9 por dia numa conta só e o Buffer grátis guarda 10: só entra o que sai nas próximas 20 h.
// O que já passou de 6 h não volta, pra não despejar vários de uma vez
const horaDoInstagram = (quando) => { const h = (quando - Date.now()) / 36e5; return h < 20 && h > -6; };
// o Buffer grátis limita os pedidos por dia: só pergunta do post que já devia ter saído
const jaSaiu = (v) => v?.status === "AGENDADO" && Date.now() > new Date(v.quando).getTime() + 3 * 60e3;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(url, o) { const r = await fetch(url, o), j = await r.json().catch(() => ({})); if (!r.ok || j.error) throw new Error(`HTTP ${r.status} ${String(j.error?.message || j.debug_info?.message || "").slice(0, 200)}`); return j; }

async function instagram(env, arquivo, legenda, marcar, capa = 1500) {
  const H = { authorization: `Bearer ${env.IG_TOKEN}`, "content-type": "application/json" };
  const c = await api(`${GRAPH}/${env.IG_USER_ID}/media`, { method: "POST", headers: H, body: JSON.stringify({ media_type: "REELS", upload_type: "resumable", caption: legenda.slice(0, 2200), share_to_feed: true, thumb_offset: capa }) });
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
const { IG_USER_ID, IG_TOKEN, BUFFER_API_KEY } = lerEnv("fabrica-nico");
if (!TESTE && fs.existsSync(path.join(RAIZ, "PAUSADO.md"))) { console.log("pausado pelo dono (PAUSADO.md): nada publicado"); process.exit(0); }
let falhas = 0, noBuffer = [], semBuffer = false;
if (BUFFER_API_KEY) try { noBuffer = await contasBuffer(BUFFER_API_KEY); } catch (e) {
  console.log("Buffer ERRO", e.message); semBuffer = e.espera > 6 * 3600;   // acabou a cota do mês (3.000 pedidos em 30 dias): segue pelas APIs oficiais até ela voltar
  if (!semBuffer) { falhas++; if (!TESTE) process.exit(1); }   // queda momentânea não troca de caminho
}
for (const [canal, fab] of [["lendas", "fabrica-terror"], ["nico", "fabrica-nico"]]) {
  const env = { ...lerEnv(fab), IG_USER_ID, IG_TOKEN };
  const temIG = !!(env.IG_USER_ID && env.IG_TOKEN), temTT = !!(env.TT_CLIENT_KEY && env.TT_CLIENT_SECRET && env.TT_REFRESH_TOKEN);
  const buf = Object.fromEntries(["tiktok", "instagram"].map((r) => [r, acharConta(noBuffer, canal, r)]).filter(([, c]) => contaOk(c)));
  console.log(`== ${canal}: Instagram ${buf.instagram ? "pelo Buffer" : temIG ? "ligado" : "sem chave"}, TikTok ${buf.tiktok ? "pelo Buffer" : temTT ? "ligado (rascunho)" : "sem chave"}`);
  if (temIG && TESTE) await api(`${GRAPH}/${env.IG_USER_ID}?fields=username`, { headers: { authorization: `Bearer ${env.IG_TOKEN}` } }).then((j) => console.log("  Instagram ok:", j.username), (e) => { falhas++; console.log("  Instagram ERRO", e.message); });
  for (const id of fs.readdirSync(path.join(RAIZ, "fila", canal))) {
    const d = path.join(RAIZ, "fila", canal, id), rot = lerJ(path.join(d, "roteiro.json")), yt = lerJ(path.join(d, "feito.json"))?.publicado?.youtube_shorts;
    if (!["pensao", "padaria", "leo"].includes(rot?.serie) || !yt?.id) continue;
    if (lerJ(path.join(d, "agendar.json"))?.revisao) continue;   // esperando a aprovação do dono
    const quando = new Date(yt.agendado || yt.quando), idade = Date.now() - quando;
    const regF = path.join(d, "redes.json"), reg = lerJ(regF, {}), marcar = (rede, v) => { reg[rede] = v; fs.writeFileSync(regF, JSON.stringify(reg, null, 1)); };
    if (!TESTE && BUFFER_API_KEY && !semBuffer) for (const [rede, v] of Object.entries(reg)) if (jaSaiu(v)) try {
      const p = await situacaoBuffer(BUFFER_API_KEY, v.post_id);
      if (p.status === "sent") marcar(rede, { ...v, status: "PUBLICADO", link: p.externalLink, quando: p.sentAt || v.quando });
      else if (p.status === "error") { falhas++; marcar(rede, { status: "ERRO", tentativas: (v.tentativas || 0) + 1, erro: String(p.error?.message || "o Buffer não publicou").slice(0, 300), quando: new Date().toISOString() }); }
    } catch (e) { falhas++; console.log(`  ${id}: ${rede} não deu pra conferir no Buffer`, e.message); }
    if (!TESTE && idade > 48 * 3600e3) continue;
    const falta = ["instagram", "tiktok"].filter((r) => (r === "tiktok" || horaDoInstagram(quando)) && (buf[r] || ((r === "instagram" ? temIG : temTT) && (TESTE || idade >= 0))) && !["PUBLICADO", "PUBLICANDO", "RASCUNHO", "AGENDADO"].includes(reg[r]?.status) && (reg[r]?.tentativas || 0) < 3);
    if (TESTE) { console.log(`  ${id}: faltaria ${falta.join(" e ") || "nada"}`); continue; }
    if (!falta.length) continue;
    const nome = `${canal}-${id}`, arquivo = path.join(RAIZ, "resultados", `${nome}-9x16.mp4`), legenda = rot.textos.tiktok || rot.textos.descricao, capa = lerJ(path.join(d, "capa.json"))?.ms;   // vídeo antigo não tem capa no fim: fica no segundo 1,5
    for (const rede of falta) {
      try {
        const junto = fs.readdirSync(d).find((f) => f.endsWith(".mp4"));   // vídeo já pronto guardado na própria fila
        if (junto && !fs.existsSync(arquivo)) { fs.mkdirSync(path.dirname(arquivo), { recursive: true }); fs.copyFileSync(path.join(d, junto), arquivo); }
        if (!fs.existsSync(arquivo)) { const r = await fetch(`https://github.com/${REPO}/releases/download/videos/${nome}-9x16.mp4`); if (!r.ok) throw new Error("vídeo não está no link público: HTTP " + r.status); fs.mkdirSync(path.dirname(arquivo), { recursive: true }); fs.writeFileSync(arquivo, Buffer.from(await r.arrayBuffer())); }
        const antes = reg[rede] || {};
        if (buf[rede]) marcar(rede, { ...(await agendarBuffer(BUFFER_API_KEY, buf[rede], rede, arquivo, legenda, quando, (indo = true) => marcar(rede, indo ? { status: "PUBLICANDO", quando: new Date().toISOString() } : antes), capa)), tentativas: antes.tentativas });
        else if (rede === "instagram") marcar(rede, await instagram(env, arquivo, legenda, (v) => marcar(rede, v), capa));
        else {
          const pasta = path.join(RAIZ, "motions", nome); fs.mkdirSync(pasta, { recursive: true });
          fs.writeFileSync(path.join(pasta, "episodio.json"), JSON.stringify({ titulo: rot.titulo, capa_ms: capa, textos: { ...rot.textos, tiktok: legenda } }));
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
// ordem do dono (20/12/2026): cada corte em pé do Juca vai pro TikTok @vaiquejuca pelo Buffer, na mesma hora do Short. Desde 28/12/2026 vai também pro Instagram, o mesmo dos outros dois canais.
// Chave: BUFFER_API_KEY em fabrica-juca/.env.local (Secret BUFFER_JUCA); sem ela, tenta a do Nico (a conta pode estar na mesma organização).
{
  const chave = lerEnv("fabrica-juca").BUFFER_API_KEY || BUFFER_API_KEY;
  let tt = null;
  if (chave) try { tt = acharConta(chave === BUFFER_API_KEY ? noBuffer : await contasBuffer(chave), "juca", "tiktok"); } catch (e) { falhas++; console.log("Buffer juca ERRO", e.message); }
  const ig = acharConta(noBuffer, "juca", "instagram"), saidas = [["tiktok", chave, tt], ["instagram", BUFFER_API_KEY, ig]].filter(([, , c]) => contaOk(c));
  if (semBuffer && IG_USER_ID && IG_TOKEN) saidas.push(["instagram", null, null]);   // direto, depois que o Short sai
  console.log(`== juca: ${saidas.map(([r]) => r).join(" e ") || "sem conta"} pelo Buffer`);
  for (const id of fs.readdirSync(path.join(RAIZ, "fila", "juca"))) {
    const d = path.join(RAIZ, "fila", "juca", id), rot = lerJ(path.join(d, "roteiro.json")), pub = lerJ(path.join(d, "feito.json"))?.publicado || {};
    const regF = path.join(d, "redes.json"), reg = lerJ(regF, {}), marcar = (rede, v) => { reg[rede] = v; fs.writeFileSync(regF, JSON.stringify(reg, null, 1)); };
    for (const [k, v] of Object.entries(pub)) for (const [onde, chave, conta] of saidas) {
      const n = k.match(/^youtube_corte(\d+)$/)?.[1], rede = `${onde}_corte${n}`;
      if (!n || !v?.id || !rot) continue;
      if (!TESTE && conta && jaSaiu(reg[rede])) try {
        const p = await situacaoBuffer(chave, reg[rede].post_id);
        if (p.status === "sent") marcar(rede, { ...reg[rede], status: "PUBLICADO", link: p.externalLink, quando: p.sentAt || reg[rede].quando });
        else if (p.status === "error") { falhas++; marcar(rede, { status: "ERRO", tentativas: (reg[rede].tentativas || 0) + 1, erro: String(p.error?.message || "o Buffer não publicou").slice(0, 300), quando: new Date().toISOString() }); }
      } catch (e) { falhas++; console.log(`  ${id}: ${rede} não deu pra conferir no Buffer`, e.message); }
      const quando = new Date(v.agendado || v.quando);
      if (["PUBLICADO", "PUBLICANDO", "AGENDADO"].includes(reg[rede]?.status) || (reg[rede]?.tentativas || 0) >= 3 || Date.now() - quando > 48 * 3600e3 || (onde === "instagram" && !horaDoInstagram(quando)) || (!conta && quando > Date.now())) continue;
      if (TESTE) { console.log(`  ${id}: faltaria ${rede}`); continue; }
      const nome = `juca-${id}-corte${n}`, arquivo = path.join(RAIZ, "resultados", `${nome}-9x16.mp4`), antes = reg[rede] || {};
      const legenda = `${rot.cortes?.[n - 1]?.titulo || rot.titulo} 🎬 História inventada. A história inteira está no YouTube: Vai Que, Juca. #vaiquejuca #historiaanimada #desenhoanimado`;
      try {
        if (!fs.existsSync(arquivo)) { const r = await fetch(`https://github.com/${REPO}/releases/download/videos/${nome}-9x16.mp4`); if (!r.ok) throw new Error("corte não está no link público: HTTP " + r.status); fs.mkdirSync(path.dirname(arquivo), { recursive: true }); fs.writeFileSync(arquivo, Buffer.from(await r.arrayBuffer())); }
        if (!conta) marcar(rede, await instagram({ IG_USER_ID, IG_TOKEN }, arquivo, legenda, (v) => marcar(rede, v), lerJ(path.join(d, "capa.json"))?.["corte" + n]));
        else marcar(rede, { ...(await agendarBuffer(chave, conta, onde, arquivo, legenda, quando, (indo = true) => marcar(rede, indo ? { status: "PUBLICANDO", quando: new Date().toISOString() } : antes), lerJ(path.join(d, "capa.json"))?.["corte" + n])), tentativas: antes.tentativas });
        console.log(`  ${id}: ${rede} ok`);
      } catch (e) {
        falhas++; console.log(`  ${id}: ${rede} ERRO`, e.message);
        if (reg[rede]?.status !== "PUBLICANDO") marcar(rede, { status: "ERRO", tentativas: (antes.tentativas || 0) + 1, erro: e.message.slice(0, 300), quando: new Date().toISOString() });
      }
    }
  }
}
process.exit(falhas ? 1 : 0);
