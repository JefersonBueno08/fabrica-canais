#!/usr/bin/env node
// Thumbnail do Grana com Nico (YouTube 1280x720), no visual do canal: fundo preto, Nico no holofote, número gigante.
// Uso: node thumb.mjs <pasta-do-episodio>
// episodio.json → "thumb": { "linhas": ["R$ 300 POR MÊS", "*VIRA R$ 60 MIL*"], "selo": "10 ANOS DEPOIS", "palco": [ {el:"nico",pose:"comemora",luz:true}, ... ] }
// (*texto* = amarelo; palco é opcional: sem ele, só o Nico apontando)
import fs from "node:fs";
import { paginaIlustrada } from "../fabrica-comum/thumb-ilustrada.mjs";
import { objetosSvg } from "../fabrica-comum/thumb-objetos.mjs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { defs, palco, PW, PH } from "./nico.mjs";
import { CHROME, CHROME_ARGS } from "../ambiente.mjs";

const pasta = path.resolve(process.argv[2] || ".");
const ep = JSON.parse(fs.readFileSync(path.join(pasta, "episodio.json"), "utf8"));
const t = ep.thumb || { linhas: [ep.titulo.toUpperCase()] };
const p0 = palco("th", t.palco || [{ el: "nico", x: 540, pose: "aponta", luz: true }]);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const linhas = t.linhas.map((l) => esc(l).replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/R\$ /g, () => "R$ "));
let html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@800;900&display=swap"><style>
* { margin:0; padding:0; box-sizing:border-box; }
body { width:1280px; height:720px; overflow:hidden; font-family:Inter; background:radial-gradient(ellipse at 72% 60%, #26272c 0%, #0a0a0b 60%); }
svg { position:absolute; right:-20px; top:10px; height:740px; width:${740 * PW / PH}px; }
.txt { position:absolute; left:56px; top:50%; transform:translateY(-50%); width:680px; }
.selo { display:inline-block; margin-bottom:18px; padding:8px 18px; background:#f5c518; color:#0a0a0b; font-weight:900; font-size:30px; letter-spacing:.06em; transform:rotate(-2deg); }
.l { font-weight:900; font-size:${t.tam || 84}px; line-height:.98; color:#f4f4f2; letter-spacing:-.02em; text-shadow:0 6px 30px #000; }
.l em { font-style:normal; color:#f5c518; text-shadow:0 0 40px rgba(245,197,24,.45), 0 6px 30px #000; }
</style></head><body>
<svg viewBox="0 0 ${PW} ${PH}">${defs}${p0.svg}</svg>
<div class="txt">${t.selo ? `<div class="selo">${esc(t.selo)}</div>` : ""}${linhas.map((l) => `<div class="l">${l}</div>`).join("")}</div>
</body></html>`;
// ESE_ESTILO: capa no padrão dos vídeos "E se…?" que mais bombam (fundo claro, personagem grande, frase gigante no alto)
const _t = (typeof t !== "undefined" && t) || {};
const _titulo = String((typeof ep !== "undefined" && ep.textos && ep.textos.youtube_titulo) || (typeof ep !== "undefined" && ep.titulo) || "");
const _caps = (_titulo.match(/[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3,}/g) || []).filter((w) => w !== "SE").slice(0, 2).join(" ");
const CURTA = String(_t.curta || _t.valor || (_caps ? _caps + "?" : "E SE...?")).toUpperCase().slice(0, 22);
if (_t.estilo === "ese") {
  const hP = 800, wP = Math.round(hP * PW / PH);
  html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@900&display=swap"><style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:1280px; height:720px; overflow:hidden; font-family:Inter; background:radial-gradient(circle at 50% 70%, #ffe27a 0%, #ff9f3a 45%, #e8501f 100%); position:relative; }
  .raios { position:absolute; inset:-50%; background:repeating-conic-gradient(from 0deg at 50% 62%, rgba(255,255,255,.28) 0deg 6deg, rgba(255,255,255,0) 6deg 18deg); }
  svg { position:absolute; left:50%; bottom:-70px; height:${hP}px; width:${wP}px; transform:translateX(-50%); filter:drop-shadow(0 10px 0 rgba(0,0,0,.25)); }
  .tit { position:absolute; left:0; right:0; top:14px; text-align:center; font-weight:900; font-size:176px; line-height:1; color:#fff; letter-spacing:-.02em; -webkit-text-stroke:14px #111; paint-order:stroke fill; text-shadow:0 10px 0 #111; }
  </style></head><body><div class="raios"></div><svg viewBox="0 0 ${PW} ${PH}">${defs}${p0.svg}</svg><div class="tit">${esc(CURTA)}</div></body></html>`;
}
html = html.replace("</body>", objetosSvg(_t.objetos, 1280, 720, _t.estilo === "ese" ? "ambos" : "nico") + "</body>");
if (_t.ilustracao) { const hi = paginaIlustrada({ canal: "nico", cena: _t.ilustracao, texto: _t.curta || CURTA, fw: 1280, fh: 720 }); if (hi) html = hi; }
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
const p = await browser.newPage();
await p.setViewport({ width: 1280, height: 720 });
await p.setContent(html, { waitUntil: "networkidle0" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: path.join(pasta, "thumb-youtube.png") });
await browser.close();
console.log("ok thumb-youtube.png");
