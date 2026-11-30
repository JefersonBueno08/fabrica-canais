// Cenas da Mula sem Cabeça (mesmo estilo: silhueta chapada, lua, névoa, vinheta). Criatura desenhada do zero.
import { W, H, CX, COR, sorteio, registrar } from "./cenas.mjs";

const ceu = (seed = 3, n = 140) => { const r = sorteio(seed); let s = `<rect width="${W}" height="${H}" fill="url(#g-ceu)"/>`; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * W) | 0}" cy="${(r() * 900) | 0}" r="${(1 + r() * 2.6).toFixed(1)}" fill="#cfd8ec" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`; return s; };
const lua = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 3.2}" fill="url(#g-lua)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${COR.lua}"/><circle cx="${x - r * .3}" cy="${y - r * .2}" r="${r * .16}" fill="#d6ccad"/>`;
const morros = (y, cor, amp = 90, seed = 5) => { const r = sorteio(seed); let d = `M0 ${H} L0 ${y}`; for (let x = 0; x <= W; x += 280) d += ` Q${x + 140} ${y - amp * (0.4 + r())} ${x + 280} ${y + (r() - 0.5) * 40}`; return `<path d="${d} L${W} ${H} Z" fill="${cor}"/>`; };
const neblina = (y, id) => `<rect id="${id}-neb" x="-400" y="${y}" width="${W + 800}" height="320" fill="url(#g-neblina)"/>`;
const vinheta = () => `<rect width="${W}" height="${H}" fill="url(#g-vinheta)"/><rect width="${W}" height="${H}" filter="url(#f-grao)" opacity=".7"/>`;
const pisca = (sel, d = 0.12, de = 0.55) => `tl.fromTo("${sel}",{opacity:${de}},{opacity:1,duration:${d},repeat:Math.max(1,Math.floor(DUR/${d})-1),yoyo:true,ease:"sine.inOut"},T0);`;

// a mula: corpo de perfil virado pra direita, sem cabeça, labareda saindo do pescoço
function mulaCorpo(x, y, s, id, cor = "#05060a") {
  const P = (d) => `<path d="${d}" fill="${cor}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">`
    + `<g id="${id}-pernas">`
    + P("M-150 -40 L-170 120 L-140 122 L-120 -30 Z") + P("M-90 -40 L-60 118 L-32 116 L-58 -36 Z")
    + P("M120 -40 L150 116 L178 112 L150 -40 Z") + P("M170 -50 L210 100 L236 92 L196 -54 Z") + `</g>`
    + P("M-200 -170 Q-210 -40 -150 -30 L190 -40 Q240 -60 230 -160 Q200 -230 60 -225 Q-120 -230 -200 -170 Z")
    + `<path id="${id}-rabo" d="M-196 -160 Q-280 -120 -300 -20 Q-270 -90 -230 -110" stroke="${cor}" stroke-width="26" fill="none" stroke-linecap="round"/>`
    + P("M170 -200 L250 -330 L320 -300 L240 -160 Z") // pescoço
    + `<g id="${id}-fogo"><circle cx="300" cy="-340" r="260" fill="url(#g-chama)"/>`
    + `<path id="${id}-lab1" d="M262 -320 Q250 -440 330 -520 Q320 -440 360 -420 Q380 -470 372 -520 Q440 -430 360 -300 Z" fill="${COR.ambar}"/>`
    + `<path id="${id}-lab2" d="M282 -322 Q290 -400 330 -450 Q332 -400 350 -380 Q370 -350 340 -300 Z" fill="#ffe2a0"/>`
    + `<path d="M262 -320 Q250 -440 330 -520" stroke="${COR.brasa}" stroke-width="10" fill="none" opacity=".7"/></g>`
    + `</g>`;
}
function brasas(n, seed, x0, x1, y0, y1, id) { const r = sorteio(seed); let s = `<g id="${id}">`; for (let i = 0; i < n; i++) s += `<circle cx="${(x0 + r() * (x1 - x0)) | 0}" cy="${(y0 + r() * (y1 - y0)) | 0}" r="${(3 + r() * 6).toFixed(1)}" fill="${r() > .5 ? COR.ambar : "#ffd27a"}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`; return s + `</g>`; }

registrar({
  mula(id, o = {}) {
    // estrada/pasto de noite com a mula galopando (o.perto = mais perto; o.lado = "esq" pra vir da esquerda)
    const perto = !!o.perto, s = perto ? 1.5 : 1.0, y = perto ? 1420 : 1240;
    let svg = ceu(o.seed ?? 21, 150) + lua(CX + 380, 330, 105) + morros(1010, "#0a1222", 90, 23) + morros(1090, "#070c18", 60, 29)
      + `<rect y="1120" width="${W}" height="${H - 1120}" fill="#0b0907"/>`
      + `<path d="M${CX - 40} 1120 L${CX - 900} ${H} L${CX + 900} ${H} L${CX + 40} 1120 Z" fill="#16120e"/>`;
    svg += `<g id="${id}-bicho">${mulaCorpo(perto ? CX - 300 : CX - 220, y, s, id)}</g>`;
    svg += brasas(40, 77, CX - 700, CX - 100, y - 60, y + 30, `${id}-rastro`);
    svg += neblina(1020, id) + vinheta();
    const a = [
      `tl.fromTo("#${id}-cam",{scale:${o.de ?? 1}},{scale:${o.ate ?? 1.12},svgOrigin:"${CX} 1200",duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-bicho",{x:${perto ? -60 : -150}},{x:${perto ? 60 : 150},duration:DUR,ease:"none"},T0);`,
      `tl.fromTo("#${id}-bicho",{y:0},{y:-26,duration:.22,repeat:Math.max(1,Math.floor(DUR/.22)-1),yoyo:true,ease:"sine.inOut"},T0);`,
      pisca(`#${id}-lab1`, 0.09, 0.6), pisca(`#${id}-lab2`, 0.07, 0.4), pisca(`#${id}-rastro`, 0.15, 0.3),
      `tl.fromTo("#${id}-neb",{x:-140},{x:140,duration:DUR,ease:"none"},T0);`,
    ];
    return { svg, anim: a };
  },
  igreja(id, o = {}) {
    // igrejinha da vila à noite, sino, janela acesa; o.mula = a mula passando longe no morro
    const bx = CX + (o.x ?? 0), by = 1240;
    let svg = ceu(9, 130) + lua(CX - 420, 320, 100) + morros(1080, "#0a1222", 80, 33) + `<rect y="1240" width="${W}" height="${H - 1240}" fill="#07090f"/>`
      + `<g fill="#0d1424"><rect x="${bx - 260}" y="${by - 420}" width="520" height="420"/><path d="M${bx - 300} ${by - 410} L${bx} ${by - 640} L${bx + 300} ${by - 410} Z"/><rect x="${bx - 90}" y="${by - 900}" width="180" height="300"/><path d="M${bx - 110} ${by - 890} L${bx} ${by - 1010} L${bx + 110} ${by - 890} Z"/></g>`
      + `<rect x="${bx - 10}" y="${by - 1130}" width="20" height="130" fill="#0d1424"/><rect x="${bx - 50}" y="${by - 1100}" width="100" height="18" fill="#0d1424"/>`
      + `<path d="M${bx - 60} ${by} L${bx - 60} ${by - 170} Q${bx} ${by - 240} ${bx + 60} ${by - 170} L${bx + 60} ${by} Z" fill="#04060a"/>`
      + `<g id="${id}-jan"><rect x="${bx - 180}" y="${by - 330}" width="70" height="120" rx="35" fill="${COR.ambar}"/><rect x="${bx + 110}" y="${by - 330}" width="70" height="120" rx="35" fill="${COR.ambar}"/><circle cx="${bx}" cy="${by - 270}" r="420" fill="url(#g-chama)" opacity=".5"/></g>`
      + `<circle id="${id}-sino" cx="${bx}" cy="${by - 760}" r="42" fill="#c9a24a"/>`;
    if (o.mula) svg += `<g id="${id}-bicho">${mulaCorpo(CX - 900, 1010, 0.45, id + "m")}</g>`;
    svg += neblina(1150, id) + vinheta();
    const a = [`tl.fromTo("#${id}-cam",{scale:1},{scale:1.1,svgOrigin:"${bx} ${by - 400}",duration:DUR,ease:"none"},T0);`, pisca(`#${id}-jan`, 0.4, 0.7),
      `tl.fromTo("#${id}-sino",{x:-14},{x:14,duration:.5,repeat:Math.max(1,Math.floor(DUR/.5)-1),yoyo:true,ease:"sine.inOut"},T0);`, `tl.fromTo("#${id}-neb",{x:-140},{x:140,duration:DUR,ease:"none"},T0);`];
    if (o.mula) a.push(`tl.fromTo("#${id}-bicho",{x:0},{x:1600,duration:DUR,ease:"none"},T0);`, pisca(`#${id}m-lab1`, 0.09, 0.6));
    return { svg, anim: a };
  },
  rastro(id, o = {}) {
    // chão de terra de perto: marcas de ferradura com brasa ainda acesa e cheiro de enxofre (fumaça)
    let svg = `<rect width="${W}" height="${H}" fill="#0c0a08"/>` + `<rect y="0" width="${W}" height="700" fill="#06070c"/>`;
    const r = sorteio(5);
    for (let i = 0; i < 7; i++) {
      const x = CX - 900 + i * 300 + (r() - .5) * 60, y = 1000 + (i % 2) * 260;
      svg += `<g transform="translate(${x} ${y}) rotate(${-10 + r() * 20})"><path d="M-70 60 Q-80 -60 0 -70 Q80 -60 70 60 L40 60 Q45 -30 0 -36 Q-45 -30 -40 60 Z" fill="#050403"/><path d="M-60 50 Q-70 -50 0 -60" stroke="${COR.ambar}" stroke-width="6" fill="none" opacity=".8"/></g>`;
    }
    svg += brasas(70, 12, CX - 1000, CX + 1000, 900, 1500, `${id}-br`);
    svg += `<g id="${id}-fum" opacity=".5">${[0, 1, 2, 3].map((i) => `<ellipse cx="${CX - 600 + i * 400}" cy="${880 - i * 40}" rx="260" ry="90" fill="#8a8a7a" opacity=".18"/>`).join("")}</g>` + vinheta();
    return { svg, anim: [`tl.fromTo("#${id}-cam",{scale:1.05},{scale:1.18,svgOrigin:"${CX} 1200",duration:DUR,ease:"none"},T0);`, pisca(`#${id}-br`, 0.2, 0.3), `tl.fromTo("#${id}-fum",{y:0,x:-40},{y:-120,x:60,duration:DUR,ease:"none"},T0);`] };
  },
});
