// Capa desenhada da maratona (1280x720). Uso: await capa(roteiro, "2026-12-25", "thumb.png") | teste: node fabrica-serie/capa.mjs <pasta do roteiro> <saida.png>
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import puppeteer from "puppeteer-core"; import { CHROME, CHROME_ARGS } from "../ambiente.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url));
export async function capa(rot, dia, arq) {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
  try {
    const p = await nav.newPage(); await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 / 3 });
    await p.goto(pathToFileURL(path.join(AQUI, "motor/capa.html")).href, { waitUntil: "networkidle0" }); await p.waitForFunction(() => window.ready, { timeout: 15000 });
    await p.evaluate((o) => window.capa(o), { serie: rot.serie, ...rot.capa, n: rot.maratona.length, dia: Math.floor(Date.parse(dia) / 864e5) }); await p.screenshot({ path: arq });
  } finally { await nav.close(); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await capa(JSON.parse(fs.readFileSync(path.join(process.argv[2], "roteiro.json"), "utf8")), path.basename(process.argv[2]).slice(0, 10), process.argv[3]);
