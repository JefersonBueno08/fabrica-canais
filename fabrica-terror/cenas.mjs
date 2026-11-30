// Biblioteca de cenas do canal de terror (ilustração vetorial chapada, feita por código).
// Mundo de 3414 x 1920. O vertical (9:16) mostra a faixa do meio (x 1167 a 2247);
// o deitado (16:9) mostra tudo. Assunto principal sempre dentro da faixa do meio.
// Cada cena devolve { svg, anim(t0, dur, id) } — anim devolve linhas de GSAP com tempo absoluto.

export const W = 3414, H = 1920, CX = 1707;
export const COR = {
  ceu1: "#04060c", ceu2: "#15203a", lua: "#ece4c9", luaGlow: "#9fb2d6",
  chao: "#05080f", casa: "#0c1322", casa2: "#111b30", sombra: "#020307",
  brasa: "#d8382a", ambar: "#f3a83b", creme: "#efe6d2", madeira: "#2a1a10", madeira2: "#1a110a",
  pele: "#a98467", pele2: "#6d5644", pisa: "#87917f", pisa2: "#3f463c",
};

// gerador de números fixo (o mesmo resultado em todo render)
export function sorteio(seed = 7) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export const defs = `
<defs>
  <linearGradient id="g-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COR.ceu1}"/><stop offset="1" stop-color="${COR.ceu2}"/></linearGradient>
  <radialGradient id="g-lua"><stop offset="0" stop-color="${COR.luaGlow}" stop-opacity=".55"/><stop offset=".45" stop-color="${COR.luaGlow}" stop-opacity=".12"/><stop offset="1" stop-color="${COR.luaGlow}" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-chama"><stop offset="0" stop-color="${COR.ambar}" stop-opacity=".75"/><stop offset=".5" stop-color="${COR.ambar}" stop-opacity=".18"/><stop offset="1" stop-color="${COR.ambar}" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-olho"><stop offset="0" stop-color="#ffd3a0"/><stop offset=".25" stop-color="#ff4a32"/><stop offset=".6" stop-color="${COR.brasa}" stop-opacity=".55"/><stop offset="1" stop-color="${COR.brasa}" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-vinheta" cx=".5" cy=".5" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient>
  <linearGradient id="g-neblina" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8fb0" stop-opacity="0"/><stop offset=".6" stop-color="#7f8fb0" stop-opacity=".16"/><stop offset="1" stop-color="#7f8fb0" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-pisa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COR.pisa}"/><stop offset="1" stop-color="${COR.pisa2}"/></linearGradient>
  <linearGradient id="g-quarto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1526"/><stop offset="1" stop-color="#060a13"/></linearGradient>
  <linearGradient id="g-luz-janela" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fb2d6" stop-opacity=".28"/><stop offset="1" stop-color="#9fb2d6" stop-opacity="0"/></linearGradient>
  <filter id="f-grao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .09 0"/></filter>
  <filter id="f-blur"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;

const ceu = (seed = 3, n = 140) => {
  const r = sorteio(seed);
  let s = `<rect width="${W}" height="${H}" fill="url(#g-ceu)"/>`;
  for (let i = 0; i < n; i++) s += `<circle cx="${(r() * W) | 0}" cy="${(r() * 900) | 0}" r="${(1 + r() * 2.6).toFixed(1)}" fill="#cfd8ec" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`;
  return s;
};
const lua = (x, y, r, id) => `<g id="${id}-lua"><circle cx="${x}" cy="${y}" r="${r * 3.2}" fill="url(#g-lua)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${COR.lua}"/><circle cx="${x - r * .3}" cy="${y - r * .2}" r="${r * .16}" fill="#d6ccad"/><circle cx="${x + r * .28}" cy="${y + r * .3}" r="${r * .11}" fill="#d6ccad"/><circle cx="${x + r * .1}" cy="${y - r * .45}" r="${r * .07}" fill="#d6ccad"/></g>`;
const morros = (y, cor, amp = 90, seed = 5) => {
  const r = sorteio(seed); let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x <= W; x += 280) d += ` Q${x + 140} ${y - amp * (0.4 + r())} ${x + 280} ${y + (r() - 0.5) * 40}`;
  return `<path d="${d} L${W} ${H} Z" fill="${cor}"/>`;
};
// araucária (pinheiro de Minas/Sul) em silhueta
const araucaria = (x, base, h, cor = "#03050a") => {
  let s = `<rect x="${x - 7}" y="${base - h}" width="14" height="${h}" fill="${cor}"/>`;
  const topo = base - h;
  for (let i = 0; i < 5; i++) {
    const yy = topo + i * 34, w = 150 - i * 12;
    s += `<path d="M${x} ${yy + 10} Q${x - w * .6} ${yy - 30} ${x - w} ${yy + 20} M${x} ${yy + 10} Q${x + w * .6} ${yy - 30} ${x + w} ${yy + 20}" stroke="${cor}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  }
  return s;
};
const neblina = (y, id) => `<rect id="${id}-neb" x="-400" y="${y}" width="${W + 800}" height="320" fill="url(#g-neblina)"/>`;
const vinheta = () => `<rect width="${W}" height="${H}" fill="url(#g-vinheta)"/><rect width="${W}" height="${H}" filter="url(#f-grao)" opacity=".7"/>`;

// casa de roça mineira: corpo caiado, telhado de 4 águas, janelas
function casa(x, y, s = 1, janelas = [1, 1, 1], id = "c") {
  const w = 640 * s, h = 300 * s, X = x - w / 2;
  let o = `<g>`;
  o += `<rect x="${X}" y="${y}" width="${w}" height="${h}" fill="${COR.casa2}"/>`;
  o += `<path d="M${X - 50 * s} ${y + 8} L${X + 120 * s} ${y - 170 * s} L${X + w - 120 * s} ${y - 170 * s} L${X + w + 50 * s} ${y + 8} Z" fill="${COR.casa}"/>`;
  for (let i = 0; i < 6; i++) o += `<line x1="${X - 30 * s + i * 4}" y1="${y - 20 * s * i}" x2="${X + w + 30 * s - i * 4}" y2="${y - 20 * s * i}" stroke="#070b15" stroke-width="${3 * s}"/>`;
  const jx = [X + 90 * s, X + 270 * s, X + 460 * s];
  jx.forEach((jxx, i) => {
    if (i === 1) { o += `<rect x="${jxx}" y="${y + 110 * s}" width="${90 * s}" height="${190 * s}" fill="#05070d"/>`; return; }
    o += `<rect x="${jxx}" y="${y + 90 * s}" width="${100 * s}" height="${110 * s}" fill="#05070d"/>`;
    if (janelas[i]) o += `<rect id="${id}-jan${i}" x="${jxx + 8 * s}" y="${y + 98 * s}" width="${84 * s}" height="${94 * s}" fill="${COR.ambar}"/><circle id="${id}-janbrilho${i}" cx="${jxx + 50 * s}" cy="${y + 145 * s}" r="${170 * s}" fill="url(#g-chama)"/>`;
    o += `<line x1="${jxx + 50 * s}" y1="${y + 90 * s}" x2="${jxx + 50 * s}" y2="${y + 200 * s}" stroke="#05070d" stroke-width="${6 * s}"/>`;
  });
  // porta de cima (luz no meio também, opcional)
  if (janelas[3]) o += `<rect id="${id}-jan3" x="${jx[1] + 8 * s}" y="${y + 118 * s}" width="${74 * s}" height="${182 * s}" fill="${COR.ambar}" opacity=".85"/>`;
  o += `<rect x="${X - 20 * s}" y="${y + h - 6}" width="${w + 40 * s}" height="${14 * s}" fill="#070b15"/>`;
  return o + `</g>`;
}

// Pisadeira agachada (pés em 0,0; altura ~520)
export function pisaAgachada(x, y, s = 1, id = "pa", cor = COR.sombra) {
  return `<g id="${id}" transform="translate(${x} ${y}) scale(${s})">
    <path d="M-34 -478 C-80 -430 -96 -330 -70 -240 L-52 -300 L-40 -220 L-22 -290 L0 -230 L10 -300 L34 -225 L40 -310 L66 -250 C82 -340 64 -440 30 -480 Z" fill="${cor}"/>
    <ellipse cx="0" cy="-470" rx="40" ry="50" fill="${cor}"/>
    <path d="M0 -420 C-10 -360 -30 -320 -22 -262" stroke="${cor}" stroke-width="40" fill="none" stroke-linecap="round"/>
    <path d="M-22 -262 L-128 -420 L-96 -6 M-14 -262 L84 -400 L96 -6" stroke="${cor}" stroke-width="20" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path id="${id}-bd" d="M-6 -400 L-170 -300 L-226 -12 M6 -396 L168 -282 L238 -12" stroke="${cor}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-226 -12 l-34 12 M-226 -12 l-14 14 M-226 -12 l8 14 M-226 -12 l26 8 M238 -12 l34 12 M238 -12 l14 14 M238 -12 l-8 14 M238 -12 l-26 8" stroke="${cor}" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}
// Pisadeira em pé, muito alta e magra (pés em 0,0; altura ~1180)
export function pisaEmPe(x, y, s = 1, id = "pe", cor = COR.sombra) {
  return `<g id="${id}" transform="translate(${x} ${y}) scale(${s})">
    <path d="M-36 0 L-14 -700 M36 0 L14 -700" stroke="${cor}" stroke-width="22" stroke-linecap="round"/>
    <path d="M0 -700 C-8 -850 -4 -960 0 -1060" stroke="${cor}" stroke-width="54" stroke-linecap="round" fill="none"/>
    <path d="M-30 -1040 C-78 -980 -92 -880 -82 -790 L-64 -840 L-52 -770 L-30 -830 L-12 -760 L6 -830 L26 -770 L42 -840 L62 -780 C78 -880 70 -990 30 -1045 Z" fill="${cor}"/>
    <ellipse cx="0" cy="-1110" rx="42" ry="56" fill="${cor}"/>
    <path d="M-20 -1030 L-96 -760 L-104 -470 M20 -1030 L96 -760 L108 -460" stroke="${cor}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-104 -470 l-14 70 M-104 -470 l-2 76 M-104 -470 l12 72 M108 -460 l14 70 M108 -460 l2 76 M108 -460 l-12 72" stroke="${cor}" stroke-width="7" stroke-linecap="round"/>
  </g>`;
}

const telhas = (y0, y1, x0 = 0, x1 = W, tam = 90, cor = "#3a1d14", cor2 = "#24110b") => {
  let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${cor2}"/>`;
  let linha = 0;
  for (let y = y0; y < y1; y += tam * .62, linha++) for (let x = x0 - (linha % 2) * tam / 2; x < x1; x += tam)
    s += `<path d="M${x} ${y} q${tam / 2} ${tam * .5} ${tam} 0 v${tam * .66} q${-tam / 2} ${tam * .5} ${-tam} 0 z" fill="${cor}" stroke="${cor2}" stroke-width="4"/>`;
  return s;
};

// ---------------------------------------------------------------- CORPO-SECO (peças)
const SECO = "#7b6649", SECO2 = "#3f3123", SECO3 = "#241b12";
// galhos secos em árvore (recursivo, sempre o mesmo desenho pelo seed)
const galhos = (x, y, ang, len, w, prof, r, cor) => {
  if (prof === 0 || len < 18) return "";
  const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
  const mx = (x + x2) / 2 + (r() - .5) * len * .3, my = (y + y2) / 2 + (r() - .5) * len * .3;
  let s = `<path d="M${x | 0} ${y | 0} Q${mx | 0} ${my | 0} ${x2 | 0} ${y2 | 0}" stroke="${cor}" stroke-width="${Math.max(3, w).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
  const n = 2 + (r() > .65 ? 1 : 0);
  for (let i = 0; i < n; i++) s += galhos(x2, y2, ang + (r() - .5) * .9 + (i - (n - 1) / 2) * .62, len * (.6 + r() * .2), w * .6, prof - 1, r, cor);
  return s;
};
// árvore morta: tronco torto + galhos (base = chão, h = altura total)
export function arvoreSeca(x, base, h, seed = 4, cor = "#030407") {
  const r = sorteio(seed), tw = h * .05, topo = base - h * .62;
  let o = `<path d="M${x - tw * 1.4} ${base} C${x - tw * .7} ${base - h * .3} ${x - tw * .9} ${base - h * .5} ${x - tw * .45} ${topo} L${x + tw * .5} ${topo - 4} C${x + tw * .8} ${base - h * .45} ${x + tw * .6} ${base - h * .25} ${x + tw * 1.5} ${base} Z" fill="${cor}"/>`;
  o += `<path d="M${x - tw * 1.3} ${base - 4} q-${tw * 1.2} -6 -${tw * 2.6} ${tw * .5} M${x + tw * 1.4} ${base - 4} q${tw * 1.3} -4 ${tw * 2.7} ${tw * .55}" stroke="${cor}" stroke-width="${tw * .55}" fill="none" stroke-linecap="round"/>`;
  o += galhos(x, topo, -Math.PI / 2 - .62, h * .27, tw * .85, 5, r, cor);
  o += galhos(x, topo, -Math.PI / 2 + .58, h * .26, tw * .8, 5, r, cor);
  o += galhos(x - tw * .2, topo + h * .12, -Math.PI / 2 - 1.25, h * .2, tw * .55, 4, r, cor);
  o += galhos(x + tw * .2, topo + h * .18, -Math.PI / 2 + 1.2, h * .17, tw * .5, 4, r, cor);
  o += galhos(x, topo, -Math.PI / 2 + .04, h * .24, tw * .75, 5, r, cor);
  return o;
}
// Corpo-Seco em pé (personagem nosso): pés em 0,0, altura ~1100. Pele seca colada no osso.
export function corpoSeco(x, y, s = 1, id = "cs", cor = SECO) {
  const esc = SECO2;
  return `<g id="${id}" transform="translate(${x} ${y}) scale(${s})">
    <path d="M-42 -520 L-58 -270 L-74 0 M44 -520 L62 -268 L76 0" stroke="${cor}" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="-58" cy="-270" r="24" fill="${cor}"/><circle cx="62" cy="-268" r="24" fill="${cor}"/>
    <path d="M-74 0 l-46 8 M76 0 l50 8" stroke="${cor}" stroke-width="22" stroke-linecap="round"/>
    <path d="M-80 -560 L-96 -470 L-70 -500 L-52 -440 L-30 -495 L-6 -430 L16 -492 L40 -445 L58 -500 L84 -460 L82 -560 Z" fill="${SECO3}"/>
    <path d="M-62 -560 C-84 -660 -124 -790 -118 -905 L118 -905 C124 -790 84 -660 62 -560 Z" fill="${cor}"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M-${92 - i * 6} ${-840 + i * 46} Q0 ${-812 + i * 46} ${92 - i * 6} ${-840 + i * 46}" stroke="${esc}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("")}
    <path d="M0 -900 L0 -600" stroke="${esc}" stroke-width="8"/>
    <path d="M-2 -900 C2 -935 14 -960 24 -985" stroke="${cor}" stroke-width="44" stroke-linecap="round" fill="none"/>
    <g id="${id}-bd"><path d="M-112 -892 L-176 -640 L-184 -380 M112 -892 L178 -640 L190 -380" stroke="${cor}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="-176" cy="-640" r="20" fill="${cor}"/><circle cx="178" cy="-640" r="20" fill="${cor}"/>
    <path d="M-184 -380 l-26 104 M-184 -380 l-6 112 M-184 -380 l14 106 M-184 -380 l32 92 M190 -380 l26 104 M190 -380 l6 112 M190 -380 l-14 106 M190 -380 l-32 92" stroke="${cor}" stroke-width="9" stroke-linecap="round"/></g>
    <g transform="translate(28 -1050)">
      <path d="M-74 -10 C-78 -90 -40 -118 4 -118 C52 -118 82 -88 76 -10 C72 50 46 96 6 102 C-36 96 -70 50 -74 -10 Z" fill="${cor}"/>
      <path d="M-70 -40 C-90 40 -84 130 -100 190 M-40 -96 C-62 0 -40 120 -66 210 M60 -60 C80 20 70 120 92 170" stroke="#1a140e" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="-30" cy="-16" rx="27" ry="23" fill="#0c0805"/><ellipse cx="34" cy="-16" rx="27" ry="23" fill="#0c0805"/>
      <g id="${id}-olhos"><circle cx="-30" cy="-14" r="6" fill="${COR.ambar}"/><circle cx="34" cy="-14" r="6" fill="${COR.ambar}"/></g>
      <path d="M2 4 l-12 26 h24 z" fill="#0c0805"/>
      <path d="M-44 30 q-14 30 -6 50 M48 30 q14 30 6 50" stroke="${esc}" stroke-width="8" fill="none"/>
      <rect x="-34" y="52" width="70" height="22" rx="6" fill="#0c0805"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${-28 + i * 12}" y1="52" x2="${-28 + i * 12}" y2="74" stroke="#c9bd9c" stroke-width="5"/>`).join("")}
    </g>
  </g>`;
}
const chaoTerra = (y, cor = "#0b0907") => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${cor}"/>`;
// cavalo selado parado (de lado), pés em 0,0, ~520 de altura
const cavalo = (x, y, s = 1, cor = "#05060a", id = "cv") => `<g id="${id}" transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="0" cy="-330" rx="210" ry="95" fill="${cor}"/>
  <path d="M150 -360 C210 -440 240 -500 270 -560 L330 -540 C300 -470 260 -380 210 -300 Z" fill="${cor}"/>
  <path d="M268 -575 L360 -520 C380 -505 370 -480 350 -478 L300 -490 L250 -520 Z" fill="${cor}"/>
  <path d="M262 -582 l18 -40 l14 44 Z" fill="${cor}"/>
  <path d="M-150 -300 L-170 0 M-100 -280 L-90 0 M120 -280 L130 0 M170 -300 L190 0" stroke="${cor}" stroke-width="30" stroke-linecap="round"/>
  <path d="M-205 -350 C-260 -320 -280 -230 -262 -150" stroke="${cor}" stroke-width="34" fill="none" stroke-linecap="round"/>
  <path d="M-60 -420 h130 l20 70 h-170 z" fill="#3a2414"/><path d="M0 -350 v120" stroke="#3a2414" stroke-width="10"/><rect x="-14" y="-240" width="30" height="20" fill="#3a2414"/>
</g>`;

// ---------------------------------------------------------------- CENAS
const cenas = {
  casa(id, o = {}) {
    const jan = o.janelas ?? [1, 1, 1, 0];
    const svg = ceu(3) + lua(CX + 330, 360, 120, id) + morros(1060, "#0a1222", 110, 4) + morros(1150, "#070c18", 70, 9)
      + araucaria(CX - 760, 1160, 520) + araucaria(CX + 820, 1170, 600) + araucaria(CX - 1250, 1180, 440) + araucaria(CX + 1300, 1170, 480)
      + `<rect x="0" y="1150" width="${W}" height="${H - 1150}" fill="${COR.chao}"/>`
      + `<path d="M${CX - 40} 1150 L${CX - 260} ${H} L${CX + 260} ${H} L${CX + 40} 1150 Z" fill="#0c1424"/>`
      + casa(CX, 860, 1, jan, id) + neblina(1020, id)
      + Array.from({ length: 14 }, (_, i) => `<rect x="${CX - 760 + i * 110}" y="1205" width="14" height="110" fill="#05080f"/>`).join("") + `<rect x="${CX - 780}" y="1235" width="1560" height="10" fill="#05080f"/>`
      + vinheta();
    const a = [];
    a.push(`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1}},{scale:${o.ate ?? 1.12},svgOrigin:"${CX} 1000",duration:DUR,ease:"none"},T0);`);
    a.push(`tl.fromTo("#${id}-neb",{x:-160},{x:160,duration:DUR,ease:"none"},T0);`);
    (o.apagar || []).forEach(([j, t]) => a.push(`tl.to(["#${id}-jan${j}","#${id}-janbrilho${j}"],{opacity:0,duration:.08,ease:"steps(2)"},T0+${t});`));
    return { svg, anim: a };
  },
  mesa(id) {
    const r = sorteio(11);
    let comida = "";
    for (let i = 0; i < 38; i++) comida += `<ellipse cx="${CX - 120 + r() * 240}" cy="${1010 + r() * 60}" rx="${16 + r() * 14}" ry="${10 + r() * 8}" fill="${r() > .5 ? "#5b3418" : "#e9dfc6"}"/>`;
    const svg = `<rect width="${W}" height="${H}" fill="#140d08"/>`
      + `<rect x="${CX - 360}" y="240" width="420" height="380" fill="#0b1426"/><circle cx="${CX - 210}" cy="380" r="70" fill="${COR.lua}" opacity=".8"/><path d="M${CX - 150} 240 v380 M${CX - 360} 430 h420" stroke="#140d08" stroke-width="18"/>`
      + `<rect x="0" y="880" width="${W}" height="${H - 880}" fill="${COR.madeira}"/>`
      + Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${940 + i * 110}" x2="${W}" y2="${940 + i * 110}" stroke="${COR.madeira2}" stroke-width="6"/>`).join("")
      + `<ellipse cx="${CX}" cy="1050" rx="330" ry="120" fill="#000" opacity=".35"/><ellipse cx="${CX}" cy="1030" rx="300" ry="104" fill="#d9d1bd"/><ellipse cx="${CX}" cy="1030" rx="220" ry="72" fill="#c3baa4"/>` + comida
      + `<path d="M${CX + 330} 960 l140 -40" stroke="#9a9a92" stroke-width="18" stroke-linecap="round"/>`
      + `<g id="${id}-lamp"><circle id="${id}-glow" cx="${CX + 460}" cy="700" r="520" fill="url(#g-chama)"/>`
      + `<path d="M${CX + 410} 900 h100 l-16 -110 h-68 z" fill="#3b2a1a"/><rect x="${CX + 452}" y="740" width="16" height="50" fill="#1c140c"/>`
      + `<path id="${id}-chama" d="M${CX + 460} 650 c-36 50 -30 96 0 96 c30 0 36 -46 0 -96 z" fill="${COR.ambar}"/></g>`
      + vinheta();
    const a = [
      `tl.fromTo("#${id}-cam",{scale:1.05},{scale:1.18,svgOrigin:"${CX} 1000",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-chama",{scaleY:1},{scaleY:.82,svgOrigin:"${CX + 460} 746",duration:.13,repeat:Math.max(1,Math.floor(DUR/.13)-1),yoyo:true,ease:"sine.inOut"},T0);`,
      `tl.fromTo("#${id}-glow",{opacity:1},{opacity:.7,duration:.21,repeat:Math.max(1,Math.floor(DUR/.21)-1),yoyo:true,ease:"sine.inOut"},T0);`,
    ];
    return { svg, anim: a };
  },
  camaCima(id, o = {}) {
    // vista de cima: pessoa de barriga pra cima
    const olhos = o.olhosAbertos
      ? `<circle cx="${CX - 36}" cy="560" r="20" fill="#f2eee4"/><circle cx="${CX + 36}" cy="560" r="20" fill="#f2eee4"/><circle cx="${CX - 36}" cy="562" r="6" fill="#000"/><circle cx="${CX + 36}" cy="562" r="6" fill="#000"/>`
      : `<path d="M${CX - 56} 560 q20 12 40 0 M${CX + 16} 560 q20 12 40 0" stroke="#3a2a20" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const svg = `<rect width="${W}" height="${H}" fill="#0a0f1b"/>`
      + Array.from({ length: 24 }, (_, i) => `<rect x="${i * 150}" y="0" width="146" height="${H}" fill="${i % 2 ? "#0d1322" : "#0b111e"}"/>`).join("")
      + `<path d="M${CX + 600} 0 L${CX + 1400} 0 L${CX + 500} ${H} L${CX - 300} ${H} Z" fill="url(#g-luz-janela)"/>`
      + `<rect x="${CX - 380}" y="300" width="760" height="1320" rx="30" fill="#2a1a10"/>`
      + `<rect x="${CX - 350}" y="330" width="700" height="1260" rx="24" fill="#c9c2b0"/>`
      + `<rect x="${CX - 240}" y="380" width="480" height="210" rx="70" fill="#e6e0d0"/>`
      + `<ellipse cx="${CX}" cy="560" rx="96" ry="112" fill="${COR.pele}"/><path d="M${CX - 96} 540 q96 -150 192 0 q-20 -90 -96 -96 q-76 6 -96 96z" fill="#21160f"/>` + olhos
      + `<path d="M${CX - 330} 760 q330 -80 660 0 v800 q-330 40 -660 0 z" fill="#2c3a5c"/>`
      + `<ellipse id="${id}-barriga" cx="${CX}" cy="980" rx="230" ry="150" fill="#33436a"/>`
      + `<path d="M${CX - 300} 780 q60 120 40 330 M${CX + 300} 780 q-60 120 -40 330" stroke="${COR.pele}" stroke-width="56" fill="none" stroke-linecap="round"/>`
      + (o.sombra ? `<g id="${id}-sombra" opacity=".92"><path d="M${CX + 900} 520 C ${CX + 600} 600 ${CX + 300} 760 ${CX + 120} 900 C ${CX - 40} 1040 ${CX - 160} 1000 ${CX - 220} 1140 C ${CX - 60} 1240 ${CX + 300} 1300 ${CX + 1000} 1200 Z" fill="#000"/>`
        + `<path d="M${CX - 200} 1120 l-150 -60 M${CX - 200} 1130 l-170 10 M${CX - 190} 1145 l-140 80 M${CX - 170} 1160 l-90 120" stroke="#000" stroke-width="16" stroke-linecap="round"/></g>` : "")
      + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1.0},rotation:${o.rot0 ?? -3}},{scale:${o.ate ?? 1.12},rotation:${o.rot1 ?? 2},svgOrigin:"${CX} 900",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-barriga",{scaleY:1},{scaleY:1.04,svgOrigin:"${CX} 980",duration:1.1,repeat:Math.max(1,Math.floor(DUR/1.1)-1),yoyo:true,ease:"sine.inOut"},T0);`];
    if (o.sombra) a.push(`tl.fromTo("#${id}-sombra",{x:700,y:-160},{x:0,y:0,duration:DUR*.85,ease:"power2.out"},T0);`);
    if (o.treme) a.push(`tl.fromTo("#${id}-cam",{x:-10,y:6},{x:10,y:-6,duration:.05,repeat:Math.max(1,Math.floor(DUR/.05)-1),yoyo:true,ease:"none"},T0);`);
    return { svg, anim: a };
  },
  olhoFechado(id) {
    const svg = `<rect width="${W}" height="${H}" fill="#020204"/>`
      + `<g id="${id}-olho"><path d="M${CX - 260} 760 q260 150 520 0" stroke="#5a4a40" stroke-width="16" fill="none" stroke-linecap="round"/>`
      + Array.from({ length: 9 }, (_, i) => { const x = CX - 200 + i * 50; return `<path d="M${x} ${786 + Math.sin(i / 8 * Math.PI) * 52} l${(i - 4) * 4} 46" stroke="#5a4a40" stroke-width="9" stroke-linecap="round"/>`; }).join("")
      + `</g>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.25},{scale:1,svgOrigin:"${CX} 800",duration:.5,ease:"expo.out"},T0);`,
      `tl.fromTo("#${id}-olho",{y:0},{y:-6,duration:.07,repeat:9,yoyo:true,ease:"none"},T0+.6);`];
    return { svg, anim: a };
  },
  telhado(id, o = {}) {
    const svg = ceu(8, 90) + lua(CX, 640, 400, id)
      + `<path d="M0 1240 L${CX} 1020 L${W} 1240 L${W} ${H} L0 ${H} Z" fill="#24110b"/>`
      + `<clipPath id="${id}-cl"><path d="M0 1240 L${CX} 1020 L${W} 1240 L${W} ${H} L0 ${H} Z"/></clipPath><g clip-path="url(#${id}-cl)">${telhas(1000, H, 0, W, 120)}</g>`
      + `<path d="M0 1240 L${CX} 1020 L${W} 1240" stroke="#120804" stroke-width="30" fill="none"/>`
      + (o.vazio ? "" : `<g id="${id}-pisa">${pisaAgachada(CX, 1030, 1.05, id + "-pa")}</g>`)
      + (o.passos ? `<g>${[0, 1, 2, 3].map((i) => `<ellipse id="${id}-pp${i}" cx="${CX - 520 + i * 300}" cy="${1250 - Math.abs(i - 1.5) * 40}" rx="70" ry="22" fill="#9fb2d6" opacity="0"/>`).join("")}</g>` : "") + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1}},{scale:${o.ate ?? 1.18},svgOrigin:"${CX} 820",duration:DUR,ease:"power1.inOut"},T0);`,
      ...(o.vazio ? [] : [`tl.fromTo("#${id}-pisa",{y:0},{y:-8,duration:.9,repeat:Math.max(1,Math.floor(DUR/.9)-1),yoyo:true,ease:"sine.inOut"},T0);`])];
    if (o.passos) [0, 1, 2, 3].forEach((i) => a.push(`tl.fromTo("#${id}-pp${i}",{opacity:.5,scale:.4},{opacity:0,scale:1.4,svgOrigin:"${CX - 520 + i * 300} ${1250 - Math.abs(i - 1.5) * 40}",duration:.6,ease:"power2.out",immediateRender:false},T0+${(o.passos === true ? .2 : o.passos)}+${i * .42});`));
    return { svg, anim: a };
  },
  emPe(id) {
    const svg = ceu(12, 90) + lua(CX, 520, 300, id)
      + morros(1500, "#070c18", 60, 2) + `<rect x="0" y="1560" width="${W}" height="400" fill="${COR.chao}"/>`
      + araucaria(CX - 900, 1560, 700) + araucaria(CX + 950, 1560, 760)
      + pisaEmPe(CX, 1590, 1.18, id + "-pe") + neblina(1380, id) + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.5,y:-420},{scale:1.02,y:0,svgOrigin:"${CX} 960",duration:DUR,ease:"power2.inOut"},T0);`,
      `tl.fromTo("#${id}-neb",{x:120},{x:-120,duration:DUR,ease:"none"},T0);`];
    return { svg, anim: a };
  },
  mao(id) {
    const dedo = (n, bx, ang, len) => `<g id="${id}-d${n}"><g transform="rotate(${ang} ${bx} 470)"><path d="M${bx} 470 L${bx} ${470 + len}" stroke="${COR.pisa}" stroke-width="26" stroke-linecap="round"/><circle cx="${bx}" cy="${470 + len * .45}" r="17" fill="${COR.pisa}"/><path d="M${bx - 12} ${470 + len} L${bx} ${470 + len + 150} L${bx + 12} ${470 + len} Z" fill="#0b0a09"/></g></g>`;
    const svg = `<rect width="${W}" height="${H}" fill="#12070a"/>` + telhas(0, H, 0, W, 210, "#3a1d14", "#1d0d08")
      + `<rect width="${W}" height="${H}" fill="#0a1430" opacity=".5"/><ellipse cx="${CX}" cy="900" rx="520" ry="160" fill="#000" opacity=".35"/>`
      + `<path d="M${CX - 34} -40 L${CX - 22} 330 L${CX + 40} 330 L${CX + 54} -40 Z" fill="url(#g-pisa)"/>`
      + `<path d="M${CX - 22} 300 L${CX - 120} 470 L${CX + 130} 470 L${CX + 40} 300 Z" fill="${COR.pisa}"/>`
      + dedo(1, CX - 100, 10, 330) + dedo(2, CX - 35, 3, 380) + dedo(3, CX + 35, -3, 360) + dedo(4, CX + 105, -10, 300)
      + `<g transform="rotate(48 ${CX - 110} 400)"><path d="M${CX - 110} 400 L${CX - 110} 600" stroke="${COR.pisa}" stroke-width="26" stroke-linecap="round"/></g>`
      + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.05},{scale:1.18,svgOrigin:"${CX} 700",duration:DUR,ease:"none"},T0);`];
    [1, 2, 3, 4].forEach((n, i) => a.push(`tl.fromTo("#${id}-d${n}",{y:0},{y:-36,duration:.12,repeat:5,yoyo:true,ease:"power2.in"},T0+.1+${i * .09});`));
    return { svg, anim: a };
  },
  forro(id) {
    const svg = `<rect width="${W}" height="${H}" fill="#0b0705"/>`
      + Array.from({ length: 16 }, (_, i) => `<rect x="0" y="${i * 130}" width="${W}" height="122" fill="${i % 2 ? "#1d130c" : "#21160e"}"/>`).join("")
      + `<rect x="${CX - 520}" y="740" width="1040" height="60" fill="#000"/>`
      + `<g id="${id}-olho"><circle cx="${CX + 60}" cy="770" r="190" fill="url(#g-olho)"/><ellipse cx="${CX + 60}" cy="770" rx="70" ry="26" fill="#ff5a3a"/><ellipse cx="${CX + 60}" cy="770" rx="9" ry="24" fill="#000"/></g>`
      + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.35,svgOrigin:"${CX + 60} 770",duration:DUR,ease:"power1.in"},T0);`,
      `tl.fromTo("#${id}-olho",{scaleY:.05,opacity:0},{scaleY:1,opacity:1,svgOrigin:"${CX + 60} 770",duration:.35,ease:"power3.out"},T0+.5);`];
    return { svg, anim: a };
  },
  rostoMedo(id) {
    const svg = `<rect width="${W}" height="${H}" fill="#0a1020"/>` + `<rect x="${CX - 700}" y="1050" width="1400" height="900" rx="160" fill="#3b4258"/>`
      + `<g id="${id}-rosto"><ellipse cx="${CX}" cy="800" rx="330" ry="400" fill="${COR.pele}"/>`
      + `<path d="M${CX - 330} 760 q0 -440 330 -440 q330 0 330 440 q-40 -260 -330 -290 q-290 30 -330 290z" fill="#1b120c"/>`
      + `<path d="M${CX - 200} 610 q70 -60 130 -10 M${CX + 70} 600 q70 -50 130 10" stroke="#1b120c" stroke-width="18" fill="none" stroke-linecap="round"/>`
      + `<circle cx="${CX - 130}" cy="730" r="66" fill="#f4f1e8"/><circle cx="${CX + 130}" cy="730" r="66" fill="#f4f1e8"/>`
      + `<circle id="${id}-p1" cx="${CX - 130}" cy="736" r="14" fill="#000"/><circle id="${id}-p2" cx="${CX + 130}" cy="736" r="14" fill="#000"/>`
      + `<ellipse id="${id}-boca" cx="${CX}" cy="1010" rx="70" ry="96" fill="#1a0806"/>`
      + `<path d="M${CX + 290} 640 q24 50 0 70 q-24 -20 0 -70z" fill="#cfe0f5" opacity=".8"/></g>`
      + `<rect width="${W}" height="${H}" fill="#2a4a8a" opacity=".22"/>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.12,svgOrigin:"${CX} 800",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-rosto",{x:-4},{x:4,duration:.06,repeat:Math.max(1,Math.floor(DUR/.06)-1),yoyo:true,ease:"none"},T0);`,
      `tl.fromTo("#${id}-boca",{scaleY:.7},{scaleY:1.1,svgOrigin:"${CX} 1010",duration:.6,ease:"power2.out"},T0+.3);`];
    return { svg, anim: a };
  },
  sentada(id) {
    const svg = `<rect width="${W}" height="${H}" fill="url(#g-quarto)"/>`
      + `<rect x="${CX - 330}" y="200" width="580" height="620" fill="#1a2a52"/><circle cx="${CX - 40}" cy="520" r="420" fill="url(#g-lua)"/>${lua(CX + 120, 380, 110, id)}<path d="M${CX - 40} 200 v620 M${CX - 330} 510 h580" stroke="#0e1526" stroke-width="22"/>`
      + `<path d="M${CX - 330} 820 L${CX + 250} 820 L${CX + 700} 1500 L${CX - 500} 1500 Z" fill="url(#g-luz-janela)"/>`
      + `<rect x="0" y="1380" width="${W}" height="600" fill="#070b14"/>`
      + `<rect x="${CX - 640}" y="1180" width="1280" height="70" fill="#d5cfbf"/><rect x="${CX - 660}" y="1250" width="1320" height="150" fill="#2a1a10"/><rect x="${CX - 680}" y="1000" width="50" height="420" fill="#2a1a10"/><rect x="${CX + 630}" y="1080" width="50" height="340" fill="#2a1a10"/>`
      + `<ellipse cx="${CX - 470}" cy="1150" rx="90" ry="80" fill="${COR.pele2}"/><path d="M${CX - 400} 1170 q300 -70 1000 -10 v30 h-1000z" fill="#2c3a5c"/>`
      + pisaAgachada(CX - 40, 1150, .95, id + "-pa") + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.2,svgOrigin:"${CX - 40} 800",duration:DUR,ease:"power1.inOut"},T0);`,
      `tl.fromTo("#${id}-pa-bd",{y:0},{y:-12,duration:.7,repeat:Math.max(1,Math.floor(DUR/.7)-1),yoyo:true,ease:"sine.inOut"},T0);`];
    return { svg, anim: a };
  },
  rostoDela(id, o = {}) {
    let dentes = "";
    for (let i = 0; i < 15; i++) { const x = CX - 210 + i * 30; dentes += `<path d="M${x} 1050 l15 ${i % 2 ? 34 : 44} l15 -${i % 2 ? 34 : 44}z" fill="#ddd6bf"/>`; }
    const svg = `<rect width="${W}" height="${H}" fill="#030405"/>`
      + `<path d="M${CX - 470} 300 C ${CX - 620} 800 ${CX - 600} 1500 ${CX - 520} ${H} L${CX + 520} ${H} C ${CX + 600} 1500 ${CX + 620} 800 ${CX + 470} 300 Z" fill="#000"/>`
      + `<g id="${id}-rosto"><path d="M${CX} 340 C ${CX - 330} 340 ${CX - 330} 700 ${CX - 270} 980 C ${CX - 220} 1220 ${CX - 90} 1330 ${CX} 1330 C ${CX + 90} 1330 ${CX + 220} 1220 ${CX + 270} 980 C ${CX + 330} 700 ${CX + 330} 340 ${CX} 340 Z" fill="url(#g-pisa)"/>`
      + `<path d="M${CX - 250} 820 q60 140 30 260 M${CX + 250} 820 q-60 140 -30 260" stroke="#2f362c" stroke-width="20" fill="none"/>`
      + `<ellipse cx="${CX - 120}" cy="720" rx="100" ry="70" fill="#141812"/><ellipse cx="${CX + 120}" cy="720" rx="100" ry="70" fill="#141812"/>`
      + `<g id="${id}-olhos"><circle cx="${CX - 120}" cy="722" r="120" fill="url(#g-olho)"/><circle cx="${CX + 120}" cy="722" r="120" fill="url(#g-olho)"/><circle cx="${CX - 120}" cy="722" r="11" fill="#000"/><circle cx="${CX + 120}" cy="722" r="11" fill="#000"/></g>`
      + `<path d="M${CX - 20} 860 l-14 60 M${CX + 20} 860 l14 60" stroke="#141812" stroke-width="12" stroke-linecap="round"/>`
      + `<path id="${id}-boca" d="M${CX - 240} 1040 Q${CX} 1150 ${CX + 240} 1040 Q${CX} 1230 ${CX - 240} 1040 Z" fill="#140608"/>` + `<g id="${id}-dentes">${dentes}</g></g>`
      + `<path d="M${CX - 330} 300 C ${CX - 120} 260 ${CX + 120} 260 ${CX + 330} 300 C ${CX + 200} 380 ${CX + 60} 470 ${CX} 620 C ${CX - 80} 470 ${CX - 220} 380 ${CX - 330} 300 Z" fill="#000"/>`
      + `<rect id="${id}-flash" width="${W}" height="${H}" fill="#fff" opacity="0"/>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.16,svgOrigin:"${CX} 800",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-olhos",{opacity:.4},{opacity:1,duration:.8,ease:"power2.out"},T0+.2);`];
    if (o.ri != null) a.push(
      `tl.fromTo("#${id}-flash",{opacity:.85},{opacity:0,duration:.35,ease:"power2.out",immediateRender:false},T0+${o.ri});`,
      `tl.fromTo("#${id}-rosto",{scale:1},{scale:1.22,svgOrigin:"${CX} 900",duration:.25,ease:"expo.out",immediateRender:false},T0+${o.ri});`,
      `tl.fromTo("#${id}-rosto",{x:-14},{x:14,duration:.04,repeat:9,yoyo:true,ease:"none",immediateRender:false},T0+${o.ri});`);
    return { svg, anim: a };
  },
  // ======================= PISADEIRA (partes 2 e 3)
  maoLencol(id) {
    // lençol visto de perto; dedos compridos entram por cima e arranham
    const svg = `<rect width="${W}" height="${H}" fill="#4a5168"/>`
      + Array.from({ length: 9 }, (_, i) => `<path d="M0 ${200 + i * 210} C${W * .3} ${150 + i * 210} ${W * .6} ${290 + i * 210} ${W} ${210 + i * 210}" stroke="#373d52" stroke-width="40" fill="none" opacity=".7"/>`).join("")
      + `<rect width="${W}" height="${H}" fill="#0a1430" opacity=".45"/>`
      + `<g id="${id}-riscos">${[0, 1, 2, 3].map((i) => `<path id="${id}-r${i}" d="M${CX - 140 + i * 92} ${700 + Math.abs(i - 1.5) * 40} l${(i - 1.5) * 14} 560" stroke="#121624" stroke-width="12" stroke-linecap="round"/>`).join("")}</g>`
      + `<g id="${id}-mao"><path d="M${CX - 150} -60 L${CX - 130} 260 L${CX + 160} 260 L${CX + 170} -60 Z" fill="url(#g-pisa)"/>`
      + [0, 1, 2, 3].map((i) => { const bx = CX - 140 + i * 92, len = 360 + (i === 1 || i === 2 ? 60 : 0); return `<path d="M${bx} 240 L${bx} ${240 + len}" stroke="${COR.pisa}" stroke-width="30" stroke-linecap="round"/><circle cx="${bx}" cy="${240 + len * .5}" r="19" fill="${COR.pisa}"/><path d="M${bx - 14} ${240 + len} L${bx} ${240 + len + 150} L${bx + 14} ${240 + len} Z" fill="#0b0a09"/>`; }).join("")
      + `</g>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.02},{scale:1.14,svgOrigin:"${CX} 800",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-mao",{y:-120},{y:120,duration:DUR,ease:"power1.inOut"},T0);`];
    [0, 1, 2, 3].forEach((i) => a.push(`tl.fromTo("#${id}-r${i}",{scaleY:0},{scaleY:1,svgOrigin:"${CX - 140 + i * 92} ${700 + Math.abs(i - 1.5) * 40}",duration:DUR*.8,ease:"power1.inOut"},T0+.15);`));
    return { svg, anim: a };
  },
  ouvido(id) {
    // de perto: orelha de quem dorme no travesseiro; a boca dela chega perto
    const svg = `<rect width="${W}" height="${H}" fill="#070a12"/>`
      + `<rect x="0" y="1180" width="${W}" height="740" fill="#8d8a80"/><rect x="0" y="1180" width="${W}" height="740" fill="#0a1430" opacity=".55"/>`
      + `<ellipse cx="${CX - 380}" cy="760" rx="760" ry="560" fill="${COR.pele2}"/>`
      + `<path d="M${CX - 1140} 700 C${CX - 1100} 200 ${CX - 400} 80 ${CX + 260} 420 C${CX + 120} 360 ${CX - 100} 380 ${CX - 260} 520 C${CX - 600} 420 ${CX - 900} 520 ${CX - 1140} 700 Z" fill="#160e09"/>`
      + `<g transform="translate(${CX - 290} 760)"><path d="M-60 -170 C60 -230 150 -120 130 0 C118 90 60 120 40 190 C20 240 -60 230 -70 180" stroke="#4e3d30" stroke-width="44" fill="${COR.pele}" stroke-linecap="round"/><path d="M-20 -100 C60 -130 92 -40 70 30 C55 80 10 90 0 140" stroke="#4e3d30" stroke-width="22" fill="none" stroke-linecap="round"/><ellipse cx="-6" cy="30" rx="34" ry="44" fill="#2b1f17"/></g>`
      + `<g id="${id}-ela"><path d="M${CX + 1500} 100 C${CX + 700} 120 ${CX + 300} 380 ${CX + 190} 700 C${CX + 120} 900 ${CX + 260} 1060 ${CX + 520} 1100 L${CX + 1500} 1100 Z" fill="#000"/>`
      + `<path d="M${CX + 196} 760 Q${CX + 240} 800 ${CX + 300} 790 Q${CX + 250} 850 ${CX + 200} 830 Z" fill="#200608"/>`
      + `<path d="M${CX + 210} 790 l10 16 l10 -14 l10 16 l10 -14 l10 14" stroke="#cfc6ad" stroke-width="5" fill="none"/>`
      + `<g id="${id}-sopro">${[0, 1, 2].map((i) => `<path d="M${CX + 150 - i * 60} ${740 + i * 26} q-30 30 0 60" stroke="#9fb2d6" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"/>`).join("")}</g></g>`
      + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.15,svgOrigin:"${CX - 100} 760",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-ela",{x:360},{x:0,duration:DUR*.7,ease:"power2.out"},T0);`,
      `tl.fromTo("#${id}-sopro",{opacity:0,x:40},{opacity:1,x:-30,duration:.8,repeat:Math.max(1,Math.floor(DUR/.8)-1),yoyo:true,ease:"sine.inOut"},T0+.4);`];
    return { svg, anim: a };
  },
  avo(id) {
    // o avô: chapéu de palha, bigode branco, luz de lamparina do lado
    const svg = `<rect width="${W}" height="${H}" fill="#120b07"/><circle cx="${CX + 620}" cy="900" r="900" fill="url(#g-chama)" opacity=".55"/>`
      + `<path d="M${CX - 560} ${H} C${CX - 540} 1400 ${CX - 380} 1270 ${CX} 1260 C${CX + 380} 1270 ${CX + 540} 1400 ${CX + 560} ${H} Z" fill="#5a4a36"/><path d="M${CX - 120} 1262 L${CX} 1420 L${CX + 120} 1262" stroke="#3a2e22" stroke-width="22" fill="#d9d0bb"/>`
      + `<rect x="${CX - 90}" y="1100" width="180" height="180" fill="${COR.pele2}"/>`
      + `<g id="${id}-cab"><ellipse cx="${CX}" cy="860" rx="260" ry="320" fill="${COR.pele}"/>`
      + `<path d="M${CX - 260} 860 q260 120 520 0 v40 q-260 180 -520 0z" fill="${COR.pele2}" opacity=".5"/>`
      + `<path d="M${CX - 170} 700 q40 22 90 4 M${CX + 80} 704 q50 18 90 -4 M${CX - 150} 600 q140 -30 300 0" stroke="#6d5644" stroke-width="10" fill="none" stroke-linecap="round"/>`
      + `<path d="M${CX - 190} 760 q60 -40 130 -6 M${CX + 60} 754 q70 -34 130 6" stroke="#e8e2d4" stroke-width="26" fill="none" stroke-linecap="round"/>`
      + `<g id="${id}-olhos"><ellipse cx="${CX - 110}" cy="800" rx="26" ry="16" fill="#1a120c"/><ellipse cx="${CX + 110}" cy="800" rx="26" ry="16" fill="#1a120c"/></g>`
      + `<path d="M${CX} 820 l-30 120 h60z" fill="#8d6c52"/>`
      + `<path d="M${CX - 170} 1010 C${CX - 100} 950 ${CX - 30} 960 ${CX} 990 C${CX + 30} 960 ${CX + 100} 950 ${CX + 170} 1010 C${CX + 100} 1030 ${CX + 30} 1020 ${CX} 1030 C${CX - 30} 1020 ${CX - 100} 1030 ${CX - 170} 1010 Z" fill="#ece6d8"/>`
      + `<path d="M${CX - 60} 1080 q60 18 120 0" stroke="#3a2a20" stroke-width="10" fill="none" stroke-linecap="round"/>`
      + `<ellipse cx="${CX}" cy="560" rx="520" ry="90" fill="#b89a5a"/><path d="M${CX - 280} 560 C${CX - 260} 300 ${CX + 260} 300 ${CX + 280} 560 Z" fill="#c8ab68"/><rect x="${CX - 270}" y="500" width="540" height="40" fill="#5a2a1a"/>`
      + Array.from({ length: 10 }, (_, i) => `<path d="M${CX - 240 + i * 54} 520 L${CX - 200 + i * 44} 360" stroke="#a88a4e" stroke-width="6"/>`).join("") + `</g>`
      + `<rect width="${W}" height="${H}" fill="#0a1430" opacity=".18"/>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.12},{scale:1,svgOrigin:"${CX} 850",duration:DUR,ease:"power1.out"},T0);`,
      `tl.fromTo("#${id}-olhos",{scaleY:1},{scaleY:.1,svgOrigin:"${CX} 800",duration:.09,repeat:1,yoyo:true,ease:"none",immediateRender:false},T0+DUR*.55);`];
    return { svg, anim: a };
  },
  tesoura(id) {
    // travesseiro visto de cima; tesoura velha entra aberta por baixo dele
    const lamina = (ang) => `<g transform="rotate(${ang} 0 0)"><path d="M0 -14 L520 -6 L560 0 L520 8 L0 14 Z" fill="#8f8b84"/><path d="M0 0 L520 0" stroke="#5d5a55" stroke-width="4"/><g transform="translate(-60 0)"><circle cx="-80" cy="0" r="74" fill="none" stroke="#6b6660" stroke-width="26"/></g><rect x="-60" y="-12" width="70" height="24" fill="#6b6660"/></g>`;
    const svg = `<rect width="${W}" height="${H}" fill="#3e4458"/>`
      + Array.from({ length: 7 }, (_, i) => `<path d="M0 ${300 + i * 260} C${W * .35} ${250 + i * 260} ${W * .65} ${360 + i * 260} ${W} ${280 + i * 260}" stroke="#30364a" stroke-width="36" fill="none" opacity=".7"/>`).join("")
      + `<g transform="translate(${CX - 300} 760)"><g id="${id}-tes"><g id="${id}-l1">${lamina(-16)}</g><g id="${id}-l2">${lamina(16)}</g><circle cx="0" cy="0" r="16" fill="#3b3833"/></g></g>`
      + `<rect x="${CX - 80}" y="380" width="840" height="620" rx="150" fill="#d7d0bf"/><rect x="${CX - 80}" y="380" width="840" height="620" rx="150" fill="#0a1430" opacity=".35"/>`
      + `<path d="M${CX} 440 q380 70 740 0 M${CX} 940 q380 -60 740 0" stroke="#a9a293" stroke-width="12" fill="none" opacity=".7"/>`
      + `<path d="M${CX - 1200} 0 L${CX - 700} 0 L${CX + 200} ${H} L${CX - 400} ${H} Z" fill="url(#g-luz-janela)"/>`
      + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.05},{scale:1.16,svgOrigin:"${CX} 760",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-tes",{x:-900,y:120},{x:0,y:0,duration:DUR*.45,ease:"power2.out"},T0);`,
      `tl.fromTo("#${id}-l1",{rotation:14},{rotation:0,svgOrigin:"0 0",duration:.45,ease:"back.out(2)",immediateRender:false},T0+DUR*.5);`,
      `tl.fromTo("#${id}-l2",{rotation:-14},{rotation:0,svgOrigin:"0 0",duration:.45,ease:"back.out(2)",immediateRender:false},T0+DUR*.5);`];
    return { svg, anim: a };
  },
  camaLado(id) {
    // dormindo de lado, rosto pra parede; luar entrando calmo
    const svg = `<rect width="${W}" height="${H}" fill="url(#g-quarto)"/>`
      + `<rect x="${CX - 860}" y="260" width="460" height="560" fill="#1a2a52"/><circle cx="${CX - 630}" cy="540" r="380" fill="url(#g-lua)"/><path d="M${CX - 630} 260 v560 M${CX - 860} 540 h460" stroke="#0e1526" stroke-width="20"/>`
      + `<path d="M${CX - 860} 820 L${CX - 400} 820 L${CX + 300} 1500 L${CX - 700} 1500 Z" fill="url(#g-luz-janela)"/>`
      + `<rect x="${CX + 560}" y="0" width="${W}" height="${H}" fill="#0a1020"/>`
      + `<rect x="0" y="1420" width="${W}" height="600" fill="#070b14"/>`
      + `<rect x="${CX - 620}" y="1060" width="1180" height="70" fill="#cfc9b9"/><rect x="${CX - 640}" y="1130" width="1200" height="170" fill="#2a1a10"/><rect x="${CX - 660}" y="900" width="50" height="520" fill="#2a1a10"/>`
      + `<rect x="${CX + 230}" y="930" width="300" height="140" rx="60" fill="#e6e0d0"/>`
      + `<ellipse cx="${CX + 360}" cy="930" rx="100" ry="96" fill="#1b120c"/>`
      + `<g id="${id}-corpo"><path d="M${CX + 300} 1000 C${CX + 200} 820 ${CX - 100} 840 ${CX - 480} 900 C${CX - 560} 960 ${CX - 560} 1060 ${CX - 480} 1070 L${CX + 300} 1070 Z" fill="#2c3a5c"/></g>`
      + `<rect width="${W}" height="${H}" fill="#0a1430" opacity=".15"/>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.15},{scale:1.25,svgOrigin:"${CX + 150} 980",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-corpo",{scaleY:1},{scaleY:1.03,svgOrigin:"${CX} 1070",duration:1.4,repeat:Math.max(1,Math.floor(DUR/1.4)-1),yoyo:true,ease:"sine.inOut"},T0);`];
    return { svg, anim: a };
  },

  // ======================= CORPO-SECO
  estrada(id, o = {}) {
    // estrada de terra à noite, árvore seca na beira (opcional: cruz, andarilho, cavalo, porteira longe, fogo longe)
    const manha = !!o.manha;
    const ceuM = manha ? `<rect width="${W}" height="${H}" fill="#1d2a44"/><rect y="600" width="${W}" height="500" fill="#6b5a5a" opacity=".55"/><rect y="860" width="${W}" height="240" fill="#a7745a" opacity=".5"/>` : ceu(31, 130);
    const tx = CX + (o.arvoreX ?? 330);
    let svg = ceuM + (manha ? "" : lua(CX - 320, 360, 110, id))
      + morros(1000, manha ? "#2a2a36" : "#0a1222", 70, 13) + morros(1060, manha ? "#1d1d28" : "#070c18", 50, 17)
      + chaoTerra(1080, manha ? "#1b1712" : "#0b0907")
      + `<path d="M${CX - 34} 1080 L${CX - 780} ${H} L${CX + 780} ${H} L${CX + 34} 1080 Z" fill="${manha ? "#3a3026" : "#16120e"}"/>`
      + `<path d="M${CX - 10} 1080 L${CX - 300} ${H} M${CX + 10} 1080 L${CX + 300} ${H}" stroke="${manha ? "#2a221b" : "#0c0a08"}" stroke-width="20"/>`
      + Array.from({ length: 9 }, (_, i) => { const k = (i + 1) / 10, y = 1080 + (H - 1080) * k * k, x = CX - 60 - 900 * k * k; return `<rect x="${x - 6 - 10 * k}" y="${y - 160 * k}" width="${12 + 18 * k}" height="${170 * k}" fill="#05060a"/>`; }).join("");
    if (o.fogo) svg += `<g id="${id}-fogo"><circle cx="${CX}" cy="1070" r="160" fill="url(#g-chama)"/><circle cx="${CX}" cy="1074" r="14" fill="${COR.ambar}"/></g>`;
    if (o.arvore !== false) svg += arvoreSeca(tx, 1140, 1000, o.seed ?? 4, manha ? "#0a0a10" : "#020305");
    if (o.cruz) svg += `<g id="${id}-cruz"><rect x="${CX - 290}" y="1080" width="28" height="260" fill="#3b2616"/><rect x="${CX - 360}" y="1140" width="168" height="26" fill="#3b2616"/><circle cx="${CX - 276}" cy="1330" r="160" fill="url(#g-chama)"/><rect x="${CX - 240}" y="1290" width="16" height="40" fill="#e8e0c8"/><path id="${id}-vela" d="M${CX - 232} 1262 c-10 14 -8 26 0 26 c8 0 10 -12 0 -26z" fill="${COR.ambar}"/>${[0, 1, 2, 3].map((i) => `<circle cx="${CX - 330 + i * 34}" cy="${1338 - (i % 2) * 8}" r="12" fill="${i % 2 ? "#7a2a2a" : "#c9b45a"}"/>`).join("")}</g>`;
    if (o.vulto) svg += `<g transform="translate(${CX - 130} 1240)"><g id="${id}-vulto"><path d="M-22 0 L-10 -150 L10 -150 L22 0" stroke="#05060a" stroke-width="18" fill="none"/><path d="M-34 -150 L-26 -290 L26 -290 L34 -150 Z" fill="#05060a"/><circle cx="0" cy="-320" r="30" fill="#05060a"/><path d="M-60 -335 h120" stroke="#05060a" stroke-width="12"/><path d="M28 -260 L60 -190" stroke="#05060a" stroke-width="12"/><circle cx="62" cy="-176" r="90" fill="url(#g-chama)"/><rect x="52" y="-190" width="22" height="30" fill="${COR.ambar}"/></g></g>`;
    if (o.cavalo) svg += cavalo(CX - 60, 1170, .7, manha ? "#0b0b10" : "#05060a", id + "-cv");
    svg += neblina(1000, id) + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1}},{scale:${o.ate ?? 1.14},svgOrigin:"${CX} ${o.origemY ?? 1080}",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-neb",{x:-140},{x:140,duration:DUR,ease:"none"},T0);`];
    if (o.cruz) a.push(`tl.fromTo("#${id}-vela",{scaleY:1},{scaleY:.75,svgOrigin:"${CX - 232} 1288",duration:.14,repeat:Math.max(1,Math.floor(DUR/.14)-1),yoyo:true,ease:"sine.inOut"},T0);`);
    if (o.vulto) a.push(`tl.fromTo("#${id}-vulto",{x:0,y:0},{x:40,y:-70,duration:DUR,ease:"none"},T0);`);
    if (o.fogo) a.push(`tl.fromTo("#${id}-fogo",{opacity:.4},{opacity:1,duration:.3,repeat:Math.max(1,Math.floor(DUR/.3)-1),yoyo:true,ease:"sine.inOut"},T0);`);
    return { svg, anim: a };
  },
  arvore(id, o = {}) {
    // a árvore seca de perto contra a lua (o.pasto = campo verde escuro; o.olhos; o.respira; o.bracos; o.estala)
    const pasto = !!o.pasto;
    let svg = ceu(41, 110) + lua(CX + 260, 520, 230, id)
      + (pasto ? morros(1250, "#0c1a10", 60, 21) + `<rect x="0" y="1300" width="${W}" height="${H}" fill="#08120b"/>` + Array.from({ length: 70 }, (_, i) => `<path d="M${(i * 53) % W} ${1340 + (i * 37) % 560} l-10 -40 M${(i * 53) % W + 8} ${1340 + (i * 37) % 560} l6 -46" stroke="#13281a" stroke-width="6"/>`).join("")
        : morros(1300, "#070c18", 60, 21) + chaoTerra(1360));
    svg += `<g id="${id}-arv">${arvoreSeca(CX, 1500, 1750, o.seed ?? 9, "#020305")}`;
    if (o.olhos) svg += `<g id="${id}-olhos"><ellipse cx="${CX - 26}" cy="760" rx="22" ry="12" fill="#ff5a3a"/><ellipse cx="${CX + 34}" cy="764" rx="22" ry="12" fill="#ff5a3a"/><circle cx="${CX + 4}" cy="762" r="110" fill="url(#g-olho)" opacity=".5"/></g>`;
    svg += `</g>`;
    if (o.bracos) svg += [-1, 1].map((sd) => `<g id="${id}-b${sd > 0 ? 1 : 0}"><path d="M${CX + sd * 20} 900 C${CX + sd * 200} 860 ${CX + sd * 360} 980 ${CX + sd * 470} 1150" stroke="#020305" stroke-width="34" fill="none" stroke-linecap="round"/>${[-2, -1, 0, 1, 2].map((k) => `<path d="M${CX + sd * 470} 1150 l${sd * (30 + k * 26)} ${120 - Math.abs(k) * 18}" stroke="#020305" stroke-width="11" stroke-linecap="round"/>`).join("")}</g>`).join("");
    if (o.estala) svg += `<g id="${id}-galho"><path d="M${CX + 40} 660 L${CX + 430} 470 l80 -50 M${CX + 320} 520 l30 -110" stroke="#020305" stroke-width="26" fill="none" stroke-linecap="round"/></g><rect id="${id}-flash" width="${W}" height="${H}" fill="#cfd8ec" opacity="0"/>`;
    svg += neblina(1250, id) + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1}},{scale:${o.ate ?? 1.15},svgOrigin:"${CX} ${o.origemY ?? 800}",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-neb",{x:150},{x:-150,duration:DUR,ease:"none"},T0);`];
    if (o.respira) a.push(`tl.fromTo("#${id}-arv",{scaleX:1},{scaleX:1.035,svgOrigin:"${CX} 1500",duration:.9,repeat:Math.max(1,Math.floor(DUR/.9)-1),yoyo:true,ease:"sine.inOut"},T0);`);
    if (o.olhos) a.push(`tl.fromTo("#${id}-olhos",{scaleY:0,opacity:0},{scaleY:1,opacity:1,svgOrigin:"${CX} 762",duration:.35,ease:"power3.out",immediateRender:false},T0+${o.olhos === true ? 0.6 : o.olhos});`);
    if (o.bracos) [0, 1].forEach((k) => a.push(`tl.fromTo("#${id}-b${k}",{rotation:${k ? -55 : 55},opacity:0},{rotation:0,opacity:1,svgOrigin:"${CX} 900",duration:DUR*.6,ease:"power2.out"},T0+.2);`));
    if (o.estala) a.push(`tl.fromTo("#${id}-galho",{rotation:0},{rotation:11,svgOrigin:"${CX + 40} 660",duration:.12,ease:"expo.out",immediateRender:false},T0+${o.estala});`,
      `tl.fromTo("#${id}-flash",{opacity:.35},{opacity:0,duration:.3,ease:"power2.out",immediateRender:false},T0+${o.estala});`,
      `tl.fromTo("#${id}-cam",{x:-12},{x:12,duration:.04,repeat:7,yoyo:true,ease:"none",immediateRender:false},T0+${o.estala});`);
    return { svg, anim: a };
  },
  homem(id) {
    // sombras na parede: o filho com a mão levantada e a mãe encolhida (nada de violência mostrada)
    const svg = `<rect width="${W}" height="${H}" fill="#2a190e"/>`
      + Array.from({ length: 14 }, (_, i) => `<rect x="${i * 250}" y="0" width="244" height="1180" fill="${i % 2 ? "#2c1b10" : "#28180d"}"/>`).join("")
      + `<rect x="0" y="1180" width="${W}" height="${H}" fill="#120a05"/>`
      + `<g id="${id}-lamp"><line x1="${CX + 80}" y1="0" x2="${CX + 80}" y2="220" stroke="#120a05" stroke-width="6"/><circle cx="${CX + 80}" cy="260" r="700" fill="url(#g-chama)" opacity=".7"/><path d="M${CX + 50} 220 h60 l12 80 h-84z" fill="#3b2a1a"/><circle cx="${CX + 80}" cy="270" r="16" fill="${COR.ambar}"/></g>`
      + `<g id="${id}-sombras" opacity=".9">`
      + `<g transform="translate(${CX - 260} 1180) scale(1.25)"><path d="M-40 0 L-30 -380 L30 -380 L40 0 Z M-70 -380 L-60 -700 L60 -700 L70 -380 Z" fill="#090503"/><circle cx="0" cy="-770" r="70" fill="#090503"/>`
      + `<g id="${id}-braco"><path d="M50 -680 L190 -620 L250 -520" stroke="#090503" stroke-width="46" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`
      + `<g transform="translate(${CX + 300} 1180) scale(.95)"><path d="M-120 0 C-140 -200 -60 -380 40 -400 C120 -400 150 -260 140 0 Z" fill="#090503"/><circle cx="-10" cy="-430" r="62" fill="#090503"/><path d="M-60 -470 q50 -60 110 -10 l20 70 q-70 -40 -130 -60z" fill="#090503"/><path d="M-60 -360 L-130 -470" stroke="#090503" stroke-width="34" stroke-linecap="round"/></g>`
      + `</g>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.05},{scale:1.18,svgOrigin:"${CX} 800",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-lamp",{rotation:-6},{rotation:6,svgOrigin:"${CX + 80} 0",duration:.9,repeat:Math.max(1,Math.floor(DUR/.9)-1),yoyo:true,ease:"sine.inOut"},T0);`,
      `tl.fromTo("#${id}-sombras",{x:-30},{x:30,duration:.9,repeat:Math.max(1,Math.floor(DUR/.9)-1),yoyo:true,ease:"sine.inOut"},T0);`,
      `tl.fromTo("#${id}-braco",{rotation:70},{rotation:-60,svgOrigin:"50 -680",duration:.5,ease:"power3.out",immediateRender:false},T0+DUR*.45);`];
    return { svg, anim: a };
  },
  cemiterio(id, o = {}) {
    // cemitério de roça: cruzes de madeira, cova do meio (o.aberta = terra cuspida, o.levanta = ele sai da cova)
    const r = sorteio(51);
    let svg = ceu(61, 120) + lua(CX + 380, 300, 130, id) + `<g transform="translate(0 -250)">` + morros(1000, "#0a1222", 60, 33) + chaoTerra(1100, "#0a0908");
    const cruz = (x, b, h, cor = "#1c140c") => `<rect x="${x - 10}" y="${b - h}" width="20" height="${h}" fill="${cor}"/><rect x="${x - h * .32}" y="${b - h * .78}" width="${h * .64}" height="18" fill="${cor}"/>`;
    [[-1300, 1110, 200], [-900, 1130, 240], [-560, 1150, 300], [-380, 1150, 280], [880, 1130, 230], [1240, 1110, 190], [-1500, 1100, 160], [1480, 1100, 150]].forEach(([dx, b, h]) => {
      svg += `<ellipse cx="${CX + dx}" cy="${b + 10}" rx="${h * .6}" ry="26" fill="#17110c"/>` + cruz(CX + dx + (r() - .5) * 30, b, h);
    });
    svg += `<g id="${id}-cova"><ellipse cx="${CX}" cy="1220" rx="360" ry="70" fill="${o.aberta || o.levanta ? "#020101" : "#1a130d"}"/>`
      + (o.aberta || o.levanta ? `<path d="M${CX - 520} 1240 q120 -110 200 -30 q40 -60 110 0 Z M${CX + 300} 1220 q100 -120 230 10 q-60 30 -230 -10 Z" fill="#2a1d12"/>` : "")
      + `</g>` + cruz(CX + 330, 1160, 400, "#2b1d11");
    if (o.levanta) svg += `<clipPath id="${id}-cl"><rect x="0" y="-400" width="${W}" height="1630"/></clipPath><g clip-path="url(#${id}-cl)"><g id="${id}-sobe">${corpoSeco(CX - 20, 1230, .8, id + "-cs")}</g></g>`;
    if (o.aberta) svg += `<g id="${id}-terra">${Array.from({ length: 22 }, (_, i) => `<circle id="${id}-t${i}" cx="${CX - 200 + r() * 400}" cy="${1200}" r="${10 + r() * 18}" fill="#3a2818" opacity="0"/>`).join("")}</g>`;
    svg += `<rect x="0" y="1350" width="${W}" height="${H}" fill="#0a0908"/></g>` + neblina(790, id) + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1}},{scale:${o.ate ?? 1.15},svgOrigin:"${CX} 850",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-neb",{x:-150},{x:150,duration:DUR,ease:"none"},T0);`];
    if (o.aberta) { const r2 = sorteio(77); for (let i = 0; i < 22; i++) { const dx = (r2() - .5) * 900, up = 400 + r2() * 500, d = .5 + r2() * .4, t = (o.cospe ?? .3) + r2() * .25;
      a.push(`tl.fromTo("#${id}-t${i}",{x:0,y:0,opacity:0},{x:${(dx / 2) | 0},y:${-up | 0},opacity:1,duration:${(d / 2).toFixed(2)},ease:"power2.out",immediateRender:false},T0+${t.toFixed(2)});`,
        `tl.to("#${id}-t${i}",{x:${dx | 0},y:${(60 + r2() * 120) | 0},duration:${(d / 2).toFixed(2)},ease:"power2.in"},T0+${(t + d / 2).toFixed(2)});`); }
      a.push(`tl.fromTo("#${id}-cam",{y:-10},{y:10,duration:.05,repeat:9,yoyo:true,ease:"none",immediateRender:false},T0+${o.cospe ?? .3});`); }
    if (o.levanta) a.push(`tl.fromTo("#${id}-sobe",{y:900},{y:0,duration:DUR*.75,ease:"power2.out"},T0);`,
      `tl.fromTo("#${id}-cs-olhos",{opacity:0},{opacity:1,duration:.3,ease:"none",immediateRender:false},T0+DUR*.7);`);
    return { svg, anim: a };
  },
  corpoSeco(id, o = {}) {
    // ele de corpo inteiro na frente da lua, entre os galhos
    const svg = ceu(71, 110) + lua(CX, 560, 340, id) + morros(1350, "#070c18", 60, 41) + chaoTerra(1420)
      + arvoreSeca(CX - 520, 1440, 1300, 13, "#020305") + arvoreSeca(CX + 640, 1440, 1150, 19, "#020305")
      + `<g id="${id}-fig">${corpoSeco(CX, 1470, 1.08, id + "-cs")}</g>` + neblina(1260, id) + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1.35},y:${o.y0 ?? -300}},{scale:${o.ate ?? 1.02},y:0,svgOrigin:"${CX} 900",duration:DUR,ease:"power2.inOut"},T0);`,
      `tl.fromTo("#${id}-cs-bd",{rotation:0},{rotation:2,svgOrigin:"0 -900",duration:1.2,repeat:Math.max(1,Math.floor(DUR/1.2)-1),yoyo:true,ease:"sine.inOut"},T0);`,
      `tl.fromTo("#${id}-cs-olhos",{opacity:.2},{opacity:1,duration:.5,ease:"power2.out"},T0+.4);`,
      `tl.fromTo("#${id}-neb",{x:120},{x:-120,duration:DUR,ease:"none"},T0);`];
    return { svg, anim: a };
  },
  rostoSeco(id, o = {}) {
    // o rosto dele de perto: pele colada no osso, olhos fundos
    const svg = `<rect width="${W}" height="${H}" fill="#050403"/>`
      + `<g id="${id}-rosto"><path d="M${CX} 300 C${CX - 380} 300 ${CX - 400} 700 ${CX - 330} 960 C${CX - 280} 1180 ${CX - 140} 1360 ${CX} 1370 C${CX + 140} 1360 ${CX + 280} 1180 ${CX + 330} 960 C${CX + 400} 700 ${CX + 380} 300 ${CX} 300 Z" fill="${SECO}"/>`
      + `<path d="M${CX - 330} 900 C${CX - 260} 1000 ${CX - 200} 1060 ${CX - 160} 1180 M${CX + 330} 900 C${CX + 260} 1000 ${CX + 200} 1060 ${CX + 160} 1180" stroke="${SECO2}" stroke-width="40" fill="none" stroke-linecap="round"/>`
      + `<ellipse cx="${CX - 140}" cy="720" rx="120" ry="104" fill="#0c0805"/><ellipse cx="${CX + 140}" cy="720" rx="120" ry="104" fill="#0c0805"/>`
      + `<g id="${id}-olhos"><circle cx="${CX - 140}" cy="730" r="14" fill="${COR.ambar}"/><circle cx="${CX + 140}" cy="730" r="14" fill="${COR.ambar}"/><circle cx="${CX - 140}" cy="730" r="70" fill="url(#g-chama)"/><circle cx="${CX + 140}" cy="730" r="70" fill="url(#g-chama)"/></g>`
      + `<path d="M${CX} 820 l-46 120 h92 z" fill="#0c0805"/>`
      + `<rect x="${CX - 170}" y="1060" width="340" height="90" rx="20" fill="#0c0805"/>`
      + Array.from({ length: 11 }, (_, i) => `<rect x="${CX - 160 + i * 30}" y="1064" width="22" height="${i % 2 ? 70 : 80}" rx="5" fill="#cbbf9e"/>`).join("")
      + `<path d="M${CX - 260} 520 l60 60 l-20 60 M${CX + 200} 460 l40 90 l50 20 M${CX - 60} 380 l20 80 M${CX + 260} 1000 l-40 60" stroke="${SECO2}" stroke-width="9" fill="none" stroke-linecap="round"/>`
      + `<path d="M${CX - 380} 600 C${CX - 420} 900 ${CX - 380} 1300 ${CX - 440} 1700 M${CX - 300} 360 C${CX - 380} 700 ${CX - 300} 1100 ${CX - 360} 1600 M${CX + 360} 520 C${CX + 410} 900 ${CX + 360} 1300 ${CX + 420} 1700" stroke="#14100b" stroke-width="16" fill="none" stroke-linecap="round"/></g>`
      + `<rect id="${id}-flash" width="${W}" height="${H}" fill="#fff" opacity="0"/>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.18,svgOrigin:"${CX} 800",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-olhos",{opacity:0},{opacity:1,duration:.6,ease:"power2.out"},T0+.3);`,
      `tl.fromTo("#${id}-rosto",{x:-3},{x:3,duration:.07,repeat:Math.max(1,Math.floor(DUR/.07)-1),yoyo:true,ease:"none"},T0);`];
    if (o.susto != null) a.push(`tl.fromTo("#${id}-flash",{opacity:.8},{opacity:0,duration:.35,ease:"power2.out",immediateRender:false},T0+${o.susto});`,
      `tl.fromTo("#${id}-rosto",{scale:1},{scale:1.2,svgOrigin:"${CX} 850",duration:.25,ease:"expo.out",immediateRender:false},T0+${o.susto});`);
    return { svg, anim: a };
  },
  tropeiro(id, o = {}) {
    // tropeiro descansando encostado no tronco, foguinho do lado; os braços do tronco abraçam (o.bracos)
    const svg = ceu(81, 100)
      + `<rect x="0" y="1200" width="${W}" height="${H}" fill="#0a0806"/>`
      + `<path d="M${CX - 230} 0 C${CX - 190} 400 ${CX - 260} 900 ${CX - 320} 1220 L${CX + 330} 1220 C${CX + 250} 900 ${CX + 200} 400 ${CX + 230} 0 Z" fill="#050404"/>`
      + `<path d="M${CX - 120} 200 C${CX - 100} 500 ${CX - 140} 800 ${CX - 100} 1100 M${CX + 90} 100 C${CX + 120} 400 ${CX + 80} 700 ${CX + 130} 1000" stroke="#0e0b09" stroke-width="18" fill="none"/>`
      + `<g id="${id}-fogo"><circle cx="${CX - 640}" cy="1180" r="460" fill="url(#g-chama)"/><path d="M${CX - 700} 1230 l120 0 l-60 -20 z" fill="#3a2414"/><path id="${id}-ch" d="M${CX - 640} 1080 c-50 60 -50 130 0 130 c50 0 50 -70 0 -130 z" fill="${COR.ambar}"/></g>`
      + `<g id="${id}-ele"><path d="M${CX - 40} 1210 L${CX - 520} 1250 L${CX - 540} 1210 M${CX + 20} 1220 L${CX - 460} 1290" stroke="#2c2117" stroke-width="56" stroke-linecap="round"/>`
      + `<path d="M${CX - 170} 1220 C${CX - 200} 1040 ${CX - 150} 900 ${CX} 880 C${CX + 150} 900 ${CX + 200} 1040 ${CX + 170} 1220 Z" fill="#5b3a22"/>`
      + `<path d="M${CX - 170} 1000 L${CX + 170} 1000" stroke="#3b2414" stroke-width="16"/>`
      + `<ellipse cx="${CX - 30}" cy="800" rx="78" ry="92" fill="${COR.pele2}"/><ellipse cx="${CX - 60}" cy="820" rx="40" ry="60" fill="${COR.pele}" opacity=".7"/>`
      + `<path d="M${CX - 66} 800 q14 8 28 0" stroke="#1a120c" stroke-width="7" fill="none"/>`
      + `<ellipse cx="${CX - 30}" cy="730" rx="230" ry="40" fill="#3a2a18"/><path d="M${CX - 130} 730 C${CX - 120} 610 ${CX + 60} 610 ${CX + 70} 730 Z" fill="#4a3620"/></g>`
      + (o.bracos ? [-1, 1].map((sd) => `<g id="${id}-b${sd > 0 ? 1 : 0}"><path d="M${CX + sd * 210} 760 C${CX + sd * 150} 820 ${CX + sd * 120} 900 ${CX + sd * 60} 960" stroke="#0d0907" stroke-width="40" fill="none" stroke-linecap="round"/>${[-1, 0, 1].map((k) => `<path d="M${CX + sd * 60} 960 l${-sd * (40 + k * 10)} ${30 + k * 26}" stroke="#0d0907" stroke-width="14" stroke-linecap="round"/>`).join("")}</g>`).join("") : "")
      + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1.3}},{scale:${o.ate ?? 1.45},svgOrigin:"${CX - 80} 900",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-ch",{scaleY:1},{scaleY:.78,svgOrigin:"${CX - 640} 1210",duration:.12,repeat:Math.max(1,Math.floor(DUR/.12)-1),yoyo:true,ease:"sine.inOut"},T0);`,
      `tl.fromTo("#${id}-fogo",{opacity:1},{opacity:.75,duration:.23,repeat:Math.max(1,Math.floor(DUR/.23)-1),yoyo:true,ease:"sine.inOut"},T0);`];
    if (o.bracos) [0, 1].forEach((k) => a.push(`tl.fromTo("#${id}-b${k}",{scale:0,opacity:0},{scale:1,opacity:1,svgOrigin:"${CX + (k ? 210 : -210)} 760",duration:DUR*.55,ease:"power2.out"},T0+.2);`),
      `tl.fromTo("#${id}-ele",{x:-4},{x:4,duration:.06,repeat:Math.max(1,Math.floor(DUR/.06)-1),yoyo:true,ease:"none",immediateRender:false},T0+DUR*.5);`);
    return { svg, anim: a };
  },
  pes(id, o = {}) {
    // botas andando na estrada de terra, câmera no chão (o.galho = graveto estalando)
    const r = sorteio(91);
    let svg = ceu(93, 60) + morros(760, "#070c18", 40, 51) + `<rect x="0" y="800" width="${W}" height="${H}" fill="#14100c"/>`
      + Array.from({ length: 40 }, () => `<ellipse cx="${(r() * W) | 0}" cy="${(820 + r() * 1100) | 0}" rx="${(8 + r() * 30) | 0}" ry="${(4 + r() * 10) | 0}" fill="#0b0907"/>`).join("")
      + `<circle cx="${CX + 260}" cy="700" r="520" fill="url(#g-chama)" opacity=".55"/>`;
    const bota = (n, x) => `<g id="${id}-p${n}"><path d="M${x - 50} 0 L${x - 44} 770 L${x + 50} 770 L${x + 56} 0 Z" fill="#1c2231"/><path d="M${x - 56} 760 L${x - 60} 900 L${x + 150} 900 C${x + 160} 860 ${x + 120} 830 ${x + 60} 820 L${x + 56} 760 Z" fill="#2a1a10"/><rect x="${x - 64}" y="890" width="220" height="22" fill="#120b06"/></g>`;
    svg += `<g transform="translate(${CX} 1080) scale(1.7) translate(${-CX} -910)">` + bota(1, CX - 170) + bota(2, CX + 80) + `</g>`;
    if (o.galho) svg += `<g id="${id}-g1"><path d="M${CX + 120} 1120 L${CX + 340} 1090" stroke="#3b2a1a" stroke-width="16" stroke-linecap="round"/></g><g id="${id}-g2"><path d="M${CX + 340} 1090 L${CX + 540} 1110" stroke="#3b2a1a" stroke-width="16" stroke-linecap="round"/></g>`;
    svg += vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.04},{scale:1.12,svgOrigin:"${CX} 900",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-p1",{x:-60,y:0},{x:90,y:-30,duration:.55,repeat:Math.max(1,Math.floor(DUR/.55)-1),yoyo:true,ease:"sine.inOut"},T0);`,
      `tl.fromTo("#${id}-p2",{x:90,y:-30},{x:-60,y:0,duration:.55,repeat:Math.max(1,Math.floor(DUR/.55)-1),yoyo:true,ease:"sine.inOut"},T0);`];
    if (o.galho) a.push(`tl.fromTo("#${id}-g1",{rotation:0},{rotation:-14,svgOrigin:"${CX + 340} 1090",duration:.12,ease:"expo.out",immediateRender:false},T0+${o.galho});`,
      `tl.fromTo("#${id}-g2",{rotation:0},{rotation:14,svgOrigin:"${CX + 340} 1090",duration:.12,ease:"expo.out",immediateRender:false},T0+${o.galho});`);
    return { svg, anim: a };
  },
  mae(id) {
    // a mãe de lenço na cabeça, vela na mão: luz quente (respeito)
    const svg = `<rect width="${W}" height="${H}" fill="#0e0805"/><circle cx="${CX}" cy="1060" r="900" fill="url(#g-chama)" opacity=".8"/>`
      + `<path d="M${CX - 520} ${H} C${CX - 520} 1400 ${CX - 380} 1180 ${CX} 1160 C${CX + 380} 1180 ${CX + 520} 1400 ${CX + 520} ${H} Z" fill="#3a2a3a"/>`
      + `<ellipse cx="${CX}" cy="800" rx="220" ry="270" fill="${COR.pele}"/>`
      + `<path d="M${CX - 280} 820 C${CX - 300} 480 ${CX - 160} 400 ${CX} 400 C${CX + 160} 400 ${CX + 300} 480 ${CX + 280} 820 C${CX + 300} 980 ${CX + 240} 1100 ${CX + 300} 1180 L${CX + 200} 1140 C${CX + 230} 900 ${CX + 200} 640 ${CX} 600 C${CX - 200} 640 ${CX - 230} 900 ${CX - 200} 1140 L${CX - 300} 1180 C${CX - 240} 1100 ${CX - 300} 980 ${CX - 280} 820 Z" fill="#6a3b2a"/>`
      + `<path d="M${CX - 130} 790 q40 26 80 0 M${CX + 50} 790 q40 26 80 0" stroke="#3a2a20" stroke-width="10" fill="none" stroke-linecap="round"/>`
      + `<path d="M${CX - 50} 960 q50 22 100 0" stroke="#5a3a2a" stroke-width="10" fill="none" stroke-linecap="round"/>`
      + `<path d="M${CX - 160} 700 q30 -16 60 0 M${CX + 100} 700 q30 -16 60 0" stroke="#7a5d48" stroke-width="7" fill="none"/>`
      + `<path d="M${CX - 200} 1380 C${CX - 120} 1300 ${CX + 120} 1300 ${CX + 200} 1380 L${CX + 160} 1460 L${CX - 160} 1460 Z" fill="${COR.pele2}"/>`
      + `<rect x="${CX - 26}" y="1180" width="52" height="200" fill="#ece4cf"/><g id="${id}-vela"><circle cx="${CX}" cy="1140" r="200" fill="url(#g-chama)"/><path id="${id}-ch" d="M${CX} 1090 c-26 40 -22 76 0 76 c22 0 26 -36 0 -76 z" fill="${COR.ambar}"/></g>`
      + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.1},{scale:1,svgOrigin:"${CX} 900",duration:DUR,ease:"power1.out"},T0);`,
      `tl.fromTo("#${id}-ch",{scaleY:1},{scaleY:.8,svgOrigin:"${CX} 1166",duration:.15,repeat:Math.max(1,Math.floor(DUR/.15)-1),yoyo:true,ease:"sine.inOut"},T0);`];
    return { svg, anim: a };
  },
  porteira(id, o = {}) {
    // porteira de fazenda à noite, casa acesa lá atrás; ele espera do lado do mourão
    let svg = ceu(101, 130) + lua(CX - 420, 330, 100, id) + morros(940, "#0a1222", 60, 61) + chaoTerra(1000, "#0a0908")
      + casa(CX - 260, 830, .32, [1, 1, 1, 0], id)
      + `<rect x="${CX - 760}" y="760" width="70" height="560" fill="#1c140c"/><rect x="${CX + 160}" y="760" width="70" height="560" fill="#1c140c"/>`
      + [0, 1, 2, 3, 4].map((i) => `<rect x="${CX - 690}" y="${840 + i * 80}" width="850" height="30" fill="#2b1d11"/>`).join("")
      + `<path d="M${CX - 690} 1180 L${CX + 160} 850" stroke="#2b1d11" stroke-width="30"/>`
      + (o.vazia ? "" : `<g id="${id}-ele">${corpoSeco(CX + 300, 1330, .66, id + "-cs")}</g>`)
      + `<rect x="${CX + 610}" y="780" width="60" height="560" fill="#05060a" opacity=".0"/>`
      + neblina(980, id) + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:${o.de ?? 1}},{scale:${o.ate ?? 1.16},svgOrigin:"${CX + 100} 950",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-cs-olhos",{opacity:0},{opacity:1,duration:.4,ease:"power2.out",immediateRender:false},T0+DUR*.5);`,
      `tl.fromTo("#${id}-neb",{x:-120},{x:120,duration:DUR,ease:"none"},T0);`];
    return { svg, anim: a };
  },
  fimSeco(id) {
    const svg = ceu(111, 120) + lua(CX + 120, 560, 260, id) + morros(1300, "#070c18", 50, 71) + chaoTerra(1360)
      + arvoreSeca(CX, 1380, 1150, 23, "#020305") + `<g id="${id}-olhos"><circle cx="${CX - 14}" cy="820" r="7" fill="#ff5a3a"/><circle cx="${CX + 16}" cy="820" r="7" fill="#ff5a3a"/></g>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.1},{scale:1,svgOrigin:"${CX} 900",duration:DUR,ease:"power2.out"},T0);`,
      `tl.fromTo("#${id}-olhos",{opacity:0},{opacity:1,duration:.3,repeat:1,yoyo:true,repeatDelay:1.2,ease:"none",immediateRender:false},T0+.8);`];
    return { svg, anim: a };
  },

  fim(id) {
    const svg = ceu(21, 120) + lua(CX, 560, 260, id)
      + `<path d="M0 1340 L${CX} 1180 L${W} 1340 L${W} ${H} L0 ${H} Z" fill="#0d0705"/>`
      + pisaAgachada(CX, 1188, .62, id + "-pa") + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.1},{scale:1,svgOrigin:"${CX} 900",duration:DUR,ease:"power2.out"},T0);`];
    return { svg, anim: a };
  },
};

// outros arquivos (ex.: personagem.mjs) acrescentam cenas aqui
export function registrar(novas) { Object.assign(cenas, novas); }
export function cena(tipo, id, o) {
  if (!cenas[tipo]) throw new Error("Cena desconhecida: " + tipo);
  return cenas[tipo](id, o);
}
export const tiposDeCena = () => Object.keys(cenas);
