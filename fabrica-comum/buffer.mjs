// Buffer (plano grátis: 3 contas, 10 posts na fila de cada): agenda no TikTok e no Instagram com antecedência e publica sozinho.
// A chave BUFFER_API_KEY fica só em fabrica-nico/.env.local (Secret ENV_NICO) e vale pros dois canais.
// Uso: node buffer.mjs   (mostra as contas ligadas; não publica nada)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// nome da conta em cada rede; as duas séries vão pro mesmo Instagram (ordem do dono, 12/12/2026)
export const CONTAS = { lendas: { tiktok: "lendas.do.brasill", instagram: "grana.com.nico" }, nico: { tiktok: "grana.com.nico", instagram: "grana.com.nico" }, juca: { tiktok: "vaiquejuca", instagram: "grana.com.nico" } };

async function gql(chave, query, variables = {}, vez = 1) {
  const r = await fetch("https://api.buffer.com", { method: "POST", headers: { authorization: `Bearer ${chave}`, "content-type": "application/json" }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(60000) });
  const falta = +r.headers.get("retry-after") || 25 * vez;   // segundos até liberar
  if (r.status === 429 && vez < 3 && falta <= 90) { await new Promise((s) => setTimeout(s, falta * 1e3)); return gql(chave, query, variables, vez + 1); }   // pedido recusado antes de rodar: repetir não duplica post
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors || !j.data) throw Object.assign(new Error(`Buffer HTTP ${r.status}${r.status === 429 ? ` (libera em ${Math.ceil(falta / 60)} min)` : ""} ${String(j.errors?.[0]?.message || "").slice(0, 200)}`), { espera: r.status === 429 ? falta : 0 });
  return j.data;
}

export async function contasBuffer(chave) {
  const { account } = await gql(chave, "{ account { organizations { id } } }"), todas = [];
  for (const o of account.organizations) {
    const { channels } = await gql(chave, "query($i: ChannelsInput!) { channels(input: $i) { id name service externalLink isDisconnected isLocked isQueuePaused } }", { i: { organizationId: o.id } });
    todas.push(...channels.map((c) => ({ ...c, org: o.id })));
  }
  return todas;
}

export const acharConta = (contas, canal, rede) => contas.find((c) => c.service === rede && [c.name, (c.externalLink || "").split("?")[0].replace(/\/$/, "").split("/").pop()].some((n) => String(n || "").replace(/^@/, "").toLowerCase() === CONTAS[canal][rede]));
export const contaOk = (c) => !!c && !c.isDisconnected && !c.isLocked && !c.isQueuePaused;

export function montarPost(conta, rede, idVideo, texto, quando, capa = 1500, agora = Date.now()) {
  const futuro = quando.getTime() > agora + 120e3;
  return {
    channelId: conta.id, text: texto.slice(0, 2200), schedulingType: "automatic", aiAssisted: true,
    ...(futuro ? { mode: "customScheduled", dueAt: quando.toISOString() } : { mode: "shareNow" }),
    assets: [{ video: { id: idVideo, metadata: { thumbnailOffset: capa } } }],
    metadata: rede === "instagram" ? { instagram: { type: "reel", shouldShareToFeed: true, isAiGenerated: true } } : { tiktok: { isAiGenerated: true } },
  };
}

// marcar() roda logo antes de criar o post: se a resposta se perder, não repete sozinho
export async function agendarBuffer(chave, conta, rede, arquivo, texto, quando, marcar, capa) {
  const dados = fs.readFileSync(arquivo), b64 = (t) => Buffer.from(t).toString("base64");
  // shortcut: um pedido só aceita até 100 MB, trocar pelo envio em partes (tus) se um Short passar disso
  const r = await fetch("https://uploads.buffer.com/uploads", { method: "POST", body: dados, headers: {
    authorization: `Bearer ${chave}`, "Tus-Resumable": "1.0.0", "content-type": "application/offset+octet-stream", "Upload-Length": String(dados.length),
    "Upload-Metadata": `filename ${b64(path.basename(arquivo))},organizationId ${b64(conta.org)}` } });
  const v = await r.json().catch(() => ({}));
  if (!r.ok || v.status !== "ready") throw new Error(`o Buffer não recebeu o vídeo: HTTP ${r.status} ${String(v.error || v.status || "").slice(0, 200)}`);
  marcar();
  const { createPost: p } = await gql(chave, "mutation($i: CreatePostInput!) { createPost(input: $i) { ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }", { i: montarPost(conta, rede, v.id, texto, quando, capa) });
  if (!p.post) { marcar(false); throw new Error("o Buffer recusou: " + String(p.message).slice(0, 250)); }
  return { status: "AGENDADO", via: "buffer", post_id: p.post.id, quando: p.post.dueAt || new Date().toISOString() };
}

export async function situacaoBuffer(chave, id) {
  const { post: p } = await gql(chave, "query($i: PostInput!) { post(input: $i) { status externalLink sentAt error { message } } }", { i: { id } });
  return p;
}

// posts publicados com as métricas que cada rede entrega (o Buffer atualiza 1 vez por dia, por 30 dias). Até 4 páginas: o plano grátis tem limite de pedidos
export async function postsBuffer(chave) {
  const contas = await contasBuffer(chave), rede = Object.fromEntries(contas.map((c) => [c.id, c.service])), l = [];
  for (const org of new Set(contas.map((c) => c.org))) for (let depois = null, i = 0; i < 4; i++) {
    const { posts } = await gql(chave, "query($i: PostsInput!, $a: String) { posts(first: 100, after: $a, input: $i) { edges { node { id channelId externalLink metrics { type value } } } pageInfo { endCursor hasNextPage } } }", { i: { organizationId: org, filter: { status: ["sent"] } }, a: depois });
    l.push(...posts.edges.map((e) => ({ ...e.node, channelService: rede[e.node.channelId] }))); depois = posts.pageInfo.endCursor; if (!posts.pageInfo.hasNextPage) break;
  }
  return l;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const env = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../fabrica-nico/.env.local"), "utf8"), chave = env.match(/^BUFFER_API_KEY=(.+)$/m)?.[1].trim();
  if (!chave) { console.log("sem BUFFER_API_KEY em fabrica-nico/.env.local"); process.exit(1); }
  const contas = await contasBuffer(chave);
  for (const c of contas) console.log(c.service, c.name, contaOk(c) ? "ok" : "COM PROBLEMA");
  for (const canal of Object.keys(CONTAS)) for (const rede of ["tiktok", "instagram"]) console.log(canal, rede, acharConta(contas, canal, rede) ? "encontrada" : "FALTA LIGAR");
}
