#!/usr/bin/env node
// Monta um episódio do canal de terror nos DOIS formatos (9:16 e 16:9) como projetos HyperFrames.
// Uso: node montar.mjs <pasta-do-episodio>
// A pasta precisa de: episodio.json, palavras.json (tempo de cada palavra) e assets/audio/narracao.mp3.
// Sai em <pasta>/9x16/ e <pasta>/16x9/ (cada um é um projeto: preview, check, render).
import fs from "node:fs";
import { cssLegenda } from "../fabrica-comum/legenda-estilos.mjs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { defs, cena, W, H } from "./cenas.mjs";
import "./personagem.mjs";
import "./cenas-mula.mjs";
import { efeitosCena, cssEfeitos } from "../fabrica-comum/efeitos-cena.mjs";

const pasta = path.resolve(process.argv[2] || ".");
const ep = JSON.parse(fs.readFileSync(path.join(pasta, "episodio.json"), "utf8"));
const palavras = JSON.parse(fs.readFileSync(path.join(pasta, ep.palavras || "palavras.json"), "utf8"));
const AT = ep.atrasoVoz ?? 0.2;
const DUR = ep.duracao;
import { fileURLToPath } from "node:url";
const SFX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../sons/efeitos/biblioteca-sfx");

// ---------- legenda: corrige palavras, agrupa por pausa/pontuação (até 4 palavras)
const ws = palavras.map((p, i) => ({ ...p, w: (ep.correcoes?.[i] ?? p.w), i, d: (ep.destaques || []).includes(i) }));
const grupos = [];
let g = [];
ws.forEach((p, k) => {
  g.push(p);
  const prox = ws[k + 1];
  const quebra = /[.,!?…]$/.test(p.w) || g.length >= 4 || (prox && prox.s - p.e > 0.45) || !prox;
  if (quebra) { grupos.push(g); g = []; }
});
const fmt = (n) => (+n).toFixed(3);

function construir(formato) {
  const vert = formato === "9x16";
  const FW = vert ? 1080 : 1920, FH = vert ? 1920 : 1080;
  const out = path.join(pasta, formato);
  fs.mkdirSync(path.join(out, "assets/audio"), { recursive: true });
  for (const f of fs.readdirSync(path.join(pasta, "assets/audio"))) fs.copyFileSync(path.join(pasta, "assets/audio", f), path.join(out, "assets/audio", f));

  // cenas
  const cs = ep.cenas.map((c, k) => {
    const ini = (k === 0 ? 0 : c.ini + AT);
    const fim = k + 1 < ep.cenas.length ? ep.cenas[k + 1].ini + AT : DUR;
    const id = "s" + (k + 1);
    // cena ilustrada: c.imagem = "lendas/arquivo" (jpg em cenas/ do repositório), tela cheia com câmera lenta
    let foto = null;
    if (c.imagem && process.env.USAR_CENAS === "1") { // DESLIGADO por pedido do dono (09/12): visual original com os personagens desenhados
      const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../cenas", c.imagem.endsWith(".jpg") ? c.imagem : c.imagem + ".jpg");
      if (fs.existsSync(src)) { foto = "foto-" + path.basename(src); fs.mkdirSync(path.join(out, "assets/img"), { recursive: true }); fs.copyFileSync(src, path.join(out, "assets/img", foto)); }
    }
    const r = foto ? { svg: "", anim: [] } : cena(c.tipo, id, c.o || {});
    return { id, ini, dur: fim - ini, foto, k, cfg: c, ...r };
  });
  let html = "";
  cs.forEach((c, k) => {
    c.ef = c.foto ? efeitosCena({ id: c.id, c: c.cfg, T: c.ini, D: c.dur, vert, FW, FH, k }) : { html: "", js: "" };
    html += `<div id="${c.id}" class="clip cena" data-start="${fmt(c.ini)}" data-duration="${fmt(c.dur)}" data-track-index="1" style="z-index:1">
${c.foto ? `<img id="${c.id}-foto" class="foto" src="assets/img/${c.foto}"><div class="vinheta"></div>` : `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><g id="${c.id}-cam">${c.svg}</g></svg>`}${c.ef.html}</div>\n`;
  });

  // legendas
  const tamLeg = vert ? 98 : 68;
  html += `<div id="faixa-leg"></div><div id="legendas" class="legendas">`;
  grupos.forEach((gr, k) => {
    const ini = gr[0].s + AT - 0.02;
    const fim = k + 1 < grupos.length ? grupos[k + 1][0].s + AT - 0.03 : Math.min(ep.fim ? ep.fim.t - 0.05 : DUR, gr.at(-1).e + AT + 0.7);
    html += `<div id="lg${k}" class="clip leg" data-start="${fmt(ini)}" data-duration="${fmt(Math.max(0.2, fim - ini))}" data-track-index="2">`
      + gr.map((p, j) => `<span id="lg${k}w${j}" class="${p.d ? "dest" : ""}">${p.w.replace(/\.\.\.$/, "…").toUpperCase()}</span>`).join(" ") + `</div>`;
  });
  html += `</div>`;

  // cartão final
  if (ep.fim) {
    const t = ep.fim.t;
    html += `<div id="cartao" class="clip cartao" data-start="${fmt(t)}" data-duration="${fmt(DUR - t)}" data-track-index="3"><div id="cartao-t">${ep.fim.titulo.replace(/(\d+)$/, '<em>$1</em>')}</div><div id="cartao-s">${ep.fim.sub}</div></div>`;
  }

  // áudio
  let aud = `<audio id="voz" class="clip" src="assets/audio/narracao.mp3" data-start="${fmt(AT)}" data-track-index="10" data-volume="1"></audio>\n`;
  if (ep.ambiente) aud += `<audio id="amb" class="clip" src="assets/audio/${ep.ambiente}" data-start="0" data-duration="${fmt(DUR)}" data-track-index="11" data-volume="${ep.ambienteVol ?? 0.6}" data-fade-out="1.5"></audio>\n`;
  (ep.sons || []).forEach((s, k) => {
    const nome = "sfx" + k + path.extname(s.arq);
    fs.copyFileSync(path.join(SFX, s.arq), path.join(out, "assets/audio", nome));
    aud += `<audio id="sfx${k}" class="clip" src="assets/audio/${nome}" data-start="${fmt(s.t)}" data-track-index="${12 + (k % 2)}" data-volume="${s.vol ?? 0.35}"></audio>\n`;
  });

  // timeline
  let js = `const tl = gsap.timeline({ paused: true });\n`;
  // o pivô (svgOrigin) vai no "de" e no "para", senão o GSAP desloca a cena
  const pivo = (l) => l.replace(/fromTo\(("[^"]+"),\{([^}]*)\},\{([^}]*?svgOrigin:("[^"]+")[^}]*)\}/, (x, a, b, c, o) => `fromTo(${a},{${b},svgOrigin:${o}},{${c}}`);
  cs.filter((c) => c.foto).forEach((c) => {
    const d = c.k % 2 ? 1 : -1;
    js += c.ef.js;
    js += `tl.fromTo("#${c.id}-foto",{scale:1.04,xPercent:${2 * d},yPercent:${-1 * d}},{scale:1.2,xPercent:${-2 * d},yPercent:${d},duration:${fmt(c.dur)},ease:"none",transformOrigin:"50% 45%"},${fmt(c.ini)});\n`;
    js += `tl.fromTo("#${c.id}-foto",{filter:"brightness(1.6) saturate(1.3)"},{filter:"brightness(1) saturate(1)",duration:.35,ease:"power2.out",immediateRender:false},${fmt(c.ini)});\n`;
  });
  cs.forEach((c) => { js += `{ const T0=${fmt(c.ini)}, DUR=${fmt(c.dur)};\n${c.anim.map(pivo).join("\n")}\n}\n`; });
  grupos.forEach((gr, k) => gr.forEach((p, j) => {
    js += `tl.fromTo("#lg${k}w${j}",{opacity:0,scale:1.35},{opacity:1,scale:1,duration:.1,ease:"back.out(2)"},${fmt(p.s + AT - 0.02)});\n`;
  }));
  if (ep.fim) js += `tl.fromTo("#cartao-t",{opacity:0,scale:1.4},{opacity:1,scale:1,duration:.5,ease:"expo.out"},${ep.fim.t});\ntl.fromTo("#cartao-s",{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:"power3.out"},${ep.fim.t + 0.35});\n`;
  js += `window.__timelines = window.__timelines || {};\nwindow.__timelines["main"] = tl;\n`;

  const doc = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${FW}, height=${FH}" />
<title>${ep.titulo}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
  :root { --creme:#efe6d2; --brasa:#e0392b; }
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { width:${FW}px; height:${FH}px; overflow:hidden; background:#000; }
  #root { position:relative; width:${FW}px; height:${FH}px; overflow:hidden; background:#000; font-family:"Oswald", sans-serif; }
  .cena { position:absolute; inset:0; overflow:hidden; }
  .foto { position:absolute; left:0; top:0; width:100%; height:100%; object-fit:cover; will-change:transform; }
  ${cssEfeitos(vert)}
  .vinheta { position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,.72) 100%); }
  .cena svg { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legendas { position:absolute; left:0; right:0; top:0; bottom:0; z-index:20; pointer-events:none; }
  .leg { position:absolute; left:${vert ? 90 : 240}px; right:${vert ? 90 : 240}px; top:${vert ? 1150 : 850}px; text-align:center;
    font-weight:700; font-size:${tamLeg}px; line-height:1.12; color:var(--creme); letter-spacing:.01em;
    text-shadow:0 6px 24px rgba(0,0,0,.95), 0 0 4px rgba(0,0,0,.9); }
${ep.gancho ? `  #gancho { position:absolute; left:40px; right:40px; top:${vert ? 150 : 60}px; z-index:40; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:${vert ? 160 : 130}px; line-height:1.02; color:#fff; text-transform:uppercase; -webkit-text-stroke:12px #111; paint-order:stroke fill; text-shadow:0 8px 0 #111; }` : ""}
  #faixa-leg { position:absolute; left:0; right:0; top:${vert ? 1000 : 700}px; height:${vert ? 520 : 380}px; z-index:15; pointer-events:none;
    background:linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.62) 35%, rgba(0,0,0,.62) 65%, rgba(0,0,0,0)); }
  .leg span { display:inline-block; }
  ${cssLegenda(ep.legenda_estilo, vert)}
  .leg .dest { color:var(--brasa); text-shadow:0 0 28px rgba(224,57,43,.55), 0 6px 24px rgba(0,0,0,.95); }
  .cartao { position:absolute; left:0; right:0; top:${vert ? 1180 : 740}px; z-index:25; text-align:center; }
  #cartao-t { font-weight:700; font-size:${vert ? 230 : 160}px; line-height:1; color:var(--creme); text-shadow:0 10px 40px #000; }
  #cartao-t em { font-style:normal; color:var(--brasa); }
  #cartao-s { margin-top:${vert ? 26 : 14}px; font-weight:400; font-size:${vert ? 54 : 38}px; letter-spacing:.18em; color:var(--creme); text-transform:uppercase; text-shadow:0 4px 18px #000; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${fmt(DUR)}" data-width="${FW}" data-height="${FH}">
<svg width="0" height="0" style="position:absolute">${defs}</svg>
${html}
${ep.gancho ? `<div id="gancho" class="clip" data-start="0" data-duration="2.6" data-track-index="4">${String(ep.gancho).replace(/</g, "&lt;")}</div>` : ""}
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
  console.log(`ok ${formato}: ${cs.length} cenas, ${grupos.length} legendas, ${(ep.sons || []).length} efeitos → ${out}`);
}

for (const f of ep.formatos || ["9x16", "16x9"]) construir(f); // longo: "formatos": ["16x9"]
