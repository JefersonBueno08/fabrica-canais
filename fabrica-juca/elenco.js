// Canal "Vai Que, Juca": elenco e objetos em 1920x1080. Usa as pecas de personagens.js, elenco-pensao.js e cenarios.js (fabrica-serie/motor).
// Pessoa: x,y = onde os pes tocam o chao; s = tamanho; kid 0..1 = crianca; vira -1 = espelhada.
const POSE = {
  solto:{ bE:{ e:[-182, 20], h:[-158, 176] }, bD:{ e:[182, 20], h:[158, 176] } },
  cintura:{ bE:{ e:[-236, 10], h:[-118, 120] }, bD:{ e:[236, 10], h:[118, 120] } },
  alto:{ bE:{ e:[-220, -190], h:[-190, -400], mao:'aberta', ang:-100 }, bD:{ e:[220, -190], h:[190, -400], mao:'aberta', ang:-80 } },
  susto:{ bE:{ e:[-230, -20], h:[-170, -190], mao:'aberta', ang:-110 }, bD:{ e:[230, -20], h:[170, -190], mao:'aberta', ang:-70 } },
  aponta:{ bE:{ e:[-182, 20], h:[-158, 176] }, bD:{ e:[230, -70], h:[330, -130], mao:'aponta', ang:-10 } },
  toca:{ bE:{ e:[-182, 20], h:[-158, 176] }, bD:{ e:[236, -60], h:[280, -250], mao:'aberta', ang:-80 } },
  baixa:{ bE:{ e:[-182, 20], h:[-158, 176] }, bD:{ e:[200, 60], h:[290, 150], mao:'aponta', ang:60 } },
  segura:{ bE:{ e:[-200, 60], h:[-70, 70] }, bD:{ e:[200, 60], h:[70, 70] } },
  oferece:{ bE:{ e:[-182, 20], h:[-158, 176] }, bD:{ e:[220, 30], h:[310, -20], mao:'aberta', ang:-40 } },
  costas:{ bE:{ e:[-210, 40], h:[-100, 150] }, bD:{ e:[210, 40], h:[100, 150] } },
  empurra:{ bE:{ e:[-190, -70], h:[-290, -110], mao:'aberta', ang:-150 }, bD:{ e:[-20, 20], h:[-286, 10], mao:'aberta', ang:-150 } },
  frente:{ bE:{ e:[-220, -20], h:[-130, -70], mao:'aberta', ang:-95 }, bD:{ e:[220, -20], h:[130, -70], mao:'aberta', ang:-85 } },
  abraca:{ bE:{ e:[-240, -60], h:[-330, -120], mao:'aberta', ang:-140 }, bD:{ e:[240, -60], h:[330, -120], mao:'aberta', ang:-40 } },
  cafe:{ bE:{ e:[-190, 40], h:[-140, 150] }, bD:{ e:[214, 10], h:[120, -60] } },
};
const correr = f => ({ bE:{ e:[-190, -10 + Math.sin(f) * 40], h:[-190 + Math.sin(f) * 60, 60 - Math.sin(f) * 170] }, bD:{ e:[190, -10 - Math.sin(f) * 40], h:[190 + Math.sin(f) * 60, 60 + Math.sin(f) * 170] } });

const PE = {   // pe apoiado em (0,0)
  chinelo:c => P('M-52 -14q0 -50 52 -50q40 4 66 50z', c.pele, 9) + `<rect x="-66" y="-18" width="150" height="26" rx="13" fill="#2fb6ff" stroke="${INK}" stroke-width="9"/><path d="M-30 -20Q8 -78 44 -20" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M-30 -20Q8 -78 44 -20" fill="none" stroke="#ffc21a" stroke-width="10" stroke-linecap="round"/>`,
  descalco:c => P('M-50 4q-4 -62 48 -62q44 4 72 44q8 18 -14 18z', c.pele, 9) + `<path d="M50 -10l10 12M34 -12l6 14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  tenis:c => P('M-54 4q0 -62 54 -62t66 62z', c.tenis || '#f0512d', 10) + `<path d="M-50 -4H62" stroke="#fff" stroke-width="10"/>`,
  pantufa:() => P('M-62 6q-14 -74 56 -76q66 -2 82 52q4 24 -14 24z', '#ff8fc0', 10) + `<path d="M-44 -50q12 -14 24 0t24 0t24 0" stroke="#ffd0e6" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="44" cy="-30" r="6" fill="${INK}"/><circle cx="64" cy="-24" r="6" fill="${INK}"/>`,
};
let TOPOS = [];   // topo da cabeca de quem esta em cena: a camera Z usa para nao cortar ninguem
function PESSOAJ(c, cab, extra, p){
  const kid = p.kid || 0, L = lerp(300, 130, kid), hs = lerp(1, 1.32, kid), chao = p.sentado === 2 ? 270 : 236 + L, f = p.fase || 0, amp = p.corre ? 130 : p.anda ? 54 : 0;
  const sobe = p.corre ? -Math.abs(Math.sin(f)) * 46 : p.anda ? -Math.abs(Math.sin(f)) * 10 : 0, larg = c.calcaLonga ? 61 : 61;
  if(!p.semSombra && !p.livre) TOPOS.push([p.x || 0, (p.y || 0) - (p.s || .78) * (chao + 218 + 270 * hs)]);
  const perna = (x, k) => {
    const fx = x + Math.sin(f + k) * amp, fy = chao - Math.max(0, Math.cos(f + k)) * (p.corre ? 110 : p.anda ? 34 : 0), kx = (x + fx) / 2 + (p.corre ? 40 : 8), ky = (236 + fy) / 2 - 10;
    const d = `M${x} 220Q${kx} ${ky} ${fx} ${fy - 40}`, m = `M${x} 220L${lerp(x, kx, .62)} ${lerp(220, ky, .62)}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${larg + 19}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.calcaLonga ? c.calca : c.pele}" stroke-width="${larg}" stroke-linecap="round"/>`
      + (c.calcaLonga ? '' : `<path d="${m}" stroke="${INK}" stroke-width="112" stroke-linecap="round"/><path d="${m}" stroke="${c.calca}" stroke-width="94" stroke-linecap="round"/>`)
      + G(fx, fy, 1.08, p.corre ? -Math.sin(f + k) * 22 : 0, PE[p.pe || c.pe || 'tenis'](c));
  };
  // sentado: 1 = na cadeira (joelho dobrado, pe no chao), 2 = no chao (pernas abertas pra frente)
  const coxa = p.sentado === 2 ? 'M-50 226L-150 236M50 226L150 236' : `M-56 240Q-92 270 -92 ${lerp(330, 280, kid)}M56 240Q92 270 92 ${lerp(330, 280, kid)}`, can = p.sentado === 2 ? 'M-150 236L-214 244M150 236L214 244' : `M-92 ${lerp(330, 280, kid)}V${chao - 40}M92 ${lerp(330, 280, kid)}V${chao - 40}`;
  const risco = (d, cor, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 18}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`, tp = PE[p.pe || c.pe || 'tenis'](c);
  const sentada = !p.sentado ? '' : risco(can, c.calcaLonga ? c.calca : c.pele, 60) + (p.sentado === 2 ? G(-236, 262, [-1, 1], -50, tp) + G(236, 262, 1, -50, tp) : G(-92, chao, [-1, 1], 0, tp) + G(92, chao, 1, 0, tp)) + risco(coxa, c.calca, 84);
  const po = p.corre && !p.pose ? correr(f) : POSE[p.pose || 'solto'], cfg = { frente:true, ...po, ...p, x:0, y:0, s:1, r:p.r || 0 };
  const obj = (p.mao ? G(cfg.bD.h[0], cfg.bD.h[1], 1, 0, p.mao) : '') + (p.maoE ? G(cfg.bE.h[0], cfg.bE.h[1], 1, 0, p.maoE) : '');
  return G(p.x || 0, p.y || 0, [(p.s || .78) * (p.vira || 1), p.s || .78], p.tomba || 0, (p.semSombra ? '' : `<ellipse cx="0" cy="6" rx="170" ry="20" fill="#140a24" opacity=".3"/>`)
    + G(0, -chao + sobe + (p.pulo || 0), 1, 0, (p.atras || '') + (p.sentado ? '' : perna(-60, 0) + perna(60, Math.PI)) + CORPO(cfg, c, G(0, 100 * (1 - hs), hs, 0, cab), extra)
      + sentada + obj));
}
const gola = (c, corJ) => `<path d="M-44 -166Q0 -112 44 -166" fill="${corJ || c.som}" stroke="${INK}" stroke-width="9"/>`;
const cJUCA = { pele:'#b87345', som:'#955833', iris:'#3a1f10', roupa:'#14b8a6', roupaS:'#0d8f82', manga:'#14b8a6', calca:'#34407c', pe:'chinelo', vel:3 };
function JUCA(p = {}){
  const bone = P('M-60 -112C-90 -170 -30 -196 -14 -160C0 -206 66 -190 52 -118Z', '#22141f', 6) + chapado('M-126 -44C-134 -150 -76 -200 0 -200S134 -150 126 -44Q92 -96 40 -104Q0 -60 -40 -104Q-92 -96 -126 -44Z', '#e8363d', '#b51f2b', -18, -6)
    + P('M112 -86Q190 -92 196 -52Q160 -34 118 -44Z', '#b51f2b', 9) + P('M-46 -104Q0 -56 46 -104Q30 -128 0 -128T-46 -104Z', '#22141f', 5);
  const lag = p.choro ? `<path d="M-60 34V${34 + 60 * p.choro}M60 34V${34 + 60 * p.choro}" stroke="#8fdcff" stroke-width="13" stroke-linecap="round"/>` : '';
  return PESSOAJ(cJUCA, orelhas(cJUCA) + chapado(ROSTO, cJUCA.pele, cJUCA.som, -22, -6) + bone + ROSTO2(p, cJUCA, '#22141f', .95) + lag + `<g transform="rotate(-12 0 36)"><rect x="-34" y="20" width="68" height="28" rx="13" fill="#ffd9b0" stroke="${INK}" stroke-width="6"/></g>`,
    gola(cJUCA) + '<path d="M-132 60H132" stroke="#fff" stroke-width="26"/><path d="M-133 92H133" stroke="#ffc21a" stroke-width="14"/>', p);
}
// VOJ DALVA: coque, oculos, vestido florido; novo = onze anos antes, cabelo escuro
const cVO = { pele:'#a9683f', som:'#8a5030', iris:'#4a2d18', roupa:'#8a5bd6', roupaS:'#6a3fb3', manga:'#8a5bd6', calca:'#8a5bd6', pe:'tenis', tenis:'#f3e3c2', vel:2 };
function VOJ(p = {}){
  const corJ = p.novo ? '#5a4658' : '#e7e3ee', so = p.novo ? '#3f2f44' : '#bdb6cd';
  const brinco = x => `<circle cx="${x}" cy="46" r="11" fill="#ffc21a" stroke="${INK}" stroke-width="5"/>`;
  const cab = `<circle cx="0" cy="-196" r="54" fill="${so}" stroke="${INK}" stroke-width="9"/><path d="M-26 -206q26 -22 52 0" stroke="${corJ}" stroke-width="9" fill="none"/>` + orelhas(cVO, 18, 24) + brinco(-124) + brinco(124) + chapado(ROSTO, cVO.pele, cVO.som, -22, -6)
    + chapado('M-128 -24C-142 -150 -70 -184 0 -184S142 -150 128 -24Q104 -108 0 -112Q-104 -108 -128 -24Z', corJ, so, -14, -6) + ROSTO2(p, cVO, so, .86)
    + `<g fill="#cfefff" fill-opacity=".22" stroke="${INK}" stroke-width="8"><circle cx="-50" cy="8" r="46"/><circle cx="50" cy="8" r="46"/><path d="M-5 4h10M-96 2l-22 -6M96 2l22 -6" fill="none"/></g><path d="M-88 66q10 10 4 22M88 66q-10 10 -4 22" stroke="${cVO.som}" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + (p.choro ? `<path d="M-58 48V${48 + 46 * p.choro}" stroke="#8fdcff" stroke-width="12" stroke-linecap="round"/>` : '');
  const flor = (x, y) => G(x, y, .55, x, [0, 72, 144, 216, 288].map(a => `<ellipse cy="-20" rx="13" ry="18" transform="rotate(${a})" fill="#ffd0e6"/>`).join('') + '<circle r="11" fill="#ffc21a"/>');
  return PESSOAJ(cVO, cab, `<path d="M-138 246L-176 420H176L138 246Z" fill="${cVO.roupaS}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>` + [[-80, -40], [10, 20], [84, -20], [-50, 110], [60, 150], [-100, 210], [0, 220], [-70, 340], [90, 330], [10, 370]].map(([a, b]) => flor(a, b)).join('')
    + P('M-50 -166Q0 -100 50 -166Q84 -150 92 -110Q0 -40 -92 -110Q-84 -150 -50 -166Z', '#fff3dc', 8), p);
}
// CAIO: rival da camisa 10; p.gesso = braco engessado
const cCAI = { pele:'#e8b78c', som:'#c8925f', iris:'#2f6b3a', roupa:'#ff8a2b', roupaS:'#d96812', manga:'#ff8a2b', calca:'#fff3dc', pe:'tenis', tenis:'#3d7bff', vel:3.4, fase:2 };
function CAIO(p = {}){
  const cab = orelhas(cCAI) + chapado(ROSTO, cCAI.pele, cCAI.som, -22, -6) + chapado('M-126 -30C-150 -120 -120 -170 -84 -164L-80 -206L-40 -180L-14 -226L14 -184L54 -218L66 -174L106 -186C146 -140 142 -90 126 -30Q110 -96 70 -100L30 -78L0 -104L-40 -80L-76 -102Q-112 -80 -126 -30Z', '#7a4a22', '#5a3416', -14, -6) + ROSTO2(p, cCAI, '#5a3416', .95);
  const ge = `<path d="M-72 -60L100 -90" stroke="#f4f1ff" stroke-width="24"/><path d="M-136 -26Q-110 32 -14 10" fill="none" stroke="${INK}" stroke-width="84" stroke-linecap="round"/><path d="M-136 -26Q-110 32 -14 10" fill="none" stroke="#fffaf0" stroke-width="66" stroke-linecap="round"/><path d="M-100 -10l14 34M-64 -2l8 34" stroke="#d9d3e6" stroke-width="7"/>`;
  const q = p.gesso ? { ...p, bE:{ e:[-196, 60], h:[-40, 60] }, bD:POSE[p.pose || 'solto'].bD, maoE:ge } : p;
  return PESSOAJ(cCAI, cab, gola(cCAI) + texto(0, 130, 190, '10', '#fff', contorno(12)), q);
}
// PROFESSOR NILTON: bone verde, bigode, apito
const cNIL = { pele:'#d79a6b', som:'#b5784a', iris:'#3a2a1a', roupa:'#f4d03a', roupaS:'#d1a916', manga:'#f4d03a', calca:'#2c6e49', calcaLonga:true, pe:'tenis', tenis:'#fffaf0', vel:2.6, fase:1 };
const BONEV = chapado('M-130 -50C-134 -160 -70 -204 0 -204S134 -160 130 -50Q0 -100 -130 -50Z', '#2c9a5c', '#1f7444', -16, -6) + P('M-120 -62Q0 -124 120 -62Q150 -30 120 -26Q0 -78 -120 -26Q-150 -30 -120 -62Z', '#1f7444', 9);
function NILTON(p = {}){
  const careca = `<path d="M-60 -104q20 -20 44 -10M30 -118q20 -2 34 12" stroke="${cNIL.som}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-120 -10q-12 -40 2 -64M120 -10q12 -40 -2 -64" stroke="#4a3a2a" stroke-width="22" stroke-linecap="round" fill="none"/>`;
  return PESSOAJ(cNIL, orelhas(cNIL) + chapado(ROSTO, cNIL.pele, cNIL.som, -22, -6) + (p.semBone ? careca : BONEV) + ROSTO2(p, cNIL, '#4a3a2a', .8) + P('M0 52Q-30 34 -70 64Q-50 86 0 72Q50 86 70 64Q30 34 0 52Z', '#4a3a2a', 7),
    gola(cNIL, '#fff') + `<path d="M-50 -150Q0 60 50 -150" fill="none" stroke="#d3261d" stroke-width="10"/>` + R(-22, -54, 54, 34, '#c9d2e0', 14, 7), p);
}
// figurante adulto
const ROUPAS = [{ pele:'#e8b78c', som:'#c8925f', roupa:'#ff5f8f', roupaS:'#d43d6d', calca:'#34407c', cab:'#5a2f1a' }, { pele:'#8a5536', som:'#6b3f26', roupa:'#3d9be0', roupaS:'#2877b5', calca:'#5a4a3a', cab:'#22141f' }, { pele:'#d79a6b', som:'#b5784a', roupa:'#fffaf0', roupaS:'#d8d0e4', calca:'#7c8aa8', cab:'#7a4a22' }, { pele:'#b87345', som:'#955833', roupa:'#b93518', roupaS:'#8c230d', calca:'#34407c', cab:'#22141f' }];
function GENTE(i, p = {}){
  const c = { iris:'#3a2a1a', calcaLonga:true, vel:3, fase:i, ...ROUPAS[i % 4] }, longo = i % 2 === 0; c.manga = c.roupa;
  const cab = (longo ? P('M0 -186C-170 -190 -160 -20 -158 120H158C160 -20 170 -190 0 -186Z', c.cab, 9) : '') + orelhas(c) + chapado(ROSTO, c.pele, c.som, -22, -6)
    + P(longo ? 'M-124 0C-140 -110 -80 -170 0 -168C80 -170 140 -110 124 0Q104 -84 20 -116Q-70 -90 -124 0Z' : 'M-126 -20C-140 -150 -70 -186 10 -180C100 -180 142 -130 126 -20Q110 -92 60 -104Q-30 -84 -92 -100Q-114 -70 -126 -20Z', p.touca || c.cab, 9) + ROSTO2(p, c, c.cab, .88);
  return PESSOAJ(c, cab, gola(c) + (p.extra || ''), p);
}
// BOLACHA, o cachorro caramelo; g 0..1 = gordura
const olhinho = (x, y, r, t) => pisca(t) > .5 ? `<path d="M${x - r} ${y}q${r} ${r} ${r * 2} 0" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .35}" fill="#fff"/>`;
function BOLACHA(p = {}){
  const g = p.g || 0, t = p.t || 0, d = p.dorme, r = Math.sin(t * (d ? 1.6 : 9)) * (d ? 4 : 18), w = lerp(96, 170, g), h = lerp(62, 128, g), y = d ? -h : -lerp(86, 120, g) - (h - 62) * .5;
  const perna = x => `<path d="M${x} ${y + h * .5}V-8" stroke="${INK}" stroke-width="42" stroke-linecap="round"/><path d="M${x} ${y + h * .5}V-8" stroke="#d9924a" stroke-width="25" stroke-linecap="round"/>`, rabo = `M${-w * .9} ${y}Q${-w - 60} ${y - 30} ${-w - 40 + r} ${y - 90}`;
  return G(p.x || 0, p.y || 0, [(p.s || 1) * (p.vira || 1), p.s || 1], 0, `<ellipse cy="4" rx="${w * 1.1}" ry="14" fill="#140a24" opacity=".28"/><path d="${rabo}" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="${rabo}" fill="none" stroke="#e6a55c" stroke-width="22" stroke-linecap="round"/>`
    + (d ? '' : perna(-w * .6) + perna(-w * .3) + perna(w * .35) + perna(w * .65)) + `<ellipse cx="0" cy="${y}" rx="${w}" ry="${h + (d ? r : 0)}" fill="#e6a55c" stroke="${INK}" stroke-width="10"/><ellipse cx="10" cy="${y + h * .42}" rx="${w * .62}" ry="${h * .42}" fill="#ffe3b5"/>`
    + G(w * .78, d ? -70 : y - h * .6 - 20, 1, d ? 14 : Math.sin(t * 2) * 4, P('M-60 -40Q-104 -20 -92 46Q-60 40 -44 -4Z', '#b8733a', 9) + chapado('M-66 0C-70 -76 60 -84 74 -14C120 -8 124 46 80 52C40 66 -60 70 -66 0Z', '#e6a55c', '#c7853f', -8, -8, 10) + `<ellipse cx="104" cy="4" rx="18" ry="14" fill="${INK}"/>`
      + (d ? `<path d="M0 -14q14 12 28 0" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>` : olhinho(18, -18, 13, t)) + `<path d="M50 34q20 14 38 2" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>` + (p.lingua ? P('M60 38q0 40 18 40t14 -40z', '#ff7f96', 6) : '') + P('M44 -54Q84 -74 84 -14Q66 -10 52 -28Z', '#b8733a', 8))
    + (d ? ['z', 'Z'].map((z, i) => texto(w + 80 + i * 44, -190 - i * 50 - (t * 26 + i * 20) % 40, 50 + i * 26, z, '#fff', contorno(9))).join('') : ''));
}
// figurinha de multidao; m: olha, ri, grita, susto, medo
const PELES = [['#e8b78c', '#5a2f1a'], ['#8a5536', '#22141f'], ['#d79a6b', '#7a4a22'], ['#b87345', '#22141f'], ['#f3cda4', '#c98a2a']], BLUSAS = ['#ff5f8f', '#3d9be0', '#ffc21a', '#36b87b', '#f0512d', '#b678e0', '#2ec4b6'];
const MBOCA = { olha:'<path d="M-9 20q9 5 18 0" fill="none" stroke="#22141f" stroke-width="5" stroke-linecap="round"/>', ri:'<path d="M-17 12Q0 16 17 12Q14 34 0 34T-17 12Z" fill="#6b1f2e" stroke="#22141f" stroke-width="5"/>', grita:'<path d="M-17 10Q0 4 17 10Q16 38 0 38T-17 10Z" fill="#6b1f2e" stroke="#22141f" stroke-width="5"/>', susto:'<ellipse cy="22" rx="9" ry="12" fill="#6b1f2e" stroke="#22141f" stroke-width="5"/>', medo:'<ellipse cy="22" rx="11" ry="14" fill="#6b1f2e" stroke="#22141f" stroke-width="5"/>' };
function MINI(i, x, y, s, t, m = 'olha'){
  const [pe, ca] = PELES[(i * 7 + 3) % 5], b = BLUSAS[(i * 5 + 1) % 7], v = m === 'grita' ? Math.abs(Math.sin(t * 7 + i * 1.7)) * 24 : m === 'ri' ? Math.abs(Math.sin(t * 9 + i)) * 8 : m === 'medo' ? Math.sin(t * 40 + i) * 3 : 0, ol = m === 'susto' || m === 'medo' ? 8 : 6;
  const br = `M-44 70L-62 ${-10 - v}M44 70L62 ${-10 - v}`;
  return G(x, y - v, s, 0, (m === 'grita' || m === 'medo' ? `<path d="${br}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${br}" stroke="${pe}" stroke-width="17" stroke-linecap="round"/>` : '') + `<path d="M-54 150V86Q-54 52 0 52T54 86V150Z" fill="${b}" stroke="${INK}" stroke-width="7"/>`
    + (i % 3 === 0 ? `<path d="M-50 40V-10Q-50 -56 0 -56T50 -10V40Z" fill="${ca}" stroke="${INK}" stroke-width="7"/>` : '') + `<circle r="43" fill="${pe}" stroke="${INK}" stroke-width="7"/><path d="M-42 -10Q-40 -50 0 -50T42 -10Q10 -32 -42 -10Z" fill="${ca}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="-15" cy="-2" r="${ol}" fill="${INK}"/><circle cx="15" cy="-2" r="${ol}" fill="${INK}"/>` + MBOCA[m]);
}
const TURMA = (x, y, col, lin, dx, dy, s, t, m, k0 = 0) => [...Array(lin)].map((_, j) => [...Array(col)].map((_, i) => MINI(k0 + j * 13 + i, x + i * dx + (j % 2) * dx / 2, y + j * dy, s, t, m)).join('')).join('');

// ---------- objetos ----------
const SOLA = 'M-92 250C-118 190 -84 90 -104 -20C-128 -150 -96 -262 4 -270C104 -274 134 -160 116 -40C100 70 122 190 88 252C56 300 -62 304 -92 250Z';
const CHINELO = (x, y, s, r) => G(x, y, s, r, `<path d="${SOLA}" transform="translate(-30 20)" fill="#0f5fa8" stroke="${INK}" stroke-width="16"/><path d="${SOLA}" fill="#fff" stroke="${INK}" stroke-width="16"/><path d="${SOLA}" transform="translate(1 2) scale(.86)" fill="#2fb6ff"/>`
  + [-60, -20, 20, 60].map(k => `<path d="M${k - 14} 200l28 0M${k - 14} 160l28 0M${k - 14} 120l28 0" stroke="#1677c9" stroke-width="10" stroke-linecap="round"/>`).join('')
  + [[INK, 60], ['#ffc21a', 36]].map(([c, w]) => `<path d="M6 -176C-30 -130 -84 -80 -106 30M6 -176C50 -130 96 -80 108 30" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('') + `<circle cx="6" cy="-182" r="26" fill="#ffc21a" stroke="${INK}" stroke-width="11"/><path d="M-20 -128C-44 -100 -70 -60 -80 -14" stroke="#fff1a8" stroke-width="9" fill="none" stroke-linecap="round"/>`);
const PAR = (x, y, s, r = 0) => CHINELO(x - 130 * s, y, s, r - 8) + CHINELO(x + 130 * s, y, [-s, s], r + 8);
const CHINELO_LADO = (x, y, s = 1, r = 0) => G(x, y, s, r, `<rect x="-120" y="-34" width="240" height="42" rx="20" fill="#2fb6ff" stroke="${INK}" stroke-width="12"/><path d="M-100 -6H100" stroke="#1677c9" stroke-width="10" stroke-linecap="round"/><path d="M-40 -34Q20 -120 76 -34" fill="none" stroke="${INK}" stroke-width="32" stroke-linecap="round"/><path d="M-40 -34Q20 -120 76 -34" fill="none" stroke="#ffc21a" stroke-width="15" stroke-linecap="round"/>`);
const OVO = (x, y, s = 1, r = 0) => G(x, y, s, r, chapado('M0 -62C38 -62 54 -10 50 18C44 52 -44 52 -50 18C-54 -10 -38 -62 0 -62Z', '#fffaf0', '#e6d8c2', -8, -6, 8) + '<path d="M-22 -24q4 -16 16 -20" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>');
const OVO_QUEBRADO = (x, y, s = 1) => G(x, y, s, 0, P('M-100 10Q-120 -24 -60 -24Q-20 -50 30 -28Q110 -34 100 6Q70 34 0 26Q-70 36 -100 10Z', '#fffaf0', 8) + `<ellipse cx="4" cy="-8" rx="40" ry="20" fill="#ffc21a" stroke="${INK}" stroke-width="7"/><path d="M-120 -30l16 -30l16 18l18 -22l10 40q-30 26 -60 -6z" fill="#f3e6cf" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`);
const CAIXOTE = (x, y, s, ab = 0) => G(x, y, s, 0, (ab ? P(`M-170 -190L${-250 - ab * 20} -260L-90 -250L-40 -190Z`, '#c08a4e', 10) + P(`M170 -190L${250 + ab * 20} -260L90 -250L40 -190Z`, '#c08a4e', 10) : '') + R(-170, -190, 340, 190, '#d6a968', 6, 11) + `<path d="M-166 -120H166" stroke="#c08a4e" stroke-width="14"/>` + (ab ? '' : R(-34, -190, 68, 190, '#f0d9a8', 0, 7)) + texto(0, -46, 62, 'PRO JUCA', '#8a3f24'));
function ONIBUS(x, y, s, t, o = {}){   // de lado, frente pra direita; x,y = meio das rodas no chao
  const jan = [...Array(6)].map((_, i) => { const a = -400 + i * 122, id = 'ob' + (++UID); return `<clipPath id="${id}"><rect x="${a}" y="-300" width="104" height="112" rx="14"/></clipPath>` + R(a, -300, 104, 112, '#9fe0f5', 14, 9) + `<g clip-path="url(#${id})">${o.vazio ? '' : MINI(i * 3 + 1, a + 52, -222, .86, t, o.m || 'medo')}</g><rect x="${a}" y="-300" width="104" height="112" rx="14" fill="none" stroke="${INK}" stroke-width="9"/>`; }).join('');
  const roda = a => G(a, -46, 1, (o.gira ?? t * 500) % 360, `<circle r="58" fill="#2b2438" stroke="${INK}" stroke-width="10"/><circle r="28" fill="#c9d2e0" stroke="${INK}" stroke-width="8"/><path d="M0 -24V24M-24 0H24" stroke="${INK}" stroke-width="7"/>`);
  return G(x, y, s, o.r || 0, `<ellipse cy="8" rx="500" ry="20" fill="#140a24" opacity=".3"/>` + chapado('M-450 -60V-300Q-450 -350 -400 -350H380Q440 -350 452 -280L478 -190Q490 -170 490 -140V-60Z', '#ffc21a', '#e09a0c', -8, -16, 12) + `<path d="M-444 -150H484V-112H-444Z" fill="#22141f"/>` + texto(-70, -117, 40, 'E S C O L A R', '#ffc21a') + jan
    + P('M352 -300H394Q420 -300 430 -262L446 -200H352Z', '#9fe0f5', 9) + `<path d="M372 -216l40 -66" stroke="#fff" stroke-width="12" opacity=".7" stroke-linecap="round"/><circle cx="470" cy="-96" r="17" fill="#fff6c9" stroke="${INK}" stroke-width="8"/>` + R(440, -78, 62, 30, '#c9d2e0', 10, 8) + roda(-270) + roda(290));
}
const ONIBUS_FRENTE = (x, y, s, t, o = {}) => G(x, y, s, o.r || 0, `<ellipse cy="6" rx="360" ry="24" fill="#140a24" opacity=".35"/>` + R(-290, -110, 90, 110, '#2b2438', 16, 10) + R(200, -110, 90, 110, '#2b2438', 16, 10) + chapado('M-310 -60V-560Q-310 -630 -240 -630H240Q310 -630 310 -560V-60Z', '#ffc21a', '#e09a0c', -14, -10, 14) + `<rect x="-170" y="-612" width="340" height="62" rx="14" fill="#22141f"/>` + texto(0, -564, 50, 'ESCOLAR', '#ffc21a')
  + R(-264, -530, 528, 240, '#9fe0f5', 30, 12) + (o.vazio ? '' : [-150, 0, 150].map((a, i) => MINI(i * 4 + 2, a, -400, .9, t, o.m || 'medo')).join('')) + `<path d="M-230 -310L-110 -510M-190 -310L-80 -500" stroke="#fff" stroke-width="16" opacity=".5" stroke-linecap="round"/><path d="M-310 -290H310V-232H-310Z" fill="#ffc21a" stroke="${INK}" stroke-width="10"/><path d="M-200 -240H200V-150H-200Z" fill="#e09a0c" stroke="${INK}" stroke-width="10"/><path d="M-180 -218H180M-180 -195H180M-180 -172H180" stroke="${INK}" stroke-width="9"/>`
  + `<circle cx="-254" cy="-186" r="36" fill="#fff6c9" stroke="${INK}" stroke-width="11"/><circle cx="254" cy="-186" r="36" fill="#fff6c9" stroke="${INK}" stroke-width="11"/>` + R(-320, -120, 640, 56, '#c9d2e0', 18, 11));
const BARRACA = (x, y, s, i, t, itens = '') => { const c = ['#f0512d', '#36b87b', '#3d7bff', '#b678e0'][i % 4]; return G(x, y, s, 0, `<path d="M-190 0V-420M190 0V-420" stroke="${INK}" stroke-width="22"/><path d="M-190 0V-420M190 0V-420" stroke="#c9a26b" stroke-width="8"/>` + R(-210, -170, 420, 170, '#c98f52', 6, 11) + `<path d="M-206 -110H206M-206 -54H206" stroke="#a8703a" stroke-width="8"/>` + itens + [...Array(6)].map((_, k) => P(`M${-240 + k * 80} -420h80v60q-40 ${40 + Math.sin(t * 3 + k) * 6} -80 0z`, k % 2 ? '#fff6e6' : c, 9)).join('') + P('M-240 -420L-190 -500H190L240 -420Z', c, 11)); };
const FRUTAS = (corJ, y = -186) => [...Array(7)].map((_, i) => `<circle cx="${-150 + i * 50}" cy="${y}" r="29" fill="${corJ}" stroke="${INK}" stroke-width="7"/>`).join('') + [...Array(6)].map((_, i) => `<circle cx="${-125 + i * 50}" cy="${y - 36}" r="29" fill="${corJ}" stroke="${INK}" stroke-width="7"/>`).join('');
const OVOS = [...Array(6)].map((_, i) => OVO(-150 + i * 60, -192, .56)).join('') + [...Array(5)].map((_, i) => OVO(-120 + i * 60, -236, .56)).join('');
const CARRO = (x, y, s, c, t, al) => G(x + (al ? Math.sin(t * 60) * 5 : 0), y, s, 0, `<ellipse cy="4" rx="240" ry="16" fill="#140a24" opacity=".3"/>` + P('M-230 -40V-110Q-224 -140 -180 -144L-110 -216Q-96 -230 -70 -230H70Q96 -230 112 -212L160 -146Q226 -140 230 -100V-40Z', c, 11) + P('M-150 -146L-92 -206H-12V-146Z', '#9fe0f5', 8) + P('M14 -206H76L128 -146H14Z', '#9fe0f5', 8) + [-130, 130].map(a => `<circle cx="${a}" cy="-38" r="42" fill="#2b2438" stroke="${INK}" stroke-width="10"/><circle cx="${a}" cy="-38" r="17" fill="#c9d2e0"/>`).join('')
  + (al && Math.sin(t * 16) > 0 ? `<circle cx="222" cy="-96" r="60" fill="#ffb52e" opacity=".55"/><circle cx="-222" cy="-96" r="60" fill="#ffb52e" opacity=".55"/>` : '') + `<circle cx="220" cy="-96" r="14" fill="#fff6c9" stroke="${INK}" stroke-width="6"/>`);
const XICARA = P('M-34 -40H34L26 24H-26Z', '#fffaf0', 8) + `<path d="M34 -28q30 0 24 24t-30 16" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cy="-40" rx="34" ry="9" fill="#6b3a24" stroke="${INK}" stroke-width="6"/>`;

// ---------- efeitos ----------
const POEIRA = (x, y, s, k) => k <= 0 || k >= 1 ? '' : [...Array(9)].map((_, i) => { const a = i / 9 * 6.28, d = eOut(k) * 190 * s; return `<circle cx="${x + Math.cos(a) * d * 1.5}" cy="${y - Math.abs(Math.sin(a)) * d * .7}" r="${(54 - k * 30) * s}" fill="#fff" opacity="${.85 * (1 - k)}"/>`; }).join('');
const PEDRAS = (x, y, s, k) => k <= 0 || k >= 1 ? '' : [...Array(10)].map((_, i) => G(x + (i - 4.5) * 120 * s * k, y - (620 + (i * 137) % 420) * s * k + 1300 * s * k * k, s * (.6 + (i % 3) * .3), k * 500 * (i % 2 ? 1 : -1), P('M-34 18L-18 -30L24 -24L38 14L8 32Z', '#8d8798', 8))).join('');
const RACHA = (x, y, s, k) => k <= 0 ? '' : G(x, y, s * clamp(k * 1.4), 0, [[-1, -.1, 300], [-.8, .4, 260], [-.2, .6, 170], [.4, .55, 200], [.9, .3, 280], [1, -.12, 330]].map(([a, b, l]) => `<path d="M${a * 30} ${b * 20}l${a * l * .35} ${b * l * .3 - 12}l${a * l * .25} ${b * l * .2 + 18}l${a * l * .4} ${b * l * .3}" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>`).join('') + `<ellipse rx="130" ry="28" fill="${INK}" opacity=".8"/>`);
const LINHAS = (t, dir = 1, o = .7) => [...Array(16)].map((_, i) => { const y = (i * 173) % 1060 + 10, x = ((i * 397 + t * 4200 * dir) % 2600 + 2600) % 2600 - 400; return `<path d="M${x} ${y}h${200 + i % 4 * 90}" stroke="#fff" stroke-width="${6 + i % 3 * 4}" stroke-linecap="round" opacity="${o}"/>`; }).join('');
const SELO = (u, txt, x, y, s = 130, corJ = '#ffe23d', r = -4) => { const k = eBack(prog(u, 0, .28)); return k <= 0 ? '' : G(x, y, k, r, texto(0, s * .35, s, txt, corJ, contorno(s * .18))); };
const BALAO = (x, y, w, txt, s = 56, rabo = -60) => G(x, y, 1, 0, P(`M${-w / 2} -70Q${-w / 2} -100 ${-w / 2 + 40} -100H${w / 2 - 40}Q${w / 2} -100 ${w / 2} -70V20Q${w / 2} 50 ${w / 2 - 40} 50H${rabo + 44}L${rabo} 108L${rabo - 6} 50H${-w / 2 + 40}Q${-w / 2} 50 ${-w / 2} 20Z`, '#fffaf0', 10) + texto(0, -6, s, txt, INK));
const FAIXA = (u, txt, w = 560) => { const k = eOut(prog(u, .1, .4)) * (1 - prog(u, 2.4, .3)); return k <= 0 ? '' : G(lerp(-w - 140, 70, k), 80, 1, 0, P(`M0 0H${w}L${w - 40} 52L${w} 104H0Z`, '#ffc21a', 10) + `<text x="34" y="76" font-size="66" fill="${INK}">${txt}</text>`); };
