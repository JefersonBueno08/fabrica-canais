// Cenarios, objetos e camera usados pelas duas series (desenho SVG puro).
const R = (x, y, w, h, f, rx = 0, sw = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const P = (d, f, sw = 9) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const PAO = (x, y, s = 1, r = 0) => G(x, y, s, r, chapado('M-70 14C-84 -34 -30 -44 0 -44S84 -34 70 14Q0 34 -70 14Z', '#eda64a', '#c97a2b', -6, -8, 8) + '<path d="M-36 -22l14 22M-6 -28l14 24M24 -26l14 22" stroke="#fbdc9a" stroke-width="9" stroke-linecap="round"/>');
const texto = (x, y, s, txt, cor = '#fff', extra = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${cor}" text-anchor="middle" ${extra}>${txt}</text>`;
const contorno = w => `stroke="${INK}" stroke-width="${w}" paint-order="stroke" stroke-linejoin="round"`;

function INTERIOR(t){
  let az = ''; for(let i = 0; i < 10; i++) for(let j = 0; j < 4; j++) az += `<rect x="${i * 120 - 60}" y="${1040 + j * 120}" width="112" height="112" rx="8" fill="${(i + j) % 2 ? '#bfe0d2' : '#d8eee2'}"/>`;
  const prat = (y, itens) => `<path d="M120 ${y + 34}v46M480 ${y + 34}v46" stroke="${INK}" stroke-width="14"/>` + R(60, y, 480, 36, '#a8643a', 8) + itens;
  const teia = (x, y, sx) => `<g transform="translate(${x} ${y}) scale(${sx} 1)" stroke="#fff" stroke-width="4" fill="none" opacity=".75"><path d="M0 0L110 18M0 0L84 74M0 0L20 108M62 10Q52 34 48 42Q28 46 12 64M96 16Q82 50 74 66Q40 72 18 96"/></g>`;
  const osc = Math.sin(t * 1.9) * 3;
  return `<rect x="-200" y="-400" width="1480" height="2400" fill="#ffdc9c"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${i * 130}" y="-400" width="62" height="1430" fill="#ffd085"/>`).join('')}
    <rect y="1040" width="1080" height="900" fill="#a9cfc0"/>${az}<rect y="1020" width="1080" height="34" fill="#a8643a" stroke="${INK}" stroke-width="8"/>
    ${prat(520, PAO(150, 496, .95, -3))}${teia(540, 556, -1)}
    ${prat(800, PAO(420, 776, .85, 4))}${teia(64, 836, 1)}
    ${R(670, 360, 340, 420, '#ff9e6b', 16, 12)}<circle cx="850" cy="640" r="74" fill="#ffe08a"/><path d="M676 700q60-50 120-12t110-22t98 20v88H676z" fill="#b0568a"/><path d="M840 366v408M676 570h328" stroke="${INK}" stroke-width="12"/><rect x="650" y="776" width="380" height="34" rx="8" fill="#a8643a" stroke="${INK}" stroke-width="9"/>
    <g transform="translate(560 -10) rotate(${osc})"><path d="M0 -400V250" stroke="${INK}" stroke-width="10"/><path d="M-100 340L100 340L190 1500H-190Z" fill="#fff3b0" opacity=".16"/>${P('M-96 340Q-84 246 0 244Q84 246 96 340Z', '#f0512d')}<ellipse cx="0" cy="342" rx="46" ry="20" fill="#fff6c9" stroke="${INK}" stroke-width="8"/></g>`;
}
const BALCAO = y => `<rect x="-20" y="${y}" width="1120" height="56" fill="#d98f52" stroke="${INK}" stroke-width="10"/><rect x="-20" y="${y + 56}" width="1120" height="900" fill="#b76c3c" stroke="${INK}" stroke-width="10"/>${[0, 1, 2, 3].map(i => `<rect x="${30 + i * 265}" y="${y + 110}" width="225" height="500" rx="14" fill="#c97d48" stroke="${INK}" stroke-width="8"/>`).join('')}`;

// caixa registradora antiga
function CAIXA(x, y, s, abre){
  return G(x, y, s, 0, `${G(-abre * 20, abre * 44, 1, 0, R(-190, 20, 380, 90, '#7c8aa8', 10) + `<circle cx="0" cy="66" r="13" fill="#ffc21a" stroke="${INK}" stroke-width="7"/>`)}
    ${chapado('M-170 30V-110Q-170 -150 -130 -160L-96 -250H96L130 -160Q170 -150 170 -110V30Z', '#f0512d', '#b93518', -16)}
    ${R(-100, -330, 200, 96, '#2b3b2f', 14)}${texto(0, -262, 62, 'R$ 12', '#8dffa0')}
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${-84 + (i % 4) * 56}" cy="${-110 + Math.floor(i / 4) * 58}" r="20" fill="${i === 7 ? '#ffc21a' : '#fff3dc'}" stroke="${INK}" stroke-width="7"/>`).join('')}`);
}

const GATO = t => { const r = Math.sin(t * 5) * 16; return `<path d="M60 -20Q140 ${-40 + r} ${124 + r} ${-120}" fill="none" stroke="${INK}" stroke-width="38" stroke-linecap="round"/><path d="M60 -20Q140 ${-40 + r} ${124 + r} ${-120}" fill="none" stroke="#f3a04c" stroke-width="21" stroke-linecap="round"/>
  ${P('M-62 0Q-76 -120 0 -126Q76 -120 62 0Z', '#f3a04c')}${P('M-66 -150L-62 -226L-22 -196H22L62 -226L66 -150Q60 -92 0 -90Q-60 -92 -66 -150Z', '#f3a04c')}<path d="M-12 -194v20M12 -194v20" stroke="#c9752a" stroke-width="9" stroke-linecap="round"/>
  ${pisca(t, .8) > .4 ? `<path d="M-38 -146h22M16 -146h22" stroke="${INK}" stroke-width="7"/>` : `<circle cx="-27" cy="-146" r="9" fill="${INK}"/><circle cx="27" cy="-146" r="9" fill="${INK}"/>`}<path d="M-8 -126q8 8 16 0" stroke="${INK}" stroke-width="6" fill="none"/>`; };

function FACHADA(t, dias = '7', tPlaca = 2.72, tLamp = 4.2){
  const toldo = [...Array(9)].map((_, i) => P(`M${60 + i * 107} 820h107v120q-53 56-107 0z`, i % 2 ? '#fff3dc' : '#f0512d')).join('');
  const falha = t > tLamp && (Math.floor(t * 17) % 3 === 0 || t > tLamp + .35);   // a lâmpada do "C" vai apagando
  const letras = texto(540, 730, 102, `PADARIA DA <tspan fill="${falha ? '#8c6a4a' : '#fff6c9'}">C</tspan>IDA`, '#fff6c9', contorno(12));
  const cai = eOut(prog(t, tPlaca, .24));
  const placa = t < tPlaca ? '' : G(716, 1262, lerp(3.2, 1, cai), lerp(-28, -6, cai), R(-160, -150, 320, 310, '#fffaf0', 10, 11) + `<rect x="-40" y="-172" width="80" height="44" fill="#ffd66b" stroke="${INK}" stroke-width="7"/>` + texto(0, -52, 62, 'FECHA EM', '#d3261d') + texto(0, 108, 152, dias, INK, 'dx="-68"') + texto(56, 96, 66, 'DIAS', INK));
  return `<defs><linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3f94"/><stop offset=".55" stop-color="#ff7b6b"/><stop offset="1" stop-color="#ffc46b"/></linearGradient></defs>
    <rect x="-100" y="-100" width="1280" height="2120" fill="url(#ceu)"/><circle cx="880" cy="430" r="104" fill="#ffe9a8"/>
    ${[[170, 330, 1], [660, 250, .7]].map(([x, y, s]) => `<path transform="translate(${x + t * 9} ${y}) scale(${s})" d="M-120 30q-10-50 46-50q20-54 76-34q50-14 60 34q60 0 50 50z" fill="#ffb3a1" opacity=".75"/>`).join('')}
    <path d="M-100 900V520h130v-70h110v70h60v380zM900 900V470h110v-50h170v480z" fill="#52306f"/><g fill="#ffd27a">${[[30, 560], [90, 640], [960, 520], [1020, 620]].map(([x, y]) => `<rect x="${x}" y="${y}" width="34" height="44"/>`).join('')}</g>
    ${R(60, 560, 960, 1060, '#ffcf86', 0, 12)}<path d="M100 1000h150M820 1010h130M90 1440h80M900 1500h90" stroke="#e8ab5c" stroke-width="12" stroke-linecap="round"/>
    ${R(100, 610, 880, 170, '#8a3f24', 22, 12)}${letras}
    ${R(130, 1000, 380, 400, '#7fc7d9', 12, 12)}<path d="M150 1200l150-190M230 1260l190-240" stroke="#c9eef5" stroke-width="18" stroke-linecap="round"/>${PAO(240, 1370, .85)}<path d="M300 1400h190" stroke="${INK}" stroke-width="0"/><rect x="110" y="1396" width="420" height="38" rx="8" fill="#a8643a" stroke="${INK}" stroke-width="10"/>
    ${R(580, 980, 340, 640, '#2f9e77', 12, 12)}${R(620, 1030, 260, 250, '#7fc7d9', 10)}<circle cx="872" cy="1440" r="18" fill="#ffc21a" stroke="${INK}" stroke-width="8"/>
    ${placa}${toldo}
    <rect x="-100" y="1616" width="1280" height="130" fill="#c9b7c9" stroke="${INK}" stroke-width="11"/><path d="M180 1620l-40 122M520 1620l-10 122M860 1620l30 122" stroke="#9c88a3" stroke-width="7"/><rect x="-100" y="1746" width="1280" height="300" fill="#4b4560" stroke="${INK}" stroke-width="11"/><path d="M60 1850h220M430 1850h220M800 1850h220" stroke="#ffc21a" stroke-width="20"/>
    ${G(250, 1690, 1, 0, GATO(t))}`;
}

const tremor = (t, a, f = 22, d = .35) => { const k = 1 - prog(t, a, d); return t < a || k <= 0 ? [0, 0] : [Math.sin(t * 91) * f * k, Math.cos(t * 77) * f * k]; };
const cam = (s, cx, cy, dx, dy, inner) => `<g transform="translate(${540 + dx} ${960 + dy}) scale(${s}) translate(${-cx} ${-cy})">${inner}</g>`;

function raios(cor1, cor2, t, cx = 540, cy = 900){ let s = ''; for(let i = 0; i < 14; i++){ const a = i / 14 * 6.2832 + t * .12, b = a + .22; s += `M${cx} ${cy}L${cx + Math.cos(a) * 1900} ${cy + Math.sin(a) * 1900}L${cx + Math.cos(b) * 1900} ${cy + Math.sin(b) * 1900}Z`; } return `<rect x="-100" y="-100" width="1280" height="2120" fill="${cor1}"/><path d="${s}" fill="${cor2}"/>`; }

// carta de votacao
const CARTA = (t, x, a, letra, cor, l1, l2, ic, r, y = 612) => { const k = eBack(prog(t, a, .4)); return k <= 0 ? '' : G(x, lerp(y + 150, y, k), k, r + Math.sin(t * 2 + x) * 1.2,
  `<rect x="-222" y="-232" width="460" height="500" rx="40" fill="${INK}" opacity=".35"/>` + R(-230, -250, 460, 500, '#fffaf0', 40, 12) + G(0, -60, 1, 0, ic) + texto(0, 130, 62, l1, INK) + texto(0, 200, 62, l2, INK) + `<circle cx="-186" cy="-212" r="66" fill="${cor}" stroke="${INK}" stroke-width="12"/>` + texto(-186, -184, 84, letra)); };
const CTA = (t, a, y = 1640) => { const k = eBack(prog(t, a, .35)); return k <= 0 ? '' : G(540, y, k * (1 + Math.sin((t - a) * 9) * .025), -2, R(-400, -80, 800, 160, '#ffc21a', 80, 12) + texto(0, 32, 88, 'COMENTA A OU B', INK)); };
const CARIMBO = (t, a, x, y, txt, cor = '#d3261d', r = -8, s = 110) => { const k = eOut(prog(t, a, .16)); return t < a ? '' : G(x, y, lerp(2.6, 1, k), r, `<rect x="${-txt.length * s * .31 - 40}" y="${-s * .82}" width="${txt.length * s * .62 + 80}" height="${s * 1.35}" rx="18" fill="#fffaf0" stroke="${cor}" stroke-width="14"/>` + texto(0, s * .22, s, txt, cor)); };
const PESSOA = (x, y, s, pele, roupa, cab, t = 0, anda = 0) => { const p = Math.sin(t * 9 + x) * 22 * anda; return G(x, y - Math.abs(p) * .25, s, 0, `<path d="M-18 -70L${-18 + p} 0M18 -70L${18 - p} 0" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M-18 -70L${-18 + p} -2M18 -70L${18 - p} -2" stroke="#3b4a7a" stroke-width="20" stroke-linecap="round"/>` + P('M-46 -56L-38 -170Q0 -196 38 -170L46 -56Z', roupa, 8) + `<circle cy="-222" r="46" fill="${pele}" stroke="${INK}" stroke-width="8"/>` + P('M-50 -222Q-52 -280 0 -280Q52 -280 50 -222Q24 -250 -50 -222Z', cab, 8) + `<circle cx="-14" cy="-216" r="5" fill="${INK}"/><circle cx="18" cy="-216" r="5" fill="${INK}"/><path d="M-8 -198q10 8 20 0" stroke="${INK}" stroke-width="5" fill="none"/>`); };

const NOTA = (v, cor, esc) => R(-120, -60, 240, 120, cor, 10, 9) + `<circle r="36" fill="#fff" opacity=".55"/>` + texto(0, 20, 56, v, esc);
const MOEDA = (x, y, s, v = '1') => G(x, y, s, 0, `<circle r="44" fill="#ffc21a" stroke="${INK}" stroke-width="8"/><circle r="30" fill="#dfe4ee" stroke="${INK}" stroke-width="5"/>${texto(0, 16, 44, v, INK)}`);
// cozinha de madrugada com forno a lenha
function COZINHA(t, noite, apagado){
  const f = 1 + Math.sin(t * 13) * .06 + Math.sin(t * 21) * .04;
  return `<rect x="-200" y="-200" width="1480" height="2300" fill="${noite ? '#5a4670' : '#ffdc9c'}"/>${[...Array(40)].map((_, i) => `<rect x="${(i % 8) * 170 - 120 + (Math.floor(i / 8) % 2) * 85}" y="${340 + Math.floor(i / 8) * 130}" width="156" height="116" rx="8" fill="${noite ? '#664f7e' : '#ffd085'}"/>`).join('')}
    ${R(60, 400, 330, 360, noite ? '#1d2450' : '#8fdcff', 14, 12)}${noite ? `<circle cx="280" cy="510" r="52" fill="#fff3c4"/>${[[120, 470], [180, 620], [330, 680], [110, 690]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4 + Math.sin(t * 4 + i) * 2}" fill="#fff"/>`).join('')}` : `<circle cx="290" cy="500" r="50" fill="#ffd02e"/>`}<path d="M225 404v352M64 580h322" stroke="${INK}" stroke-width="11"/>
    ${P('M560 1080V700Q560 480 800 480T1040 700V1080Z', '#c96a43', 12)}${P('M640 1010V800Q640 660 800 660T960 800V1010Z', '#3a1620', 11)}
    ${apagado ? `<path d="M690 1004q110 -50 220 0z" fill="#5f5563"/>` : `<g transform="translate(800 1010) scale(1 ${f})"><path d="M-130 0Q-150 -120 -80 -160Q-90 -90 -40 -110Q-40 -220 20 -250Q10 -150 60 -130Q90 -170 90 -200Q150 -90 130 0Z" fill="#ff8a2b"/><path d="M-70 0Q-80 -70 -30 -90Q-10 -150 20 -160Q20 -90 50 -80Q80 -40 70 0Z" fill="#ffe07a"/></g>`}
    ${noite && !apagado ? `<circle cx="800" cy="900" r="${430 * f}" fill="#ff9a3b" opacity=".16"/>` : ''}`;
}
const CUPCAKE = () => P('M-190 0H190L140 70H-140Z', '#fff', 10) + P('M-110 0L-130 -90H130L110 0Z', '#8a4b2a', 10) + P('M-146 -80Q-160 -150 -90 -156Q-80 -220 0 -224Q80 -220 90 -156Q160 -150 146 -80Q110 -50 80 -80Q40 -50 0 -80Q-40 -50 -80 -80Q-110 -50 -146 -80Z', '#ff8fb1', 9) + `<circle cy="-236" r="26" fill="#e3262e" stroke="${INK}" stroke-width="8"/>`;
