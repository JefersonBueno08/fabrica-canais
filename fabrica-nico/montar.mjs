#!/usr/bin/env node
// Monta um episódio do "Grana com Nico" como projeto HyperFrames (9x16 e/ou 16x9).
// Uso: node montar.mjs <pasta-do-episodio>
// A pasta precisa de: episodio.json e assets/audio/narracao.mp3.
// episodio.json: { titulo, duracao, atrasoVoz, formatos:["9x16"], aviso:true,
//   cenas:[{ ini, texto:{pre,grande,it,cor,conta:{de,ate,prefixo,sufixo,dur},t:{pre,grande,it}}, palco:[{el,x,...}] }],
//   sons:[{arq,t,vol}], thumb, textos }
import fs from "node:fs";
import { cssLegenda } from "../fabrica-comum/legenda-estilos.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defs, palco, PW, PH, COR } from "./nico.mjs";
import { efeitosCena, cssEfeitos } from "../fabrica-comum/efeitos-cena.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SFX = path.resolve(AQUI, "../sons/efeitos/biblioteca-sfx");
const pasta = path.resolve(process.argv[2] || ".");
const ep = JSON.parse(fs.readFileSync(path.join(pasta, "episodio.json"), "utf8"));
const AT = ep.atrasoVoz ?? 0.15, DUR = ep.duracao;
const f = (n) => (+n).toFixed(3);
const esc = (s) => String(s ?? "").replace(/R\$ /g, "R$ ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const brl = (v, c) => (c.prefixo ?? "") + Math.round(v).toLocaleString("pt-BR") + (c.sufixo ?? "");

function construir(formato) {
  const vert = formato === "9x16";
  const FW = vert ? 1080 : 1920, FH = vert ? 1920 : 1080;
  const out = path.join(pasta, formato);
  fs.mkdirSync(path.join(out, "assets/audio"), { recursive: true });
  fs.copyFileSync(path.join(pasta, "assets/audio/narracao.mp3"), path.join(out, "assets/audio/narracao.mp3"));
  // palco: no vertical ocupa a largura toda embaixo do texto; no deitado fica no meio, mais baixo
  const hist = ep.modo === "historia"; // história contada: palco grande ocupando a tela, só a legenda embaixo
  const stH = vert ? (hist ? 1560 : 860) : (hist ? 860 : 740), stW = stH * PW / PH, stX = (FW - stW) / 2, stY = vert ? (hist ? 110 : 600) : (hist ? 60 : 250); // 16x9: 250 (antes 330) pro rótulo do chão não bater na legenda (01/12/2026)
  let html = "", js = `const tl = gsap.timeline({ paused: true });\n`;
  ep.cenas.forEach((c, k) => {
    const id = "s" + (k + 1);
    const T = k === 0 ? 0 : c.ini + AT;
    const fim = k + 1 < ep.cenas.length ? ep.cenas[k + 1].ini + AT : DUR;
    const D = fim - T;
    const tx = c.texto || {}, cor = tx.cor === "ouro" ? COR.ouro : tx.cor === "verm" ? COR.verm : tx.cor === "verde" ? COR.verde : COR.branco;
    // cena ilustrada: c.imagem = "nico/arquivo" (jpg em cenas/ do repositório) ocupa a tela toda, com movimento de câmera
    let fotoNome = null;
    if (c.imagem && process.env.USAR_CENAS === "1") { // DESLIGADO por pedido do dono (09/12): visual original com os personagens desenhados
      const src = path.resolve(AQUI, "../cenas", c.imagem.endsWith(".jpg") ? c.imagem : c.imagem + ".jpg");
      if (fs.existsSync(src)) { fotoNome = "foto-" + path.basename(src); fs.mkdirSync(path.join(out, "assets/img"), { recursive: true }); fs.copyFileSync(src, path.join(out, "assets/img", fotoNome)); }
      else console.log("imagem da cena não encontrada, usando o palco:", c.imagem);
    }
    const p = fotoNome ? { svg: "", anims: [] } : palco(id, c.palco || [], c.fundo || null);
    const grande = tx.conta ? brl(tx.conta.de ?? 0, tx.conta) : tx.grande;
    const ef = fotoNome ? efeitosCena({ id, c, T, D, vert, FW, FH, k }) : { html: "", js: "" };
    html += `<div id="${id}" class="clip cena" data-start="${f(T)}" data-duration="${f(D)}" data-track-index="1">
  ${fotoNome ? `<img id="${id}-foto" class="foto" src="assets/img/${fotoNome}"><div class="vinheta"></div>` : ""}
  <div class="txt">${tx.pre ? `<div id="${id}-pre" class="pre">${esc(tx.pre)}</div>` : ""}${grande ? `<div id="${id}-g" class="grande" style="color:${cor};text-shadow:0 0 38px ${cor}55">${esc(grande)}</div>` : ""}${tx.it ? `<div id="${id}-it" class="it">${esc(tx.it)}</div>` : ""}</div>
  ${ef.html}
  ${fotoNome ? "" : `<svg class="palco" viewBox="0 0 ${PW} ${PH}" style="left:${f(stX)}px;top:${stY}px;width:${f(stW)}px;height:${stH}px"><g id="${id}-cam">${p.svg}</g></svg>`}
</div>\n`;
    js += ef.js;
    if (fotoNome) { // câmera: zoom lento + leve deslize, alternando o lado a cada cena; "tremida" na entrada
      const dir = k % 2 ? 1 : -1;
      js += `tl.fromTo("#${id}-foto",{scale:1.04,xPercent:${2 * dir},yPercent:${-1 * dir}},{scale:${c.zoom ?? 1.2},xPercent:${-2 * dir},yPercent:${1 * dir},duration:${f(D)},ease:"none",transformOrigin:"50% 45%"},${f(T)});\n`;
      js += `tl.fromTo("#${id}-foto",{filter:"brightness(1.6) saturate(1.3)"},{filter:"brightness(1) saturate(1)",duration:.35,ease:"power2.out",immediateRender:false},${f(T)});\n`;
    }
    const tt = tx.t || {};
    const quando = (k2, pad) => f(tt[k2] != null ? tt[k2] + AT : T + pad);
    js += `tl.fromTo("#${id}",{opacity:0},{opacity:1,duration:.18,ease:"none"},${f(T)});\n`;
    if (!fotoNome) js += `tl.fromTo("#${id}-cam",{scale:1},{scale:1.045,svgOrigin:"540 700",duration:${f(D)},ease:"none"},${f(T)});\n`;
    if (tx.pre) js += `tl.fromTo("#${id}-pre",{opacity:0,y:24},{opacity:1,y:0,duration:.3,ease:"power3.out",immediateRender:false},${quando("pre", 0.05)});\n`;
    if (grande) js += `tl.fromTo("#${id}-g",{opacity:0,scale:.82,filter:"blur(10px)"},{opacity:1,scale:1,filter:"blur(0px)",duration:.38,ease:"expo.out",immediateRender:false},${quando("grande", 0.2)});\n`;
    if (tx.conta) js += `{ const o={v:${tx.conta.de ?? 0}}, el=document.getElementById("${id}-g"); tl.to(o,{v:${tx.conta.ate},duration:${f(tx.conta.dur ?? Math.min(1.8, D * .6))},ease:"power2.out",onUpdate:()=>{el.textContent=${JSON.stringify(tx.conta.prefixo ?? "")}+Math.round(o.v).toLocaleString("pt-BR")+${JSON.stringify(tx.conta.sufixo ?? "")};}},${quando("grande", 0.25)}); }\n`;
    if (tx.it) js += `tl.fromTo("#${id}-it",{opacity:0,y:18},{opacity:1,y:0,duration:.35,ease:"power3.out",immediateRender:false},${quando("it", 0.45)});\n`;
    for (const a of p.anims) {
      js += `tl.fromTo("#${a.eid}-w",{opacity:0,y:40},{opacity:1,y:0,duration:.4,ease:"back.out(1.5)",immediateRender:false},${f(T + 0.1 + a.ent)});\n`;
      js += a.fn(T + a.ent, D).join("\n") + "\n";
    }
  });
  // áudio
  let aud = `<audio id="voz" class="clip" src="assets/audio/narracao.mp3" data-start="${f(AT)}" data-track-index="10" data-volume="1"></audio>\n`;
  // música de fundo (trilha própria, baixinha)
  if (ep.ambiente && fs.existsSync(path.join(pasta, "assets/audio", ep.ambiente))) {
    fs.copyFileSync(path.join(pasta, "assets/audio", ep.ambiente), path.join(out, "assets/audio", ep.ambiente));
    aud += `<audio id="amb" class="clip" src="assets/audio/${ep.ambiente}" data-start="0" data-duration="${f(DUR)}" data-track-index="11" data-volume="${ep.ambienteVol ?? 0.16}" data-fade-out="1.5"></audio>\n`;
  }
  // legenda palavra por palavra (grupos de até 3 palavras; a palavra falada acende em amarelo)
  const pf = path.join(pasta, ep.palavras || "palavras.json");
  if (fs.existsSync(pf)) {
    const ws = JSON.parse(fs.readFileSync(pf, "utf8")), grupos = []; let g = [];
    ws.forEach((p, k) => { g.push({ ...p, k }); const prox = ws[k + 1]; if (/[.,!?…:]$/.test(p.w) || g.length >= 3 || !prox || prox.s - p.e > 0.4) { grupos.push(g); g = []; } });
    html += `<div id="legendas">`;
    grupos.forEach((gr, i) => {
      const ini = gr[0].s + AT - 0.02, fim = i + 1 < grupos.length ? grupos[i + 1][0].s + AT - 0.03 : Math.min(DUR, gr.at(-1).e + AT + 0.6);
      html += `<div id="lg${i}" class="clip leg" data-start="${f(ini)}" data-duration="${f(Math.max(0.2, fim - ini))}" data-track-index="2">` + gr.map((p, j) => `<span id="lg${i}w${j}" class="${(ep.destaques || []).includes(p.k) ? "dest" : ""}">${esc(p.w.replace(/[.,]$/, ""))}</span>`).join(" ") + `</div>`;
      gr.forEach((p, j) => { js += `tl.fromTo("#lg${i}w${j}",{color:"#f4f4f2"},{color:"${COR.ouro}",duration:.08},${f(p.s + AT)});tl.to("#lg${i}w${j}",{color:"#f4f4f2",duration:.12},${f(p.e + AT + 0.05)});\n`; });
    });
    html += `</div>`;
  }
  (ep.sons || []).forEach((s, k) => {
    const nome = "sfx" + k + path.extname(s.arq);
    fs.copyFileSync(path.join(SFX, s.arq), path.join(out, "assets/audio", nome));
    aud += `<audio id="sfx${k}" class="clip" src="assets/audio/${nome}" data-start="${f(s.t + AT)}" data-track-index="${12 + (k % 3)}" data-volume="${s.vol ?? 0.3}"></audio>\n`;
  });
  js += `window.__timelines = window.__timelines || {};\nwindow.__timelines["main"] = tl;\n`;
  const tG = vert ? 116 : 120, tP = vert ? 50 : 40, tI = vert ? 62 : 48;
  const doc = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${FW}, height=${FH}" />
<title>${esc(ep.titulo)}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@700;800;900&family=Instrument+Serif:ital@1&display=swap">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { width:${FW}px; height:${FH}px; overflow:hidden; background:${COR.fundo}; }
  #root { position:relative; width:${FW}px; height:${FH}px; overflow:hidden; font-family:"Inter", sans-serif;
    background: radial-gradient(ellipse at 50% 55%, #1a1b1f 0%, ${COR.fundo} 62%); }
  .cena { position:absolute; inset:0; overflow:hidden; }
  .foto { position:absolute; left:0; top:0; width:100%; height:100%; object-fit:cover; will-change:transform; }
  ${cssEfeitos(vert)}
  .vinheta { position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,.72) 100%); }
  .txt { position:absolute; left:${vert ? 150 : 160}px; right:${vert ? 150 : 160}px; top:${vert ? 250 : 50}px; text-align:center; }
  .pre { font-weight:800; font-size:${tP}px; color:${COR.branco}; letter-spacing:.01em; }
  .grande { font-weight:900; font-size:${tG}px; line-height:1.02; letter-spacing:-.02em; margin-top:6px; }
  .it { font-family:"Instrument Serif", serif; font-style:italic; font-size:${tI}px; color:#d6d6d2; margin-top:8px; }
  .palco { position:absolute; overflow:visible; }
  .leg { position:absolute; left:${vert ? 90 : 300}px; right:${vert ? 90 : 300}px; top:${vert ? 1495 : 935}px; text-align:center; font-weight:900; font-size:${vert ? 54 : 44}px; line-height:1.1; color:#f4f4f2; text-transform:uppercase; z-index:20;
    text-shadow:0 4px 18px rgba(0,0,0,.95), 0 0 3px #000; }
  .leg span { display:inline-block; }
  ${cssLegenda(ep.legenda_estilo, vert)}
  .leg .dest { color:${COR.ouro}; }
  #marca { position:absolute; left:0; right:0; top:${vert ? 1400 : 1000}px; text-align:center; font-weight:800; font-size:${vert ? 30 : 26}px; letter-spacing:.3em; color:#8f929a; z-index:5; }
${ep.gancho ? `  #gancho { position:absolute; left:40px; right:40px; top:${vert ? 150 : 60}px; z-index:40; text-align:center; font-family:Inter, sans-serif; font-weight:900; font-size:${vert ? 150 : 120}px; line-height:1.02; color:#fff; text-transform:uppercase; -webkit-text-stroke:12px #111; paint-order:stroke fill; text-shadow:0 8px 0 #111; }` : ""}
  #aviso { position:absolute; left:0; right:0; top:${vert ? 1442 : 1036}px; text-align:center; font-weight:700; font-size:28px; letter-spacing:.2em; color:#8f929a; z-index:5; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${f(DUR)}" data-width="${FW}" data-height="${FH}">
<svg width="0" height="0" style="position:absolute">${defs}</svg>
${html}
${ep.gancho ? `<div id="gancho" class="clip" data-start="0" data-duration="2.6" data-track-index="4">${esc(ep.gancho)}</div>` : ""}<div id="marca"${hist ? ' style="top:46px;font-size:24px;opacity:.7"' : ""}>GRANA COM NICO</div>${ep.aviso !== false ? `<div id="aviso">VALORES ILUSTRATIVOS</div>` : ""}
${aud}
</div>
<script>
${js}
</script>
</body>
</html>`;
  fs.writeFileSync(path.join(out, "index.html"), doc);
  fs.writeFileSync(path.join(out, "hyperframes.json"), JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true }, authoringSkill: "hyperframes" }, null, 2));
  fs.writeFileSync(path.join(out, "meta.json"), JSON.stringify({ id: path.basename(pasta) + "-" + formato, name: ep.titulo + " " + formato }, null, 2));
  console.log(`ok ${formato}: ${ep.cenas.length} cenas, ${(ep.sons || []).length} efeitos → ${out}`);
}
for (const fm of ep.formatos || ["9x16"]) construir(fm);
