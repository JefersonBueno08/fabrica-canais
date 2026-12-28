#!/usr/bin/env node
// Publica um episódio pronto no YouTube (Shorts 9:16 e/ou vídeo 16:9) e no TikTok, pelas APIs oficiais.
// Uso: node publicar.mjs <pasta-do-episodio> [--shorts] [--longo] [--tiktok] [--privado] [--teste]
//   sem flags de destino = os três. --teste mostra o que faria, sem enviar nada.
// Chaves em fabrica-terror/.env.local (veja .env.exemplo). Nunca imprime chave nem token.
// Vídeos: <pasta>/../../resultados/<nome-da-pasta>-9x16.mp4 e -16x9.mp4; thumbnail: <pasta>/thumb-youtube.png
// Textos: episodio.json → "textos": { youtube_titulo, shorts_titulo, descricao, tags[], tiktok }
// Grava o resultado (ids e links) em <pasta>/publicado.json e não publica de novo o que já foi.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ENV = path.join(process.env.FAB_CHAVES || AQUI, ".env.local"); // FAB_CHAVES: pasta das chaves de outro canal (fabrica-juca)
const args = process.argv.slice(2);
const pasta = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--agendar") || ".");
const tem = (f) => args.includes(f);
const destinos = ["--shorts", "--longo", "--tiktok", "--divulgar", ...args.filter((a) => /^--corte=\d$/.test(a))].filter(tem); // --corte=N: corte em pé de um vídeo longo (canal Juca)
const quer = (d) => destinos.length === 0 || destinos.includes(d);
const TESTE = tem("--teste");

function lerEnv() {
  const e = {};
  if (fs.existsSync(ENV)) for (const l of fs.readFileSync(ENV, "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) e[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return e;
}
function gravarEnv(chave, valor) {
  let t = fs.existsSync(ENV) ? fs.readFileSync(ENV, "utf8") : "";
  const re = new RegExp(`^${chave}=.*$`, "m");
  t = re.test(t) ? t.replace(re, `${chave}=${valor}`) : t + `\n${chave}=${valor}\n`;
  fs.writeFileSync(ENV, t);
}
const env = lerEnv();
const ep = JSON.parse(fs.readFileSync(path.join(pasta, "episodio.json"), "utf8"));
const tx = ep.textos || {};
const nome = path.basename(pasta);
const RES = path.resolve(pasta, "../../resultados");
const vid9 = path.join(RES, `${nome}-9x16.mp4`), vid16 = path.join(RES, `${nome}-16x9.mp4`);
const thumb = path.join(pasta, "thumb-youtube.png");
const regPath = path.join(pasta, "publicado.json");
const reg = fs.existsSync(regPath) ? JSON.parse(fs.readFileSync(regPath, "utf8")) : {};
const salvar = () => fs.writeFileSync(regPath, JSON.stringify(reg, null, 2));
const privacidadeYT = tem("--privado") ? "private" : (env.YT_PRIVACIDADE || "public");
// --agendar 2026-11-30T08:00:00-03:00 → sobe já e o próprio YouTube publica na hora (não precisa de PC ligado)
const iA = args.indexOf("--agendar"); const AGENDAR = iA >= 0 ? new Date(args[iA + 1]).toISOString() : null;

async function ok(r, onde) {
  if (r.ok) return r;
  const corpo = (await r.text()).slice(0, 600);
  throw new Error(`${onde}: HTTP ${r.status} ${corpo}`);
}

// ---------------- YouTube
async function tokenYT() {
  if (!env.YT_CLIENT_ID || !env.YT_CLIENT_SECRET || !env.YT_REFRESH_TOKEN) throw new Error("YouTube sem chaves: rode node autorizar.mjs youtube");
  const r = await ok(await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) }), "token YouTube");
  return (await r.json()).access_token;
}
async function subirYT(arquivo, titulo, comThumb) {
  const tk = await tokenYT();
  if (process.env.YT_CANAL) { const c = (await (await ok(await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { authorization: `Bearer ${tk}` } }), "canal")).json()).items?.[0]; if (c?.id !== process.env.YT_CANAL) throw new Error("a chave está ligada em outro canal: " + c?.snippet?.title); } // nunca publica no canal errado
  const tam = fs.statSync(arquivo).size;
  const meta = {
    snippet: { title: titulo.slice(0, 100), description: tx.descricao || "", tags: tx.tags || [], categoryId: "24", defaultLanguage: "pt-BR", defaultAudioLanguage: "pt-BR" },
    status: AGENDAR && new Date(AGENDAR) > new Date(Date.now() + 5 * 60000) ? { privacyStatus: "private", publishAt: AGENDAR, selfDeclaredMadeForKids: false, containsSyntheticMedia: true } : { privacyStatus: privacidadeYT, selfDeclaredMadeForKids: false, containsSyntheticMedia: true },
  };
  const ini = await ok(await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST", headers: { authorization: `Bearer ${tk}`, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(tam) },
    body: JSON.stringify(meta) }), "início do envio YouTube");
  const destino = ini.headers.get("location");
  const up = await ok(await fetch(destino, { method: "PUT", headers: { "content-type": "video/mp4", "content-length": String(tam) }, body: fs.readFileSync(arquivo) }), "envio YouTube");
  const v = await up.json();
  if (comThumb && fs.existsSync(thumb)) {
    try {
      await ok(await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${v.id}&uploadType=media`, { method: "POST", headers: { authorization: `Bearer ${tk}`, "content-type": "image/png" }, body: fs.readFileSync(thumb) }), "thumbnail");
    } catch (e) { console.log("  thumbnail não entrou (o canal precisa estar verificado por telefone):", e.message.slice(0, 160)); }
  }
  const leg = path.join(pasta, "legenda.srt");
  if (comThumb && fs.existsSync(leg)) try {
    const lim = "fabrica" + Date.now(), corpo = `--${lim}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ snippet: { videoId: v.id, language: "pt-BR", name: "" } })}\r\n--${lim}\r\nContent-Type: application/octet-stream\r\n\r\n${fs.readFileSync(leg, "utf8")}\r\n--${lim}--`;
    await ok(await fetch("https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet", { method: "POST", headers: { authorization: `Bearer ${tk}`, "content-type": `multipart/related; boundary=${lim}` }, body: corpo }), "legenda");
  } catch (e) { console.log("  legenda não entrou:", e.message.slice(0, 160)); }
  return { id: v.id, link: `https://youtu.be/${v.id}`, status: v.status?.uploadStatus, privacidade: v.status?.privacyStatus, agendado: v.status?.publishAt || null, quando: new Date().toISOString() };
}

// ---------------- TikTok
async function tokenTT() {
  if (!env.TT_CLIENT_KEY || !env.TT_CLIENT_SECRET || !env.TT_REFRESH_TOKEN) throw new Error("TikTok sem chaves: rode node autorizar.mjs tiktok");
  const r = await ok(await fetch("https://open.tiktokapis.com/v2/oauth/token/", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_key: env.TT_CLIENT_KEY, client_secret: env.TT_CLIENT_SECRET, grant_type: "refresh_token", refresh_token: env.TT_REFRESH_TOKEN }) }), "token TikTok");
  const j = await r.json();
  if (!j.access_token) throw new Error("token TikTok: " + JSON.stringify(j).slice(0, 300));
  if (j.refresh_token && j.refresh_token !== env.TT_REFRESH_TOKEN) gravarEnv("TT_REFRESH_TOKEN", j.refresh_token);
  return j.access_token;
}
// Modo web (TT_MODO=web): posta público pelo TikTok Studio num navegador automático já logado (tiktok-web.mjs)
async function subirTTweb(arquivo, legenda) {
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, [path.join(AQUI, "tiktok-web.mjs"), "postar", arquivo, legenda], { cwd: AQUI, encoding: "utf8", timeout: 15 * 60 * 1000, env: { ...process.env, ...(AGENDAR ? { TT_AGENDAR: AGENDAR } : {}) } });
  const saida = ((r.stdout || "") + (r.stderr || "")).trim().split("\n").pop();
  if (r.status !== 0) throw new Error("TikTok web: " + saida);
  return AGENDAR ? { status: "AGENDADO_WEB", privacidade: "público", agendado: AGENDAR, quando: new Date().toISOString() } : { status: "PUBLICADO_WEB", privacidade: "público", quando: new Date().toISOString() };
}
async function subirTT(arquivo, legenda) {
  if ((env.TT_MODO || "") === "web") return subirTTweb(arquivo, legenda);
  const tk = await tokenTT();
  const H = { authorization: `Bearer ${tk}`, "content-type": "application/json; charset=UTF-8" };
  const info = await (await ok(await fetch("https://open.tiktokapis.com/v2/post/publish/creator_info/query/", { method: "POST", headers: H }), "info do criador")).json();
  const opcoes = info.data?.privacy_level_options || [];
  // App ainda não aprovado pelo TikTok só pode postar SELF_ONLY (privado)
  const priv = opcoes.includes(env.TT_PRIVACIDADE || "PUBLIC_TO_EVERYONE") ? (env.TT_PRIVACIDADE || "PUBLIC_TO_EVERYONE") : (opcoes.includes("SELF_ONLY") ? "SELF_ONLY" : opcoes[0]);
  const tam = fs.statSync(arquivo).size;
  const fonte = { source: "FILE_UPLOAD", video_size: tam, chunk_size: tam, total_chunk_count: 1 };
  // Modo rascunho (TT_MODO=rascunho): manda pra caixa de entrada do TikTok; o dono só toca em "Postar".
  // É o jeito de usar enquanto o app não passa na análise (post direto só vale pra conta privada).
  const rascunho = (env.TT_MODO || "") === "rascunho";
  const r0 = await fetch(`https://open.tiktokapis.com/v2/post/publish/${rascunho ? "inbox/video" : "video"}/init/`, { method: "POST", headers: H, body: JSON.stringify(rascunho ? { source_info: fonte } : {
    post_info: { title: legenda.slice(0, 2200), privacy_level: priv, disable_comment: false, disable_duet: false, disable_stitch: false, video_cover_timestamp_ms: ep.capa_ms || 1500, is_aigc: true },
    source_info: fonte,
  }) });
  const ini = await (await ok(r0, "início do envio TikTok")).json();
  if (ini.error?.code && ini.error.code !== "ok") throw new Error("TikTok init: " + JSON.stringify(ini.error));
  await ok(await fetch(ini.data.upload_url, { method: "PUT", headers: { "content-type": "video/mp4", "content-length": String(tam), "content-range": `bytes 0-${tam - 1}/${tam}` }, body: fs.readFileSync(arquivo) }), "envio TikTok");
  let st = {};
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    st = (await (await fetch("https://open.tiktokapis.com/v2/post/publish/status/fetch/", { method: "POST", headers: H, body: JSON.stringify({ publish_id: ini.data.publish_id }) })).json()).data || {};
    if (["PUBLISH_COMPLETE", "FAILED", "SEND_TO_USER_INBOX"].includes(st.status)) break;
  }
  if (rascunho) fs.writeFileSync(path.join(pasta, "legenda-tiktok.txt"), legenda);
  return { publish_id: ini.data.publish_id, status: st.status, privacidade: rascunho ? "rascunho na caixa de entrada" : priv, motivo: st.fail_reason, quando: new Date().toISOString() };
}

// ---------------- execução
const tarefas = [];
if (quer("--shorts")) tarefas.push(["youtube_shorts", vid9, () => subirYT(vid9, tx.shorts_titulo || ep.titulo, false)]);
if (quer("--longo")) tarefas.push(["youtube_longo", vid16, () => subirYT(vid16, tx.youtube_titulo || tx.shorts_titulo || ep.titulo, true)]);
for (const d of destinos.filter((x) => x.startsWith("--corte="))) { const n = +d.slice(8), arq = path.join(RES, `${nome}-corte${n}-9x16.mp4`); tarefas.push([`youtube_corte${n}`, arq, () => { tx.descricao = `${(tx.descricao || "").split("\n\nCapítulos:")[0]}\n\nHistória completa no canal${reg.youtube_longo?.link ? ": " + reg.youtube_longo.link : ""}.`; return subirYT(arq, tx.cortes[n - 1].titulo, false); }]); }
if (tem("--divulgar")) { const arq = path.join(RES, `${nome}-corte1-9x16.mp4`); tarefas.push(["youtube_divulga_lendas", arq, () => { tx.descricao = `Um pedaço de uma história do nosso canal novo, o Vai Que, Juca.\n\nHistória completa${reg.youtube_longo?.link ? ": " + reg.youtube_longo.link : " no canal"}\nInscreva-se: https://www.youtube.com/@vaiquejuca`; return subirYT(arq, tx.cortes[0].titulo, false); }]); }   // só com --divulgar: chaves do Lendas
if (quer("--tiktok")) tarefas.push(["tiktok", vid9, () => subirTT(vid9, tx.tiktok || ep.titulo)]);

let falhou = false;
for (const [nomeT, arq, fn] of tarefas) {
  const feitoTT = (env.TT_MODO === "web") ? ["PUBLISH_COMPLETE", "PUBLICADO_WEB", "AGENDADO_WEB"] : ["PUBLISH_COMPLETE", "SEND_TO_USER_INBOX", "PUBLICADO_WEB", "AGENDADO_WEB"];
  if (reg[nomeT]?.id || feitoTT.includes(reg[nomeT]?.status)) { console.log(`${nomeT}: já publicado (${reg[nomeT].link || reg[nomeT].publish_id}), pulando`); continue; }
  if (!fs.existsSync(arq)) { console.log(`${nomeT}: falta o vídeo ${arq}`); falhou = true; continue; }
  if (TESTE) { console.log(`${nomeT}: enviaria ${path.basename(arq)} (${(fs.statSync(arq).size / 1e6).toFixed(1)} MB)`); continue; }
  try { reg[nomeT] = await fn(); salvar(); console.log(`${nomeT}: ok`, reg[nomeT].link || reg[nomeT].status, `(${reg[nomeT].privacidade})`); }
  catch (e) { falhou = true; console.log(`${nomeT}: ERRO`, e.message); }
}
process.exit(falhou ? 1 : 0);
