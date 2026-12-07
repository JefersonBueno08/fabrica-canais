// Biblioteca de objetos desenhados em SVG para as capas (sem IA, sem internet, sem custo). Uso: objetosSvg(["moedas","relogio"], 1280, 720)
// Cada nome vira um objeto grande com contorno grosso, colocado em posições fixas ao redor do personagem (esquerda/direita).
const C = "#111"; // contorno
const moeda = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><circle r="62" fill="#ffc414" stroke="${C}" stroke-width="9"/><circle r="44" fill="none" stroke="#e59a00" stroke-width="7"/><text y="22" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="62" fill="#b36f00" stroke="${C}" stroke-width="2">$</text></g>`;
const nota = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-95" y="-52" width="190" height="104" rx="12" fill="#3fbf5b" stroke="${C}" stroke-width="9"/><rect x="-78" y="-36" width="156" height="72" rx="8" fill="none" stroke="#1f8a3a" stroke-width="5"/><circle r="26" fill="#7be08f" stroke="#1f8a3a" stroke-width="5"/><text y="12" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="34" fill="#1f8a3a">$</text></g>`;
const relogio = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><circle r="88" fill="#fff" stroke="${C}" stroke-width="11"/><circle r="70" fill="none" stroke="#e0392b" stroke-width="6"/><line x1="0" y1="0" x2="0" y2="-52" stroke="${C}" stroke-width="10" stroke-linecap="round"/><line x1="0" y1="0" x2="40" y2="20" stroke="${C}" stroke-width="10" stroke-linecap="round"/><circle r="9" fill="${C}"/><rect x="-14" y="-110" width="28" height="18" rx="4" fill="#ffc414" stroke="${C}" stroke-width="6"/></g>`;
const raio = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><polygon points="20,-110 -52,10 -6,10 -28,110 58,-24 8,-24" fill="#ffe14d" stroke="${C}" stroke-width="9" stroke-linejoin="round"/></g>`;
const lupa = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><circle r="62" fill="#bfe9ff" fill-opacity=".7" stroke="${C}" stroke-width="12"/><line x1="46" y1="46" x2="104" y2="104" stroke="${C}" stroke-width="22" stroke-linecap="round"/><line x1="46" y1="46" x2="104" y2="104" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/></g>`;
const bomba = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><circle r="70" fill="#2a2a33" stroke="${C}" stroke-width="10"/><ellipse cx="-22" cy="-24" rx="16" ry="10" fill="#fff" fill-opacity=".35"/><rect x="-12" y="-96" width="26" height="30" fill="#555" stroke="${C}" stroke-width="7"/><path d="M2,-96 q24,-40 52,-30" fill="none" stroke="${C}" stroke-width="7"/><circle cx="60" cy="-128" r="14" fill="#ff7a1a" stroke="${C}" stroke-width="5"/></g>`;
const coracao = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0,70 C-130,-10 -60,-90 0,-30 C60,-90 130,-10 0,70 Z" fill="#ff3b5c" stroke="${C}" stroke-width="10" stroke-linejoin="round"/><ellipse cx="-34" cy="-34" rx="14" ry="9" fill="#fff" fill-opacity=".5"/></g>`;
const interrogacao = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><text text-anchor="middle" y="60" font-family="Arial Black,Impact,sans-serif" font-size="190" fill="#fff" stroke="${C}" stroke-width="14" paint-order="stroke fill">?</text></g>`;
const seta = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-90,-30 H20 V-70 L100,0 L20,70 V30 H-90 Z" fill="#ff3b3b" stroke="${C}" stroke-width="9" stroke-linejoin="round"/></g>`;
const cadeado = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-40,-20 v-34 a40,40 0 0 1 80,0 v34" fill="none" stroke="${C}" stroke-width="20"/><path d="M-40,-20 v-34 a40,40 0 0 1 80,0 v34" fill="none" stroke="#c8ccd4" stroke-width="9"/><rect x="-66" y="-22" width="132" height="100" rx="16" fill="#ffc414" stroke="${C}" stroke-width="10"/><circle cy="24" r="12" fill="${C}"/></g>`;
const OBJ = { moedas: moeda, notas: nota, relogio, raio, lupa, bomba, coracao, interrogacao, seta, cadeado };
// posições (fração da largura/altura), escala e rotação: alternam esquerda/direita pra emoldurar o personagem central
const SLOTS = [[0.12, 0.56, 1.35, -14], [0.88, 0.5, 1.35, 12], [0.2, 0.2, 1.0, 10], [0.8, 0.82, 1.1, -10], [0.06, 0.86, 0.9, 20], [0.94, 0.18, 0.9, -18]];

export function objetosSvg(lista, w = 1280, h = 720, lado = "ambos") {
  // posições prontas por layout (só nos espaços livres: nada cobre título nem rosto)
  const PRONTOS = { nico: [[0.5, 0.2, 0.85, -12], [0.53, 0.8, 0.9, 12], [0.47, 0.5, 0.7, 6]], lendas: [[0.72, 0.14, 0.75, -12], [0.7, 0.88, 0.75, 10]] };
  const slots = PRONTOS[lado] || (lado === "direita" ? SLOTS.filter((s) => s[0] > 0.5) : SLOTS);
  const nomes = (lista || []).filter((n) => OBJ[n]).slice(0, 6);
  if (!nomes.length) return "";
  const itens = [];
  nomes.forEach((n, i) => {
    const [fx, fy, s, r] = slots[i % slots.length];
    // repete o objeto 2x (grande e pequeno) pra encher o quadro sem cobrir o centro
    itens.push(OBJ[n](Math.round(w * fx), Math.round(h * fy), s * (h / 720), r));
    if (!PRONTOS[lado] && nomes.length <= 3) itens.push(OBJ[n](Math.round(w * (fx > 0.5 ? fx - 0.1 : fx + 0.1)), Math.round(h * (fy > 0.5 ? fy - 0.3 : fy + 0.3)), s * 0.55 * (h / 720), -r));
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="position:absolute;left:0;top:0;right:auto;bottom:auto;width:${w}px;height:${h}px;pointer-events:none;filter:drop-shadow(0 8px 0 rgba(0,0,0,.28))">${itens.join("")}</svg>`;
}
export const NOMES_OBJETOS = Object.keys(OBJ);
