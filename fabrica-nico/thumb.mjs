#!/usr/bin/env node
// Thumbnail do Grana com Nico (YouTube 1280x720), no visual do canal: fundo preto, Nico no holofote, número gigante.
// Uso: node thumb.mjs <pasta-do-episodio>
// episodio.json → "thumb": { "linhas": ["R$ 300 POR MÊS", "*VIRA R$ 60 MIL*"], "selo": "10 ANOS DEPOIS", "palco": [ {el:"nico",pose:"comemora",luz:true}, ... ] }
// (*texto* = amarelo; palco é opcional: sem ele, só o Nico apontando)
import fs from "node:fs";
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
const html = `<!doctype html><html><head><meta charset="utf-8">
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
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
const p = await browser.newPage();
await p.setViewport({ width: 1280, height: 720 });
await p.setContent(html, { waitUntil: "networkidle0" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: path.join(pasta, "thumb-youtube.png") });
await browser.close();
console.log("ok thumb-youtube.png");
