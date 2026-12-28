#!/usr/bin/env node
// Monta o estado do painel https://lendas.admei.cloud a partir da fila do GitHub (sem o PC) e envia pelo api.php.
// Uso: node painel-estado.mjs [--seco]   (--seco grava motions/estado-previa.json e não envia)
// Usa LENDAS_API_TOKEN do fabrica-terror/.env.local (criado pelo workflow a partir do Secret ENV_LENDAS).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { instagram, lerEnv, youtube } from "./metricas.mjs";
import { formato, funil, tendencias } from "./funil.mjs";
import { codigo } from "./radar-redes.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SECO = process.argv.includes("--seco");
const SITE = "https://lendas.admei.cloud/api.php";
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const envF = path.join(RAIZ, "fabrica-terror/.env.local");
const env = fs.existsSync(envF) ? Object.fromEntries(fs.readFileSync(envF, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")])) : {};
const F = (u, o = {}) => fetch(u, { ...o, signal: AbortSignal.timeout(25000) }); // nunca fica preso
const H = { "x-token": env.LENDAS_API_TOKEN || "" };
const sp = (iso) => new Date(new Date(iso).toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
const dataHora = (iso) => { const d = sp(iso); const p = (n) => String(n).padStart(2, "0"); return { data: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, hora: `${p(d.getHours())}:${p(d.getMinutes())}` }; };

async function thumbPara(slug, canal, dir) {
  const png = path.join(dir, "thumb.png");
  if (!fs.existsSync(png)) return null;
  const jpg = path.join(RAIZ, "motions", `thumb-${slug}.jpg`);
  fs.mkdirSync(path.dirname(jpg), { recursive: true });
  spawnSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "scale=640:-2", "-q:v", "4", jpg]);
  if (!fs.existsSync(jpg)) return null;
  if (!SECO && env.LENDAS_API_TOKEN) {
    const r = await F(`${SITE}?acao=thumb&nome=${slug}`, { method: "POST", headers: H, body: fs.readFileSync(jpg) }).catch(() => null);
    if (!r || !r.ok) return null;
  }
  fs.rmSync(jpg, { force: true });
  return `thumbs/${slug}.jpg`;
}

const agora = Date.now();
const votos = lerJ(path.join(RAIZ, "radar/votos.json"), {}), FAB = { lendas: "fabrica-terror", nico: "fabrica-nico", juca: "fabrica-juca" };
const nossas = lerJ(path.join(RAIZ, "radar/redes-nossas.json"), {}), testes = lerJ(path.join(RAIZ, "radar/testes.json"), {}), viraisDias = lerJ(path.join(RAIZ, "radar/virais-dias.json"), {}), ideias = lerJ(path.join(RAIZ, "radar/ideias.json"), {});
const planoT = lerJ(path.join(RAIZ, "radar/tendencias.json"), {});
const canais = {}, ig = await instagram(lerEnv("fabrica-nico")), PAUSA = fs.existsSync(path.join(RAIZ, "PAUSADO.md")), SEGURADOS = new Set(Object.values(lerJ(path.join(RAIZ, "fila/segurar.json"), {})).flat());
if (ig.erro) console.log("instagram:", ig.erro);
for (const canal of ["lendas", "nico", "juca"]) {
  const base = path.join(RAIZ, "fila", canal);
  const dias = [], feitos = fs.existsSync(base) ? fs.readdirSync(base).map((id) => lerJ(path.join(base, id, "feito.json"))?.publicado?.youtube_longo?.id).filter(Boolean) : [];
  const yt = await youtube(lerEnv(FAB[canal]), new Set(feitos)), medidos = [...(yt.shorts || []), ...(yt.longos || [])], privado = yt.privacidade || {}; delete yt.privacidade;
  if (yt.erro) console.log(`youtube ${canal}:`, yt.erro);
  if (fs.existsSync(base)) {
    for (const id of fs.readdirSync(base).sort()) {
      const dir = path.join(base, id);
      const rot = lerJ(path.join(dir, "roteiro.json")); if (!rot) continue;
      const ag = lerJ(path.join(dir, "agendar.json"), {});
      const feito = lerJ(path.join(dir, "feito.json")), erro = lerJ(path.join(dir, "erro.json"));
      const longo = (rot.formatos || []).includes("16x9") && !(rot.formatos || []).includes("9x16");
      const quando = ag.longo || ag.shorts || feito?.quando || null;
      const dh = quando ? dataHora(quando) : { data: id.slice(0, 10), hora: "—" };
      const video = Object.values(feito?.publicado || {}).find((v) => v && v.link), novela = ["pensao", "padaria", "leo"].includes(rot.serie);
      const ytAg = Object.values(feito?.publicado || {}).map((v) => v?.agendado).find(Boolean);
      let situacao = "na fila de produção";
      if (feito) situacao = ytAg && new Date(ytAg) > agora ? "agendado" : "publicado";
      if (erro && !feito) situacao = erro.tentativas >= 3 ? "erro (3 tentativas)" : "erro, tentando de novo";
      // confere no próprio YouTube: passou da hora e continua fechado = não saiu
      if (situacao === "publicado" && video?.id && !yt.erro && privado[video.id] !== "public") situacao = SEGURADOS.has(video.id) ? "segurado de propósito" : privado[video.id] ? "não saiu (continua privado)" : "apagado do YouTube";
      if (ag.revisao && feito) situacao = "em revisão (privado)";
      if (PAUSA && novela && privado[video?.id] !== "public") situacao = "pausado (esperando a estrutura)";
      const redes = lerJ(path.join(dir, "redes.json"), {}); if (rot.avulso && !rot.instagram && !redes.instagram && quando && new Date(quando) < new Date("2026-12-28T21:00:00-03:00")) redes.instagram = { status: "NAO_VAI" };   // até 28/12/2026 nem toda história ia
      const abertura = novela ? rot.gancho : rot.variante?.gancho, doYT = (vid) => { const v = medidos.find((x) => x.id === vid); return v ? { views: v.views, likes: v.likes, comentarios: v.comentarios, retencao: v.retencao_pct ?? null } : null; };
      const ficha = { quando: quando || `${dh.data}T${dh.hora}:00-03:00`, hora: dh.hora, longo, formato: formato(rot, longo), titulo: rot.titulo, tendencia: rot.tendencia || null, abertura: abertura ? String(abertura).replace(/-/g, "_") : null, id: video?.id || null };
      const slug = id.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      const thumb = await thumbPara(slug, canal, dir);
      const deRede = (r) => { const m = nossas.posts?.[codigo(redes[r]?.link)]; return m ? { views: m.views, likes: m.likes, comentarios: m.comentarios, compart: m.compart, alcance: m.alcance || null, tempo: m.tempo_medio_s || null } : {}; };
      dias.push({ ficha,
        data: dh.data, hora: dh.hora, tipo: longo ? "longo" : "curto", lenda: rot.titulo, parte: 0, ...(rot.inspirado ? { inspirado: String(rot.inspirado) } : {}), ...(rot.tendencia ? { tendencia: rot.tendencia } : {}),
        gancho: novela ? rot.textos?.shorts_titulo || rot.textos?.youtube_titulo || rot.titulo : rot.gancho || rot.textos?.shorts_titulo || rot.titulo, ...(novela ? { abertura: rot.gancho || null, avulso: !!rot.avulso, maratona: !!rot.maratona } : {}), pasta: slug, situacao, titulo_yt: rot.textos?.shorts_titulo || rot.textos?.youtube_titulo || null, descricao: rot.textos?.descricao || null, cenas: rot.cenas?.length || null, letras: (rot.cenas || []).reduce((s, c) => s + String(c.fala || "").length, 0) || null,
        variante: rot.variante || null, novela, links: { youtube: video?.link || null }, numeros: doYT(video?.id), redes: Object.fromEntries(["tiktok", "instagram"].filter((r) => redes[r]).map((r) => [r, { status: redes[r].status, link: redes[r].link, erro: redes[r].erro, ...deRede(r) }])), ...(thumb ? { thumb } : {}),
      });
    }
  }
  for (const [id, f, ct] of canal !== "juca" ? [] : fs.readdirSync(base).map((id) => [id, lerJ(path.join(base, id, "feito.json")), lerJ(path.join(base, id, "roteiro.json"))?.cortes || []])) ct.forEach((c, i) => {   // cortes em pé das histórias longas
    const v = f?.publicado?.[`youtube_corte${i + 1}`]; if (!v) return; const dh = dataHora(v.agendado || v.quando), pai = dias.find((d) => d.pasta === id), m = medidos.find((x) => x.id === v.id), sai = new Date(v.agendado || v.quando) > agora;
    dias.push({ data: dh.data, hora: dh.hora, tipo: "curto", lenda: c.titulo, gancho: "Corte de: " + pai?.lenda, pasta: `${id}-corte${i + 1}`, thumb: pai?.thumb, situacao: sai ? "agendado" : !yt.erro && privado[v.id] !== "public" ? "não saiu (continua privado)" : "publicado", novela: false, links: { youtube: v.link }, redes: Object.fromEntries(["tiktok", "instagram"].flatMap((r) => { const x = lerJ(path.join(base, id, "redes.json"), {})[`${r}_corte${i + 1}`]; return x ? [[r, { status: x.status, link: x.link, erro: x.erro }]] : []; })), numeros: m ? { views: m.views, likes: m.likes, comentarios: m.comentarios, retencao: m.retencao_pct ?? null } : null, ficha: { quando: v.agendado || v.quando, hora: dh.hora, longo: false, formato: "Corte em pé", titulo: c.titulo, tendencia: lerJ(path.join(base, id, "roteiro.json"))?.tendencia || null, abertura: null, id: v.id } });
  });
  const doCanal = (l) => (l || []).filter((x) => x.canais.includes(canal)).map(({ canais: _, ...x }) => x);
  const { chance, ...fun } = funil(dias.map((d) => d.ficha), medidos, doCanal(testes.testes), doCanal(testes.mudancas).filter((m) => new Date(m.data + "T00:00-03:00") <= agora + 864e5), agora);
  const testesT = tendencias(dias.map((d) => d.ficha), medidos, (planoT.semanas || []).map((s) => ({ inicio: s.inicio, fim: s.fim, nichos: s.canais?.[canal] || [] })), agora);
  for (const d of dias) { if (agora - new Date(d.ficha.quando) < 2 * 864e5) d.chance = chance(d.ficha); d.formato = d.ficha.formato; d.abertura ??= d.ficha.abertura; delete d.ficha; }
  dias.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  const porDia = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => b.localeCompare(a)).slice(0, 30).map(([d, c]) => [d, c[canal] || []]));
  canais[canal] = { dias, funil: fun, tendencias: testesT, virais: porDia(viraisDias), ideias: porDia(ideias), votos: { quando: votos.quando, ...votos[canal], ...(canal === "lendas" ? { leo: votos.leo } : {}) }, metricas: { atualizado: new Date().toISOString(), youtube: yt, instagram: ig }, relatorio: lerJ(path.join(RAIZ, FAB[canal], "relatorio-semanal.json")) };
}
// Aba "Radar viral": vídeos mais rápidos do E Se? e dos canais de referência + a engenharia reversa escrita (radar/analise-referencias.json)
const eseo = lerJ(path.join(RAIZ, "radar/eseo.json"), {}), refs = lerJ(path.join(RAIZ, "radar/refs.json"), {});
const itens = [];
for (const v of eseo.por_vph || []) itens.push({ titulo: v.titulo, por_hora: v.vph, views: v.views, formato: `longo ${Math.round(v.duracao_s / 60)} min`, canal: "E Se?", thumb: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, link: `https://youtu.be/${v.id}` });
for (const c of refs.canais || []) for (const v of c.top_vph || []) itens.push({ titulo: v.titulo, por_hora: v.vph, views: v.views, formato: `${v.tipo} ${Math.round(v.duracao_s / 60)} min`, canal: c.titulo, thumb: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, link: `https://youtu.be/${v.id}` });
itens.sort((a, b) => b.por_hora - a.por_hora);
const radarPainel = { atualizado: eseo.atualizado || refs.gerado || new Date().toISOString(), janela_horas: 0, analise: lerJ(path.join(RAIZ, "radar/analise-referencias.json")), top: itens.slice(0, 20) };
const rv = lerJ(path.join(RAIZ, "radar/redes-virais.json"), {}), fontes = { youtube: { quando: lerJ(path.join(RAIZ, "radar/virais.json"), {}).quando }, ...Object.fromEntries(["tiktok", "instagram"].map((r) => [r, { quando: rv.quando, lidos: rv[r]?.lidos || 0, falhou: rv[r]?.falhou_hoje || (rv[r]?.lidos ? null : rv[r]?.motivo) || null }])) };
// capa dos vídeos do TikTok: o endereço vence em horas, então é pedido de novo a cada rodada (oEmbed, público). Só dos 2 últimos dias e das referências do dono
const refsDono = lerJ(path.join(RAIZ, "radar/referencias-dono.json"), []), capas = {}, doTT = new Set([...Object.keys(viraisDias).sort().slice(-2).flatMap((d) => Object.values(viraisDias[d]).flat()), ...refsDono.flatMap((g) => g.videos || [])].map((v) => v.link).filter((l) => /^https:\/\/www\.tiktok\.com\/@[\w.]+\/video\/\d+/.test(l)));
await Promise.all([...doTT].slice(0, 80).map(async (l) => { try { const j = await (await F("https://www.tiktok.com/oembed?url=" + encodeURIComponent(l))).json(); if (/^https:\/\/[\w.-]+\.(tiktokcdn|tiktokcdn-us)\.com\//.test(j.thumbnail_url || "")) capas[codigo(l)] = j.thumbnail_url; } catch { /* sem capa: fica o ícone */ } }));
const estado = { atualizado: new Date().toISOString(), ...canais.lendas, radar: radarPainel, fontes, saude: lerJ(path.join(RAIZ, "radar/saude.json")), nossas: { quando: nossas.quando, erro: nossas.erro || null }, nico: canais.nico, juca: canais.juca, viral: lerJ(path.join(RAIZ, "radar/painel-viral.json")), respostas: lerJ(path.join(RAIZ, "radar/respostas.json"), {}), referencias: refsDono, capas, analise: lerJ(path.join(RAIZ, "radar/analise-virais.json"), {}), produtosAlta: lerJ(path.join(RAIZ, "radar/produtos-alta.json"), {}), viraisShop: Object.fromEntries(Object.entries(viraisDias).sort(([a], [b]) => b.localeCompare(a)).slice(0, 7).map(([d, c]) => [d, c.shop || []])), leitura: (lerJ(path.join(RAIZ, "radar/leitura-virais.json"), {}).videos || []).slice(0, 8), tiktokShop: lerJ(path.join(RAIZ, "radar/tiktok-shop.json")), pendentes: lerJ(path.join(RAIZ, "radar/pendentes.json"), {}).itens || [] };
if (SECO) { fs.writeFileSync(path.join(RAIZ, "motions/estado-previa.json"), JSON.stringify(estado)); console.log("gravado em motions/estado-previa.json, nada enviado"); process.exit(0); }
if (!env.LENDAS_API_TOKEN) { console.log("sem LENDAS_API_TOKEN: nada enviado"); process.exit(1); }
const r = await F(`${SITE}?acao=estado`, { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify(estado) });
console.log(r.ok ? `painel atualizado (${estado.dias.length} das Lendas, ${estado.nico.dias.length} do Nico, ${estado.juca.dias.length} do Juca)` : `erro ao atualizar o painel: HTTP ${r.status}`);
process.exit(r.ok ? 0 : 1);
