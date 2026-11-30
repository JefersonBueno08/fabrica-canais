// Personagem fixo do canal Lendas do Brasil: o TIÃO (original da casa).
// Rapaz do interior, cabelo bagunçado, camisa xadrez vermelha, calça jeans e sempre com a LANTERNA a querosene.
// É ele quem "vive" as lendas nos vídeos longos ("E se a Pisadeira te visitasse 7 noites?").
// Uso: import "./personagem.mjs" (registra as cenas no motor) e export { tiao } pra usar dentro de outras cenas.
import { registrar, W, H, CX, COR, defs, sorteio, pisaAgachada, corpoSeco } from "./cenas.mjs";

export const TIAO = { pele: "#d6a273", pele2: "#a8774f", cabelo: "#2a1a10", camisa: "#b8322a", xadrez: "#6e1912", calca: "#2c3a5c", sapato: "#1a1410", lampiao: "#c9a227" };

// pés em (0,0), altura ~920 em s=1. pose: "normal" | "assustado" | "determinado" | "sorrindo"
// lanterna: true/false · olhar: -1 (esquerda) .. 1 (direita)
export function tiao(x, y, s = 1, o = {}) {
  const T = TIAO, id = o.id || "ti", pose = o.pose || "normal", ol = (o.olhar ?? 0) * 7;
  const xadrez = Array.from({ length: 6 }, (_, i) => `<path d="M${-95 + i * 38} -560 v300 M-100 ${-540 + i * 50} h200" stroke="${T.xadrez}" stroke-width="7" opacity=".55"/>`).join("");
  const sobr = pose === "assustado" ? `<path d="M-62 -812 q22 -26 46 -6 M16 -818 q24 -20 46 6" stroke="${T.cabelo}" stroke-width="11" fill="none" stroke-linecap="round"/>`
    : pose === "determinado" ? `<path d="M-62 -790 l46 14 M62 -790 l-46 14" stroke="${T.cabelo}" stroke-width="11" stroke-linecap="round"/>`
    : `<path d="M-60 -800 q22 -12 44 0 M16 -800 q22 -12 44 0" stroke="${T.cabelo}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  const olhoR = pose === "assustado" ? 27 : 22, pupR = pose === "assustado" ? 6 : 10;
  const boca = pose === "assustado" ? `<ellipse cx="0" cy="-688" rx="16" ry="24" fill="#3a1410"/>`
    : pose === "sorrindo" ? `<path d="M-30 -700 q30 30 60 0" stroke="#3a1410" stroke-width="9" fill="none" stroke-linecap="round"/>`
    : `<path d="M-22 -694 q22 8 44 0" stroke="#3a1410" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  const suor = pose === "assustado" ? `<path d="M96 -790 q14 26 0 40 q-14 -14 0 -40z" fill="#cfe0f5"/>` : "";
  const lamp = o.lanterna === false ? "" : `<g id="${id}-lamp">
      <circle cx="150" cy="-470" r="230" fill="url(#g-chama)"/>
      <path d="M150 -560 v-26 M128 -586 h44" stroke="#3a2a1a" stroke-width="7" stroke-linecap="round"/>
      <rect x="118" y="-560" width="64" height="16" rx="4" fill="${T.lampiao}"/>
      <path d="M124 -544 q26 -10 52 0 v78 q-26 10 -52 0 z" fill="#f6d68a" opacity=".85"/>
      <path id="${id}-chama" d="M150 -528 c-12 18 -10 34 0 34 c10 0 12 -16 0 -34 z" fill="${COR.ambar}"/>
      <rect x="114" y="-468" width="72" height="20" rx="5" fill="${T.lampiao}"/>
    </g>`;
  return `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="4" rx="120" ry="18" fill="#000" opacity=".35"/>
    <path d="M-60 -270 L-58 -20 L-14 -20 L-6 -250 L6 -250 L14 -20 L58 -20 L60 -270 Z" fill="${T.calca}"/>
    <path d="M-72 -22 h66 v22 h-80 q0 -22 14 -22z M6 -22 h66 q14 0 14 22 h-80z" fill="${T.sapato}"/>
    <path d="M-100 -560 q100 -40 200 0 l-6 300 h-188 z" fill="${T.camisa}"/>${xadrez}
    <path d="M-30 -572 l30 40 l30 -40" fill="#f0e6d6"/>
    <path d="M-100 -548 q-50 90 -40 210" stroke="${T.camisa}" stroke-width="44" fill="none" stroke-linecap="round"/>
    <circle cx="-138" cy="-330" r="24" fill="${T.pele}"/>
    <path d="M100 -548 q46 30 50 70" stroke="${T.camisa}" stroke-width="44" fill="none" stroke-linecap="round"/>
    <circle cx="150" cy="-470" r="22" fill="${T.pele}"/>
    <rect x="-24" y="-610" width="48" height="50" fill="${T.pele2}"/>
    <ellipse cx="-104" cy="-740" rx="18" ry="26" fill="${T.pele2}"/><ellipse cx="104" cy="-740" rx="18" ry="26" fill="${T.pele2}"/>
    <ellipse cx="0" cy="-745" rx="104" ry="118" fill="${T.pele}"/>
    <path d="M-108 -760 q-6 -110 108 -120 q114 10 108 120 q-20 -60 -46 -64 l-10 36 l-22 -46 l-26 40 l-14 -44 l-34 38 l-6 -36 q-40 6 -58 76z" fill="${T.cabelo}"/>
    ${sobr}
    <circle cx="-38" cy="-752" r="${olhoR}" fill="#fbf7ee"/><circle cx="38" cy="-752" r="${olhoR}" fill="#fbf7ee"/>
    <circle cx="${-38 + ol}" cy="-750" r="${pupR}" fill="#1a1210"/><circle cx="${38 + ol}" cy="-750" r="${pupR}" fill="#1a1210"/>
    <path d="M-6 -730 q6 16 12 0" stroke="${T.pele2}" stroke-width="6" fill="none"/>
    ${boca}${suor}
    ${lamp}
  </g></g>`;
}

const ceu = (seed, n = 120) => { const r = sorteio(seed); let s = `<rect width="${W}" height="${H}" fill="url(#g-ceu)"/>`; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * W) | 0}" cy="${(r() * 900) | 0}" r="${(1 + r() * 2.4).toFixed(1)}" fill="#cfd8ec" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`; return s; };
const lua = (x, y, r, fase = 1) => `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="url(#g-lua)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${COR.lua}"/>${fase < 1 ? `<circle cx="${x + r * (2 * fase - 0.2)}" cy="${y - r * 0.1}" r="${r * 1.02}" fill="#0b1324"/>` : ""}`;
const vinheta = () => `<rect width="${W}" height="${H}" fill="url(#g-vinheta)"/><rect width="${W}" height="${H}" filter="url(#f-grao)" opacity=".7"/>`;
const chama = (id, DUR) => `tl.fromTo("#${id}-chama",{scaleY:1,transformOrigin:"50% 100%"},{scaleY:.8,transformOrigin:"50% 100%",duration:.14,repeat:Math.max(1,Math.floor(DUR/.14)-1),yoyo:true,ease:"sine.inOut"},T0);`;
const criatura = (tipo, x, y, s, id) => tipo === "pisadeira" ? pisaAgachada(x, y, s, id + "-cr") : tipo === "corposeco" ? corpoSeco(x, y, s, id + "-cr") : "";

registrar({
  // Tião de pé no campo à noite, com a lanterna. o.pose, o.criatura ("pisadeira"|"corposeco"), o.lado (-1/1 onde a criatura aparece)
  tiaoCampo(id, o = {}) {
    const lado = o.lado ?? 1;
    const svg = ceu(31) + lua(CX + 600 * lado, 380, 120, o.fase ?? 1)
      + `<path d="M0 1180 Q${CX} 1080 ${W} 1180 L${W} ${H} L0 ${H} Z" fill="#070c18"/>`
      + (o.criatura ? `<g id="${id}-cr-g" opacity=".9">${criatura(o.criatura, CX + 760 * lado, 1250, 0.9, id)}</g>` : "")
      + tiao(CX, 1500, 1, { id: id + "-t", pose: o.pose || "normal", olhar: o.criatura ? lado : 0 })
      + `<rect x="-400" y="1250" width="${W + 800}" height="400" fill="url(#g-neblina)"/>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.12,svgOrigin:"${CX} 1100",duration:DUR,ease:"none"},T0);`, chama(id + "-t", "DUR")];
    if (o.criatura) a.push(`tl.fromTo("#${id}-cr-g",{opacity:0},{opacity:.9,duration:1.2,ease:"power2.in",immediateRender:false},T0+DUR*.45);`);
    return { svg, anim: a };
  },
  // Tião sentado na cama, acordado no meio da noite. o.pose
  tiaoQuarto(id, o = {}) {
    const svg = `<rect width="${W}" height="${H}" fill="url(#g-quarto)"/>`
      + `<rect x="${CX + 260}" y="260" width="460" height="520" fill="#0b1631"/>${lua(CX + 490, 470, 90, o.fase ?? 1)}<path d="M${CX + 490} 260 v520 M${CX + 260} 520 h460" stroke="#0e1526" stroke-width="20"/>`
      + `<path d="M${CX + 260} 780 L${CX + 720} 780 L${CX + 300} 1500 L${CX - 500} 1500 Z" fill="url(#g-luz-janela)"/>`
      + `<rect x="0" y="1400" width="${W}" height="600" fill="#070b14"/>`
      + `<rect x="${CX - 740}" y="980" width="50" height="500" fill="#2a1a10"/><rect x="${CX - 720}" y="1060" width="40" height="200" fill="#d5cfbf"/>`
      + tiao(CX - 330, 1560, 0.95, { id: id + "-t", pose: o.pose || "assustado", olhar: 1 })
      + `<path d="M${CX - 700} 1250 q560 -110 1300 -10 v80 h-1300z" fill="#2c3a5c"/><rect x="${CX - 700}" y="1310" width="1300" height="30" fill="#d5cfbf"/><rect x="${CX - 720}" y="1340" width="1340" height="120" fill="#2a1a10"/><rect x="0" y="1460" width="${W}" height="460" fill="#070b14"/>` + vinheta();
    return { svg, anim: [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.15,svgOrigin:"${CX - 300} 900",duration:DUR,ease:"none"},T0);`, chama(id + "-t", "DUR")] };
  },
  // close no rosto do Tião (reação). o.pose
  tiaoRosto(id, o = {}) {
    const svg = `<rect width="${W}" height="${H}" fill="#0a1020"/><circle cx="${CX + 500}" cy="700" r="900" fill="url(#g-chama)" opacity=".5"/>`
      + tiao(CX, 3150, 2.9, { id: id + "-t", pose: o.pose || "assustado", olhar: o.olhar ?? 0, lanterna: false })
      + `<rect width="${W}" height="${H}" fill="#1a2a55" opacity=".18"/>` + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1.04},{scale:1.14,svgOrigin:"${CX} 900",duration:DUR,ease:"none"},T0);`];
    if ((o.pose || "assustado") === "assustado") a.push(`tl.fromTo("#${id}-t",{x:-3},{x:3,duration:.06,repeat:Math.max(1,Math.floor(DUR/.06)-1),yoyo:true,ease:"none"},T0);`);
    return { svg, anim: a };
  },
  // Tião na porta de casa, saindo com a lanterna
  tiaoPorta(id, o = {}) {
    const svg = ceu(44, 90) + lua(CX - 700, 340, 100)
      + `<rect x="0" y="1200" width="${W}" height="720" fill="${COR.chao}"/>`
      + `<rect x="${CX - 900}" y="420" width="1800" height="800" fill="#111b30"/><path d="M${CX - 1000} 430 L${CX} 120 L${CX + 1000} 430 Z" fill="#0c1322"/>`
      + `<rect x="${CX - 220}" y="640" width="440" height="580" fill="${COR.ambar}" opacity=".9"/><circle cx="${CX}" cy="900" r="700" fill="url(#g-chama)"/>`
      + tiao(CX, 1230, 0.85, { id: id + "-t", pose: o.pose || "determinado" })
      + `<path d="M${CX - 220} 1220 L${CX - 600} 1920 L${CX + 600} 1920 L${CX + 220} 1220 Z" fill="${COR.ambar}" opacity=".12"/>` + vinheta();
    return { svg, anim: [`tl.fromTo("#${id}-cam",{scale:1.12},{scale:1,svgOrigin:"${CX} 1000",duration:DUR,ease:"power1.out"},T0);`, chama(id + "-t", "DUR")] };
  },
  // cartão de capítulo: "NOITE 3" (o.n, o.total=7, o.sub)
  cartaoNoite(id, o = {}) {
    const n = o.n ?? 1, total = o.total ?? 7;
    const fases = Array.from({ length: total }, (_, i) => `<g transform="translate(${CX - (total - 1) * 110 + i * 220} 1260)"><circle r="56" fill="${i < n ? COR.lua : "#1c2440"}" opacity="${i < n ? 1 : .8}"/>${i === n - 1 ? `<circle r="80" fill="none" stroke="${COR.brasa}" stroke-width="8"/>` : ""}</g>`).join("");
    const svg = `<rect width="${W}" height="${H}" fill="#04060c"/>${ceu(50 + n, 70)}`
      + `<text id="${id}-tit" x="${CX}" y="980" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="300" fill="${COR.creme}" letter-spacing="12">NOITE ${n}</text>`
      + (o.sub ? `<text x="${CX}" y="1110" text-anchor="middle" font-family="Oswald" font-size="72" fill="${COR.brasa}" letter-spacing="6">${String(o.sub).replace(/[<&>]/g, "")}</text>` : "")
      + fases + vinheta();
    return { svg, anim: [`tl.fromTo("#${id}-tit",{scale:1.25,opacity:0},{scale:1,opacity:1,svgOrigin:"${CX} 900",duration:.6,ease:"expo.out"},T0);`] };
  },
  // capa/thumbnail do longo: Tião apavorado em primeiro plano + criatura atrás (o.criatura)
  tiaoThumb(id, o = {}) {
    const svg = ceu(60, 80) + lua(CX - 300, 640, 420)
      + (o.criatura === "pisadeira" ? pisaAgachada(CX - 300, 1500, 1.6, id + "-cr") : o.criatura === "corposeco" ? corpoSeco(CX - 300, 1650, 1.5, id + "-cr") : "")
      + `<rect x="0" y="1450" width="${W}" height="500" fill="#05070d"/>`
      + tiao(CX + 380, 2400, 2.2, { id: id + "-t", pose: "assustado", olhar: -1 }) + vinheta();
    return { svg, anim: [] };
  },
});
