#!/usr/bin/env node
// Thumbnail do episódio (YouTube 1280x720 e capa vertical 1080x1920), desenhada com as cenas do canal.
// Uso: node thumb.mjs <pasta-do-episodio>   (lê "thumb" do episodio.json)
// episodio.json → "thumb": { "cena": "rostoDela", "linhas": ["NUNCA DURMA", "*DE BARRIGA*", "PRA CIMA"], "selo": "LENDA DE MINAS · PARTE 1" }
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { defs, cena, W, H, CX } from "./cenas.mjs";
import "./personagem.mjs";
import "./cenas-mula.mjs";
import { CHROME, CHROME_ARGS } from "../ambiente.mjs";

const pasta = path.resolve(process.argv[2] || ".");
const ep = JSON.parse(fs.readFileSync(path.join(pasta, "episodio.json"), "utf8"));
const t = ep.thumb || { cena: ep.cenas[0].tipo, o: ep.cenas[0].o, linhas: String(ep.titulo).toUpperCase().match(/.{1,22}(s|$)/g).slice(0, 3).map((s) => s.trim()) };
const fonte = new URL("../fontes/oswald-700.woff2", import.meta.url);
const fonteUrl = "data:font/woff2;base64," + fs.readFileSync(fonte).toString("base64");
const { svg } = cena(t.cena, "th", t.o || {});
const linhas = t.linhas.map((l) => l.replace(/\*(.+?)\*/g, "<em>$1</em>"));

function pagina(fw, fh, vert) {
  // enquadra o assunto: no deitado fica à direita, no vertical em cima
  const vw = vert ? 1300 : 2133, vh = vert ? 2311 : 1200;
  const x0 = vert ? CX - vw / 2 : CX - vw * 0.72, y0 = vert ? 120 : 800 - vh * 0.52;
  const tam = vert ? 150 : 118;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Oswald; src: url(${fonteUrl}); font-weight: 700; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:${fw}px; height:${fh}px; overflow:hidden; background:#000; font-family:Oswald; }
  svg { position:absolute; inset:0; width:100%; height:100%; }
  .sombra { position:absolute; inset:0; background:${vert ? "linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.92) 72%)" : "linear-gradient(90deg,rgba(0,0,0,.95) 30%,rgba(0,0,0,0) 62%)"}; }
  .txt { position:absolute; ${vert ? "left:70px; right:70px; bottom:170px; text-align:center;" : "left:60px; top:50%; transform:translateY(-50%); width:640px;"} }
  .l { font-size:${tam}px; line-height:.98; color:#efe6d2; text-transform:uppercase; text-shadow:0 8px 30px #000; }
  .l em { font-style:normal; color:#e0392b; text-shadow:0 0 40px rgba(224,57,43,.6), 0 8px 30px #000; }
  .selo { display:inline-block; margin-bottom:${vert ? 30 : 22}px; padding:${vert ? "12px 26px" : "8px 18px"}; background:#e0392b; color:#fff; font-size:${vert ? 40 : 30}px; letter-spacing:.08em; transform:rotate(-2deg); }
  </style></head><body>
  <svg viewBox="${x0} ${y0} ${vw} ${vh}" preserveAspectRatio="xMidYMid slice">${defs}<g>${svg}</g></svg>
  <div class="sombra"></div>
  <div class="txt"><div class="selo">${t.selo}</div>${linhas.map((l) => `<div class="l">${l}</div>`).join("")}</div>
  </body></html>`;
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
for (const [nome, fw, fh, vert] of [["thumb-youtube.png", 1280, 720, false], ["capa-vertical.png", 1080, 1920, true]]) {
  const p = await browser.newPage();
  await p.setViewport({ width: fw, height: fh });
  await p.setContent(pagina(fw, fh, vert), { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(pasta, nome) });
  console.log("ok", nome);
}
await browser.close();
