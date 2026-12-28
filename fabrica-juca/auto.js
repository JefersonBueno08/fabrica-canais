// Roteiro automatico: le window.ROTEIRO (MANUAL-JUCA.md) e monta as mesmas falas e cenas que os videos feitos a mao. Nome desconhecido = erro claro.
const ROT = window.ROTEIRO, VIDEO = { titulo:ROT.titulo, falas:[] };
let ONDE_ERRO = 'roteiro';
const falha = m => { throw new Error(`${ONDE_ERRO}: ${m}`); };
const acha = (tab, k, o) => Object.hasOwn(tab, k) ? tab[k] : falha(`${o} desconhecido: "${k}". Use: ${Object.keys(tab).join(', ')}`);
const nomeDe = (tab, k, o) => (acha(tab, k, o), k);
const umDe = (lista, k, o) => lista.includes(k) ? k : falha(`${o} desconhecido: "${k}". Use: ${lista.join(', ')}`);
const limpo = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
const num = (v, p) => v === undefined && p !== undefined ? p : typeof v === 'number' && isFinite(v) ? v : falha(`numero invalido: ${JSON.stringify(v)}`);
const tinta = (c, p) => c === undefined ? p : /^#[0-9a-f]{3,8}$/i.test(c) || c === 'none' ? c : falha(`cor invalida: "${c}" (use #rrggbb)`);
const separa = n => { const [a, ...b] = String(n || '').split(':'); return [a, b.join(':')]; };
const CORES = { laranja:['#ff6b3d', '#ff8a5c'], amarelo:['#ffb52e', '#ffc95c'], rosa:['#ff5f8f', '#ff85aa'], verde:['#36b87b', '#54cf93'], azul:['#1677c9', '#2fb6ff'], vermelho:['#c22d2d', '#dc4a42'], roxo:['#8a5bd6', '#9f75e6'], bege:['#d6a968', '#e6bd80'] };

// ---------- lugares ----------
const NOITE = '<rect x="-1500" y="-1400" width="5900" height="4000" fill="#141250" opacity=".52"/>';
const CEUN = t => fundo('ceuN', '#141a4a', '#5a4a9f') + [...Array(60)].map((_, i) => `<circle cx="${(i * 313) % 2600 - 340}" cy="${(i * 197) % 620 - 60}" r="${3 + 2 * Math.abs(Math.sin(t * 2 + i))}" fill="#fff"/>`).join('') + LUA(1560, 170, 80);
const PAREDE = (c, d, chao) => `<rect x="-900" y="-900" width="3720" height="1760" fill="${c}"/>${[...Array(16)].map((_, i) => `<rect x="${-880 + i * 232}" y="-900" width="116" height="1760" fill="${d}"/>`).join('')}<rect x="-900" y="850" width="3720" height="1000" fill="${chao}" stroke="${INK}" stroke-width="11"/>`;
const PREDIO = (t, n, txt) => (n ? CEUN(t) : ceu('ceuPr', '#4fbdf0', '#c8f0fb') + NUV(t)) + MORRO(330, .45, n) + R(260, 90, 1400, 780, n ? '#6d5b9a' : '#ffcf86', 0, 13) + P('M200 90H1720L1660 -10H260Z', '#d9643a', 13) + R(400, 130, 1120, 170, '#8a3f24', 22, 12) + texto(960, 250, Math.min(120, 1500 / Math.max(6, txt.length)), esc(txt), '#fff', contorno(12))
  + [330, 1230].map(x => R(x, 380, 360, 300, n ? '#ffe08a' : '#7fc7d9', 10, 12) + `<path d="M${x + 180} 384v292" stroke="${INK}" stroke-width="10"/>`).join('') + R(780, 400, 360, 466, '#2f9e77', 12, 13) + `<circle cx="1094" cy="640" r="15" fill="#ffc21a" stroke="${INK}" stroke-width="8"/><rect x="-1500" y="866" width="5000" height="1000" fill="#6a627f" stroke="${INK}" stroke-width="12"/>`;
const ARV = (x, y, s) => G(x, y, s, 0, `<path d="M0 0V-260" stroke="${INK}" stroke-width="74"/><path d="M0 0V-260" stroke="#8a5a3a" stroke-width="52"/>` + chapado('M-190 -250C-260 -380 -150 -520 0 -540S260 -380 190 -250S-120 -170 -190 -250Z', '#4fb35a', '#36914a', -18, -14, 12));
// cada lugar recebe (t, noite, complemento depois dos dois-pontos, cena)
const LUGARES = {
  sala:(t, n) => SALAJ(t, n), cozinha:t => COZINHAJ(t), varanda:(t, n) => VARANDA(t, n), rua:(t, n) => RUA(t) + (n ? NOITE : ''), ladeira:(t, n) => LADEIRA(t) + (n ? NOITE : ''), feira:(t, n, x, c) => FEIRA(t, c.publico || 'ri'), escola:(t, n) => ESCOLA(t) + (n ? NOITE : ''), cantina:t => CANTINA(t),
  pista:(t, n, x, c) => PISTA(t, c.publico || 'olha'), quadra:(t, n, x, c) => QUADRA(t, c.publico || 'olha'), fundos_escola:t => FUNDOS(t), hospital:t => HOSPITAL(t), farmacia:t => FARMACIA(t), praia:(t, n) => PRAIA(t) + (n ? NOITE : ''), vazio:() => VAZIO(),
  raios:(t, n, x) => RAIOS(...acha(CORES, x || 'laranja', 'cor de raios'), t), predio:(t, n, x) => PREDIO(t, n, x || 'LOJA'), ceu:(t, n) => n ? CEUN(t) : fundo('ceuA', '#2f9be0', '#c8f0fb') + NUV(t) + G(-300, 420, 1.5, 0, NUV(t * 1.6, .95)),
  quarto:(t, n) => PAREDE(n ? '#4c4a86' : '#a9c8f5', n ? '#46447d' : '#9dbdec', n ? '#5b4668' : '#c98f52') + R(720, 140, 400, 320, n ? '#1c2358' : '#8fe0ff', 10, 13) + (n ? LUA(1000, 240, 40) : '') + `<path d="M920 146v308M726 300h388" stroke="${INK}" stroke-width="10"/>` + R(-260, 330, 300, 530, '#a8643a', 8, 12) + `<path d="M-110 336v520" stroke="${INK}" stroke-width="9"/>`,
  sala_de_aula:t => PAREDE('#ffe3b0', '#ffdca0', '#b98a5e') + R(420, 120, 1080, 440, '#2c6e49', 10, 18) + `<path d="M480 560h960" stroke="#a8643a" stroke-width="24"/>` + [0, 1, 2].map(i => `<path d="M${520 + i * 60} ${220 + i * 90}h${360 - i * 60}" stroke="#fff" stroke-width="9" opacity=".5" stroke-linecap="round"/>`).join('') + [-420, 1640, 2140].map(x => R(x, 200, 280, 300, '#9fe0f5', 8, 12)).join(''),
  parque:(t, n) => ceu('ceuK', '#4fbdf0', '#d8f5ff') + NUV(t) + MORRO(420, .35) + [-700, -250, 260, 1500, 1960, 2400].map((x, i) => ARV(x, 800 + (i % 2) * 30, .95 + (i % 3) * .14)).join('') + `<rect x="-1500" y="800" width="5900" height="1200" fill="#7ac74f" stroke="${INK}" stroke-width="12"/><path d="M-1500 930H4400V1060H-1500Z" fill="#e8cfa0"/>` + (n ? NOITE : ''),
};
const LIVRES = ['raios', 'vazio', 'ceu'], lugar = c => separa(c.fundo)[0], piso = (c, x) => lugar(c) === 'ladeira' ? chaoL(x) + 12 : LIVRES.includes(lugar(c)) ? 1010 : 965;

// ---------- caras, idades, gente ----------
const CARAS = { calmo:() => ({ sobr:[8, 4] }), feliz:() => ({ boca:'sorri', sobr:[14, 4], cora:.5 }), gargalha:t => ({ boca:'A', sobr:[18, 4], cora:.8, r:Math.sin(t * 16) * 2 }), triste:() => ({ boca:'triste', sobr:[16, 20], olhar:[0, .6], cy:8 }), choro:t => ({ boca:'triste', sobr:[20, 24], olhar:[0, .4], choro:.5 + Math.sin(t * 3) * .1 }),
  susto:() => ({ ...SUS }), surpreso:() => ({ boca:'O', sobr:[20, 2] }), bravo:() => ({ ...BRAVO, boca:'torta' }), preocupado:() => ({ ...PREO }), esforco:t => ({ boca:'amarelo', sobr:[-2, -16], suor:(t * .8) % 1 }), nervoso:t => ({ boca:'amarelo', sobr:[18, 14], suor:(t * .8) % 1 }),
  desconfiado:() => ({ boca:'torta', sobr:[4, -8] }), orgulhoso:() => ({ boca:'sorri', sobr:[10, -8] }), cansado:() => ({ boca:'torta', sobr:[2, 16], olhar:[0, .5], cy:8 }), decidido:() => ({ sobr:[0, -14] }), dormindo:() => ({ pisca:1, sobr:[4, 4] }) };
const OLHAR = { frente:[0, 0], esquerda:[-.85, 0], direita:[.85, 0], cima:[0, -.9], baixo:[0, .9] }, ASSIM = ['aponta', 'toca', 'baixa', 'oferece', 'empurra'];   // poses com lado: espelham quando a pessoa olha pra esquerda
const IDADES = { 6:K6, 8:K8, 10:K10, 13:{ kid:.35, s:.66 }, 16:{ s:.74 }, 30:{ s:.8 } };
const figura = (i, voz, fase) => (t, o) => GENTE(i, { pisca:pisca(t, fase), ...o, t, boca:M(voz, o.boca || 'M') });
const ATORES = { juca:J, vo:V, caio:C, nilton:N, moca:figura(0, 'moca', .2), moco:figura(1, 'moco', .9), senhora:figura(2, 'senhora', 1.4), senhor:figura(3, 'senhor', 1.8) }, VOZES = { narrador:1, jucap:1, ...ATORES }, ELENCO = { ...ATORES, bolacha:1 };
const ANDAR = { anda:7, corre:15 }, FAZ = ['parado', 'anda', 'corre', 'pula', 'salta', 'treme', 'cai', 'caido', 'voa', 'senta', 'chao', 'dorme'];
const posX = (p, k) => p.faz === 'dorme' && p.quem !== 'bolacha' ? Math.max(720, num(p.x, 960)) : p.ate === undefined ? num(p.x, 960) : lerp(num(p.x, 960), num(p.ate), k);
const medida = p => { const i = p.idade !== undefined || p.quem === 'juca' ? acha(IDADES, String(p.idade ?? ROT.idade ?? 16), 'idade') : IDADES[16]; return { kid:i.kid || 0, s:i.s * num(p.tam, 1) }; };
const pes = (c, p, x) => num(p.y, piso(c, x));
const cabeca = (c, p, k) => { const m = medida(p), x = posX(p, k); if(p.quem === 'bolacha') return [x, pes(c, p, x) - 150, .7]; if(p.faz === 'dorme') return [x - 290, pes(c, p, x) - 450, .62]; const h = p.faz === 'chao' ? 460 : 236 + lerp(300, 130, m.kid) + lerp(190, 250, m.kid); return [x, pes(c, p, x) - m.s * (h + (p.faz === 'voa' ? 230 : 0)), m.s * lerp(1, 1.32, m.kid)]; };
const naMao = (o, t) => { const q = typeof o === 'string' ? { tipo:o } : o, [f, , m] = acha(COISAS, q.tipo, 'coisa'); return G(0, -30, num(q.tam, 1) * m, num(q.gira, 0), f(q, t, 9)); };
function pessoa(c, p, u, t, k){
  acha(ELENCO, p.quem, 'personagem'); if(p.faz) umDe(FAZ, p.faz, 'faz');
  const x = posX(p, k) + (p.faz === 'treme' ? Math.sin(t * 44) * 4 : 0), y = pes(c, p, posX(p, k)), m = medida(p), anda = ANDAR[p.faz], v = p.vira ?? (p.ate !== undefined ? p.ate < num(p.x, 960) : p.olha === 'esquerda' && ASSIM.includes(p.pose)) ? -1 : 1;
  if(p.quem === 'bolacha') return BOLACHA({ t, x, y, s:1.1 * num(p.tam, 1), vira:v, g:num(p.gordura, .15), dorme:p.faz === 'dorme', lingua:p.cara !== 'triste' });
  const cara = acha(CARAS, p.faz === 'dorme' ? 'dormindo' : p.cara || 'calmo', 'cara')(t), ol = p.olha ? acha(OLHAR, p.olha, 'olha') : anda ? [.8 * v, 0] : cara.olhar || [0, 0];
  const q = { ...cara, x, y, ...m, vira:v, olhar:[ol[0] * v, ol[1]], ...(p.pose ? { pose:nomeDe(POSE, p.pose, 'pose') } : {}), ...(p.pe ? { pe:nomeDe(PE, p.pe, 'pe') } : {}), ...(p.gesso ? { gesso:1 } : {}), ...(p.novo ? { novo:1 } : {}), ...(p.chapeu ? { touca:tinta(p.chapeu) } : {}) };
  if(anda) Object.assign(q, { [p.faz]:1, fase:t * anda * num(p.ritmo, 1) });
  if(p.faz === 'pula') q.pulo = -Math.abs(Math.sin(u * 7)) * 130;
  if(p.faz === 'salta') q.pulo = -Math.sin(k * 3.14) * num(p.alto, 600);
  if(p.faz === 'voa') q.pulo = -230 + Math.sin(t * 3) * 30;
  if(p.faz === 'cai' || p.faz === 'caido') q.tomba = (p.faz === 'cai' ? eIO(prog(u, .15, .35)) : 1) * 84;
  if(p.faz === 'senta') q.sentado = 1;
  if(p.faz === 'chao') q.sentado = 2;
  if(p.mao) q.mao = naMao(p.mao, t);
  if(p.maoE) q.maoE = naMao(p.maoE, t);
  if(p.faz === 'dorme'){ const d = m.s * .66; return CAMA(x, y) + G(x - 290 + d * (236 + lerp(300, 130, m.kid) + lerp(190, 250, m.kid)), y - 440, 1, -88, ATORES[p.quem](t, { ...q, x:0, y:0, s:d, semSombra:1 })) + R(x - 190, y - 520, 590, 130, '#3d7bff', 40, 11) + [0, 1, 2].map(i => texto(x - 170 + i * 46, y - 590 - i * 52 - (t * 26 + i * 20) % 40, 52 + i * 22, 'z', '#fff', contorno(9))).join(''); }
  return (p.faz === 'senta' && !p.sem_cadeira ? CADEIRA(x, y + 5, m.s * 1.3) : '') + ATORES[p.quem](t, q);
}

// ---------- coisas: [desenho, 'b' = apoiada no chao | 'c' = centrada, tamanho na mao] ----------
const caminho = d => /^[MLHVCSQTAZ0-9 ,.\-]+$/i.test(d) ? d : falha(`caminho invalido: ${d}`);
const FORMA = { p:([d, c, w]) => P(caminho(d), tinta(c, '#fff'), num(w, 10)), l:([d, c, w]) => `<path d="${caminho(d)}" fill="none" stroke="${tinta(c, INK)}" stroke-width="${num(w, 10)}" stroke-linecap="round" stroke-linejoin="round"/>`,
  c:([x, y, r, c, w]) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${tinta(c, '#fff')}" stroke="${INK}" stroke-width="${num(w, 10)}"/>`, e:([x, y, a, b, c, w]) => `<ellipse cx="${num(x)}" cy="${num(y)}" rx="${num(a)}" ry="${num(b)}" fill="${tinta(c, '#fff')}" stroke="${INK}" stroke-width="${num(w, 10)}"/>`,
  r:([x, y, w, h, c, rx, sw]) => R(num(x), num(y), num(w), num(h), tinta(c, '#fff'), num(rx, 8), num(sw, 10)), t:([x, y, s, txt, c]) => texto(num(x), num(y), num(s), esc(txt), tinta(c, INK)) };
// texto em ate 3 linhas (separadas por |), centrado em y e do tamanho que cabe em larg
const escrito = (o, y, larg, max, cor) => { const l = String(o.texto ?? '').split('|'), s = Math.min(max, larg / (Math.max(2, ...l.map(q => q.length)) * .56)); return l.map((q, i) => texto(0, y + s * .35 + (i - (l.length - 1) / 2) * s * 1.15, s, esc(q), cor)).join(''); };
const ALCA = 'M-100 -330q-110 10 -80 100t100 60M100 -330q110 10 80 100t-100 60';
// o circulo de giz visto de cima, sendo riscado: valor = ate onde vai (0 a 1), parte = de onde comeca, seg = quanto demora; texto "quebra" parte o giz, "dedo" risca sem giz
const CIRCULO = (o, t, u) => {
  const seg = num(o.seg, 1.6), q = prog(u, 0, seg), k = lerp(num(o.parte, 0), num(o.valor, 1), q), a = k * Math.PI * 2 - Math.PI / 2, tr = q < 1 ? Math.sin(t * 38) * 4 : 0, x = Math.cos(a) * 285 + tr, y = Math.sin(a) * 285 + tr, C = 2 * Math.PI * 285, br = k >= 1 ? 1 : 0, cai = o.texto === 'quebra' ? prog(u, seg, .5) : 0;
  return '<rect x="-2000" y="-2000" width="4000" height="4000" fill="#7c879b"/>' + [...Array(46)].map((_, i) => `<ellipse cx="${(i * 383) % 1500 - 750}" cy="${(i * 271) % 2100 - 1050}" rx="${14 + i % 4 * 9}" ry="${6 + i % 3 * 4}" fill="${i % 3 ? '#6b7689' : '#93a0b5'}"/>`).join('') + '<path d="M-2000 -520H2000M-2000 560H2000M-470 -2000V2000M480 -2000V2000" stroke="#657084" stroke-width="12"/>'
    + (br ? `<circle r="${300 + Math.sin(t * 9) * 12}" fill="#ffe23d" opacity="${.3 + Math.sin(t * 9) * .1}"/>` : '') + `<g transform="rotate(-90)"><circle r="285" fill="none" stroke="#ffd02e" stroke-width="40" stroke-dasharray="${C * k} ${C}" stroke-linecap="round"/><circle r="285" fill="none" stroke="#fff3b0" stroke-width="12" stroke-dasharray="${C * k} ${C}" stroke-linecap="round"/></g>`
    + [...Array(7)].map((_, i) => `<circle cx="${x + Math.sin(i * 9 + t * 11) * 60}" cy="${y + Math.cos(i * 5 + t * 13) * 46}" r="${5 + i % 3 * 3}" fill="#ffe88a" opacity="${q < 1 ? .9 : 0}"/>`).join('')
    + (cai ? G(x - 150 * cai, y + 40 + 90 * cai, 1, -200 * cai, R(-26, -46, 52, 92, '#ffd02e', 8, 11)) : '') + G(x, y, 1, 0, '<path d="M70 70L330 900" stroke="#22141f" stroke-width="190" stroke-linecap="round"/><path d="M70 70L330 900" stroke="#8d5a3b" stroke-width="164" stroke-linecap="round"/><path d="M190 460L330 900" stroke="#22141f" stroke-width="232"/><path d="M196 480L330 900" stroke="#17b3a0" stroke-width="206"/>'
      + (o.texto === 'dedo' ? '' : G(0, 0, 1, -24, R(-27, o.texto === 'quebra' && cai ? -30 : -84, 54, o.texto === 'quebra' && cai ? 90 : 150, '#ffd02e', 8, 12))) + [[-34, 44, -40], [-6, 26, -26], [38, 22, -12]].map(([a, b, r]) => G(a, b, 1, r, '<rect x="-27" y="-34" width="54" height="118" rx="27" fill="#8d5a3b" stroke="#22141f" stroke-width="11"/>')).join(''));
};
const COISAS = {
  chinelo:[() => CHINELO(0, 0, 1, 0), 'c', .34], par_de_chinelos:[() => PAR(0, 0, 1), 'c', .25], ovo:[() => OVO(0, 0, 1), 'c', .9], ovo_quebrado:[() => OVO_QUEBRADO(0, 0, 1), 'b', .6], caixa:[o => R(-170, -230, 340, 230, '#d6a968', 6, 11) + R(-34, -230, 68, 230, '#f0d9a8', 0, 7) + (o.texto ? R(-140, -155, 280, 90, '#fffaf0', 6, 7) + escrito(o, -110, 250, 62, '#8a3f24') : ''), 'b', .6],
  onibus:[(o, t) => ONIBUS(0, 0, 1, t, { m:'olha' }), 'b', .2], onibus_frente:[(o, t) => ONIBUS_FRENTE(0, 0, 1, t, { m:'olha' }), 'b', .2], carro:[(o, t) => CARRO(0, 0, 1, tinta(o.cor, '#f0512d'), t, o.alarme), 'b', .3], trator:[(o, t) => TRATOR(0, 0, 1, t), 'b', .3], barraca:[(o, t) => BARRACA(0, 0, 1, 1, t, o.texto === 'ovos' ? OVOS : FRUTAS(tinta(o.cor, '#ff8a2b'))), 'b', .3],
  cadeira:[() => CADEIRA(0, 0, 1), 'b', .3], mesa:[o => MESA(0, 0, 1, o.texto === 'prato' ? PRATO : ''), 'b', .3], sofa:[() => SOFA(0, 0, 1), 'b', .3], cama:[() => CAMA(0, 0), 'b', .3], gol:[() => GOL(0, 0, 1), 'b', .3], balanca:[(o, t, u) => BALANCA(0, 0, 1, Math.min(u * 260, 400), o.texto === 'quebrada'), 'b', .3], escada:[() => ESCADA(-320, 0), 'b', .3], arvore:[() => ARV(0, 0, 1), 'b', .3],
  xicara:[() => XICARA, 'c', 1], mao_grande:[() => MAO(0, 0, 1, 0, '#b87345', '#955833'), 'c', .2], pe_grande:[o => PEZAO(0, 0, 2, nomeDe(PE, o.texto || 'chinelo', 'pe')), 'b', .1], turma:[(o, t) => TURMA(-420, -110, 6, 2, 160, -100, 1, t, nomeDe(MBOCA, o.texto || 'ri', 'humor da turma')), 'b', .2],
  cronometro:[(o, t, u) => CRONO(0, 0, 1, esc(o.texto || '10 s'), u * 5), 'c', .4], contador:[(o, t, u) => CONTADOR(u, 1.8, num(o.valor, 100), 0, 0, 1, esc(o.texto || '')), 'c', .3], placa:[o => `<path d="M0 0V-240" stroke="${INK}" stroke-width="40"/><path d="M0 0V-240" stroke="#a8643a" stroke-width="20"/>` + R(-230, -440, 460, 220, tinta(o.cor, '#ffc21a'), 16, 12) + escrito(o, -330, 400, 100, INK), 'b', .4],
  papel:[o => R(-170, -220, 340, 440, '#fffaf0', 8, 11) + (o.texto ? escrito(o, 0, 290, 80, INK) : [0, 1, 2, 3, 4].map(i => `<path d="M-120 ${-140 + i * 66}H${i === 4 ? 20 : 120}" stroke="#b7afc6" stroke-width="13" stroke-linecap="round"/>`).join('')), 'c', .42], celular:[o => R(-130, -240, 260, 480, '#2b2438', 36, 11) + R(-104, -200, 208, 390, tinta(o.cor, '#8fe0ff'), 12, 7) + (o.texto ? escrito(o, 0, 180, 70, INK) : ''), 'c', .34],
  relogio:[(o, t, u) => `<circle r="190" fill="#fffaf0" stroke="${INK}" stroke-width="18"/>` + [...Array(12)].map((_, i) => `<path d="M0 -166V-140" stroke="${INK}" stroke-width="11" transform="rotate(${i * 30})"/>`).join('') + `<path d="M0 0V-130" stroke="${INK}" stroke-width="14" stroke-linecap="round" transform="rotate(${u * num(o.valor, 40)})"/><path d="M0 0V-84" stroke="${INK}" stroke-width="18" stroke-linecap="round" transform="rotate(${200 + u * num(o.valor, 40) / 12})"/><circle r="14" fill="#d3261d"/>`, 'c', .35],
  calendario:[o => R(-180, -210, 360, 420, '#fffaf0', 22, 12) + R(-180, -210, 360, 110, '#e3262e', 22, 12) + texto(0, -130, 62, esc(o.titulo || 'DIA'), '#fff') + escrito({ texto:o.texto || '1' }, 50, 310, 220, INK), 'c', .4],
  porta:[o => R(-160, -560, 320, 560, '#3a3348', 8, 13) + (o.texto === 'aberta' ? P('M-160 -560L-300 -520V40L-160 0Z', tinta(o.cor, '#2f9e77'), 13) : R(-160, -560, 320, 560, tinta(o.cor, '#2f9e77'), 8, 13) + `<circle cx="110" cy="-270" r="17" fill="#ffc21a" stroke="${INK}" stroke-width="8"/>`), 'b', .2],
  dinheiro:[o => [2, 1, 0].map(i => G(i * 10, -i * 22, 1.3, -i * 2, NOTA(esc(o.texto || '100'), '#8fd0a0', '#2a6b3c'))).join(''), 'c', .6], moeda:[o => MOEDA(0, 0, 3.4, esc(o.texto || '1')), 'c', .35], bola:[() => `<circle r="120" fill="#fffaf0" stroke="${INK}" stroke-width="12"/>` + P('M0 -46L44 -14L27 37H-27L-44 -14Z', INK, 4) + [0, 72, 144, 216, 288].map(a => `<path d="M0 -46V-112" stroke="${INK}" stroke-width="9" transform="rotate(${a})"/>`).join(''), 'c', .6],
  livro:[o => R(-150, -200, 300, 400, tinta(o.cor, '#3d7bff'), 12, 12) + R(-150, -200, 44, 400, '#22141f', 8, 6) + (o.texto ? G(22, 0, 1, 0, escrito(o, 0, 220, 70, '#fff')) : ''), 'c', .4], trofeu:[() => `<path d="${ALCA}" fill="none" stroke="${INK}" stroke-width="40"/><path d="${ALCA}" fill="none" stroke="#e09a0c" stroke-width="20"/>` + P('M-120 -370H120Q120 -150 30 -120V-60H90V0H-90V-60H-30V-120Q-120 -150 -120 -370Z', '#ffc21a', 12), 'b', .5],
  circulo:[(o, t, u) => CIRCULO(o, t, u), 'c', 0],
  estrela:[() => P('M0 -170L50 -56L170 -45L79 38L106 158L0 95L-106 158L-79 38L-170 -45L-50 -56Z', '#ffc21a', 12), 'c', .4], coracao:[o => P('M0 150C-220 -10 -150 -170 -70 -160C-20 -158 0 -110 0 -90C0 -110 20 -158 70 -160C150 -170 220 -10 0 150Z', tinta(o.cor, '#e8363d'), 12), 'c', .4], seta:[o => P('M-170 -45H40V-120L190 0L40 120V45H-170Z', tinta(o.cor, '#e8363d'), 13), 'c', .4],
  fogo:[(o, t) => G(0, 0, [1, 1 + Math.sin(t * 13) * .06], Math.sin(t * 9) * 2, P('M-130 0C-190 -140 -90 -190 -80 -310C-20 -270 0 -220 10 -170C40 -220 50 -270 40 -370C150 -280 190 -110 120 0Z', '#ff6b3d', 12) + P('M-66 0C-100 -80 -40 -120 -30 -190C30 -140 90 -80 60 0Z', '#ffc21a', 1)), 'b', .3], pedra:[() => chapado('M-190 0L-160 -150L-50 -230L90 -210L180 -90L190 0Z', '#8d8798', '#6f6a7d', -20, -10, 12), 'b', .4],
  lampada:[(o, t) => `<circle r="230" fill="#fff6c9" opacity="${.3 + Math.sin(t * 5) * .08}"/>` + P('M-60 90Q-130 20 -120 -50Q-100 -160 0 -160T120 -50Q130 20 60 90Z', '#ffe23d', 12) + R(-56, 90, 112, 70, '#7c8aa8', 10, 11), 'c', .4], mochila:[o => `<path d="M-60 -330q0 -80 60 -80t60 80" fill="none" stroke="${INK}" stroke-width="22"/>` + P('M-150 0V-230Q-150 -340 0 -340T150 -230V0Z', tinta(o.cor, '#e8363d'), 12) + R(-96, -150, 192, 120, '#fff3dc', 14, 10), 'b', .5],
  panela:[(o, t) => FUMACINHA(-60, -240, t) + chapado('M-190 -170H190V-30Q190 0 150 0H-150Q-190 0 -190 -30Z', '#c9d2e0', '#9aa6bb', -10, -10, 12) + R(-250, -190, 500, 36, '#7c8aa8', 14, 10), 'b', .5], sol:[(o, t) => G(0, 0, 1, t * 12, [...Array(12)].map((_, i) => `<path d="M0 -190V-250" stroke="#ffb52e" stroke-width="26" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('')) + `<circle r="150" fill="#ffe23d" stroke="${INK}" stroke-width="12"/>`, 'c', .3], lua:[() => LUA(0, 0, 170), 'c', .3],
};
for(const [n, d] of Object.entries(ROT.desenhos || {})){ ONDE_ERRO = `desenho "${n}"`; if(Object.hasOwn(COISAS, n)) falha('ja existe uma coisa com esse nome'); const s = d.formas.map(([f, ...a]) => acha(FORMA, f, 'forma')(a)).join(''); COISAS[n] = [() => s, d.centro ? 'c' : 'b', num(d.mao, .35)]; }
const MEXE = ['parado', 'cai', 'surge', 'flutua', 'gira', 'balanca', 'treme', 'vai', 'cresce', 'pula', 'some'];
const naLadeira = (c, o, apoio) => lugar(c) === 'ladeira' && apoio === 'b' && o.tipo !== 'barraca';
function coisa(c, o, u0, t, k){
  if(o.faz) umDe(MEXE, o.faz, 'faz de coisa');
  const [f, apoio] = acha(COISAS, o.tipo, 'coisa'), u = u0 - num(o.atraso, 0), x0 = num(o.x, 960), y0 = num(o.y, apoio === 'b' ? piso(c, x0) : 540); let x = x0, y = y0, s = num(o.tam, 1), r = num(o.gira, 0) + (naLadeira(c, o, apoio) ? ANG : 0), ex = '';
  if(u < 0) return o.faz === 'cai' || o.faz === 'surge' ? '' : G(x, y, s, r, f(o, t, 0));
  if(o.faz === 'cai'){ const q = prog(u, 0, .22), p = piso(c, x); y = lerp(y0 - 1300, y0, q * q); if(!o.leve) ex = POEIRA(x, p, 1.5 * Math.min(1.4, s + .3), prog(u, .22, .7)) + PEDRAS(x, p - 60, .9, prog(u, .22, 1)) + RACHA(x, p + 10, 1.4, prog(u, .22, .2)); }
  if(o.faz === 'surge') s *= eBack(prog(u, 0, .3));
  if(o.faz === 'flutua') y += Math.sin(t * 2.4) * 22;
  if(o.faz === 'gira') r += t * 120;
  if(o.faz === 'balanca') r += Math.sin(t * 5) * 7;
  if(o.faz === 'treme'){ x += Math.sin(t * 47) * 6; r += Math.sin(t * 39) * 1.5; }
  if(o.faz === 'pula') y -= Math.abs(Math.sin(t * 6)) * 70;
  if(o.faz === 'cresce') s *= lerp(1, num(o.vezes, 1.8), eIO(k));
  if(o.faz === 'some') s *= 1 - eIO(prog(u, 0, .4));
  if(o.faz === 'vai'){ if(!Array.isArray(o.ate)) falha(`coisa "${o.tipo}" com faz "vai" precisa de "ate":[x, y]`); x = lerp(x0, num(o.ate[0]), k); y = naLadeira(c, o, apoio) && o.ate[1] === undefined ? piso(c, x) : lerp(y0, num(o.ate[1], y0), k); }
  return (s <= 0 ? '' : G(x, y, o.vira ? [-s, s] : s, r, f(o, t, u))) + ex;
}

// ---------- camera e cena ----------
const CAMERA = { aberta:1.08, media:1.4, perto:1.75, rosto:2.25 }, MOVE = ['entra', 'sai', 'parada', 'direita', 'esquerda', 'mergulho'];
function plano(c, nome, k){
  const z = acha(CAMERA, nome, 'camera'), ps = c.pessoas || [], cs = c.coisas || [], ld = lugar(c) === 'ladeira';
  if(nome === 'aberta' && c.em === undefined){ const x = ld && ps.length ? clamp(posX(ps[0], k), 500, 2000) : 960; return [z, x, ld ? piso(c, x) - 330 : 590]; }
  const p = c.em === undefined ? ps[0] : ps.find(q => q.quem === c.em), o = !p && (c.em === undefined ? cs[0] : cs.find(q => q.tipo === c.em));
  if(p){ const [x, y, s] = cabeca(c, p, k); return [z * (nome === 'aberta' ? 1 : clamp(.74 / s, .8, 1.2)), x, y + { aberta:210, media:150, perto:70, rosto:28 }[nome]]; }
  if(o){ const b = acha(COISAS, o.tipo, 'coisa')[1] === 'b', x = num(o.x, 960), y = num(o.y, b ? piso(c, x) : 540), q = o.faz === 'vai' ? k : 0, xk = lerp(x, num(o.ate?.[0], x), q); return [z, xk, (b && ld ? piso(c, xk) : lerp(y, num(o.ate?.[1], y), q)) - (b ? 170 * num(o.tam, 1) : 0)]; }
  if(c.em !== undefined) falha(`camera em "${c.em}", mas isso nao esta na cena`);
  return [z, 960, 560];
}
const LUGSELO = { cima:[960, 200], esquerda:[430, 270], direita:[1490, 270], baixo:[960, 930], centro:[960, 560], baixo_esquerda:[430, 900], baixo_direita:[1490, 900] };
const EFEITOS = { confete:(u, t) => CONFETE(u, t), clarao:u => CLARAO(u), linhas:(u, t) => LINHAS(t, -1, .5), escurece:(u, t, k) => TURVO('#0c0620', eIO(k) * .8), sombra:() => TURVO('#1a1450', .35), lembranca:() => TURVO('#ffcf6b', .28), perigo:(u, t) => TURVO('#ff2d2d', .16 + Math.sin(t * 7) * .1),
  chuva:(u, t) => TURVO('#1c2a5a', .22) + [...Array(70)].map((_, i) => `<path d="M${(i * 283) % 2000 - 40} ${((i * 211 + t * 1900) % 1300) - 100}l-12 70" stroke="#bfe6ff" stroke-width="6" opacity=".7" stroke-linecap="round"/>`).join('') };
// em pe: a tela mostra x de 420 a 1500 e y de -520 a 1400; gente e coisas da cena sao enquadradas juntas
let EMPE = false;
const todo = s => EMPE ? `<g transform="translate(960 540) scale(2) translate(-960 -540)">${s}</g>` : s;
function emPe(c, [z, x, y]){
  const l = c.em === undefined ? [...(c.pessoas || []).map((p, i) => [posX(p, .5), 190]), ...(c.coisas || []).flatMap(o => [[num(o.x, 960), Math.min(400, 270 * num(o.tam, 1))], ...(o.faz === 'vai' ? [[num(o.ate?.[0], 960), Math.min(400, 270 * num(o.tam, 1))]] : [])])] : [];
  if((c.coisas || [])[0]?.tipo === 'circulo') return [1.42, 960, 560];
  if(l.length < 2) return [Math.max(z, 1.35), x, y];
  const e = Math.min(...l.map(q => q[0] - q[1])), d = Math.max(...l.map(q => q[0] + q[1])); return [clamp(1080 / (d - e), .72, Math.max(z, 1.35)), (e + d) / 2, y];
}
const selo = (s, u) => { const q = typeof s === 'string' ? { texto:s } : s, [x, y] = acha(LUGSELO, q.onde || 'cima', 'lugar do selo'); if(EMPE === 'titulo') return ''; if(EMPE) return SELO(u - num(q.atraso, .1), esc(q.texto), 960, -130, Math.min(200, 900 / (Math.max(2, q.texto.length) * .56)), tinta(q.cor, '#ffe23d'), num(q.gira, -3)); return SELO(u - num(q.atraso, .1), esc(q.texto), x, y, Math.min(num(q.tam, 170), (/esquerda|direita/.test(q.onde || '') ? 760 : 1700) / (Math.max(2, q.texto.length) * .56)), tinta(q.cor, '#ffe23d'), num(q.gira, -3)); };
function balao(c, a, b){   // do lado da cabeca de quem fala, sem sair da tela
  const p = (c.pessoas || []).find(q => q.quem === c.balao.em) || falha(`balao "em": "${c.balao.em}" nao esta na cena`), w = Math.max(260, c.balao.texto.length * 32 + 90), [hx, hy, hs] = cabeca(c, p, .5), s = (a[0] + b[0]) / 2, x = (hx - (a[1] + b[1]) / 2) * s + 960, y = (hy - (a[2] + b[2]) / 2) * s + 540, l = x < 960 ? 1 : -1;
  if(EMPE){ const f = Math.min(1, 1020 / w); return G(960, clamp(y - 300 * hs * s, -250, 700), f, 0, BALAO(0, 0, w, esc(c.balao.texto), 56, clamp(x - 960, 80 - w / 2, w / 2 - 100))); }
  return BALAO(clamp(x + l * (170 * hs * s + w / 2), w / 2 + 30, 1890 - w / 2), clamp(y - 120 * hs * s, 130, 900), w, esc(c.balao.texto), 56, -l * (w / 2 - 70));
}
function desenhaCena(c, u, t, k){
  const mv = umDe(MOVE, c.move || 'entra', 'move'), cam = c.camera || 'aberta', cs = c.coisas || [], pinta = l => l.map(o => coisa(c, o, u, t, k)).join('');
  if(c.publico) acha(MBOCA, c.publico, 'publico');
  const dentro = acha(LUGARES, lugar(c), 'fundo')(t, !!c.noite, separa(c.fundo)[1], c) + pinta(cs.filter(o => !o.frente)) + (c.pessoas || []).map(p => pessoa(c, p, u, t, k)).join('') + pinta(cs.filter(o => o.frente));
  let a = plano(c, cam, 0), b = plano(c, mv === 'mergulho' ? 'rosto' : cam, 1);
  if(EMPE){ a = emPe(c, a); b = emPe(c, b); }
  if(mv === 'entra') b[0] *= 1.09;
  if(mv === 'parada') b[0] *= 1.02;
  if(mv === 'sai') a[0] *= 1.12;
  if(mv === 'direita') b[1] += 110 / b[0];
  if(mv === 'esquerda') b[1] -= 110 / b[0];
  const cai = cs.find(o => o.faz === 'cai' && !o.leve), d = cai ? treme(u, num(cai.atraso, 0) + .22, 34) : c.treme ? [Math.sin(t * 50) * 5, Math.cos(t * 43) * 6] : [0, 0];
  return Z(mv === 'mergulho' ? eIO(k) : k, a, b, dentro, d) + todo((c.efeitos || []).map(e => acha(EFEITOS, e, 'efeito')(u, t, k)).join('')) + (c.faixa ? G(EMPE ? 380 : 0, EMPE ? -330 : 0, 1, 0, FAIXA(u, esc(c.faixa), 110 + c.faixa.length * 35)) : '')
    + (c.balao ? balao(c, a, b) : '') + [].concat(c.selo || []).map(s => selo(s, u)).join('');
}

// ---------- monta as falas ----------
let fundoAntes = '';
// sons da cena quando o roteiro nao diz: passagem na troca de lugar, baque do que cai, estalo do que surge
const sonsDe = c => c.sons || [...(c.fundo !== fundoAntes ? [['whoosh', 0]] : []), ...(c.coisas || []).filter(o => ['cai', 'surge'].includes(o.faz)).map(o => o.faz === 'cai' ? ['queda', num(o.atraso, 0) + .2] : ['pop', num(o.atraso, 0)]), ...(c.selo ? [['pop', .1]] : [])];
ROT.capitulos.forEach((cap, ic) => {
  CAP(cap.nome, cap.musica);
  cap.falas.forEach((f, i) => {
    const onde = ONDE_ERRO = `capitulo "${cap.nome}", fala ${i + 1} ("${(f.texto || 'muda').slice(0, 40)}")`, w = (f.texto || '').split(/\s+/).map(limpo), sons = []; let ult = -1;
    if(f.quem) acha(VOZES, f.quem, 'quem fala'); else if(!(f.mudo > 0)) falha('fala sem "quem" precisa de "mudo" com os segundos');
    const cenas = (f.cenas || []).map((c, j) => {
      const n = j ? w.findIndex((x, q) => q > ult && x === limpo(c.na || '')) : 0; if(n <= ult) falha(`cena ${j + 1}: a palavra "${c.na}" nao aparece na fala depois da cena anterior`); ult = n;
      if(!c.fundo) falha(`cena ${j + 1} sem "fundo"`);
      for(const [s, d] of sonsDe(c)) sons.push([s, j ? n : '+0', num(d, 0)]); fundoAntes = c.fundo;
      return [n, (u, t, k) => { ONDE_ERRO = `${onde}, cena ${j + 1}`; return desenhaCena(c, u, t, k); }];
    });
    F(f.quem || null, f.texto || '', cenas.length ? cenas : null, { ...(f.pausa !== undefined ? { p:num(f.pausa) } : {}), ...(f.mudo ? { dur:num(f.mudo) } : {}), ...(f.musica ? { mus:f.musica } : {}), s:sons });
  });
  if(!ic){   // vinheta do canal logo depois da abertura
    ONDE_ERRO = 'vinheta'; const o = ROT.capa.coisa, [fn, ap] = acha(COISAS, o.tipo, 'coisa'), l = ROT.vinheta.map((x, i) => [x, [480, 620, 780][i], [86, 150, 120][i], i === 1 ? '#ffe23d' : '#fff']);
    F(null, '', [(u, t) => RAIOS('#1677c9', '#2fb6ff', t) + CLARAO(u) + [270, 1650].map((x, i) => G(x, ap === 'b' ? 760 : 580, num(o.tam, 1) * .6, (i ? 8 : -8) + Math.sin(t * 3 + i) * 3, fn(o, t, 9))).join('') + LOGO(u, 960, 250, 1.25) + l.map(([x, y, s, c], i) => SELO(u - .25 - i * .15, esc(x), 960, y, Math.min(s, 1080 / (x.length * .56)), c, i === 1 ? -2 : 0)).join('')], { dur:2.3, s:[['batida', '+0'], ['brilho', '+.5']] }); fundoAntes = '';
  }
});
// capa em pe de cada corte: Juca gigante de susto e a coisa da historia embaixo do texto. k = corte ("capa": "LINHA|LINHA", "coisa": {...})
const COR_CAPA = [['#ff7a3d', '#ff9a55'], ['#7a3fd0', '#9359e8'], ['#1677c9', '#2f93e6']];
function CAPA_EM_PE(k, n){
  ONDE_ERRO = 'capa do corte'; const c = ROT.capa, o = k.coisa || c.coisa, [f, ap] = acha(COISAS, o.tipo, 'coisa'), l = String(k.capa || c.texto).toUpperCase().split('|'), s = Math.min(270, 960 / (Math.max(...l.map(q => q.length)) * .58));
  const rec = 'filter:' + [[9, 0], [-9, 0], [0, 9], [0, -9]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(' ') + ' drop-shadow(0 18px 0 rgba(20,10,36,.45))';
  return RAIOS(...COR_CAPA[(n + ROT.titulo.length) % 3], 3, 540, 1100) + `<ellipse cx="640" cy="1120" rx="640" ry="640" fill="#fff3c4" opacity=".5" style="filter:blur(70px)"/><g style="${rec}">${JUCA({ t:0, x:690, y:2420, s:1.75, pose:'susto', ...acha(CARAS, k.cara || 'susto', 'cara')(0), olhar:[-.6, .3], semSombra:1 })}</g><g style="${rec}">${G(330, ap === 'b' ? 1720 : 1520, Math.min(1.25, num(o.tam, 1)), num(o.gira, -7), f(o, 0, 9))}</g>`
    + l.map((q, i) => G(540, 270 + s * (.5 + i) * 1.04, 1, -3, texto(0, s * .35, s, esc(q), i && i === l.length - 1 ? '#fff' : '#ffe23d', contorno(s * .22)))).join('');
}
// capa: com "cena", o momento mais forte da historia; sem ela, Juca grande na esquerda e a coisa na direita. Ate 2 linhas de texto
function CAPA(){
  ONDE_ERRO = 'capa'; const c = ROT.capa, o = c.coisa, [f, ap] = acha(COISAS, o.tipo, 'coisa'), l = String(c.texto).split('|'), x = 1330, s = Math.min(l.length > 1 ? 190 : 290, 1080 / (Math.max(...l.map(q => q.length)) * .58));
  if(c.cena){ const tx = acha({ esquerda:560, centro:960, direita:1360 }, c.lado || 'centro', 'lado do texto'), z = Math.min(s * 1.15, (2 * Math.min(tx, 1920 - tx) - 80) / (Math.max(...l.map(q => q.length)) * .58)), y0 = c.altura === 'baixo' ? 1040 - z * l.length : 40; return desenhaCena({ ...c.cena, move:'parada', selo:null, balao:null, faixa:null }, 9, .4, 1) + l.map((q, i) => G(tx, y0 + z * (.5 + i), 1, -3, texto(0, z * .35, z, esc(q), i ? '#fff' : '#ffe23d', contorno(z * .2)))).join(''); }
  return fundo('cp', '#ff7a3d', '#ffc45c', '#fff0c9') + MORRO(400, .5) + '<rect x="-100" y="700" width="2200" height="500" fill="#6a627f"/>' + RACHA(x, 960, 2, 1) + PEDRAS(x, 760, 1.2, .42) + POEIRA(x, 1000, 2.2, .35) + G(x, ap === 'b' ? 1010 : 760, num(o.tam, 1), num(o.gira, 0), f(o, 0, 9))
    + JUCA({ t:0, x:360, y:1545, s:1.45, pose:'oferece', ...acha(CARAS, c.cara || 'susto', 'cara')(0), olhar:[.8, .2], semSombra:1 }) + l.map((q, i) => G(1300, 130 + s * (.5 + i), 1, -4, texto(0, s * .35, s, esc(q), '#ffe23d', contorno(s * .18)))).join('');
}
