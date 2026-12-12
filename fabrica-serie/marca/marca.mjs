#!/usr/bin/env node
// Banner do YouTube (2560x1440) e foto de perfil (1080x1080) dos dois canais, com o elenco das séries.
// Uso: node fabrica-serie/marca/marca.mjs <pasta de saida>
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";
import { CHROME, CHROME_ARGS } from "../../ambiente.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), M = path.join(AQUI, "../motor"), fora = path.resolve(process.argv[2]); fs.mkdirSync(fora, { recursive: true });
const lib = ["personagens", "elenco-pensao", "cenarios"].map((n) => fs.readFileSync(path.join(M, n + ".js"), "utf8")).join("\n");
const html = `<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Lilita+One&display=swap" rel="stylesheet"><style>body{margin:0}text{font-family:'Lilita One'}</style><div id="a"></div><span style="font-family:'Lilita One'">.</span><script>${lib}
const ab = (ex, ey, hx, hy) => ({ bE:{ e:[-ex, ey], h:[-hx, hy], mao:'aberta', ang:-105 }, bD:{ e:[ex, ey], h:[hx, hy], mao:'aberta', ang:-75 } });
const BAIXO = { bE:{ e:[-190, 40], h:[-150, 150] }, bD:{ e:[190, 40], h:[150, 150] } };
const B = { t:1, pisca:0, frente:true, sobr:[16, 4], boca:'sorri', olhar:[0, 0], ...BAIXO };
const sol = (c1, c2, w, h, cx, cy) => '<rect width="' + w + '" height="' + h + '" fill="' + c1 + '"/>' + [...Array(16)].map((_, i) => { const a = i / 16 * 6.2832, b = a + .2; return '<path d="M' + cx + ' ' + cy + 'L' + (cx + Math.cos(a) * 3000) + ' ' + (cy + Math.sin(a) * 3000) + 'L' + (cx + Math.cos(b) * 3000) + ' ' + (cy + Math.sin(b) * 3000) + 'Z" fill="' + c2 + '"/>'; }).join('');
const titulo = (a, b, sub, cor) => texto(1280, 678, 138, a, '#fff6c9', contorno(26)) + texto(1280, 800, 138, b, '#ffc21a', contorno(26)) + G(1280, 862, 1, -1, R(-312, -36, 624, 72, cor, 36, 9) + texto(0, 15, 42, sub, '#fff'));
const chao = (cor, faixa) => '<rect x="-20" y="1010" width="2600" height="60" fill="' + faixa + '" stroke="' + INK + '" stroke-width="11"/><rect x="-20" y="1070" width="2600" height="400" fill="' + cor + '" stroke="' + INK + '" stroke-width="11"/>';
const ARTES = {
  'lendas-banner':() => [2560, 1440, sol('#5b3fa8', '#6d50c0', 2560, 1440, 1280, 760) + LUA(1280, 250, 120) + G(500, 915, .7, 0, SACI({ ...B, olhar:[.5, 0], ...ab(230, 20, 205, -90) })) + G(802, 915, .72, 0, LURDES({ ...B, olhar:[.4, 0] })) + G(1758, 915, .72, 0, LOBO({ ...B, olhar:[-.4, 0] })) + G(2060, 915, .7, 0, IARA({ ...B, olhar:[-.5, 0], ...ab(230, 20, 205, -90) })) + chao('#b76c3c', '#d98f52') + titulo('LENDAS', 'DO BRASIL', 'Você decide a história!', '#e0476b')],
  'nico-banner':() => [2560, 1440, sol('#ff9d2e', '#ffb04d', 2560, 1440, 1280, 760) + PAO(330, 640, 1.5, -10) + PAO(2240, 640, 1.5, 12) + MOEDA(470, 820, 1.4) + MOEDA(2090, 830, 1.4) + PAO(1280, 260, 1.8, 0) + G(802, 915, .72, 0, TEO({ ...B, olhar:[.4, 0] })) + G(1758, 915, .72, 0, VO({ ...B, olhar:[-.4, 0] })) + chao('#b76c3c', '#d98f52') + titulo('GRANA', 'COM NICO', 'Você decide a história!', '#2f9e77')],
  'lendas-foto':() => [1080, 1080, sol('#5b3fa8', '#6d50c0', 1080, 1080, 540, 560) + G(540, 1110, 1.62, 0, LOBO(B))],
  'nico-foto':() => [1080, 1080, sol('#ff9d2e', '#ffb04d', 1080, 1080, 540, 560) + G(540, 1120, 1.62, 0, TEO(B))],
};
const desenha = (n) => { const [w, h, s] = ARTES[n](); document.getElementById('a').innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="display:block">' + s + '</svg>'; return [w, h]; };
</script>`;
const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
try {
  const p = await nav.newPage(); p.on("pageerror", (e) => { console.error("ERRO:", e.message); process.exitCode = 1; });
  await p.setContent(html, { waitUntil: "networkidle0" }); await p.evaluate(() => document.fonts.ready);
  for (const n of ["lendas-banner", "nico-banner", "lendas-foto", "nico-foto"]) { const [width, height] = await p.evaluate((x) => desenha(x), n); await p.setViewport({ width, height }); await p.screenshot({ path: path.join(fora, n + ".png"), clip: { x: 0, y: 0, width, height } }); }
} finally { await nav.close(); }
