#!/usr/bin/env node
// Monta o estado do painel https://lendas.admei.cloud a partir da fila do GitHub (sem o PC) e envia pelo api.php.
// Uso: node painel-estado.mjs [--seco]   (--seco só imprime, não envia)
// Usa LENDAS_API_TOKEN do fabrica-terror/.env.local (criado pelo workflow a partir do Secret ENV_LENDAS).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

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
const canais = {};
for (const canal of ["lendas", "nico"]) {
  const base = path.join(RAIZ, "fila", canal);
  const dias = [];
  if (fs.existsSync(base)) {
    for (const id of fs.readdirSync(base).sort()) {
      const dir = path.join(base, id);
      const rot = lerJ(path.join(dir, "roteiro.json")); if (!rot) continue;
      const ag = lerJ(path.join(dir, "agendar.json"), {});
      const feito = lerJ(path.join(dir, "feito.json")), erro = lerJ(path.join(dir, "erro.json"));
      const longo = (rot.formatos || []).includes("16x9") && !(rot.formatos || []).includes("9x16");
      const quando = ag.longo || ag.shorts || feito?.quando || null;
      const dh = quando ? dataHora(quando) : { data: id.slice(0, 10), hora: "—" };
      const yt = Object.values(feito?.publicado || {}).find((v) => v && v.link);
      const ytAg = Object.values(feito?.publicado || {}).map((v) => v?.agendado).find(Boolean);
      let situacao = "na fila de produção";
      if (feito) situacao = ytAg && new Date(ytAg) > agora ? "agendado" : "publicado";
      if (erro && !feito) situacao = erro.tentativas >= 3 ? "erro (3 tentativas)" : "erro, tentando de novo";
      if (ag.revisao && feito) situacao = "em revisão (privado)";
      const slug = id.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
      const thumb = await thumbPara(slug, canal, dir);
      dias.push({
        data: dh.data, hora: dh.hora, tipo: longo ? "longo" : "curto", lenda: rot.titulo, parte: 0,
        gancho: rot.gancho || rot.textos?.shorts_titulo || rot.titulo, pasta: slug, situacao,
        variante: rot.variante || null, links: { youtube: yt?.link || null, tiktok: "desligado" }, ...(thumb ? { thumb } : {}),
      });
    }
  }
  dias.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  canais[canal] = { dias, relatorio: lerJ(path.join(RAIZ, canal === "nico" ? "fabrica-nico" : "fabrica-terror", "relatorio-semanal.json")) };
}
// Aba "Radar viral": vídeos mais rápidos do E Se? e dos canais de referência + a engenharia reversa escrita (radar/analise-referencias.json)
const eseo = lerJ(path.join(RAIZ, "radar/eseo.json"), {}), refs = lerJ(path.join(RAIZ, "radar/refs.json"), {});
const itens = [];
for (const v of eseo.por_vph || []) itens.push({ titulo: v.titulo, por_hora: v.vph, views: v.views, formato: `longo ${Math.round(v.duracao_s / 60)} min`, canal: "E Se?", thumb: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, link: `https://youtu.be/${v.id}` });
for (const c of refs.canais || []) for (const v of c.top_vph || []) itens.push({ titulo: v.titulo, por_hora: v.vph, views: v.views, formato: `${v.tipo} ${Math.round(v.duracao_s / 60)} min`, canal: c.titulo, thumb: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, link: `https://youtu.be/${v.id}` });
itens.sort((a, b) => b.por_hora - a.por_hora);
const radarPainel = { atualizado: eseo.atualizado || refs.gerado || new Date().toISOString(), janela_horas: 0, analise: lerJ(path.join(RAIZ, "radar/analise-referencias.json")), top: itens.slice(0, 20) };
const estado = { atualizado: new Date().toISOString(), dias: canais.lendas.dias, relatorio: canais.lendas.relatorio, radar: radarPainel, saude: lerJ(path.join(RAIZ, "radar/saude.json")), nico: { dias: canais.nico.dias, relatorio: canais.nico.relatorio, radar: radarPainel } };
if (SECO) { console.log(JSON.stringify(estado, null, 1).slice(0, 2500)); process.exit(0); }
if (!env.LENDAS_API_TOKEN) { console.log("sem LENDAS_API_TOKEN: nada enviado"); process.exit(1); }
const r = await F(`${SITE}?acao=estado`, { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify(estado) });
console.log(r.ok ? `painel atualizado (${estado.dias.length} das Lendas, ${estado.nico.dias.length} do Nico)` : `erro ao atualizar o painel: HTTP ${r.status}`);
process.exit(r.ok ? 0 : 1);
