// Capa desenhada da maratona (1280x720). Uso: await capa(roteiro, "2026-12-25", "thumb.png") | teste: node fabrica-serie/capa.mjs <pasta do roteiro> <saida.png>
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import puppeteer from "puppeteer-core"; import { CHROME, CHROME_ARGS } from "../ambiente.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url));
export async function capa(rot, dia, arq) {
  // capa nova (rosto gigante, "quem" e um nome so): mesmo desenho das historias deitadas, num roteiro de uma cena
  const nova = typeof rot.capa?.quem === "string", pag = nova ? fs.mkdtempSync(path.join(os.tmpdir(), "capa-")) : path.join(AQUI, "motor");
  if (nova) { fs.cpSync(path.join(AQUI, "motor"), pag, { recursive: true }); fs.writeFileSync(path.join(pag, "episodio.js"), "window.EP=" + JSON.stringify({ D: 3, T: [{ ini: 0, fim: 3, w: [{ w: "capa", start: 0, end: 1 }] }], R: { modelo: "suspense", serie: rot.serie, textos: { shorts_titulo: rot.textos.youtube_titulo }, cenas: [{ fala: "capa", quem: "narrador", fundo: rot.capa.fundo, personagens: [{ quem: rot.capa.quem }] }] } }).replace(/</g, "\\u003c") + ";"); }
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
  try {
    const p = await nav.newPage(); await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 / 3 });
    await p.goto(pathToFileURL(path.join(pag, nova ? "pagina.html" : "capa.html")).href, { waitUntil: "networkidle0" }); await p.waitForFunction(() => window.ready, { timeout: 15000 });
    if (nova) await p.evaluate((k) => { deita(true); capa({ cena: 1, ...k }); }, rot.capa); else await p.evaluate((o) => window.capa(o), { serie: rot.serie, ...rot.capa, n: rot.maratona.length, dia: Math.floor(Date.parse(dia) / 864e5) }); await p.screenshot({ path: arq });
  } finally { await nav.close(); if (nova) fs.rmSync(pag, { recursive: true, force: true }); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await capa(JSON.parse(fs.readFileSync(path.join(process.argv[2], "roteiro.json"), "utf8")), path.basename(process.argv[2]).slice(0, 10), process.argv[3]);
