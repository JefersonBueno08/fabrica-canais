#!/usr/bin/env node
// Verificação de saúde do sistema: autorizações do YouTube, créditos da ElevenLabs, produção da fila, agenda das próximas horas e rotina diária.
// Grava radar/saude.json: { status: "ok"|"atencao"|"erro", itens: [{nome, ok, detalhe}] }. Nunca imprime chaves.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contasBuffer, acharConta, contaOk } from "./buffer.mjs";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const lerEnv = (f) => (fs.existsSync(f) ? Object.fromEntries(fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")])) : {});
const T = (u, o = {}) => fetch(u, { ...o, signal: AbortSignal.timeout(20000) });
const itens = [];
const add = (nome, ok, detalhe, grave = false) => itens.push({ nome, ok, detalhe, grave });
const FAB = { lendas: "fabrica-terror", nico: "fabrica-nico", juca: "fabrica-juca" };
const rotulo = { lendas: "Lendas do Brasil", nico: "Grana com Nico", juca: "Vai Que, Juca" };

// 1) autorização do YouTube de cada canal
for (const c of ["lendas", "nico", "juca"]) {
  const env = lerEnv(path.join(RAIZ, FAB[c], ".env.local"));
  try {
    const r = await T("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID || "", client_secret: env.YT_CLIENT_SECRET || "", refresh_token: env.YT_REFRESH_TOKEN || "", grant_type: "refresh_token" }) });
    const j = await r.json();
    add(`Autorização do YouTube (${rotulo[c]})`, !!j.access_token, j.access_token ? "funcionando" : !env.YT_REFRESH_TOKEN ? "ainda não foi autorizado" : `VENCEU ou foi revogada (${j.error}). É preciso autorizar de novo e atualizar o Secret ENV_${c.toUpperCase()}`, !!env.YT_REFRESH_TOKEN || c !== "juca");
  } catch (e) { add(`Autorização do YouTube (${rotulo[c]})`, false, "não deu pra conferir: " + String(e.message).slice(0, 80)); }
}

// 1b) Instagram (um só, o do Nico) e TikTok de cada canal. O TikTok não é renovado aqui: a chave pode trocar a cada uso
const envIG = lerEnv(path.join(RAIZ, FAB.nico, ".env.local"));
if (!envIG.IG_TOKEN) add("Autorização do Instagram", false, "sem chave", true);
else try {
  const j = await (await T(`https://graph.facebook.com/v27.0/debug_token?input_token=${envIG.IG_TOKEN}`, { headers: { authorization: `Bearer ${envIG.IG_TOKEN}` } })).json(), v = j.data || {}, dias = v.expires_at ? Math.floor((v.expires_at * 1000 - Date.now()) / 864e5) : 9999;
  add("Autorização do Instagram", !!v.is_valid && dias >= 14, !v.is_valid ? "VENCEU ou foi revogada: peça pro Claude renovar" : dias > 999 ? "funcionando" : `funcionando, vence em ${dias} dias${dias < 14 ? ": peça pro Claude renovar agora" : ""}`, !v.is_valid);
} catch (e) { add("Autorização do Instagram", false, "não deu pra conferir: " + String(e.name)); }
// o Buffer grátis limita os pedidos por dia e isto roda a cada meia hora: com tudo certo, confere de 6 em 6 horas
let buffer = lerJ(path.join(RAIZ, "radar/saude.json"), {}).buffer;
if (envIG.BUFFER_API_KEY && !(buffer && Date.now() - new Date(buffer.quando) < (buffer.erro || !buffer.lendas || !buffer.nico ? 1 : 6) * 36e5)) {
  buffer = { quando: new Date().toISOString() };
  try { const contas = await contasBuffer(envIG.BUFFER_API_KEY); for (const c of ["lendas", "nico"]) buffer[c] = contaOk(acharConta(contas, c, "tiktok")); } catch (e) { buffer.erro = String(e.message).slice(0, 160); }
}
if (buffer?.erro) add("Buffer (publica no TikTok e no Instagram)", false, "não deu pra conferir: " + buffer.erro);
for (const c of ["lendas", "nico"]) {
  if (buffer?.erro) continue;
  if (envIG.BUFFER_API_KEY) { const ok = buffer[c]; add(`TikTok pelo Buffer (${rotulo[c]})`, ok, ok ? "conta ligada, publica sozinho" : "falta ligar a conta no Buffer"); }
  else { const ok = !!lerEnv(path.join(RAIZ, FAB[c], ".env.local")).TT_REFRESH_TOKEN; add(`Autorização do TikTok (${rotulo[c]})`, ok, ok ? "conta ligada, chega como rascunho" : "falta autorizar a conta"); }
}
if (fs.existsSync(path.join(RAIZ, "PAUSADO.md"))) add("Séries novas", false, "pausadas por ordem do dono até a estrutura ficar pronta");

// 2) créditos da ElevenLabs
if (process.env.ELEVENLABS_API_KEY) {
  try {
    const s = await (await T("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY } })).json();
    if (s.character_limit) {
      const uso = Math.round(s.character_count / s.character_limit * 100), resta = s.character_limit - s.character_count;
      add("Créditos da ElevenLabs (voz)", uso < 80, `${uso}% usados, restam ${resta.toLocaleString("pt-BR")} de ${s.character_limit.toLocaleString("pt-BR")}${uso >= 80 ? ". Perto do fim: os vídeos passam pra voz grátis quando acabar" : ""}`);
    } else add("Créditos da ElevenLabs (voz)", false, "a resposta não trouxe o saldo");
  } catch (e) { add("Créditos da ElevenLabs (voz)", false, "não deu pra conferir: " + String(e.message).slice(0, 80)); }
}

// 3) produção e agenda (a partir da fila do repositório)
const agora = Date.now();
for (const c of ["lendas", "nico", "juca"]) {
  const base = path.join(RAIZ, "fila", c);
  let pend = 0, erros = 0, futuras24 = 0, futuras48 = 0, ultimoFeito = 0, ultimoRoteiro = "";
  if (fs.existsSync(base)) for (const id of fs.readdirSync(base)) {
    const d = path.join(base, id);
    if (!fs.existsSync(path.join(d, "roteiro.json"))) continue;
    const feito = lerJ(path.join(d, "feito.json")), erro = lerJ(path.join(d, "erro.json"));
    if (id > ultimoRoteiro) ultimoRoteiro = id;
    if (!feito) { if (erro && erro.tentativas >= 3) erros++; else pend++; continue; }
    if (feito.quando && +new Date(feito.quando) > ultimoFeito) ultimoFeito = +new Date(feito.quando);
    for (const v of Object.values(feito.publicado || {})) {
      if (v?.agendado && !v.cancelado) { const dt = +new Date(v.agendado) - agora; if (dt > 0 && dt <= 24 * 36e5) futuras24++; if (dt > 0 && dt <= 48 * 36e5) futuras48++; }
    }
  }
  if (c !== "juca") add(`Vídeos agendados nas próximas 24 h (${rotulo[c]})`, futuras24 >= 1, futuras24 >= 1 ? `${futuras24} agendado(s)` : "nenhum vídeo agendado pras próximas 24 h: o canal pode ficar sem postar", false);
  add(`Produção (${rotulo[c]})`, erros === 0, erros ? `${erros} vídeo(s) falharam 3 vezes e pararam. Veja o erro.json na fila` : `${pend} na fila de produção, nenhum travado`);
  const dias = ultimoRoteiro ? Math.round((agora - +new Date(ultimoRoteiro.slice(0, 10) + "T12:00:00-03:00")) / 864e5) : 99;
  const folga = c === "juca" ? 5 : 2;
  add(`Rotina ${c === "juca" ? "semanal" : "diária"} de roteiros (${rotulo[c]})`, dias <= folga, dias <= folga ? `último roteiro de ${ultimoRoteiro.slice(0, 10)}` : `sem roteiro novo há ${dias} dias: a rotina da nuvem pode ter parado`);
}

// 4) radar
const rad = lerJ(path.join(RAIZ, "radar/eseo.json"), {});
const horas = rad.atualizado ? Math.round((agora - +new Date(rad.atualizado)) / 36e5) : 999;
add("Radar do E Se? (referência)", horas <= 12, horas <= 12 ? `atualizado há ${horas} h` : `desatualizado há ${horas} h`);

const grave = itens.some((i) => !i.ok && i.grave);
const saude = { gerado: new Date().toISOString(), status: grave ? "erro" : itens.some((i) => !i.ok) ? "atencao" : "ok", buffer, itens };
fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true });
fs.writeFileSync(path.join(RAIZ, "radar/saude.json"), JSON.stringify(saude, null, 1));
console.log(saude.status, itens.filter((i) => !i.ok).map((i) => i.nome + ": " + i.detalhe).join(" | ") || "tudo certo");
