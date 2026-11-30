// Biblioteca visual do canal "Grana com Nico" (educação financeira, preto e branco + amarelo).
// Palco em SVG de 1080 x 1100 (chão em y = 900). Cada elemento devolve { svg, anim[] }.
// anim = linhas de GSAP com o tempo absoluto já somado (T = início do elemento).
// Personagens originais: Nico (cabelo branco espetado, camisa cinza) e Lucas (cabelo preto, moletom).

export const PW = 1080, PH = 1100, CHAO = 900;
export const COR = { fundo: "#0a0a0b", branco: "#f4f4f2", cinza: "#3a3d44", cinza2: "#24262b", linha: "#111214", apagado: "#5b5e66", ouro: "#f5c518", verde: "#3ddc84", verm: "#ff5a4f" };

export const defs = `<defs>
  <linearGradient id="g-luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
  <radialGradient id="g-poca"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-ouro"><stop offset="0" stop-color="${COR.ouro}" stop-opacity=".45"/><stop offset="1" stop-color="${COR.ouro}" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-pote" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#d9d9d4"/></linearGradient>
  <linearGradient id="g-pote-ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="${COR.ouro}"/></linearGradient>
</defs>`;

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f = (n) => (+n).toFixed(3);
const rot = (x, y, txt, tam = 30, cor = "#c3c5cb", peso = 800) => txt ? `<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter" font-weight="${peso}" font-size="${tam}" letter-spacing="${tam < 30 ? 4 : 1}" fill="${cor}">${esc(txt)}</text>` : "";

// ---------- personagens ----------
function rosto(pose, cor) {
  const olhos = pose === "triste" ? `<path d="M-30 -8 q8 6 16 0 M14 -8 q8 6 16 0" stroke="${COR.linha}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="-22" cy="-6" rx="7.5" ry="10" fill="${COR.linha}"/><ellipse cx="22" cy="-6" rx="7.5" ry="10" fill="${COR.linha}"/>`;
  const boca = { feliz: `<path d="M-20 22 q20 22 40 0" stroke="${COR.linha}" stroke-width="5" fill="#fff" stroke-linecap="round"/>`,
    triste: `<path d="M-16 32 q16 -14 32 0" stroke="${COR.linha}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    surpreso: `<ellipse cx="0" cy="28" rx="9" ry="12" fill="${COR.linha}"/>`,
    pensa: `<path d="M-12 28 h24" stroke="${COR.linha}" stroke-width="5" stroke-linecap="round"/>` }[pose] || `<path d="M-14 24 q16 10 30 -4" stroke="${COR.linha}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const sob = `<path d="M-34 -30 q10 -8 20 -2 M14 -32 q10 -6 20 2" stroke="${COR.linha}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  return `<circle r="74" fill="${cor}" stroke="${COR.linha}" stroke-width="6"/>${sob}${olhos}${boca}`;
}
function bracos(pose, camisa) {
  const b = (d) => `<path d="${d}" stroke="${COR.linha}" stroke-width="40" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${camisa}" stroke-width="28" fill="none" stroke-linecap="round"/>`;
  const mao = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${COR.linha}" stroke-width="5"/>`;
  if (pose === "aponta") return b("M-58 40 q-20 70 -10 120") + mao(-48, 160) + b("M58 40 q60 -20 120 -70") + mao(180, -32);
  if (pose === "comemora") return b("M-58 40 q-60 -60 -70 -140") + mao(-128, -100) + b("M58 40 q60 -60 70 -140") + mao(128, -100);
  if (pose === "cruzado") return b("M-58 52 q40 40 110 24") + b("M58 52 q-40 46 -110 30") + mao(56, 76) + mao(-56, 82);
  if (pose === "pensa") return b("M-58 40 q-20 70 -10 120") + mao(-48, 160) + b("M58 40 q40 40 -14 -18") + mao(-16, -20);
  if (pose === "triste") return b("M-56 44 q-10 70 0 124") + mao(0, 168) + b("M56 44 q10 70 0 124");
  return b("M-58 40 q-20 70 -10 120") + mao(-48, 160) + b("M58 40 q20 70 10 120") + mao(48, 160);
}
// pessoa em pé: pés no chão em (x, CHAO); altura ~ 420*s
export function nico(id, x, s = 1, o = {}) {
  const pose = o.pose || "normal", ap = o.apagado;
  const pele = ap ? "#8d9098" : "#ffffff";
  const CAMISAS = { lucas: "#55301f", mae: "#6b3f4e", pai: "#2f4a5e", vo: "#5b5446", tia: "#4d5a3a", nico: COR.cinza };
  const camisa = ap ? "#2b2d32" : (o.camisa || CAMISAS[o.quem] || COR.cinza);
  const CABELOS = {
    mae: `<path d="M-80 0 q-10 -96 80 -100 q92 4 82 100 l14 150 q-30 10 -40 -10 l-6 -120 q-30 -40 -50 -64 q-40 40 -96 52 l-4 132 q-24 14 -40 0Z" fill="#2a2320" stroke="${COR.linha}" stroke-width="6"/>`,
    pai: `<path d="M-74 -10 q-4 -80 74 -84 q78 4 74 84 q-20 -44 -74 -48 q-54 4 -74 48Z" fill="#1d1d20" stroke="${COR.linha}" stroke-width="6"/><path d="M-30 14 q30 -12 60 0 q-30 14 -60 0Z" fill="#1d1d20"/>`,
    vo: `<path d="M-74 -6 q-6 -82 74 -86 q80 4 74 86 q-26 -46 -74 -50 q-48 4 -74 50Z" fill="#d9d9d4" stroke="${COR.linha}" stroke-width="6"/><circle cx="0" cy="-92" r="30" fill="#d9d9d4" stroke="${COR.linha}" stroke-width="6"/>`,
    tia: `<path d="M-78 4 q-10 -98 78 -102 q90 4 80 102 q-16 -50 -36 -60 q-50 30 -122 60Z" fill="#7a4a2a" stroke="${COR.linha}" stroke-width="6"/>`,
  };
  const cabelo = CABELOS[o.quem] ? CABELOS[o.quem] : o.quem === "lucas"
    ? `<path d="M-74 -10 q-6 -76 74 -86 q80 8 76 86 q-14 -40 -40 -46 q-30 18 -76 6 q-24 10 -34 40Z" fill="${ap ? "#1c1d20" : "#16171a"}" stroke="${COR.linha}" stroke-width="6"/>`
    : `<path d="M-78 -6 l-18 -34 l30 4 l-18 -46 l38 18 l2 -52 l30 40 l24 -48 l12 50 l40 -32 l-6 46 l34 -6 l-22 40 l24 18 q-30 -28 -60 -40 q-40 26 -90 10 q-26 12 -40 46Z" fill="${pele}" stroke="${COR.linha}" stroke-width="6" stroke-linejoin="round"/>`;
  const corpo = `<path d="M-72 30 q0 -50 72 -50 q72 0 72 50 l6 190 h-156Z" fill="${camisa}" stroke="${COR.linha}" stroke-width="6"/>`
    + (o.quem && o.quem !== "nico" ? "" : `<path d="M-22 -18 q22 22 44 0 M0 6 v40" stroke="${COR.linha}" stroke-width="5" fill="none"/><circle cx="0" cy="22" r="4" fill="${COR.linha}"/><circle cx="0" cy="38" r="4" fill="${COR.linha}"/>`);
  const pernas = `<rect x="-58" y="214" width="52" height="96" rx="10" fill="${ap ? "#1c1d20" : "#1b1c20"}" stroke="${COR.linha}" stroke-width="6"/><rect x="6" y="214" width="52" height="96" rx="10" fill="${ap ? "#1c1d20" : "#1b1c20"}" stroke="${COR.linha}" stroke-width="6"/>`;
  const svg = `<g id="${id}" transform="translate(${x} ${CHAO}) scale(${s})" opacity="${ap ? 0.55 : 1}"><g id="${id}-b"><g transform="translate(0 -310)">${pernas}${corpo}${bracos(pose, camisa)}<g transform="translate(0 -96)">${cabelo.includes("q-6") ? "" : ""}${rosto(pose, pele)}${cabelo}</g></g></g></g>`;
  const anim = (T, D) => [`tl.fromTo("#${id}-b",{y:0},{y:-8,duration:.9,ease:"sine.inOut",yoyo:true,repeat:${Math.max(1, Math.floor(D / 0.9) - 1)}},${f(T)});`];
  return { svg, anim };
}

// ---------- palco ----------
export function holofote(id, x, w = 300) {
  return `<g id="${id}"><path d="M${x - w * .18} 0 L${x + w * .18} 0 L${x + w * .6} ${CHAO} L${x - w * .6} ${CHAO}Z" fill="url(#g-luz)"/><ellipse cx="${x}" cy="${CHAO}" rx="${w * .75}" ry="40" fill="url(#g-poca)"/></g>`;
}
export const chao = () => `<line x1="40" y1="${CHAO}" x2="${PW - 40}" y2="${CHAO}" stroke="#2a2b30" stroke-width="3"/>`;

// ---------- objetos ----------
export function pote(id, x, o = {}) {
  const w = 230 * (o.s || 1), h = 290 * (o.s || 1), X = x - w / 2, Y = CHAO - h;
  const de = o.de ?? 0, ate = o.ate ?? 0.6, ouro = o.ouro;
  const svg = `<g id="${id}"><rect x="${X + 22}" y="${Y - 34}" width="${w - 44}" height="34" rx="8" fill="#1b1c20" stroke="#cfd0cc" stroke-width="6"/>`
    + `<clipPath id="${id}-cp"><rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="40"/></clipPath>`
    + `<g clip-path="url(#${id}-cp)"><rect id="${id}-nivel" x="${X}" y="${Y + h * (1 - de)}" width="${w}" height="${h}" fill="url(#${ouro ? "g-pote-ouro" : "g-pote"})"/></g>`
    + `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="40" fill="none" stroke="#e8e8e4" stroke-width="7"/>`
    + (ouro ? `<circle cx="${x}" cy="${Y + h / 2}" r="${w}" fill="url(#g-ouro)" opacity=".6"/>` : "")
    + rot(x, CHAO + 50, o.rotulo) + (o.valor ? rot(x, CHAO + 88, o.valor, 34, ouro ? COR.ouro : COR.branco, 900) : "") + `</g>`;
  const anim = (T, D) => [`tl.fromTo("#${id}-nivel",{attr:{y:${f(Y + h * (1 - de))}}},{attr:{y:${f(Y + h * (1 - ate))}},duration:${f(Math.min(D * 0.7, o.dur || 2.4))},ease:"power2.inOut",immediateRender:false},${f(T + 0.3)});`];
  return { svg, anim };
}
export function casa(id, x, o = {}) {
  const s = o.s || 1, w = 200 * s, h = 150 * s, X = x - w / 2, Y = CHAO - h;
  return { svg: `<g id="${id}" fill="none" stroke="${o.apagado ? COR.apagado : COR.branco}" stroke-width="8" stroke-linejoin="round"><path d="M${X - 20 * s} ${Y + 10} L${x} ${Y - 110 * s} L${X + w + 20 * s} ${Y + 10}"/><rect x="${X}" y="${Y}" width="${w}" height="${h}"/><rect x="${x - 28 * s}" y="${Y + h - 80 * s}" width="${56 * s}" height="${80 * s}"/></g>` + rot(x, CHAO + 50, o.rotulo), anim: () => [] };
}
export function cartao(id, x, y, o = {}) {
  const w = o.w || 420, h = o.h || 170, X = x - w / 2;
  const cor = o.cor === "verm" ? COR.verm : o.cor === "ouro" ? COR.ouro : COR.branco;
  return { svg: `<g id="${id}" transform="rotate(${o.giro || 0} ${x} ${y + h / 2})"><rect x="${X}" y="${y}" width="${w}" height="${h}" rx="22" fill="#141518" stroke="${cor}" stroke-width="6"/>`
    + `<text x="${X + 34}" y="${y + 52}" font-family="Inter" font-weight="700" font-size="30" letter-spacing="3" fill="#c3c5cb">${esc(o.rotulo || "")}</text>`
    + `<text x="${X + 34}" y="${y + 126}" font-family="Inter" font-weight="900" font-size="${o.tam || 64}" fill="${cor}">${esc(o.valor || "")}</text></g>`, anim: () => [] };
}
export function grafico(id, x, o = {}) {
  const vals = o.valores || [1, 2, 3, 5, 8], max = Math.max(...vals), bw = o.largura || 70, gap = 26, n = vals.length;
  const X0 = x - (n * bw + (n - 1) * gap) / 2, Hmax = o.altura || 420;
  let svg = `<g id="${id}">`;
  vals.forEach((v, i) => {
    const hh = Hmax * v / max, cor = i === n - 1 && o.destaque !== false ? COR.ouro : COR.branco;
    svg += `<rect id="${id}-b${i}" x="${X0 + i * (bw + gap)}" y="${CHAO - hh}" width="${bw}" height="${hh}" rx="8" fill="${cor}" opacity="${i === n - 1 ? 1 : 0.85}"/>`;
    if (o.rotulos?.[i]) svg += rot(X0 + i * (bw + gap) + bw / 2, CHAO + 46, o.rotulos[i]);
  });
  svg += `</g>`;
  const anim = (T) => vals.map((_, i) => `tl.from("#${id}-b${i}",{scaleY:0,transformOrigin:"50% 100%",duration:.5,ease:"back.out(1.6)",immediateRender:false},${f(T + 0.2 + i * 0.15)});`);
  return { svg, anim };
}
export function fila(id, x, o = {}) {
  const n = o.n || 7, gap = o.gap || 110, X0 = x - ((n - 1) * gap) / 2, d = o.destaque ?? n - 1;
  let svg = `<g id="${id}">`;
  for (let i = 0; i < n; i++) {
    const xx = X0 + i * gap, aceso = i === d;
    if (aceso) svg += holofote(`${id}-h`, xx, 200);
    svg += `<g transform="translate(${xx} ${CHAO})" fill="${aceso ? "#fff" : "#55585f"}"><circle cx="0" cy="-118" r="26"/><path d="M-36 0 v-50 q0 -36 36 -36 q36 0 36 36 v50Z"/></g>`;
  }
  return { svg: svg + `</g>`, anim: () => [] };
}
export function icone(id, x, y, o = {}) {
  const s = o.s || 1, c = o.cor === "ouro" ? COR.ouro : o.cor === "verm" ? COR.verm : COR.branco;
  const formas = {
    cadeado: `<rect x="-60" y="-10" width="120" height="100" rx="14"/><path d="M-36 -10 v-34 a36 36 0 0 1 72 0 v34"/><circle cx="0" cy="38" r="9"/>`,
    banco: `<path d="M-90 -40 L0 -96 L90 -40Z"/><path d="M-70 -30 v100 M-24 -30 v100 M24 -30 v100 M70 -30 v100 M-96 76 h192"/>`,
    cartao: `<rect x="-90" y="-58" width="180" height="116" rx="14"/><path d="M-90 -24 h180"/><path d="M-62 26 h50"/>`,
    moeda: `<circle r="62"/><text y="22" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="${c}" stroke="none">$</text>`,
    seta: `<path d="M-90 60 L-20 -10 L20 30 L90 -50"/><path d="M50 -50 h40 v40"/>`,
    relogio: `<circle r="70"/><path d="M0 -42 v42 l30 20"/>`,
    carteira: `<rect x="-86" y="-56" width="172" height="112" rx="16"/><rect x="26" y="-18" width="60" height="36" rx="8"/>`,
  };
  return { svg: `<g id="${id}" transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="${8 / s}" stroke-linecap="round" stroke-linejoin="round">${formas[o.forma] || formas.moeda}</g>` + rot(x, y + 120 * s, o.rotulo), anim: () => [] };
}
export function xis(id, x, y, o = {}) {
  const r = o.r || 120;
  return { svg: `<g id="${id}" stroke="${COR.verm}" stroke-width="14" stroke-linecap="round"><path id="${id}-a" d="M${x - r} ${y - r} L${x + r} ${y + r}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/><path id="${id}-b" d="M${x + r} ${y - r} L${x - r} ${y + r}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/></g>`,
    anim: (T) => [`tl.fromTo("#${id}-a",{attr:{"stroke-dashoffset":1}},{attr:{"stroke-dashoffset":0},duration:.25,ease:"power2.out",immediateRender:false},${f(T + 0.5)});`, `tl.fromTo("#${id}-b",{attr:{"stroke-dashoffset":1}},{attr:{"stroke-dashoffset":0},duration:.25,ease:"power2.out",immediateRender:false},${f(T + 0.7)});`] };
}
export function barra(id, x, y, o = {}) {
  const w = o.w || 640, X = x - w / 2, p = o.ate ?? 0.5;
  return { svg: `<g id="${id}">${rot(X, y - 24, "", 1)}<text x="${X}" y="${y - 22}" font-family="Inter" font-weight="700" font-size="30" letter-spacing="3" fill="#c3c5cb">${esc(o.rotulo || "")}</text><text x="${X + w}" y="${y - 22}" text-anchor="end" font-family="Inter" font-weight="900" font-size="30" fill="${COR.branco}">${esc(o.valor || "")}</text><rect x="${X}" y="${y}" width="${w}" height="22" rx="11" fill="#202126"/><rect id="${id}-p" x="${X}" y="${y}" width="${w * p}" height="22" rx="11" fill="${o.cor === "ouro" ? COR.ouro : COR.branco}"/></g>`,
    anim: (T, D) => [`tl.from("#${id}-p",{attr:{width:0},duration:${f(Math.min(1.6, D * .6))},ease:"power2.out",immediateRender:false},${f(T + 0.3)});`] };
}
// escada dos "níveis": n degraus, destaque no nível d
export function escada(id, x, o = {}) {
  const n = o.n || 5, w = 120, gap = 14, X0 = x - (n * w + (n - 1) * gap) / 2, d = o.destaque ?? 0;
  let svg = `<g id="${id}">`;
  for (let i = 0; i < n; i++) {
    const hh = 70 + i * 70, cor = i === d ? COR.ouro : "#e8e8e4";
    svg += `<rect id="${id}-d${i}" x="${X0 + i * (w + gap)}" y="${CHAO - hh}" width="${w}" height="${hh}" rx="8" fill="${i === d ? "rgba(245,197,24,.15)" : "none"}" stroke="${cor}" stroke-width="6"/>` + rot(X0 + i * (w + gap) + w / 2, CHAO - hh + 50, String(i + 1), 40, cor, 900);
  }
  return { svg: svg + `</g>`, anim: (T) => Array.from({ length: n }, (_, i) => `tl.from("#${id}-d${i}",{opacity:0,y:30,duration:.35,ease:"power2.out",immediateRender:false},${f(T + 0.15 + i * 0.12)});`) };
}

// ---------- cenários (fundo do palco, chapados em cinza com toque amarelo) ----------
const L = "#2c2e35", L2 = "#3a3d46";
export function cenario(tipo) {
  const parede = (c = "#16171b") => `<rect x="0" y="0" width="${PW}" height="${CHAO}" fill="${c}"/>`;
  const janela = (x, y, w = 220, h = 200) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#0d0e12" stroke="${L2}" stroke-width="8"/><path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="${L2}" stroke-width="6"/><circle cx="${x + w * .7}" cy="${y + h * .3}" r="22" fill="#e9e3c9" opacity=".8"/>`;
  const quadro = (x, y) => `<rect x="${x}" y="${y}" width="120" height="90" fill="none" stroke="${L2}" stroke-width="6"/><path d="M${x + 10} ${y + 75} l35 -35 l25 20 l30 -30 l20 45" stroke="${COR.ouro}" stroke-width="5" fill="none" opacity=".6"/>`;
  const relogioP = (x, y) => `<circle cx="${x}" cy="${y}" r="40" fill="none" stroke="${L2}" stroke-width="6"/><path d="M${x} ${y - 24} v24 l16 10" stroke="${L2}" stroke-width="5" fill="none"/>`;
  switch (tipo) {
    case "sala": return parede() + janela(90, 220) + quadro(800, 250) + relogioP(640, 200) + `<rect x="720" y="${CHAO - 150}" width="300" height="150" rx="30" fill="${L}"/><rect x="700" y="${CHAO - 190}" width="60" height="190" rx="20" fill="${L2}"/>`;
    case "cozinha": return parede("#17181c") + janela(410, 180, 260, 180) + `<rect x="0" y="${CHAO - 230}" width="${PW}" height="12" fill="${L2}"/>` + `<rect x="240" y="${CHAO - 170}" width="600" height="22" rx="6" fill="${L2}"/><rect x="270" y="${CHAO - 150}" width="16" height="150" fill="${L}"/><rect x="794" y="${CHAO - 150}" width="16" height="150" fill="${L}"/>` + relogioP(900, 230);
    case "quarto": return parede("#121318") + janela(700, 200, 200, 220) + `<rect x="80" y="${CHAO - 160}" width="460" height="110" rx="20" fill="${L}"/><rect x="80" y="${CHAO - 230}" width="40" height="230" rx="10" fill="${L2}"/><rect x="120" y="${CHAO - 190}" width="140" height="50" rx="20" fill="#d9d9d4" opacity=".5"/>`;
    case "escola": return parede("#14161a") + `<rect x="150" y="150" width="780" height="330" rx="10" fill="#1d3a2c" stroke="${L2}" stroke-width="12"/><text x="540" y="330" text-anchor="middle" font-family="Instrument Serif" font-style="italic" font-size="60" fill="#e9e3c9" opacity=".8">aula de hoje</text>` + relogioP(980, 150);
    case "loja": return parede("#15161a") + `<rect x="0" y="${CHAO - 260}" width="${PW}" height="260" fill="${L}"/><rect x="0" y="${CHAO - 270}" width="${PW}" height="16" fill="${L2}"/>` + [0, 1, 2].map((i) => `<rect x="${120 + i * 300}" y="160" width="220" height="40" fill="${L2}"/><rect x="${140 + i * 300}" y="110" width="50" height="50" rx="6" fill="${COR.ouro}" opacity=".35"/><rect x="${210 + i * 300}" y="120" width="40" height="40" rx="6" fill="#d9d9d4" opacity=".3"/>`).join("") + `<rect x="420" y="40" width="240" height="70" rx="10" fill="${COR.ouro}"/><text x="540" y="88" text-anchor="middle" font-family="Inter" font-weight="900" font-size="38" fill="#0a0a0b">LOJA</text>`;
    case "rua": return `<rect x="0" y="0" width="${PW}" height="${CHAO}" fill="#101116"/>` + [[40, 300, 260], [330, 220, 220], [580, 340, 240], [850, 260, 230]].map(([x, h, w], i) => `<rect x="${x}" y="${CHAO - h}" width="${w}" height="${h}" fill="${i % 2 ? L : L2}"/>` + [0, 1].map((k) => `<rect x="${x + 40 + k * 100}" y="${CHAO - h + 50}" width="60" height="60" fill="${(i + k) % 3 ? "#0d0e12" : COR.ouro}" opacity="${(i + k) % 3 ? 1 : .55}"/>`).join("")).join("") + `<circle cx="900" cy="120" r="50" fill="#e9e3c9" opacity=".85"/>`;
    case "hospital": return parede("#15181c") + `<rect x="120" y="${CHAO - 200}" width="560" height="90" rx="14" fill="#d9d9d4" opacity=".55"/><rect x="120" y="${CHAO - 260}" width="30" height="260" fill="${L2}"/><rect x="650" y="${CHAO - 260}" width="30" height="260" fill="${L2}"/><path d="M880 180 h60 v-60 h60 v60 h60 v60 h-60 v60 h-60 v-60 h-60Z" fill="${COR.verm}" opacity=".75"/>`;
    case "banco": return parede("#14151a") + `<path d="M260 330 L540 170 L820 330Z" fill="${L2}"/>` + [0, 1, 2, 3].map((i) => `<rect x="${310 + i * 140}" y="350" width="40" height="300" fill="${L2}"/>`).join("") + `<rect x="230" y="650" width="620" height="30" fill="${L2}"/><text x="540" y="300" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="${COR.ouro}">BANCO</text>`;
    default: return "";
  }
}
// braço de perto com marcas escritas (ex.: parcelas tatuadas, saldo no pulso)
export function braco(id, x, y, o = {}) {
  const linhas = o.marcas || [];
  let svg = `<g id="${id}" transform="translate(${x} ${y}) rotate(${o.giro ?? -8})"><path d="M-420 -70 L330 -95 Q400 -95 405 -20 Q400 50 330 50 L-420 70Z" fill="${o.pele || "#f1ede4"}" stroke="${COR.linha}" stroke-width="8"/>`
    + `<ellipse cx="360" cy="-20" rx="70" ry="80" fill="${o.pele || "#f1ede4"}" stroke="${COR.linha}" stroke-width="8"/>`;
  linhas.forEach((t, i) => { svg += `<text id="${id}-m${i}" x="${-360 + (i % 3) * 230}" y="${-22 + Math.floor(i / 3) * 52}" font-family="Instrument Serif" font-style="italic" font-size="44" fill="${o.cor === "ouro" ? COR.ouro : "#7a1f1a"}">${esc(t)}</text>`; });
  svg += `</g>`;
  const anim = (T) => linhas.map((_, i) => `tl.from("#${id}-m${i}",{opacity:0,scale:.6,transformOrigin:"50% 50%",duration:.25,ease:"back.out(2)",immediateRender:false},${f(T + 0.3 + i * 0.22)});`);
  return { svg, anim };
}
// placa / visor (ex.: SALDO 00:07, "PARCELA 7/12")
export function placa(id, x, y, o = {}) {
  const w = o.w || 360, h = o.h || 150, cor = o.cor === "verm" ? COR.verm : o.cor === "ouro" ? COR.ouro : COR.branco;
  return { svg: `<g id="${id}"><rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="20" fill="#0d0e12" stroke="${cor}" stroke-width="7"/>${o.rotulo ? `<text x="${x}" y="${y + 44}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="26" letter-spacing="4" fill="#9a9da5">${esc(o.rotulo)}</text>` : ""}<text x="${x}" y="${y + (o.rotulo ? 118 : 98)}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${o.tam || 70}" fill="${cor}">${esc(o.valor || "")}</text></g>`, anim: () => [] };
}

// monta um palco a partir da lista do episodio.json
export function palco(id, itens = [], fundo = null) {
  let svg = (fundo ? cenario(fundo) + `<rect x="-400" y="${CHAO}" width="${PW + 800}" height="${PH - CHAO + 400}" fill="#0f1014"/><rect x="-400" y="-400" width="${PW + 800}" height="400" fill="#101116"/>` : "") + chao(), anims = [];
  itens.forEach((it, k) => {
    const eid = `${id}-e${k}`;
    let r;
    if (it.luz) svg += holofote(`${eid}-luz`, it.x ?? 540, it.luzW || 300);
    switch (it.el) {
      case "nico": case "lucas": case "mae": case "pai": case "vo": case "tia": r = nico(eid, it.x ?? 540, it.s ?? 1, { ...it, quem: it.el }); break;
      case "braco": r = braco(eid, it.x ?? 540, it.y ?? 520, it); break;
      case "placa": r = placa(eid, it.x ?? 540, it.y ?? 300, it); break;
      case "pote": r = pote(eid, it.x ?? 540, it); break;
      case "casa": r = casa(eid, it.x ?? 540, it); break;
      case "cartao": r = cartao(eid, it.x ?? 540, it.y ?? 300, it); break;
      case "grafico": r = grafico(eid, it.x ?? 540, it); break;
      case "fila": r = fila(eid, it.x ?? 540, it); break;
      case "icone": r = icone(eid, it.x ?? 540, it.y ?? 600, it); break;
      case "xis": r = xis(eid, it.x ?? 540, it.y ?? 600, it); break;
      case "barra": r = barra(eid, it.x ?? 540, it.y ?? 500, it); break;
      case "escada": r = escada(eid, it.x ?? 540, it); break;
      case "rotulo": r = { svg: rot(it.x ?? 540, it.y ?? CHAO + 50, it.t, it.tam || 26, it.cor === "ouro" ? COR.ouro : it.cor === "verm" ? COR.verm : "#cfd0cc", 800), anim: () => [] }; break;
      default: return;
    }
    svg += `<g id="${eid}-w">${r.svg}</g>`;
    anims.push({ eid, ent: it.entra ?? k * 0.18, fn: r.anim });
  });
  return { svg, anims };
}
