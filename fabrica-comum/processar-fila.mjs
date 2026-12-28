#!/usr/bin/env node
// Processa a fila: para cada fila/<canal>/<id>/ com roteiro.json e SEM feito.json:
//   voz → legenda → música → render (auto.mjs) → agenda no YouTube (publicar.mjs --agendar) [+ TikTok se ligado].
// agendar.json (opcional): { "shorts": "2026-12-01T08:00:00-03:00", "longo": "...", "tiktok": "..." }  (sem ele: publica já)
// Uso: node processar-fila.mjs [--max 6] [--so <canal/id>]
import fs from "node:fs"; import assert from "node:assert";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "..");
const FILA = path.join(RAIZ, "fila");
const args = process.argv.slice(2);
const MAX = args.includes("--max") ? +args[args.indexOf("--max") + 1] : 6;
const SO = args.includes("--so") ? args[args.indexOf("--so") + 1] : null;
const TIKTOK = process.env.TIKTOK_ATIVO === "1";
const SERIES = ["pensao", "padaria", "leo"];
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };

const PAUSA = fs.existsSync(path.join(RAIZ, "PAUSADO.md")); // segura só as séries novas
// parte dos vídeos barrada pelo limite diário do YouTube: refaz 20 h depois, enquanto a hora do vídeo não passou (publicar.mjs pula o que já subiu)
const faltou = (f, ag) => !!f.erros?.length && /uploadLimitExceeded/.test(f.saidas) && Date.now() - new Date(f.quando) > 20 * 3600e3 && Date.now() < new Date(ag.longo || ag.shorts);
if (args.includes("--teste")) {
  const f = (h, erros = ["--corte=1"]) => ({ erros, saidas: ["uploadLimitExceeded"], quando: new Date(Date.now() - h * 3600e3) }), em = (h) => ({ longo: new Date(Date.now() + h * 3600e3) });
  assert.deepEqual([faltou(f(21), em(5)), faltou(f(3), em(5)), faltou(f(21), em(-1)), faltou(f(21, []), em(5)), faltou({ quando: 0 }, em(5))], [true, false, false, false, false]); console.log("ok"); process.exit(0);
}
const itens = [];
for (const canal of ["lendas", "nico", "juca"]) {
  const d = path.join(FILA, canal);
  if (!fs.existsSync(d)) continue;
  if (canal === "juca" && !/^YT_REFRESH_TOKEN=\S/m.test(fs.existsSync(path.join(RAIZ, "fabrica-juca/.env.local")) ? fs.readFileSync(path.join(RAIZ, "fabrica-juca/.env.local"), "utf8") : "")) { console.log("juca: esperando a autorização do YouTube"); continue; } // sem chave não gasta tentativa
  for (const id of fs.readdirSync(d).sort()) {
    const p = path.join(d, id);
    const f0 = lerJ(path.join(p, "feito.json"));
    if (!fs.existsSync(path.join(p, "roteiro.json")) || (f0 && !faltou(f0, lerJ(path.join(p, "agendar.json"), {})))) continue;
    if (SO && SO !== `${canal}/${id}`) continue;
    if (PAUSA && ["pensao", "padaria", "leo", "juca"].includes(lerJ(path.join(p, "roteiro.json"))?.serie)) { console.log(`pausado pelo dono: ${canal}/${id}`); continue; }
    const err = lerJ(path.join(p, "erro.json"), { tentativas: 0 });
    if (err.tentativas >= 3) continue;
    const ag0 = lerJ(path.join(p, "agendar.json"), {}); const t0 = Math.min(...[ag0.shorts, ag0.longo].filter(Boolean).map((x) => +new Date(x)), Infinity);
    if (t0 !== Infinity && t0 > Date.now() + 40 * 3600e3 && !ag0.ja) continue; // longe demais: espera (limite diário de envios do YouTube)
    itens.push({ canal, id, p, tentativas: err.tentativas });
  }
}
console.log(`fila: ${itens.length} pendente(s), vou fazer até ${MAX}`);
let falhas = 0;
for (const it of itens.slice(0, MAX)) {
  const nome = `${it.canal}-${it.id}`;
  const pasta = path.join(RAIZ, "motions", nome);
  const FAB = path.join(RAIZ, it.canal === "nico" ? "fabrica-nico" : "fabrica-terror");
  console.log(`\n=== ${nome}`);
  try {
    fs.mkdirSync(pasta, { recursive: true });
    fs.copyFileSync(path.join(it.p, "roteiro.json"), path.join(pasta, "roteiro.json"));
    const antes = lerJ(path.join(it.p, "feito.json")); if (antes) fs.writeFileSync(path.join(pasta, "publicado.json"), JSON.stringify(antes.publicado));
    const rot = lerJ(path.join(pasta, "roteiro.json"));
    rot.canal = it.canal;
    fs.writeFileSync(path.join(pasta, "roteiro.json"), JSON.stringify(rot));
    const a = spawnSync(process.execPath, [it.canal === "juca" ? path.join(RAIZ, "fabrica-juca/produzir.mjs") : SERIES.includes(rot.serie) ? path.join(RAIZ, "fabrica-serie/produzir.mjs") : path.join(AQUI, "auto.mjs"), pasta], { encoding: "utf8", maxBuffer: 1e9, cwd: RAIZ, env: { ...process.env, ITEM_FILA: it.p } });
    const saidaAuto = (a.stdout || "") + (a.stderr || "");
    fs.writeFileSync(path.join(it.p, "log-auto.txt"), saidaAuto.slice(-8000));
    for (const fl of fs.existsSync(pasta) ? fs.readdirSync(pasta).filter((n) => n.startsWith("log-render-")) : []) fs.copyFileSync(path.join(pasta, fl), path.join(it.p, fl)); console.log(saidaAuto.slice(-6000));
    const longo = (rot.formatos || ["9x16"]).includes("16x9");
    const res = (f) => path.join(RAIZ, "resultados", `${nome}-${f}.mp4`);
    if (!fs.existsSync(res("9x16")) && !(longo && fs.existsSync(res("16x9")))) throw new Error("render não gerou o vídeo (auto.mjs status " + a.status + ") :: " + saidaAuto.split(/\r?\n/).filter((l) => !/efeito pulado/.test(l)).join(" | ").slice(-1800));
    const ag = lerJ(path.join(it.p, "agendar.json"), {});
    const feito = { quando: new Date().toISOString(), publicado: {} };
    const dests = [];
    if ((rot.formatos || ["9x16"]).includes("9x16")) dests.push(["--shorts", ag.shorts]);
    // ordem do dono (28/12/2026): toda história sai em pé e deitada. Sem hora marcada, a deitada sai 1 h depois; as Partes saem deitadas juntas, no vídeo completo
    const deitada = longo || (SERIES.includes(rot.serie) && !/-parte\d$/.test(it.id) && fs.existsSync(res("16x9")));
    if (deitada) dests.push(["--longo", ag.longo || (ag.shorts && new Date(+new Date(ag.shorts) + 36e5).toISOString())]);
    const sabado = ag.longo && new Date(+new Date(ag.longo) - 3 * 36e5).getUTCDay() === 6;   // dia em Brasília
    if (it.canal === "juca" && ag.longo) (rot.cortes || []).slice(0, sabado ? 4 : 3).forEach((_, i) => dests.push([`--corte=${i + 1}`, new Date(+new Date(ag.longo) + (18 + i * (rot.cortes.length === 2 ? 8 : 24)) * 36e5).toISOString()])); // em pé: 2 cortes = 12:00 e 20:00 do dia seguinte (o normal desde 27/12/2026); 3 ou 4 = um por dia às 12:00
    // ordem do dono (20/12/2026): uma vez por semana o 1º corte da história de sábado também sai no Lendas (domingo 15:00), chamando pro Juca
    if (it.canal === "juca" && sabado && rot.cortes?.length) dests.push(["--divulgar", new Date(+new Date(ag.longo) + 21 * 36e5).toISOString(), {}]);
    if (TIKTOK && it.canal !== "juca" && ag.tiktok !== "nao") dests.push(["--tiktok", ag.tiktok || ag.shorts]);
    let alguma = false;
    for (const [flag, quando, envCanal] of dests) {
      const pa = [path.join(FAB, "publicar.mjs"), pasta, flag, ...(ag.revisao ? ["--privado"] : quando ? ["--agendar", quando] : [])];
      const r = spawnSync(process.execPath, pa, { cwd: FAB, encoding: "utf8", env: { ...process.env, ...(envCanal || (it.canal === "juca" ? { FAB_CHAVES: path.join(RAIZ, "fabrica-juca"), YT_CANAL: "UCtVO9SWhUqeIQK__onzckDQ" } : {})) } });
      const sp = ((r.stdout || "") + " " + (r.stderr || "")).trim(); console.log(sp.slice(-800)); (feito.saidas ||= []).push(sp.slice(-500));
      if (r.status === 0) alguma = true; else feito.erros = [...(feito.erros || []), flag];
    }
    feito.publicado = lerJ(path.join(pasta, "publicado.json"), {});
    if (!alguma && dests.length) throw new Error("nada foi publicado/agendado: " + JSON.stringify(feito.erros) + " :: " + (feito.saidas || []).join(" | ").replace(/s+/g, " ").slice(0, 1500));
    fs.writeFileSync(path.join(it.p, "feito.json"), JSON.stringify(feito, null, 1));
    fs.rmSync(path.join(it.p, "erro.json"), { force: true });
    const th = path.join(pasta, "thumb-youtube.png");
    if (fs.existsSync(th) && (it.canal === "juca" || !fs.existsSync(path.join(it.p, "thumb.png")))) fs.copyFileSync(th, path.join(it.p, "thumb.png"));
    // libera espaço do runner
    for (const f of ["9x16", "16x9"]) fs.rmSync(path.join(pasta, f), { recursive: true, force: true });
  } catch (e) {
    falhas++;
    console.log("ERRO:", e.message);
    const limite = /uploadLimitExceeded/.test(e.message); if (limite) console.log("uploadLimitExceeded");
    fs.writeFileSync(path.join(it.p, "erro.json"), JSON.stringify({ tentativas: limite ? it.tentativas : it.tentativas + 1, erro: String(e.message).slice(0, 2500), quando: new Date().toISOString() }, null, 1));
  }
}
process.exit(falhas && falhas === Math.min(itens.length, MAX) ? 1 : 0);
