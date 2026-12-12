// Elenco da série "Padaria da Cida": personagens originais desenhados por código.
// Cada personagem é uma função (pose) -> SVG, redesenhada a cada quadro. Reaproveitável em qualquer episódio.
// Coordenadas locais: cabeça em (0,-330), ombros em y -150, cintura em y 230.
const INK = '#22141f';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, d) => clamp((t - a) / d);
const eOut = k => 1 - Math.pow(1 - k, 4);
const eBack = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const eIO = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const G = (x, y, s, r, inner) => `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${Array.isArray(s) ? s.join(' ') : s})">${inner}</g>`;
let UID = 0;

// forma com sombra chapada do lado direito (recorte), no estilo desenho animado
function chapado(d, cor, sombra, dx = -20, dy = -8, sw = 9){
  const id = 'c' + (++UID);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${sombra}"/><g clip-path="url(#${id})"><path d="${d}" fill="${cor}" transform="translate(${dx} ${dy})"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

// ---------- bocas (visemas + expressões) ----------
const BOCAS = {
  M:'<path d="M-24 0Q0 5 24 0" class="l"/>',
  sorri:'<path d="M-32 -6Q0 26 32 -6" class="l"/>',
  triste:'<path d="M-26 12Q0 -14 26 12" class="l"/>',
  torta:'<path d="M-26 6Q-8 -8 4 4T28 0" class="l"/>',
  S:'<path d="M-24 -6Q0 -10 24 -6Q18 14 0 14Q-18 14 -24 -6Z" class="b"/><path d="M-18 -5Q0 -8 18 -5L15 2H-15Z" fill="#fff"/>',
  E:'<path d="M-36 -10Q0 -16 36 -10Q28 22 0 22Q-28 22 -36 -10Z" class="b"/><path d="M-29 -9Q0 -14 29 -9L25 1H-25Z" fill="#fff"/><ellipse cx="0" cy="17" rx="15" ry="6" fill="#e8647a"/>',
  A:'<path d="M-34 -14Q0 -22 34 -14Q34 42 0 44Q-34 42 -34 -14Z" class="b"/><path d="M-27 -13Q0 -19 27 -13L24 -2H-24Z" fill="#fff"/><ellipse cx="0" cy="33" rx="19" ry="10" fill="#e8647a"/>',
  O:'<ellipse cx="0" cy="8" rx="18" ry="22" class="b"/><ellipse cx="0" cy="21" rx="10" ry="6" fill="#e8647a"/>',
  susto:'<path d="M-24 -6Q0 -26 24 -6Q32 44 0 46Q-32 44 -24 -6Z" class="b"/><ellipse cx="0" cy="36" rx="15" ry="8" fill="#e8647a"/>',
  amarelo:'<path d="M-46 -12Q0 2 46 -12Q42 24 0 26Q-42 24 -46 -12Z" fill="#fff" stroke="#22141f" stroke-width="8" stroke-linejoin="round"/><path d="M-42 6Q0 16 42 6M-22 -7V21M0 -4V25M22 -7V21" stroke="#22141f" stroke-width="4" fill="none"/>',
};
const boca = k => (BOCAS[k] || BOCAS.M).replace(/class="l"/g, `fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"`).replace(/class="b"/g, `fill="#6b1f2e" stroke="${INK}" stroke-width="7" stroke-linejoin="round"`);

// tempo das palavras -> boca em cada instante
function visema(words, t){
  for(const w of words){ if(t < w.start || t > w.end) continue;
    const cs = w.w.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').replace(/h/g, '');
    const c = cs[Math.min(cs.length - 1, Math.floor((t - w.start) / (w.end - w.start) * cs.length))];
    return 'a'.includes(c) ? 'A' : 'ei'.includes(c) ? 'E' : 'ou'.includes(c) ? 'O' : 'mbp'.includes(c) ? 'M' : 'S';
  }
  return null;
}
// piscada determinística: fecha por 0,13 s em momentos irregulares
const pisca = (t, fase = 0) => { const c = (t + fase) % 2.3; return c < .13 ? Math.sin(c / .13 * Math.PI) : 0; };

function olho(x, p, cfg, lado){
  const ab = (p.abre ?? 1) * (1 - (p.pisca || 0)), [lx, ly] = p.olhar || [0, 0], R = cfg.olhoR || 31;
  if(ab < .18) return `<path d="M${x - R} 2Q${x} 16 ${x + R} 2" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
  const id = 'o' + (++UID), ry = (R + 5) * ab, pr = (p.pupila || 1) * 15;
  return `<clipPath id="${id}"><ellipse cx="${x}" cy="0" rx="${R}" ry="${ry}"/></clipPath><ellipse cx="${x}" cy="0" rx="${R}" ry="${ry}" fill="#fff"/>
    <g clip-path="url(#${id})"><circle cx="${x + lx * 13}" cy="${ly * 13}" r="${pr + 5}" fill="${cfg.iris}"/><circle cx="${x + lx * 13}" cy="${ly * 13}" r="${pr - 3}" fill="${INK}"/><circle cx="${x + lx * 13 + 6}" cy="${ly * 13 - 7}" r="5.5" fill="#fff"/></g>
    <ellipse cx="${x}" cy="0" rx="${R}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="7"/>`;
}
const sobr = (x, lado, p, cor, w = 13) => { const [alt, ang] = p.sobr || [0, 0];   // ang > 0 = preocupado, < 0 = bravo/decidido
  return `<path d="M${x - 30} ${-50 - alt * .55 + lado * ang}Q${x} ${-64 - alt * .55} ${x + 30} ${-50 - alt * .55 - lado * ang}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`; };

// braço: ombro -> cotovelo (controle) -> mão, com manga
function braco(s, e, h, { pele, manga, longa = false, mao = 'fecha', ang = -90, vira = 1, larg = 46 }){
  const k = longa ? .86 : .46, q = (a, b, c, u) => lerp(lerp(a, b, u), lerp(b, c, u), u);
  const c1 = [lerp(s[0], e[0], k), lerp(s[1], e[1], k)], m = [q(s[0], e[0], h[0], k), q(s[1], e[1], h[1], k)];
  const d = `M${s}Q${e} ${h}`, dm = `M${s}Q${c1} ${m}`;
  const dedos = mao === 'aberta' ? [-46, -16, 12, 38] : mao === 'aponta' ? [0] : [];
  const pol = mao === 'aberta' || mao === 'aponta' ? [-82 * vira] : [];
  const dl = (a, L) => `M0 0L${Math.cos((ang + a) * Math.PI / 180) * L} ${Math.sin((ang + a) * Math.PI / 180) * L}`;
  const riscos = [...dedos.map(a => dl(a, mao === 'aponta' ? 78 : 62)), ...pol.map(a => dl(a, 48))].join('');
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${larg + 18}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${pele}" stroke-width="${larg}" stroke-linecap="round"/>
    <path d="${dm}" fill="none" stroke="${INK}" stroke-width="${larg + 32}" stroke-linecap="round"/><path d="${dm}" fill="none" stroke="${manga}" stroke-width="${larg + 14}" stroke-linecap="round"/>
    <g transform="translate(${h})"><path d="${riscos || 'M0 0'}" stroke="${INK}" stroke-width="36" stroke-linecap="round"/><circle r="39" fill="${INK}"/><path d="${riscos || 'M0 0'}" stroke="${pele}" stroke-width="20" stroke-linecap="round"/><circle r="31" fill="${pele}"/>
    ${mao === 'fecha' ? `<path d="M-14 12q4 12 12 10M2 14q6 10 13 4" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}</g>`;
}
const gota = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -26Q20 4 0 16Q-20 4 0 -26Z" fill="#8fdcff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;

const ROSTO = 'M-120 -30C-122 -150 122 -150 120 -30C120 62 66 130 0 130C-66 130 -120 62 -120 -30Z';

// ---------- TÉO: 16 anos, chapéu de papel de padeiro, sardas, camiseta verde e avental ----------
function TEO(p = {}){
  const pele = '#e9a877', som = '#cf8656', cab = '#7a3b1d', cam = '#2f9e77', camS = '#22785a';
  const respira = Math.sin((p.t || 0) * 3.2) * 3;
  const bE = p.bE || { e:[-175, 10], h:[-150, 170] }, bD = p.bD || { e:[175, 10], h:[150, 170] };
  const braços = braco([-112, -118], bE.e, bE.h, { pele, manga:cam, vira:-1, ...bE }) + braco([112, -118], bD.e, bD.h, { pele, manga:cam, vira:1, ...bD });
  const corpo = `${chapado('M-138 260L-128 -90Q-122 -156 -46 -164H46Q122 -156 128 -90L138 260Z', cam, camS, -26)}
    <path d="M-42 -166Q0 -112 42 -166" fill="${som}" stroke="${INK}" stroke-width="9"/>
    ${chapado('M-92 264L-84 -22Q0 2 84 -22L92 264Z', '#fff3dc', '#e8d3ae', -18)}
    <path d="M-80 -22L-66 -158M80 -22L66 -158" stroke="${INK}" stroke-width="24"/><path d="M-80 -26L-67 -152M80 -26L67 -152" stroke="#fff3dc" stroke-width="10"/>
    <path d="M-46 92H46V150Q0 172 -46 150Z" fill="#f6dfb8" stroke="${INK}" stroke-width="7"/><circle cx="-44" cy="36" r="11" fill="#fff"/><circle cx="-26" cy="52" r="7" fill="#fff"/>`;
  const cabeca = `
    <path d="M-126 -20C-160 -120 -96 -178 0 -176C96 -178 160 -120 126 -20L104 -50H-104Z" fill="${cab}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <g><ellipse cx="-124" cy="4" rx="26" ry="32" fill="${pele}" stroke="${INK}" stroke-width="9"/><ellipse cx="124" cy="4" rx="26" ry="32" fill="${som}" stroke="${INK}" stroke-width="9"/><path d="M-130 -6q-8 10 2 20M130 -6q8 10 -2 20" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    ${chapado(ROSTO, pele, som, -22, -6)}
    <path d="M-122 -36C-128 -120 -70 -160 6 -158C84 -158 130 -116 122 -36Q106 -62 100 -104Q78 -82 48 -80Q62 -96 58 -114Q22 -76 -34 -76Q-18 -92 -20 -110Q-56 -74 -92 -80Q-112 -62 -122 -36Z" fill="${cab}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M-72 -118Q-30 -140 18 -134" stroke="#a5572f" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${G(10, -134, 1, 5, chapado('M-112 12L-84 -76Q0 -118 88 -76L112 12Q0 -26 -112 12Z', '#fffaf0', '#dccfc0', -16, -4) + `<path d="M-106 -4Q0 -42 106 -4" stroke="#f0512d" stroke-width="10" fill="none"/>`)}
    ${G(0, 8, 1, 0, olho(-48, p, { iris:'#4a7c3a' }) + olho(48, p, { iris:'#4a7c3a' }) + sobr(-48, 1, p, '#3d1a0b') + sobr(48, -1, p, '#3d1a0b'))}
    <path d="M-6 26Q-14 46 6 46" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g fill="#b9683c"><circle cx="-78" cy="42" r="4.5"/><circle cx="-62" cy="50" r="4.5"/><circle cx="-84" cy="56" r="4"/><circle cx="62" cy="50" r="4.5"/><circle cx="78" cy="42" r="4.5"/><circle cx="82" cy="57" r="4"/></g>
    ${G(0, 80, p.bocaS || .92, 0, boca(p.boca || 'M'))}
    ${p.suor ? gota(-104, -18 + p.suor * 60, 1) + gota(98, -50 + p.suor * 70, .8) : ''}`;
  return G(p.x || 0, p.y || 0, p.s || 1, p.r || 0,
    (p.pernas ? `<path d="M-64 250V520M64 250V520" stroke="${INK}" stroke-width="112"/><path d="M-64 250V516M64 250V516" stroke="#3b4a7a" stroke-width="94"/><path d="M-130 560q0-50 50-50h66v50zM130 560q0-50-50-50h-66v50z" fill="#f0512d" stroke="${INK}" stroke-width="9"/>` : '')
    + G(0, respira * .4, 1, 0, (p.atras ? braços : '') + `<rect x="-42" y="-232" width="84" height="84" fill="${som}" stroke="${INK}" stroke-width="9"/>` + corpo + (p.atras || p.frente ? '' : braços) + G(p.cx || 0, -318 + respira + (p.cy || 0), 1, p.cr || 0, cabeca) + (p.frente ? braços : '')));
}

// ---------- VÓ CIDA: coque branco, óculos redondos, casaquinho roxo ----------
function VO(p = {}){
  const pele = '#dd9c70', som = '#c27b50', cab = '#f1ecf2', cabS = '#cfc4d6', cas = '#8a4fb0', casS = '#6a3790';
  const respira = Math.sin((p.t || 0) * 2.6 + 1) * 3;
  const bE = p.bE || { e:[-190, 40], h:[-30, 120] }, bD = p.bD || { e:[190, 40], h:[34, 128] };
  const braços = braco([-118, -100], bE.e, bE.h, { pele, manga:cas, longa:true, vira:-1, ...bE }) + braco([118, -100], bD.e, bD.h, { pele, manga:cas, longa:true, vira:1, ...bD });
  const corpo = `${chapado('M-170 270Q-176 30 -138 -80Q-122 -146 -46 -152H46Q122 -146 138 -80Q176 30 170 270Z', cas, casS, -28)}
    <path d="M-44 -156L-62 270H62L44 -156Q0 -110 -44 -156Z" fill="#ffd9e2" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <g fill="#f0628a">${[[-20, -60], [20, -10], [-24, 40], [22, 96], [-22, 150], [24, 206]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>
    <path d="M-40 -140Q0 -84 40 -140" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="1 15" stroke-linecap="round"/>`;
  const cabeca = `
    ${G(4, -176, 1, 0, chapado('M-66 20C-76 -70 76 -70 66 20Z', cab, cabS, -14, -4) + `<path d="M-30 -14Q0 -34 34 -12" stroke="${cabS}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-58 -44L70 -8" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M-56 -44L68 -9" stroke="#ffc21a" stroke-width="7" stroke-linecap="round"/>`)}
    <path d="M-134 20C-166 -110 -90 -172 0 -170C90 -172 166 -110 134 20Z" fill="${cab}" stroke="${INK}" stroke-width="9"/>
    <ellipse cx="-122" cy="14" rx="22" ry="28" fill="${pele}" stroke="${INK}" stroke-width="9"/><ellipse cx="122" cy="14" rx="22" ry="28" fill="${som}" stroke="${INK}" stroke-width="9"/><circle cx="-124" cy="50" r="9" fill="#ffc21a" stroke="${INK}" stroke-width="5"/><circle cx="124" cy="50" r="9" fill="#ffc21a" stroke="${INK}" stroke-width="5"/>
    ${chapado(ROSTO, pele, som, -22, -6)}
    <path d="M-124 -10C-136 -120 -70 -158 0 -156C70 -158 136 -120 124 -10Q108 -84 20 -112Q-70 -100 -124 -10Z" fill="${cab}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M-92 -84Q-52 -128 6 -134M98 -74Q74 -114 40 -126" stroke="${cabS}" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${olho(-48, p, { iris:'#5b3a22', olhoR:27 }) + olho(48, p, { iris:'#5b3a22', olhoR:27 }) + sobr(-48, 1, p, '#a99bb3', 11) + sobr(48, -1, p, '#a99bb3', 11)}
    <g fill="rgba(160,220,255,.16)" stroke="#d63a5e" stroke-width="9"><circle cx="-49" cy="2" r="44"/><circle cx="49" cy="2" r="44"/></g><path d="M-6 -2q6-8 12 0M-92 -4l-24 -6M92 -4l24 -6" stroke="#d63a5e" stroke-width="9" fill="none"/>
    <path d="M-12 40Q-14 60 10 58" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M-92 56q8 14 4 26M92 56q-8 14-4 26M-84 34l-12 8M84 34l12 8" stroke="${som}" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${G(0, 90, .8, 0, boca(p.boca || 'triste'))}`;
  return G(p.x || 0, p.y || 0, p.s || 1, p.r || 0, G(0, respira * .4, 1, 0, `<rect x="-40" y="-220" width="80" height="80" fill="${som}" stroke="${INK}" stroke-width="9"/>` + corpo + (p.frente ? '' : braços) + G(p.cx || 0, -306 + respira + (p.cy || 0), 1, p.cr || 0, cabeca) + (p.frente ? braços : '')));
}
