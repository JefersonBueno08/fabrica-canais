// Elenco e cenarios da "Pensao da Dona Lurdes". Mesma anatomia da padaria (personagens.js), reaproveitavel em qualquer episodio.
function CORPO(p, c, cabeca, extra = ''){
  if(p.roupa) c = { ...c, roupa:p.roupa, roupaS:p.roupa, manga:p.roupa };   // "roupa": "#cor" no personagem
  const resp = Math.sin((p.t || 0) * (c.vel || 3) + (c.fase || 0)) * 3, bE = p.bE || { e:[-175, 20], h:[-140, 170] }, bD = p.bD || { e:[175, 20], h:[140, 170] };
  const br = braco([-112, -116], bE.e, bE.h, { pele:c.pele, manga:c.manga, longa:c.longa, vira:-1, ...bE }) + braco([112, -116], bD.e, bD.h, { pele:c.pele, manga:c.manga, longa:c.longa, vira:1, ...bD });
  return G(p.x || 0, p.y || 0, p.s || 1, p.r || 0, (p.tras || '') + G(0, resp * .4, 1, 0, `<rect x="-42" y="-232" width="84" height="84" fill="${c.som}" stroke="${INK}" stroke-width="9"/>` + chapado('M-138 262L-128 -90Q-122 -156 -46 -164H46Q122 -156 128 -90L138 262Z', c.roupa, c.roupaS, -26) + extra + (p.frente ? '' : br) + G(p.cx || 0, -318 + resp + (p.cy || 0), 1, p.cr || 0, cabeca) + (p.frente ? br : '')));
}
const corado = (p, x, y) => p.cora ? `<g fill="#ff5f7a" opacity="${Math.min(.9, p.cora * .5)}"><ellipse cx="${-x}" cy="${y}" rx="26" ry="15"/><ellipse cx="${x}" cy="${y}" rx="26" ry="15"/></g>` : '';
const suando = p => p.suor ? gota(-104, -18 + p.suor * 60, 1) + gota(98, -50 + p.suor * 70, .8) : '';
const ROSTO2 = (p, c, corS, bs = .9) => G(0, 8, 1, 0, olho(-48, p, { iris:c.iris }) + olho(48, p, { iris:c.iris }) + sobr(-48, 1, p, corS) + sobr(48, -1, p, corS)) + `<path d="M-6 28Q-14 48 8 47" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>` + corado(p, 80, 54) + G(0, 82, p.bocaS || bs, 0, boca(p.boca || 'M')) + suando(p);
const orelhas = (c, rx = 24, ry = 30) => `<ellipse cx="-122" cy="8" rx="${rx}" ry="${ry}" fill="${c.pele}" stroke="${INK}" stroke-width="9"/><ellipse cx="122" cy="8" rx="${rx}" ry="${ry}" fill="${c.som}" stroke="${INK}" stroke-width="9"/>`;

// ---------- DONA LURDES: lenco amarelo, cachos, argolas, avental com coracao ----------
const cLUR = { pele:'#a9683f', som:'#8a5030', iris:'#4a2d18', roupa:'#1fa3a3', roupaS:'#157d80', manga:'#1fa3a3', vel:2.7, fase:1 };
function LURDES(p = {}){
  const pos = [[-128, -40], [-120, -96], [128, -40], [120, -96], [-132, 14], [132, 14]];
  const cachos = pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="38" fill="#2f2430" stroke="${INK}" stroke-width="9"/>`).join('') + pos.map(([x, y]) => `<path d="M${x - 14} ${y - 8}q14 -14 26 0" stroke="#8b7f92" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('');
  const cab = cachos + orelhas(cLUR, 18, 24) + `<circle cx="-126" cy="52" r="17" fill="none" stroke="#ffc21a" stroke-width="8"/><circle cx="126" cy="52" r="17" fill="none" stroke="#ffc21a" stroke-width="8"/>` + chapado(ROSTO, cLUR.pele, cLUR.som, -22, -6)
    + P('M86 -120Q150 -190 176 -150Q160 -110 104 -104Z', '#ffc21a', 8) + P('M84 -132Q100 -210 138 -200Q146 -160 104 -112Z', '#ffc21a', 8)
    + chapado('M-126 -50C-128 -150 -70 -190 0 -190S128 -150 126 -50Q70 -104 0 -104T-126 -50Z', '#ffc21a', '#dd9a10', -14, -5) + `<g fill="#f0512d"><circle cx="-70" cy="-116" r="11"/><circle cx="-24" cy="-150" r="11"/><circle cx="30" cy="-130" r="11"/><circle cx="74" cy="-104" r="11"/></g>`
    + ROSTO2(p, cLUR, '#2f2430', .86) + `<path d="M-92 60q10 12 4 24M92 60q-10 12 -4 24" stroke="${cLUR.som}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return CORPO(p, cLUR, cab, `<path d="M-44 -166Q0 -104 44 -166" fill="${cLUR.som}" stroke="${INK}" stroke-width="9"/>` + chapado('M-96 264L-88 -10Q0 14 88 -10L96 264Z', '#ffe7ef', '#efc3d2', -18) + `<path d="M-84 -10L-70 -156M84 -10L70 -156" stroke="${INK}" stroke-width="24"/><path d="M-84 -14L-71 -150M84 -14L71 -150" stroke="#ffe7ef" stroke-width="10"/><path d="M0 70C-40 34 -26 8 0 30C26 8 40 34 0 70Z" fill="#f0512d" stroke="${INK}" stroke-width="7"/>`);
}
// ---------- SACI: entregador, gorro vermelho; p.bag = mochila, p.queijo = pizza na cabeca ----------
const cSAC = { pele:'#7b4a2e', som:'#5f3621', iris:'#3a1f10', roupa:'#ff8a2b', roupaS:'#d96812', manga:'#ff8a2b', vel:4, fase:2 };
function SACI(p = {}){
  const cab = orelhas(cSAC) + chapado(ROSTO, cSAC.pele, cSAC.som, -22, -6)
    + chapado('M-128 -56C-130 -150 -70 -206 10 -214Q120 -250 176 -150Q186 -116 160 -100Q140 -150 112 -140Q126 -100 126 -56Q0 -112 -128 -56Z', '#e3262e', '#b0141c', -16, -6) + `<path d="M-126 -62Q0 -118 124 -62" stroke="${INK}" stroke-width="38" fill="none" stroke-linecap="round"/><path d="M-126 -62Q0 -118 124 -62" stroke="#ff4d4f" stroke-width="21" fill="none" stroke-linecap="round"/>`
    + (p.queijo ? P('M-70 -190Q-20 -232 60 -206Q110 -180 92 -130Q84 -100 72 -134Q50 -150 40 -110Q30 -86 20 -130Q-20 -150 -34 -120Q-46 -104 -50 -140Q-84 -150 -70 -190Z', '#ffd85c', 8) + `<circle cx="-12" cy="-178" r="17" fill="#8f1d16" stroke="${INK}" stroke-width="6"/><circle cx="52" cy="-168" r="17" fill="#8f1d16" stroke="${INK}" stroke-width="6"/>` : '')
    + ROSTO2(p, cSAC, '#22141f');
  return CORPO({ ...p, tras:(p.tras || '') + (p.bag ? R(-210, -170, 420, 330, '#e3262e', 26, 11) : '') }, cSAC, cab, `<path d="M-42 -166Q0 -112 42 -166" fill="${cSAC.som}" stroke="${INK}" stroke-width="9"/><path d="M-84 -148V250M84 -148V250" stroke="#ffe07a" stroke-width="20"/>` + texto(0, 40, 48, 'JÁ VAI!', '#fff', contorno(10)));
}
// ---------- IARA: cabelo verde-escuro comprido, flor, blusa de escamas ----------
const cIAR = { pele:'#c07f4e', som:'#9c6136', iris:'#1f8f7c', roupa:'#26b39a', roupaS:'#178774', manga:'#26b39a', vel:3, fase:.5 };
function IARA(p = {}){
  const onda = Math.sin((p.t || 0) * 2.2) * 8, cabelo = chapado(`M-30 -184C-190 -190 -176 -30 -190 90Q${-210 + onda} 250 -150 400Q-60 440 0 420Q60 440 150 400Q${210 + onda} 250 190 90C176 -30 190 -190 30 -184Z`, '#17564f', '#0e3d3a', -20, -6);
  const cab = chapado(ROSTO, cIAR.pele, cIAR.som, -22, -6) + P('M-128 30C-150 -110 -80 -176 10 -172C90 -172 150 -110 128 30Q112 -70 40 -114Q-60 -84 -128 30Z', '#17564f', 9) + `<path d="M-96 -70Q-50 -130 14 -138" stroke="#2f8c80" stroke-width="10" fill="none" stroke-linecap="round"/>`
    + G(-104, -104, 1, 0, [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-27" rx="18" ry="25" transform="rotate(${a})" fill="#ff5f9a" stroke="${INK}" stroke-width="6"/>`).join('') + `<circle r="14" fill="#ffd02e" stroke="${INK}" stroke-width="6"/>`)
    + ROSTO2(p, cIAR, '#0e3d3a', .84) + `<path d="M-80 -8l-18 -10M80 -8l18 -10" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  const escamas = [0, 1, 2, 3].map(j => [...Array(5)].map((_, i) => `<path d="M${-104 + i * 40 + (j % 2) * 18} ${0 + j * 60}q16 24 32 0" stroke="#178774" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')).join('');
  return CORPO({ ...p, tras:G((p.cx || 0) * .6, -318, 1, (p.cr || 0) * .4, cabelo) + (p.tras || '') }, cIAR, cab, `<path d="M-46 -166Q0 -96 46 -166" fill="${cIAR.pele}" stroke="${INK}" stroke-width="9"/>` + escamas);
}
// ---------- LOBISOMEM: manso, camisa social e gravata; p.orelha 0..1 = orelha caida, p.abana = ritmo do rabo ----------
const cLOB = { pele:'#8c8198', som:'#6d6379', iris:'#e09a1a', roupa:'#f4f1ff', roupaS:'#cfc9e6', manga:'#f4f1ff', longa:true, vel:2.4, fase:.2 };
function LOBO(p = {}){
  const cai = p.orelha || 0, or = v => G(82 * v, -118, [v, 1], cai * 62, chapado('M-44 34Q-30 -96 34 -128Q74 -40 50 44Z', cLOB.pele, cLOB.som, -8, -2) + P('M-16 20Q-8 -50 28 -78Q46 -24 32 24Z', '#e9a5b4', 6));
  const tufo = v => P(`M${104 * v} -20L${168 * v} 4L${126 * v} 26L${164 * v} 62L${108 * v} 68L${128 * v} 108L${70 * v} 100Z`, cLOB.pele, 9);
  const b = p.boca || 'M', cab = or(-1) + or(1) + tufo(-1) + tufo(1) + chapado('M-126 -20C-128 -150 128 -150 126 -20C126 70 80 136 0 136C-80 136 -126 70 -126 -20Z', cLOB.pele, cLOB.som, -22, -6) + P('M-40 -116L-24 -176L-4 -146L16 -184L30 -116Z', cLOB.som, 8)
    + G(0, -8, 1, 0, olho(-50, p, { iris:cLOB.iris }) + olho(50, p, { iris:cLOB.iris }) + sobr(-50, 1, p, '#463d52', 15) + sobr(50, -1, p, '#463d52', 15))
    + `<ellipse cx="0" cy="72" rx="80" ry="58" fill="#d9d1e2" stroke="${INK}" stroke-width="8"/><path d="M-28 32Q0 18 28 32Q24 58 0 62Q-24 58 -28 32Z" fill="${INK}"/><path d="M-12 36q8 -5 16 -2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>` + G(0, 86, p.bocaS || .8, 0, boca(b)) + (b === 'sorri' || b === 'M' ? `<path d="M-22 92l7 18l8 -15zM22 92l-7 18l-8 -15z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` : '')
    + corado(p, 98, 40) + suando(p);
  const ab = Math.sin((p.t || 0) * (p.abana || 2)) * 24, d = `M100 200Q260 220 ${280 + ab} ${40 - ab}`;
  const rabo = p.semRabo ? '' : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="92" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cLOB.som}" stroke-width="74" stroke-linecap="round"/><path d="M${276 + ab * .8} ${70 - ab}L${280 + ab} ${40 - ab}" stroke="#d9d1e2" stroke-width="60" stroke-linecap="round"/>`;
  return CORPO({ ...p, tras:rabo + (p.tras || '') }, cLOB, cab, P('M-60 -164L0 -108L60 -164L34 -176H-34Z', '#fff', 8) + P('M-24 -120H24L14 -82L40 110L0 160L-40 110L-14 -82Z', '#3d7bff', 9) + `<path d="M-18 -44L20 -64M-30 40L28 10M-34 100L36 66" stroke="#ffc21a" stroke-width="11"/><g fill="${cLOB.roupaS}"><circle cx="70" cy="-40" r="8"/><circle cx="72" cy="60" r="8"/></g>`);
}

// ---------- objetos ----------
const LUA = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 1.35}" fill="#fff3c4" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r * 1.17}" fill="#fff3c4" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff0b8" stroke="${INK}" stroke-width="10"/><g fill="#ecd58c"><circle cx="${x - r * .4}" cy="${y - r * .35}" r="${r * .18}"/><circle cx="${x + r * .42}" cy="${y + r * .3}" r="${r * .22}"/><circle cx="${x - r * .2}" cy="${y + r * .5}" r="${r * .11}"/><circle cx="${x + r * .3}" cy="${y - r * .5}" r="${r * .1}"/></g>`;
const ESTRELAS = t => [...Array(26)].map((_, i) => `<circle cx="${(i * 313) % 1080}" cy="${280 + (i * 197) % 900}" r="${3 + 3 * Math.abs(Math.sin(t * 2 + i))}" fill="#fff"/>`).join('');
const CORACAO = (x, y, s, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" d="M0 24C-40 -4 -22 -30 0 -10C22 -30 40 -4 0 24Z" fill="#ff4f6d" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
const MUSICA = (x, y, s, c) => G(x, y, s, 8, `<path d="M-20 40V-50L44 -66V24" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><ellipse cx="-34" cy="42" rx="25" ry="19" fill="${c}" stroke="${INK}" stroke-width="7"/><ellipse cx="30" cy="26" rx="25" ry="19" fill="${c}" stroke="${INK}" stroke-width="7"/><path d="M-20 40V-50L44 -66V24" fill="none" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`);
const PIZZA = (x, y, s, r) => G(x, y, s, r, R(-250, -250, 500, 500, '#e8c48f', 18, 12) + `<rect x="-220" y="-220" width="440" height="440" rx="10" fill="#d6a968"/>` + P('M-190 60Q-230 -60 -120 -90Q-60 -200 40 -130Q190 -160 170 -20Q230 90 110 120Q60 210 -40 150Q-170 180 -190 60Z', '#ffd85c', 10) + P('M-60 190Q-20 120 60 170L130 250Q40 300 -60 190Z', '#e0a04a', 9) + `<path d="M-160 -150L-110 -100M180 -180l-40 46M190 170l-50 -30" stroke="#6bbf4a" stroke-width="22" stroke-linecap="round"/>` + [[-110, 20], [-30, -70], [60, 30], [120, -60], [-20, 90]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="31" fill="#d3261d" stroke="${INK}" stroke-width="7"/>`).join(''));
const REDEMOINHO = (x, y, s, t) => G(x, y, s, 0, [0, 1, 2, 3, 4, 5, 6].map(i => { const w = 60 + i * 36, yy = 190 - i * 56, o = Math.sin(t * 16 + i * .9) * 24; return `<ellipse cx="${o}" cy="${yy}" rx="${w}" ry="${22 + i * 5}" fill="#cfd6e4" opacity=".85" stroke="${INK}" stroke-width="8"/><path d="M${o - w * .6} ${yy}q${w * .5} 22 ${w * 1.1} 4" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>`; }).join(''));

// ---------- cenarios ----------
function PENSAO(t, ab = [0, 0, 0]){   // sobrado; ab = quanto cada janela abriu
  const quem = [() => SACI({ t, x:0, y:470, s:.66, boca:'sorri', olhar:[.3, .5], sobr:[16, -6], pisca:pisca(t, .2), frente:true, bD:{ e:[190, -80], h:[130, -230 + Math.sin(t * 12) * 24], mao:'aberta', ang:-80 } }), () => IARA({ t, x:0, y:480, s:.64, boca:'sorri', olhar:[-.2, .5], sobr:[14, 4], cora:1, pisca:pisca(t, 1.1) }), () => LOBO({ t, x:0, y:486, s:.64, boca:'sorri', olhar:[-.4, .5], sobr:[16, 8], semRabo:1, pisca:pisca(t, 1.7), frente:true, bE:{ e:[-190, -60], h:[-140, -190 + Math.sin(t * 10) * 20], mao:'aberta', ang:-100 } })];
  const jan = (x, i) => { const k = ab[i], id = 'jan' + i; return G(x, 560, 1, 0, `<clipPath id="${id}"><rect x="-118" y="0" width="236" height="330"/></clipPath>` + R(-118, 0, 236, 330, k > 0 ? '#ffe08a' : '#39445c', 8, 11) + (k > 0 ? `<g clip-path="url(#${id})">${G(0, (1 - clamp(k)) * 300, 1, 0, quem[i]())}</g><rect x="-118" y="0" width="236" height="330" rx="8" fill="none" stroke="${INK}" stroke-width="11"/>` : '')
      + [-1, 1].map(v => G(v * 118, 0, [lerp(1, -.36, clamp(k)), 1], 0, R(v < 0 ? 0 : -118, 0, 118, 330, '#2f9e77', 4, 9) + [0, 1, 2, 3, 4].map(n => `<path d="M${v < 0 ? 20 : -98} ${44 + n * 60}h78" stroke="#1f7557" stroke-width="12" stroke-linecap="round"/>`).join(''))).join('') + R(-140, 326, 280, 34, '#fff3dc', 6, 9)); };
  return `<defs><linearGradient id="ceu2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fa7e0"/><stop offset="1" stop-color="#ffe2a8"/></linearGradient></defs><rect x="-200" y="-300" width="1480" height="2400" fill="url(#ceu2)"/>${[[150, 330, .9], [800, 290, .7]].map(([x, y, s]) => `<path transform="translate(${x + t * 9} ${y}) scale(${s})" d="M-120 30q-10-50 46-50q20-54 76-34q50-14 60 34q60 0 50 50z" fill="#fff" opacity=".85"/>`).join('')}
    ${P('M-60 490L60 350H1020L1140 490Z', '#d9643a', 12)}${[...Array(11)].map((_, i) => `<path d="M${20 + i * 104} 482l${40 - i * 8} -124" stroke="#a84522" stroke-width="9"/>`).join('')}
    ${R(0, 486, 1080, 1150, '#ff9fb2', 0, 12)}${R(-20, 1500, 1120, 136, '#e56f8a', 0, 10)}${jan(190, 0)}${jan(540, 1)}${jan(890, 2)}
    ${R(90, 965, 900, 170, '#fffaf0', 24, 12)}${texto(540, 1036, 54, 'PENSÃO DA', '#d3261d')}${texto(540, 1112, 78, 'DONA LURDES', INK)}
    ${R(400, 1190, 280, 446, '#8a3f24', 120, 12)}${R(440, 1260, 200, 150, '#ffe08a', 16, 9)}<circle cx="640" cy="1450" r="16" fill="#ffc21a" stroke="${INK}" stroke-width="7"/>
    <rect x="-100" y="1630" width="1280" height="110" fill="#d8cbd6" stroke="${INK}" stroke-width="11"/><rect x="-100" y="1740" width="1280" height="300" fill="#57506b" stroke="${INK}" stroke-width="11"/>`;
}
function SALA(t, noite){
  return `<rect x="-200" y="-300" width="1480" height="2400" fill="${noite ? '#5b4a86' : '#ffc9b0'}"/>${[...Array(40)].map((_, i) => `<circle cx="${(i % 8) * 150 + (Math.floor(i / 8) % 2) * 75}" cy="${330 + Math.floor(i / 8) * 140}" r="12" fill="${noite ? '#6d5b9a' : '#ffb394'}"/>`).join('')}
    ${R(640, 400, 360, 400, noite ? '#1d2450' : '#9fe0f5', 14, 12)}${noite ? LUA(820, 530, 84) : `<path d="M646 720q80 -70 170 -30t178 -20v124H646z" fill="#6bbf8a"/>`}<path d="M820 404v392M646 600h348" stroke="${INK}" stroke-width="11"/>${P('M600 380H700Q700 620 620 780H600Z', noite ? '#b0467a' : '#f0628a', 10)}${P('M1040 380H940Q940 620 1020 780H1040Z', noite ? '#b0467a' : '#f0628a', 10)}<path d="M570 380H1070" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M570 380H1070" stroke="#ffc21a" stroke-width="12" stroke-linecap="round"/>
    ${R(90, 430, 210, 170, '#fffaf0', 8, 11)}<path d="M100 590l60 -80l44 50l34 -34l52 64z" fill="#6bbf8a"/>${R(330, 520, 160, 200, '#ffe08a', 8, 11)}${CORACAO(410, 620, 1.6)}
    <rect x="-100" y="1180" width="1280" height="900" fill="${noite ? '#4a3a5f' : '#c97d48'}"/><rect x="-100" y="1160" width="1280" height="36" fill="#8a3f24" stroke="${INK}" stroke-width="9"/>`;
}
function ESCRITORIO(t, noite){
  return `<rect x="-200" y="-200" width="1480" height="2300" fill="${noite ? '#34406e' : '#cfe3ee'}"/>${R(120, 380, 840, 560, noite ? '#141a3d' : '#9fe0f5', 10, 13)}${noite ? LUA(760, 600, 120) : `<path d="M126 934V760h120v-80h130v120h140V640h130v170h150V720h158v214z" fill="#8db8cf"/><circle cx="800" cy="500" r="54" fill="#ffd02e"/>`}<path d="M400 384v552M680 384v552" stroke="${INK}" stroke-width="12"/><rect x="-100" y="1180" width="1280" height="900" fill="${noite ? '#262f55' : '#a9b9c9'}"/>`;
}
