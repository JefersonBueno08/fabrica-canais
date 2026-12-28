#!/usr/bin/env node
// Ponte da aba "Mandar ideia": leva as ideias novas do dono para radar/pedidos.json (o roteirista não tem a chave do painel)
// e devolve ao painel o que os roteiristas escreveram em radar/respostas.json ({ "<id>": "resposta" }).
// O repositório é público: só vão ideias enviadas depois do aviso na tela, sem contato pessoal e só com link de vídeo. Teste: --teste
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
import { lerEnv } from "./metricas.mjs";
const RADAR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../radar"), SITE = "https://lendas.admei.cloud/api.php", DESDE = "2026-12-16T03:30:00-03:00";
const limpa = (t) => String(t || "").replace(/\S+@\S+\.\S+/g, "[contato]").replace(/@[\w.]+/g, "@...").replace(/https?:\/\/\S+/g, "").replace(/\+?\d[\d\s().-]{8,}\d/g, "[número]").replace(/\s+/g, " ").trim().slice(0, 1800);
const deVideo = (l) => { try { const u = new URL(l); return u.protocol === "https:" && /(^|\.)(youtube\.com|youtu\.be|tiktok\.com|instagram\.com)$/.test(u.hostname) ? u.href : null; } catch { return null; } };
export function separa(refs, respostas) {
  const abertas = refs.filter((r) => r.status !== "usada" && !r.resposta);
  return { marcar: abertas.filter((r) => respostas[r.id]), antigas: abertas.filter((r) => !(new Date(r.criado) >= new Date(DESDE))).length,
    pedidos: abertas.filter((r) => !respostas[r.id] && new Date(r.criado) >= new Date(DESDE)).map((r) => { const m = String(r.nota || "").match(/^\[(LENDAS|NICO|JUCA|TODOS)\]\s*/); return { id: r.id, canal: m ? m[1].toLowerCase() : "lendas", tipo: r.tipo, quando: r.criado, nota: limpa(String(r.nota || "").slice(m ? m[0].length : 0)), link: deVideo(r.link), mandou_arquivo: !!r.arquivo }; }) };
}
if (process.argv.includes("--teste")) {
  const c = "2026-12-17T10:00:00-03:00", s = separa([{ id: "a", nota: "[NICO] fala de fiado, me liga 11 98888-7777 ou eu@x.com", criado: c, link: "https://youtu.be/abc" }, { id: "b", nota: "x", criado: c }, { id: "c", nota: "velha", criado: "2026-12-01T10:00:00-03:00" }, { id: "d", status: "usada", criado: c }, { id: "e", nota: "guardei R$ 1.200", criado: c, link: "https://mal.com/youtube.com" }], { b: "entra dia 18" });
  assert.deepEqual(s.marcar.map((r) => r.id), ["b"]); assert.equal(s.antigas, 1); assert.deepEqual(s.pedidos.map((p) => p.id), ["a", "e"]);
  assert.equal(s.pedidos[0].canal, "nico"); assert.equal(s.pedidos[0].nota, "fala de fiado, me liga [número] ou [contato]"); assert.equal(s.pedidos[0].link, "https://youtu.be/abc"); assert.equal(s.pedidos[1].nota, "guardei R$ 1.200"); assert.equal(s.pedidos[1].link, null);
  console.log("pedidos ok"); process.exit(0);
}
const H = { "x-token": lerEnv("fabrica-terror").LENDAS_API_TOKEN || "" }, F = (u, o = {}) => fetch(u, { ...o, headers: { ...H, ...o.headers }, signal: AbortSignal.timeout(25000) });
const r = await F(`${SITE}?acao=referencias`); if (!r.ok) throw new Error("painel respondeu HTTP " + r.status);
const j = await r.json(), refs = Array.isArray(j) ? j : j.referencias || j.itens; if (!Array.isArray(refs)) throw new Error("formato inesperado: " + Object.keys(j));
const f = path.join(RADAR, "respostas.json"), respostas = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}, s = separa(refs, respostas); let ok = 0;
for (const x of s.marcar) { const m = await F(`${SITE}?acao=marcar&id=${encodeURIComponent(x.id)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: "usada", resposta: String(respostas[x.id]).slice(0, 300) }) }); if (m.ok) ok++; else console.log("não marcou:", m.status); }
fs.writeFileSync(path.join(RADAR, "pedidos.json"), JSON.stringify(s.pedidos, null, 1));
console.log(`ideias do dono: ${refs.length} no painel, ${s.pedidos.length} esperando o roteirista, ${s.antigas} antigas sem resposta, ${ok} de ${s.marcar.length} respostas devolvidas; campos: ${Object.keys(refs[0] || {})}`);
