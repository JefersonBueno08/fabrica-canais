// Motor da serie: le window.EP (roteiro + tempos da voz) e desenha qualquer instante t do episodio.
// Formato do roteiro: MANUAL-SERIE.md. Nome desconhecido (personagem, pose, fundo, objeto) = erro claro, nunca um quadro vazio.
const { R: ROT, T: TEMPO, D } = window.EP, stage = document.getElementById('stage');
const pega = (tab, k, o) => { if(!(k in tab)) throw new Error(`${o} desconhecido: "${k}". Use: ${Object.keys(tab).join(', ')}`); return tab[k]; };
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
// video deitado (1920x1080): a mesma cena com o cenario continuando dos lados e as pecas espalhadas na largura. mostra(t) desenha no formato que LARGO mandar
let LARGO = false; const CINE = ['cidade', 'suspense'].includes(ROT.modelo), NOV = () => LARGO && !CINE, ZL = CINE ? .72 : .74, YL = CINE ? 960 : 1935 - 540 / ZL;   // na cidade quem compoe a cena e a camera; na novela (NOV) as pecas mudam de lugar
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' })[c]);
const CORES = { laranja:['#ff8a2b', '#ffa04f'], amarelo:['#ffb52e', '#ffc95c'], rosa:['#ff8fb1', '#ffa6c1'], verde:['#2aa36b', '#36b87b'], azul:['#3a7f9c', '#4790ad'], vermelho:['#b93518', '#c8452a'], roxo:['#4b3a8f', '#5947a3'] };

// ---------- figurantes: mesma anatomia do elenco ----------
const gente = (c, cab, rosto = '') => p => { const cfg = { som:'#8a5030', iris:'#4a2d18', vel:3, fase:1, ...c };
  return CORPO(p, { ...cfg, manga:cfg.roupa }, cab(cfg) + ROSTO2(p, cfg, cfg.cab, .88) + rosto, `<path d="M-44 -166Q0 -108 44 -166" fill="${cfg.som}" stroke="${INK}" stroke-width="9"/>` + (cfg.gravata ? P('M-18 -120H18L10 -86L30 90L0 130L-30 90L-10 -86Z', cfg.gravata, 8) : '') + (cfg.extra || '')); };
const curto = c => orelhas(c) + chapado(ROSTO, c.pele, c.som, -22, -6) + P('M-126 -20C-140 -150 -70 -186 10 -180C100 -180 142 -130 126 -20Q110 -92 60 -104Q-30 -84 -92 -100Q-114 -70 -126 -20Z', c.cab, 9);
const comprido = c => P('M0 -186C-170 -190 -160 -20 -158 150H158C160 -20 170 -190 0 -186Z', c.cab, 9) + chapado(ROSTO, c.pele, c.som, -22, -6) + P('M-124 0C-140 -110 -80 -170 0 -168C80 -170 140 -110 124 0Q104 -84 20 -116Q-70 -90 -124 0Z', c.cab, 9);
const careca = c => orelhas(c) + chapado('M-120 -30C-126 -176 126 -176 120 -30C120 62 66 130 0 130C-66 130 -120 62 -120 -30Z', c.pele, c.som, -22, -6) + P('M-124 10Q-140 -50 -118 -80Q-104 -40 -108 10ZM124 10Q140 -50 118 -80Q104 -40 108 10Z', c.cab, 7);
const ELENCO = { lia:p => ELENCO.menina(p), bia:p => ELENCO.miuda(p), lurdes:LURDES, saci:SACI, iara:IARA, lobisomem:LOBO, teo:TEO, cida:VO, leo:LEO, clara:CLARA,
  chefe:gente({ pele:'#e0a27c', som:'#bf7c55', cab:'#5a4a44', roupa:'#3b4a7a', roupaS:'#2b365c', gravata:'#e3262e', longa:true }, careca),
  cliente:gente({ pele:'#8d5a3b', som:'#6d4229', cab:'#22141f', roupa:'#3d7bff', roupaS:'#2c5cc4' }, curto),
  freguesa:gente({ pele:'#c98a5c', som:'#a56a40', cab:'#3d1a0b', roupa:'#b0568a', roupaS:'#8b3f6b' }, comprido),
  velha:gente({ pele:'#c9a183', som:'#a67f62', cab:'#e6e2ee', roupa:'#3a2d5c', roupaS:'#241a3a' }, c => P('M-158 130L-176 190L-140 168L-122 206L-92 168L-60 200L-40 140H40L60 200L92 168L122 206L140 168L176 190L158 130Z', c.cab, 9) + comprido(c) + `<path d="M-142 -30Q-152 60 -146 142M-120 40Q-128 90 -120 142M142 -30Q152 60 146 142M120 40Q128 90 120 142M-14 -172Q-90 -150 -116 -64M14 -172Q90 -150 116 -64M-6 -160Q-50 -146 -78 -112M8 -160Q50 -146 74 -106" fill="none" stroke="#a79fbd" stroke-width="7" stroke-linecap="round"/><path d="M-92 34q14 10 30 6M92 34q-14 10 -30 6M-40 -92Q0 -100 40 -92" fill="none" stroke="#a67f62" stroke-width="6" stroke-linecap="round"/>`),
  menino:gente({ pele:'#e9a877', som:'#cf8656', cab:'#a5572f', roupa:'#ffc21a', roupaS:'#d89a10' }, curto),
  miuda:gente({ pele:'#a86a44', som:'#87502f', cab:'#2a1a14', roupa:'#8fd3ff', roupaS:'#5fb0e6' }, comprido),
  menina:gente({ pele:'#7b4a2e', som:'#5f3621', cab:'#2f2430', roupa:'#ff5f9a', roupaS:'#d43f78' }, comprido),
  gerente:gente({ pele:'#e9b48c', som:'#cc8d62', cab:'#22141f', roupa:'#e3262e', roupaS:'#b0141c', gravata:'#ffc21a', longa:true }, curto) };
Object.assign(ELENCO, GENTE_NOVA(gente));

// modelo "Na minha cidade" (MODELO-CIDADE.md): camera de verdade, corpo inteiro, chicote. Sem esse campo, tudo fica como sempre foi.
const SUS = ROT.modelo === 'suspense';   // suspense: cenario apagado, garoa, neblina e destaque vermelho

// ---------- poses: cada uma devolve olhos, boca e bracos no instante t ----------
const ab = (ex, ey, hx, hy, mao = 'aberta') => ({ bE:{ e:[-ex, ey], h:[-hx, hy], mao, ang:-105 }, bD:{ e:[ex, ey], h:[hx, hy], mao, ang:-75 } });
const POSES = {
  normal:t => ({ sobr:[8, 4], boca:'M', bE:{ e:[-190, 40], h:[-150, 150] }, bD:{ e:[190, 40], h:[150, 150] } }),
  feliz:t => ({ sobr:[18, 4], boca:'sorri', cora:.7, cr:Math.sin(t * 3) * 3, ...ab(230, 40, 205, -30 + Math.sin(t * 5) * 14) }),
  comemora:t => ({ sobr:[26, 0], boca:'A', abre:1.2, r:Math.sin(t * 7) * 3, cr:-Math.sin(t * 7) * 5, dy:-Math.abs(Math.sin(t * 7)) * 50, ...ab(240, -60, 215, -320) }),
  triste:t => ({ sobr:[8, 17], boca:'triste', abre:.85, olhar:[0, .7], orelha:1, cr:-4 + Math.sin(t * 1.7) * 2, semRabo:1, bE:{ e:[-200, 90], h:[-40, 130] }, bD:{ e:[200, 90], h:[44, 138] } }),
  susto:t => ({ sobr:[28, 14], boca:'susto', abre:1.28, pupila:.7, orelha:.4, ...ab(240, -10, 212, -180) }),
  bravo:t => ({ sobr:[8, -11], boca:'torta', cr:Math.sin(t * 2) * 2, bE:{ e:[-250, 60], h:[-128, 110] }, bD:{ e:[250, 60], h:[128, 110] } }),
  nervoso:t => ({ sobr:[22, 14], boca:'amarelo', pupila:.8, suor:(t * .9) % 1, orelha:.35, cr:Math.sin(t * 5) * 5, olhar:[Math.sin(t * 5) > 0 ? .8 : -.8, 0], ...ab(230, 60, 170, -70) }),
  vergonha:t => ({ sobr:[22, 17], boca:'torta', cora:1.7, olhar:[.5, .7], cr:7, orelha:.8, ...ab(235, 30, 168, -200) }),
  pensa:t => ({ sobr:[18, -4], boca:'torta', olhar:[Math.sin(t * 1.5) > 0 ? .7 : -.7, -.7], cr:Math.sin(t * 2) * 4, bE:{ e:[-210, 70], h:[-60, 125] }, bD:{ e:[230, 110], h:[92, -112] } }),
  aponta:t => ({ sobr:[18, -2], boca:'sorri', cr:3, bE:{ e:[-210, 60], h:[-150, 130] }, bD:{ e:[230, 20], h:[232, -150 + Math.sin(t * 8) * 10], mao:'aponta', ang:-80 } }),
  confiante:t => ({ sobr:[10, -8], boca:'sorri', abre:1.05, cr:-3, bE:{ e:[-250, 60], h:[-130, 130] }, bD:{ e:[230, 20], h:[180, -120] } }),
  explica:t => ({ sobr:[16, 4], boca:'sorri', cr:Math.sin(t * 2.6) * 3, ...ab(235, 60, 215 + Math.sin(t * 4) * 12, -20 + Math.cos(t * 4) * 22) }),
  canta:t => ({ sobr:[26, 8], boca:Math.abs(Math.sin(t * 7)) > .45 ? 'A' : 'O', abre:.12, cr:Math.sin(t * 3.4) * 6, r:Math.sin(t * 3.4) * 3, ...ab(240, 10, 215, -130 + Math.sin(t * 3.4) * 20) }),
  uiva:t => ({ sobr:[26, 12], boca:'O', bocaS:1.1, abre:.12, cr:-16, cy:-28, ...ab(250, 0, 215, -130) }),
  segura:t => ({ sobr:[16, 4], boca:'sorri', olhar:[0, .5], bE:{ e:[-250, 60], h:[-185, 40] }, bD:{ e:[250, 60], h:[185, 40] } }),
};
// mesmo rosto, bracos diferentes: a mesma pose repetida pelo mesmo personagem nunca sai igual duas vezes seguidas
const solto = { e:[190, 40], h:[150, 150] }, cintura = { e:[250, 60], h:[128, 110] }, nuca = { e:[262, -120], h:[158, -290] }, esq = b => ({ ...b, e:[-b.e[0], b.e[1]], h:[-b.h[0], b.h[1]] });
const juntas = { bE:{ e:[-200, 90], h:[-40, 130] }, bD:{ e:[200, 90], h:[44, 138] } }, um = (e, d) => ({ bE:esq(e), bD:d });
const GESTOS = {
  susto:[um(nuca, nuca), um(solto, { e:[215, 80], h:[60, 60] })], nervoso:[juntas, um(solto, nuca)], vergonha:[um(solto, nuca), juntas],
  feliz:[um(cintura, cintura), um(cintura, { e:[230, 20], h:[180, -120] })], explica:[um(cintura, { e:[235, 60], h:[215, -40] }), um({ e:[215, 90], h:[130, 70] }, { e:[215, 90], h:[130, 70] })],
  comemora:[um(cintura, { e:[245, -60], h:[215, -320] })],
};
{ const vez = {}; for(const c of ROT.cenas) for(const x of [c, ...(c.cortes || [])]) for(const q of x.personagens || []){ const g = GESTOS[q.pose], k = q.quem + q.pose; if(!g || q.segura || (x.objetos || c.objetos || []).some(o => o.em === q.quem)) continue; const n = (vez[k] = (vez[k] ?? -1) + 1) % (g.length + 1); if(n) q.gesto = g[n - 1]; } }
const OLHA = { frente:[0, 0], esquerda:[-.9, 0], direita:[.9, 0], cima:[0, -1], baixo:[0, .8] };

// ---------- fundos ----------
const nuvens = (t, c = '#fff') => [[170, 330, 1], [760, 290, .75]].map(([x, y, s]) => `<path transform="translate(${x + t * 9} ${y}) scale(${s})" d="M-120 30q-10-50 46-50q20-54 76-34q50-14 60 34q60 0 50 50z" fill="${c}" opacity=".85"/>`).join('');
const CHAO = `<rect x="-100" y="1500" width="1280" height="120" fill="#d8cbd6" stroke="${INK}" stroke-width="11"/><rect x="-100" y="1620" width="1280" height="500" fill="#57506b" stroke="${INK}" stroke-width="11"/><path d="M60 1800h220M430 1800h220M800 1800h220" stroke="#ffc21a" stroke-width="20"/>`;
function PREDIO(t, txt = 'LOJA', noite){   // qualquer lugar com letreiro: ESCOLA, BANCO, MERCADAO, PREFEITURA...
  const s = Math.min(130, 860 / Math.max(4, txt.length) * 1.55);
  return `<rect x="-100" y="-100" width="1280" height="2120" fill="${noite ? '#1d2450' : '#8fd6ee'}"/>` + (noite ? ESTRELAS(t) : nuvens(t)) + R(60, 560, 960, 950, noite ? '#6d5b9a' : '#ffcf86', 0, 12) + P('M20 560L120 450H960L1060 560Z', '#d9643a', 12) + R(120, 610, 840, 190, '#8a3f24', 22, 12) + texto(540, 705 + s * .36, s, esc(txt), '#fff6c9', contorno(12))
    + [130, 700].map(x => R(x, 880, 250, 290, noite ? '#ffe08a' : '#7fc7d9', 10, 11) + `<path d="M${x + 125} 884v282" stroke="${INK}" stroke-width="9"/>`).join('') + R(420, 900, 240, 606, '#2f9e77', 12, 12) + CHAO;
}
function CASAS(t, noite){
  return `<rect x="-100" y="-100" width="1280" height="2120" fill="${noite ? '#1d2450' : '#8fd6ee'}"/>` + (noite ? ESTRELAS(t) + LUA(820, 480, 100) : nuvens(t)) + [0, 1, 2].map(i => { const X = i * 400 - 60; return R(X, 760, 380, 750, (noite ? ['#8a5f7c', '#8d7a6a', '#6d5b9a'] : ['#ffb394', '#ffe08a', '#b9a3dd'])[i], 0, 11) + P(`M${X - 24} 760L${X + 60} 650H${X + 320}L${X + 404} 760Z`, '#d9643a', 10) + R(X + 50, 850, 110, 150, noite ? '#ffe08a' : '#7fc7d9', 8, 9) + R(X + 220, 850, 110, 150, noite ? '#ffe08a' : '#7fc7d9', 8, 9) + R(X + 130, 1160, 130, 350, '#8a3f24', 8, 9); }).join('') + CHAO;
}
const FEIRA = t => CASAS(t, false) + P('M60 700H1020L1060 860H20Z', '#f0512d', 12) + [0, 1, 2, 3].map(i => `<path d="M${180 + i * 220} 704L${160 + i * 235} 856h95L${285 + i * 220} 704Z" fill="#fff3dc"/>`).join('') + `<path d="M90 860V1500M990 860V1500" stroke="${INK}" stroke-width="30"/><path d="M90 860V1500M990 860V1500" stroke="#fff3dc" stroke-width="14"/>`;
const PALCO = t => `<rect width="1080" height="1920" fill="#2b1f52"/><path d="M540 -100L60 1900H1020Z" fill="#ffe9a8" opacity=".25"/>${P('M-100 -100H230Q250 900 60 1960H-100Z', '#c2345c', 12)}${P('M1180 -100H850Q830 900 1020 1960H1180Z', '#c2345c', 12)}`;
const AZULEJO = t => { let a = '<rect x="-100" y="-100" width="1280" height="2120" fill="#9fd3da"/>'; for(let i = 0; i < 9; i++) for(let j = 0; j < 15; j++) a += `<rect x="${i * 130 - 30}" y="${j * 130 - 20}" width="122" height="122" rx="10" fill="${(i + j) % 2 ? '#bfe9ee' : '#d9f4f5'}"/>`; return a; };
const FUNDOS = { pensao:t => PENSAO(t), pensao_aberta:t => PENSAO(t, [1, 1, 1]), sala:t => SALA(t, false), sala_noite:t => SALA(t, true), escritorio:t => ESCRITORIO(t, false), escritorio_noite:t => ESCRITORIO(t, true),
  padaria:t => INTERIOR(t), fachada_padaria:t => FACHADA(t, '7', 1e9, 1e9), cozinha:t => COZINHA(t, false), cozinha_noite:t => COZINHA(t, true), cozinha_apagada:t => COZINHA(t, true, true), rua:t => CASAS(t, false), rua_noite:t => CASAS(t, true), feira:FEIRA, palco:PALCO, cidade:t => CIDADE(t, false), cidade_noite:t => CIDADE(t, true), vila:t => CIDADE(t, false, true), vila_noite:t => CIDADE(t, true, true), deposito:DEPOSITO, porta:t => PORTA(t, 0), porta_aberta:t => PORTA(t, 1), banheiro:AZULEJO,
  noite:t => `<defs><linearGradient id="noite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a4a"/><stop offset="1" stop-color="#5a3f94"/></linearGradient></defs><rect x="-100" y="-100" width="1280" height="2120" fill="url(#noite)"/>${ESTRELAS(t)}<path d="M-100 1560V1330h150v-80h120v130h170v-190h130v210h190v-130h150v90h170v-170h200v860H-100z" fill="#1c1538"/>` };
const fundo = (nome, t) => { const [a, b, c] = String(nome).split(':');
  if(a === 'detalhe'){ const p = PLANOS.findLast(x => t >= x.t - 1e-6); return pega(DETALHES, b, 'detalhe')(t, prog(t, p.t, p.fim - p.t), c); }
  if(a === 'raios') return raios(...pega(CORES, b || 'laranja', 'cor de raios'), t);
  if(a === 'predio' || a === 'predio_noite') return PREDIO(t, b, a === 'predio_noite');
  return pega(FUNDOS, a, 'fundo')(t); };

const estica = s => LARGO ? `<g transform="translate(540 0) scale(2.6 1) translate(-540 0)">${s}</g>` : s;
function cenario(nome, t){
  const s = fundo(nome, t), a = String(nome).split(':')[0]; if(!LARGO) return s; if(a === 'raios' || a === 'palco') return estica(s);
  const lado = (/^(predio|fachada|pensao|feira)/.test(a) ? CASAS(t, /noite/.test(a)).replace('#8fd6ee', a.startsWith('fachada') ? 'url(#ceu)' : a.startsWith('pensao') ? 'url(#ceu2)' : '#8fd6ee') : s.replace(/<text[\s\S]*?<\/text>/g, '')).replace(LUA(820, 480, 100), '');   // espelhado, letreiro sairia ao contrario: rua ganha casas vizinhas
  if(/^(cidade|vila|detalhe)/.test(a)) return s; const [e, d] = /^(porta|deposito)/.test(a) ? [-400, 1500] : [0, 1080];   // cidade ja e larga
  const peca = (x, v, d) => `<g transform="translate(${x} 0) scale(${v} 1)"><g clip-path="url(#peca)">${d}</g></g>`;
  return `<clipPath id="peca"><rect x="${e}" y="-400" width="${d - e}" height="2700"/></clipPath>` + peca(2 * e + 2, -1, lado) + peca(2 * d - 2, -1, lado) + peca(0, 1, s);
}

// ---------- objetos: desenhados num quadrado de uns 440 de lado ----------
const ESTRELA = `<path d="M0 -150L44 -50L150 -40L70 34L94 140L0 84L-94 140L-70 34L-150 -40L-44 -50Z" fill="#ffc21a" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>`;
const OBJETOS = { flor:FLOR, sabonete:SABONETE, perfume:PERFUME,
  pizza:() => PIZZA(0, 0, .8, 0), pao:() => PAO(0, 10, 2.3), doce:() => G(0, 90, .9, 0, CUPCAKE()), coracao:() => CORACAO(0, 10, 5), estrela:() => ESTRELA, lua:() => LUA(0, 0, 170),
  nota:o => G(0, 0, 1.5, 0, NOTA(esc(o.texto || '10'), '#f29b8b', '#8d2c22')), moeda:o => MOEDA(0, 0, 3.4, esc(o.texto || '1')),
  relogio:o => R(-230, -100, 460, 200, '#2b2440', 30, 12) + texto(0, 46, 140, esc(o.texto || '07:00'), '#ff6b5e'),
  calendario:o => R(-180, -200, 360, 420, '#fffaf0', 22, 12) + R(-180, -200, 360, 110, '#e3262e', 22, 12) + texto(0, -122, 66, esc(o.titulo || 'FALTAM'), '#fff') + texto(0, 110, 220, esc(o.texto || '6'), INK) + texto(0, 190, 62, 'DIAS', INK),
  celular:o => R(-120, -210, 240, 420, '#2b2440', 38, 12) + R(-96, -170, 192, 330, '#d9f4ff', 12, 7) + quebra(o.texto || '', 46, 180, 0, -10, INK),
  cartaz:o => R(-270, -150, 540, 300, '#fffaf0', 14, 12) + (o.titulo ? R(-270, -150, 540, 96, '#3d7bff', 14, 10) + texto(0, -82, 60, esc(o.titulo), '#fff') : '') + quebra(o.texto || '', 76, 500, 0, o.titulo ? 50 : 0, INK),
  carta:o => R(-220, -150, 440, 300, '#fff6dc', 10, 12) + `<path d="M-216 -144L0 30L216 -144" fill="none" stroke="${INK}" stroke-width="11"/><circle cy="20" r="42" fill="#e3262e" stroke="${INK}" stroke-width="9"/>`,
  caixa:() => R(-190, -90, 380, 250, '#d6a968', 8, 12) + `<path d="M-186 -40H186" stroke="#b5843f" stroke-width="12"/>`, saco:o => P('M-120 170L-134 -150Q-60 -190 0 -150T134 -150L120 170Z', '#f6e3bd', 11) + R(-104, -30, 208, 86, '#fff', 8, 7) + texto(0, 30, 48, esc(o.texto || 'FARINHA'), INK),
  presente:() => R(-150, -90, 300, 250, '#3d7bff', 10, 12) + R(-30, -90, 60, 250, '#ffc21a', 0, 8) + P('M0 -90Q-120 -210 -130 -110Q-100 -80 0 -90Q120 -210 130 -110Q100 -80 0 -90Z', '#ffc21a', 10),
  mala:() => R(-190, -110, 380, 260, '#8a3f24', 24, 12) + P('M-70 -110V-160H70V-110', 'none', 22) + R(-30, -20, 60, 50, '#ffc21a', 8, 8), chave:() => `<g fill="none" stroke="${INK}" stroke-width="52"><circle cx="-90" r="66"/><path d="M-24 0H170M110 0V70M170 0V60"/></g><g fill="none" stroke="#ffc21a" stroke-width="28"><circle cx="-90" r="66"/><path d="M-30 0H168M110 0V64M168 0V54"/></g>`,
  trofeu:() => P('M-110 -170H110Q110 20 0 50Q-110 20 -110 -170Z', '#ffc21a', 12) + P('M-30 50H30V110H90V160H-90V110H-30Z', '#dd9a10', 12), ideia:() => P('M-100 -60C-100 -200 100 -200 100 -60C100 10 50 20 46 80H-46C-50 20 -100 10 -100 -60Z', '#ffe07a', 12) + R(-46, 84, 92, 66, '#8593b3', 12, 10),
  musica:(o, t) => MUSICA(-90, Math.sin(t * 5) * 22, 1.9, '#ffd02e') + MUSICA(110, -60 + Math.cos(t * 5) * 22, 1.5, '#ff8fb1'), pergunta:() => texto(0, 130, 400, '?', '#ffd02e', contorno(36)), alerta:() => texto(0, 130, 400, '!', '#ff4d4f', contorno(36)),
  balao:o => P('M-240 -130Q-240 -170 -200 -170H200Q240 -170 240 -130V60Q240 100 200 100H20L-50 170L-40 100H-200Q-240 100 -240 60Z', '#fff', 11) + quebra(o.texto || '...', 80, 430, 0, -35, INK),
  desenho:o => { if(!o.svg || /<\s*(script|image|foreignObject|use|iframe)|href|on\w+\s*=|url\(\s*["']?http/i.test(o.svg)) throw new Error('objeto "desenho" precisa de "svg" só com formas (path, circle, rect, g...)'); return o.svg; },
};
Object.assign(OBJETOS, BICHOS);
const medir = document.createElement('canvas').getContext('2d');
const largura = (s, txt) => { medir.font = `${s}px 'Lilita One'`; return medir.measureText(txt).width; };
function quebra(txt, s, larg, x, y, cor){   // ate 3 linhas, diminui a letra se nao couber
  const ws = String(txt).split(' '); let ls;
  for(;; s -= 4){ ls = ['']; for(const w of ws){ const j = (ls.at(-1) + ' ' + w).trim(); if(largura(s, j) <= larg || !ls.at(-1)) ls[ls.length - 1] = j; else ls.push(w); } if(s <= 24 || (ls.length <= 3 && ls.every(l => largura(s, l) <= larg))) break; }
  return ls.map((l, i) => texto(x, y + (i - (ls.length - 1) / 2) * s * 1.08 + s * .34, s, esc(l), cor)).join('');
}

// ---------- tempo: cada cena dura da sua fala ate a proxima; "cortes" trocam o quadro no meio ----------
// abertura: o que a fala promete ja aparece no primeiro quadro (e a imagem que faz a pessoa parar de rolar)
{ const c = ROT.cenas[0], k = c.camera; if(c.objetos?.length){ c.objetos.forEach(o => delete o.quando); if(k === 'rosto') c.camera = 'afasta'; else if(k?.de === 'rosto' && k.para && k.para !== 'rosto') c.camera = k.para; } }
const PLANOS = [], CUES = [];
const falasDe = i => TEMPO[i].w;
const quando = (o, i, ini) => { if(o?.quando == null) return ini; const alvo = norm(o.quando), ws = falasDe(i).filter(w => norm(w.w) === alvo), w = ws.find(w => w.start >= ini - .3) || ws[0]; /* dita antes do corte: ja aconteceu */ if(!w) throw new Error(`cena ${i + 1}: a palavra "${o.quando}" não está na fala "${ROT.cenas[i].fala}"`); return w.start - .05; };
ROT.cenas.forEach((c, i) => {
  const ini = i ? TEMPO[i].ini - .12 : 0; PLANOS.push({ t:ini, c, i, desde:ini });
  let antes = c; for(const k of c.cortes || []){ const t = quando(k, i, ini); antes = { ...antes, close:undefined, objetos:undefined, grande:undefined, carimbo:undefined, conta:undefined, ...k }; PLANOS.push({ t, c:antes, i, desde:t }); }
});
PLANOS.sort((a, b) => a.t - b.t); PLANOS.forEach((p, n) => p.fim = PLANOS[n + 1]?.t ?? D);
const VOT = ROT.votacao, nVot = VOT ? ROT.cenas.length - 3 : Infinity;   // as 3 ultimas cenas (A, B, comenta) o voz.py cria sozinho

const LUGAR = { 1:{ centro:540, esquerda:330, direita:750 }, 2:{ esquerda:292, direita:792, centro:540 }, 3:{ esquerda:215, centro:540, direita:870 }, 4:{ esquerda:170, centro:420, direita:910, meio_direita:665 } };
const alto = c => (c.objetos || []).some(o => !o.lugar || o.lugar === 'alto') || c.grande || c.carimbo;
// deitado: um personagem fica de um lado e o que aparece na cena (texto, conta, objetos) do outro
const ladoL = c => { const ps = c.personagens || [], cheia = c.grande || c.conta || c.carimbo || c.objetos?.some(o => !o.em); return ps.length !== 1 || !cheia ? { x:540, cx:540 } : ps[0].lugar === 'direita' ? { x:1030, cx:-110 } : { x:50, cx:1190 }; };
function ondeL(c, o){
  const l = c.objetos.filter(q => !q.em && !Array.isArray(q.lugar)), j = l.indexOf(o), m = l.length, { x, cx } = ladoL(c), so = (c.personagens || []).length < 2;
  if(c.conta) return so && x !== cx ? [x + (x < cx ? -600 : 600), 850 + j * 400, .8] : [540 + (j - (m - 1) / 2) * 300, 610, .5];
  if(!so) return [540 + (j - (m - 1) / 2) * 400, 790, m > 1 ? .8 : .95];
  return [cx + (j - (m - 1) / 2) * 470, c.grande || c.carimbo ? 1330 : 1130, m > 1 ? 1 : c.grande || c.carimbo ? 1.25 : 1.7];
}
const piso = c => PISO[String(c.fundo).split(':')[0].replace('_aberta', '')] || 1560;
const contaPe = c => !!c.conta && !LARGO && !!c.personagens?.length && !c.personagens.some(q => Array.isArray(q.lugar));   // em pe: a conta fica em cima e o rosto embaixo dela
function elenco(p, t){
  const { c, i } = p, ps = c.personagens || [], n = Math.min(4, Math.max(1, ps.length));
  const base = contaPe(c) ? 1 : { 1:alto(c) ? (c.balcao ? 1.12 : 1.42) : 1.72, 2:1.34, 3:1.06, 4:.92 }[n];
  return ps.map((q, j) => {
    if(NOV() && !Array.isArray(q.lugar)){ const s = { 1:c.balcao ? 1.3 : 1.62, 2:c.balcao ? 1.2 : 1.45, 3:c.balcao ? 1.1 : 1.3, 4:1.05 }[n] * ({ grande:1.1, pequeno:.74 }[q.tamanho] ?? 1); return { q, s, x:n === 1 ? ladoL(c).x : 540 + (pega(LUGAR[n], q.lugar || Object.keys(LUGAR[n])[j], 'lugar') - 540) * (n > 2 ? 2.1 : c.conta ? 3.4 : c.objetos?.length ? 2.7 : 1.8), y:1935 - 262 * s - (c.balcao ? 250 : 0), j }; }
    if(Array.isArray(q.lugar)){ const [x, s, sobe = 0] = q.lugar; return { q, s, x:x + (q.anda || 0) * (t - p.desde), y:piso(c) - sobe - 562 * s, j, corpo:true }; }   // corpo inteiro: [x, tamanho, altura do chao]
    const s = base * ({ grande:1.18, normal:1, pequeno:.74 }[q.tamanho || 'normal'] ?? 1), x = pega(LUGAR[n], q.lugar || (n === 1 ? 'centro' : Object.keys(LUGAR[n])[j]), 'lugar');
    return { q, s, x:!LARGO ? x : c.conta && n === 1 ? -60 : 540 + (x - 540) * 1.6, y:1935 - 262 * s - (c.balcao ? 250 : 0), j };   // deitado: a conta fica no meio e quem fala do lado
  }).sort((a, b) => a.s - b.s);
}
// ninguem troca de pose de repente: braco, sobrancelha e corpo saem da pose anterior e passam um pouco do ponto antes de assentar
const misto = (a, b, k) => typeof b === 'number' ? lerp(typeof a === 'number' ? a : 0, b, k) : Array.isArray(b) && b.every(x => typeof x === 'number') ? b.map((x, i) => lerp(Array.isArray(a) ? a[i] ?? x : x, x, k)) : b && typeof b === 'object' ? { ...b, e:misto(a?.e, b.e, k), h:misto(a?.h, b.h, k) } : b;
const passa = (de, para, k) => { const m = { ...para }; for(const c of ['bE', 'bD', 'sobr', 'cr', 'r', 'dy', 'cora']) if(para[c] != null || de[c] != null) m[c] = misto(de[c], para[c] ?? (Array.isArray(de[c]) ? de[c] : 0), k); return m; };
const poseDe = (q, t) => ({ ...pega(POSES, q.pose || 'normal', 'pose')(t), ...q.gesto });
// quem fala da um impulso com a cabeca em cada palavra e um pulinho na palavra em destaque
const impulso = (i, t) => { const w = falasDe(i).findLast(x => t >= x.start), u = w ? (t - w.start) / .24 : 1; return u < 1 ? [Math.sin(u * Math.PI), (ROT.cenas[i].destaque || []).some(d => String(d).split(/\s+/).some(x => norm(x) === norm(w.w)))] : [0, false]; };
function pessoas(p, t, filtro = () => true){
  const antes = PLANOS[PLANOS.indexOf(p) - 1];
  return elenco(p, t).filter(e => filtro(e.q)).map(({ q, s, x, y, j, corpo }) => {
    const { c, i } = p, u = t - p.t, de0 = antes?.c.personagens?.find(x => x.quem === q.quem) || { pose:'normal' }, pose = antes ? passa(poseDe(de0, t + j * .7), poseDe(q, t + j * .7), eBack(prog(u, 0, .34))) : poseDe(q, t + j * .7), fala = norm(ROT.cenas[i].quem || 'narrador') === q.quem, v = fala ? visema(falasDe(i), t) : null;
    const k = q.entra ? eBack(prog(t, p.desde + .05, .4)) : 1, de = x < 540 ? -700 : 700, olhar = q.olha ? pega(OLHA, q.olha, 'olhar') : pose.olhar || [x < 400 ? .5 : x > 680 ? -.5 : 0, 0];
    const { dy = 0, ...resto } = pose, [imp, forte] = fala ? impulso(i, t) : [0, false], mola = 1 + (antes ? -.07 * Math.exp(-u * 9) * Math.cos(u * 26) : 0) + Math.sin(t * 2.3 + j * 1.7) * .008 + (forte ? imp * .035 : 0); resto.cr = (resto.cr || 0) + imp * (forte ? 5 : 2) * (i % 2 ? 1 : -1);
    const vira = b => ({ ...b, e:[-b.e[0], b.e[1]], h:[-b.h[0], b.h[1]], ang:-180 - (b.ang ?? -90) });
    if(x > 680 && q.pose === 'aponta') [resto.bE, resto.bD] = [vira(resto.bD), vira(resto.bE)];   // quem esta na direita aponta pra dentro
    const fig = pega(ELENCO, q.quem, 'personagem')({ t:t + j, pisca:q.fecha ? 1 : pisca(t, j * .8 + .3), frente:true, ...resto, visual:q.visual, roupa:q.roupa, olhar, boca:v || (fala && pose.boca === 'A' ? 'sorri' : pose.boca) });
    const seg = q.segura ? G(0, 20, .8, 0, objeto(typeof q.segura === 'string' ? { tipo:q.segura } : q.segura, t)) : '';
    const colado = (c.objetos || []).filter(o => o.em === q.quem).map((o, n) => { const a = quando(o, i, p.desde - 1), [ox, oy, os] = o.lugar; return G(ox, oy, os * (t < a ? 0 : eBack(prog(t, a, .25))), Math.sin(t * 3 + n) * 4, objeto(o, t)); }).join('');   // objeto grudado no personagem (cabeca, mao)
    return G(lerp(x + de, x, k), y + dy * s + 562 * s * (1 - mola) - (forte ? imp * 16 * s : 0) - (q.anda ? Math.abs(Math.sin(t * 9)) * 14 * s : 0), [s * (2 - mola), s * mola], 0, (corpo ? PERNAS(t + j, q.anda, q.calca || (q.quem === 'clara' ? cCLA.pele : undefined), undefined, q.quem === 'saci') : '') + fig + seg + colado);
  }).join('');
}
const objeto = (o, t) => pega(OBJETOS, o.tipo, 'objeto')(o, t);
const ONDE = { alto:[540, 600, 1], alto_esquerda:[260, 560, .8], alto_direita:[820, 560, .8], centro:[540, 880, 1.7], esquerda:[230, 1000, .85], direita:[850, 1000, .85] }, ONDE_L = { ...ONDE, alto_esquerda:[40, 760, 1.35], alto_direita:[1040, 760, 1.35], esquerda:[-60, 1000, 1.2], direita:[1140, 1000, 1.2] };   // deitado: ocupa a largura
// objeto no cenario: lugar [x, tamanho, altura do chao], fila, anda (px/s), cresce [de, ate], vira (olha pra esquerda)
function noChao(o, p, t, k){
  const [x, s, sobe = 0] = o.lugar, v = Math.abs(o.anda || 0), [a, b] = o.cresce || [1, 1], g = lerp(a, b, eIO(prog(t, quando(o, p.i, p.desde), Math.max(.4, (p.fim - p.desde) * .8))));
  return [...Array(o.fila || 1)].map((_, n) => { const pulo = (v || o.fila ? Math.abs(Math.sin(t * 9 + n * 1.1)) * 16 : 0) * s; return G(x + (o.anda || 0) * (t - p.desde) - n * (o.passo || 130) * (o.vira ? -1 : 1), piso(p.c) - sobe - pulo, [s * g * k * (o.vira ? -1 : 1), s * g * k * (1 + Math.sin(t * 5 + n) * .015)], 0, `<ellipse cx="0" cy="4" rx="150" ry="18" fill="${INK}" opacity=".2"/>` + G(0, -150, 1, 0, objeto(o, t + n * .37))); }).join('');
}
function coisas(p, t, atras = false){
  return (p.c.objetos || []).map((o, j) => { if(o.em || !!o.atras !== atras) return ''; const a = p.t === 0 ? -1 : quando(o, p.i, p.desde + .12 + j * .18), k = eBack(prog(t, a, .32)); if(k <= 0) return ''; if(Array.isArray(o.lugar)) return noChao(o, p, t, k); const [x, y, s] = NOV() ? ondeL(p.c, o) : pega(LARGO ? ONDE_L : ONDE, o.lugar || 'alto', 'lugar do objeto'); return G(x, y, k * s, (j % 2 ? 4 : -4) + Math.sin(t * 2.4 + j) * 2, objeto(o, t)); }).join('');
}
function extras(p, t){
  const { c, i, desde } = p, so = (c.personagens || []).length < 2, X = NOV() ? (so ? ladoL(c).cx : 250) : 540, topo = NOV() ? (!so ? 650 : c.objetos?.length ? 900 : 1130) : 0; let s = '';
  if(c.grande){ const g = typeof c.grande === 'string' ? { texto:c.grande } : c.grande, k = eBack(prog(t, quando(g, i, desde + .1), .28)), tam = Math.min(230, 900 / largura(100, g.texto) * 100); if(k > 0) s += G(X, topo || 560, k * (!NOV() ? 1 : so ? 1.25 : .72), -4, texto(0, 0, tam, esc(g.texto), g.cor === 'verde' ? '#8dffa0' : g.cor === 'vermelho' ? '#ff6b5e' : '#fff', contorno(32))); }
  if(c.carimbo){ const g = typeof c.carimbo === 'string' ? { texto:c.carimbo } : c.carimbo, tam = Math.min(150, 1250 / g.texto.length) * (!NOV() ? 1 : so ? 1.3 : .7); s += CARIMBO(t, quando(g, i, desde + .3), X, topo || 520, esc(g.texto), g.cor === 'verde' ? '#1f8f55' : '#d3261d', -7, tam); }
  if(c.conta){ const L = c.conta.linhas, k = eBack(prog(t, desde, .35)), h = 300 + L.length * 100 + 190, passo = Math.min(.45, (p.fim - desde - 1) / (L.length + 1));
    const e = contaPe(c) ? Math.min(1, 790 / h) : 1; s += G(NOV() && !so ? 540 : X, lerp(2100, NOV() ? 1130 : LARGO ? 900 : contaPe(c) ? 275 + h * e / 2 : 820, k), e, -2, R(-400, -h / 2, 800, h, '#fffaf0', 10, 12) + texto(0, -h / 2 + 110, 92, esc(c.conta.titulo || 'A CONTA'), INK) + `<path d="M-320 ${-h / 2 + 150}H320" stroke="#d8c3a5" stroke-width="8" stroke-dasharray="16 14"/>`
      + L.map(([n, v], j) => t < desde + .35 + j * passo ? '' : `<text x="-330" y="${-h / 2 + 250 + j * 100}" font-size="${Math.min(74, 410 / largura(74, n) * 74)}" fill="${INK}">${esc(n)}</text><text x="330" y="${-h / 2 + 250 + j * 100}" font-size="74" fill="${/^\s*[-−]/.test(v) ? '#d3261d' : '#1f8f55'}" text-anchor="end">${esc(v)}</text>`).join('')
      + (t > desde + .35 + L.length * passo ? G(0, h / 2 - 110, eBack(prog(t, desde + .35 + L.length * passo, .3)), 0, R(-350, -80, 700, 150, '#ffc21a', 22, 10) + texto(0, 28, Math.min(92, 640 / largura(92, c.conta.total) * 92), esc(c.conta.total), INK)) : '')); }
  return s;
}
function votacao(t){
  const A = TEMPO[nVot].ini - .05, B = TEMPO[nVot + 1].ini - .05, C = TEMPO[nVot + 2].ini - .05, alvo = t < B ? -1 : t < C ? 1 : 0, tab = x => { const o = VOT[x].icone; return G(0, -8, .44, 0, objeto(typeof o === 'string' ? { tipo:o } : o, t)); };
  const l = x => { const [a, b = ''] = VOT[x].carta; if(largura(62, a) > 400 || largura(62, b) > 400) throw new Error(`votacao ${x}: cada linha da carta precisa ser mais curta: "${a}" / "${b}"`); return [esc(a), esc(b)]; };
  const [xA, xB, yC, yB] = LARGO ? [-170, 1250, 1020, 1570] : [290, 790, 612, 1700];
  return estica(raios(...CORES[VOT.cor || 'roxo'], t, 540, 1000)) + pega(ELENCO, VOT.quem, 'personagem')({ t, abana:6, x:540, y:1730, s:1.45, cr:alvo * 8, olhar:[alvo, alvo ? -.8 : 0], abre:1.15, sobr:[22, alvo ? 12 : 4], boca:alvo ? 'torta' : 'sorri', pisca:pisca(t, 1.4), frente:true, ...ab(250, -20, 222, -150 + Math.sin(t * 5) * 8) })
    + CARTA(t, xA, A, 'A', '#f0512d', ...l('A'), tab('A'), -4, yC) + CARTA(t, xB, B, 'B', '#3d7bff', ...l('B'), tab('B'), 4, yC) + CTA(t, C, yB);
}
// camera: 'rosto', 'meio', 'tudo' ou [x, y, zoom]. { de, para, quando }: segura em "de" e, na palavra, vai rapido ate "para"; sem "quando", anda a cena toda.
const CAMERAS = { rosto:{ de:'rosto', para:'rosto' }, aproxima:{ de:'tudo', para:'meio' }, afasta:{ de:'meio', para:'tudo' }, tudo:{ de:'tudo', para:'tudo' } };
const foco = p => { const ps = p.c.personagens || [], f = p.c.camera?.quem || norm(ROT.cenas[p.i].quem || ''); return ps.find(q => q.quem === f) || ps[0]; };
function ponto(nome, p, t){
  nome = { afasta:'tudo', aproxima:'meio' }[nome] || nome; // o roteirista às vezes usa o nome do movimento dentro de de/para
  const perto0 = LARGO && String(p.c.fundo).split('_')[0] in PISO ? 1.4 : 1;   // deitado: plano aberto mais perto, gente grande na tela
  if(Array.isArray(nome)) return [nome[0], nome[1], nome[2] * perto0];
  if(nome === 'tudo'){   // em pe: fecha ate a gente e as coisas da cena encherem a largura, sem metade da tela de asfalto
    const l = !LARGO && String(p.c.fundo).split('_')[0] in PISO ? elenco(p, t) : []; if(!l.length || l.some(e => !e.corpo)) return [540, 960, perto0];
    const b = [...l.map(e => [e.x, 215 * e.s]), ...(p.c.objetos || []).filter(o => !o.em).map(o => Array.isArray(o.lugar) ? [o.lugar[0], 250 * o.lugar[1] * Math.max(...(o.cresce || [1]))] : [540, 540])], e = Math.min(...b.map(([x, r]) => x - r)), d = Math.max(...b.map(([x, r]) => x + r)), z = clamp(1080 / (d - e + 60), 1, 1.5);
    return [lerp(540, (e + d) / 2, z > 1 ? 1 : 0), 960 + (z - 1) * 480, z]; }
  const q = foco(p), e = q && elenco(p, t).find(x => x.q === q); if(!e) return [540, 960, 1];   // so objeto na cena: plano aberto
  if(nome !== 'rosto' && nome !== 'meio') throw new Error(`câmera desconhecida: "${nome}". Use: rosto, meio, tudo ou [x, y, zoom]`);
  const perto = e.corpo ? 2 / e.s : Math.max(1.22, 2.25 / e.s), z = nome === 'rosto' ? perto : e.corpo ? 1.15 / e.s : Math.sqrt(perto); return [e.x, e.y - 318 * e.s + (nome === 'rosto' ? 80 : 90) / z, z];
}
function lente(p, t){
  const c = contaPe(p.c) ? 'tudo' : p.c.camera || 'tudo', k = typeof c === 'string' ? pega(CAMERAS, c, 'câmera') : Array.isArray(c) ? { de:c, para:c } : c, u = t - p.desde, dur = p.fim - p.desde;
  const m = k.quando ? eOut(prog(t, quando(k, p.i, p.desde), k.tempo || .5)) : eIO(prog(u, 0, dur)), a = ponto(k.de || 'tudo', p, t), b = ponto(k.para || k.de || 'tudo', p, t);
  const z = Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), m)) * (1 + Math.min(u, 6) * .014), w = a[2] === b[2] ? m : (1 / a[2] - 1 / Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), m))) / (1 / a[2] - 1 / b[2]);   // o centro acompanha o zoom em linha reta
  const base = String(p.c.fundo).split('_')[0], largo = base in PISO, zz = !largo ? Math.max(1, z) : LARGO ? Math.max(.72, z) : z, dentro = (v, meio) => largo ? v : LARGO && meio === 540 ? clamp(v, -1080 + 1334 / zz, 2160 - 1334 / zz) : clamp(v, meio / zz, 2 * meio - meio / zz);   // cenario comum tem 1080x1920: a camera nunca mostra a borda
  const meia = 960 / ZL / zz, [e, d] = !LARGO || !largo ? [-1e9, 1e9] : /cidade|vila/.test(base) ? [-1390 + meia, 2490 - meia] : [-2200 + meia, 3300 - meia];   // deitado: a camera nao passa do fim do cenario
  return { x:clamp(dentro(lerp(a[0], b[0], w), 540), e, d), y:dentro(lerp(a[1], b[1], w), 960), z:zz, foco:lerp(+(k.de === 'rosto'), +((k.para || k.de) === 'rosto'), m) };
}
// ar vivo: poeira de luz de dia, vaga-lume de noite, sempre devagar e na frente da cena
const POEIRA = (t, noite) => [...Array(LARGO ? 26 : 12)].map((_, n) => { const L = LARGO ? 3000 : 1080, x = (n * 397.3 + t * (9 + n % 5 * 4)) % L - (LARGO ? 960 : 0), y = 1500 - (n * 211.7 + t * (16 + n % 4 * 7)) % 1300 + Math.sin(t * .9 + n) * 24; return `<circle cx="${x}" cy="${y}" r="${5 + n % 3 * 2}" fill="${noite ? '#ffe98a' : '#fff'}" opacity="${(noite ? .55 : .28) * (.5 + .5 * Math.sin(t * 1.6 + n * 2.1))}"/>`; }).join('');
// pedacos que se mexem dentro do close: { svg, x, y, faz, quando:"palavra", ate:"palavra", atraso, vel, de, para }
const VIVO = {
  gira:(v, d, o) => [0, 0, o.para === undefined ? v * (o.vel || 60) : lerp(o.de || 0, o.para, eIO(prog(v, 0, Math.max(.4, d - .3))))],
  balanca:(v, d, o) => [0, 0, Math.sin(v * (o.vel || 4)) * (o.para || 6)],
  pula:v => [0, -Math.abs(Math.sin(v * 7)) * 22],
  treme:v => [Math.sin(v * 47) * 5, Math.cos(v * 39) * 4],
  entra:v => { const k = Math.min(1, (v / .24) ** 2); return [0, -900 * (1 - k) - Math.abs(Math.sin(Math.max(0, v - .24) * 10)) * 34 * Math.exp(-Math.max(0, v - .24) * 7)]; },
  desliza:(v, d, o) => [lerp(o.de ?? -900, 0, eOut(prog(v, 0, .55))), 0],
  carimba:v => [0, 0, 0, lerp(2.6, 1, eOut(prog(v, 0, .18))), prog(v, 0, .08)],
  brota:v => [0, 0, 0, eBack(prog(v, 0, .3))],
  voa:(v, d, o) => { const k = prog(v, 0, .8) ** 1.6; return [(o.para || 0) * k, -760 * k, (o.para || 200) * k * .3, 1 - k * .5, 1 - prog(v, .5, .3)]; },
  pinga:(v, d, o) => { const k = (v * (o.vel || 1.3)) % 1; return [0, (o.para || 200) * k * k, 0, 1, k < .92 ? 1 : 0]; },
  sobe:(v, d, o) => { const k = (v * (o.vel || .6)) % 1; return [Math.sin(k * 6) * 12, -(o.para || 130) * k, 0, .6 + k * .6, Math.sin(k * Math.PI)]; },
};
function vivo(o, p, t){
  const a = (o.quando ? quando(o, p.i, p.t) : p.t) + (o.atraso || 0), v = t - a, solta = ['voa', 'gira', 'balanca', 'pula', 'treme'].includes(o.faz); if((v < 0 && !solta) || (o.ate && t >= quando({ quando:o.ate }, p.i, p.t))) return '';
  const [dx, dy, r = 0, s = 1, op = 1] = o.faz ? pega(VIVO, o.faz, 'movimento do pedaço')(Math.max(0, v), p.fim - a, o) : [0, 0];
  return `<g opacity="${op}">${G((o.x || 0) + dx, (o.y || 0) + dy, Math.max(.001, s) * (o.tam || 1), r + (o.gira || 0), o.svg)}</g>`;
}
// "close": a coisa que a fala cita, gigante na tela, com o lugar desfocado atras. faz: treme, cai, some
function cenaClose(p, t){
  const o = p.c.close, u = t - p.t, dur = p.fim - p.t, a = o.quando || o.faz === 'some' ? quando(o, p.i, p.t + .35) : p.t, v = t - a, faz = { undefined:() => [0, 0, 1], treme:() => [Math.sin(t * 47) * 9, Math.cos(t * 39) * 7, 1], cai:() => [0, -1500 * (1 - Math.min(1, (u / .32) ** 2)) - Math.abs(Math.sin(Math.max(0, u - .32) * 9)) * 60 * Math.exp(-Math.max(0, u - .32) * 6), 1], some:() => [0, 0, 1 - eIO(prog(v, 0, .3))] };
  const [dx, dy, k] = pega(faz, String(o.faz), 'movimento do close')(), s = (o.tam || 2.1) * (LARGO ? .84 : 1) * k * (o.faz === 'cai' ? 1 : lerp(.72, 1, eBack(prog(u, 0, .3)))) * (1 + .09 * u / Math.max(dur, 1)), W = LARGO ? 3480 : 1280, X = LARGO ? -1200 : -100;
  const chao = String(p.c.fundo).startsWith('raios') ? cenario(p.c.fundo, t) : `<g style="filter:blur(16px) brightness(${/noite/.test(p.c.fundo) ? .8 : .95})">${cam(1.35, 540, 900, 0, 0, cenario(p.c.fundo, t))}</g>`;
  return chao + `<radialGradient id="clz" gradientUnits="userSpaceOnUse" cx="540" cy="800" r="760"><stop stop-color="#fff6cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient><rect x="${X}" y="-100" width="${W}" height="2120" fill="url(#clz)"/>` + G(540 + dx, (NOV() ? YL - 160 : 800) + dy, Math.max(.001, s), Math.sin(t * 1.9) * 1.6 + (o.gira || 0), `<g style="filter:drop-shadow(0 14px 0 rgba(20,10,36,.28))">${(o.atras || []).map(q => vivo(q, p, t)).join('')}${o.svg || o.tipo ? objeto({ tipo:'desenho', ...o }, t) : ''}${(o.partes || []).map(q => vivo(q, p, t)).join('')}</g>`) + estica(VINHETA) + extras(p, t);
}
function cenaCine(p, t){
  if(p.c.close) return cenaClose(p, t);
  const { c, i, desde } = p, L = lente(p, t), treme = [ROT.pov ? [Math.sin(t * .9) * 7, Math.sin(t * 1.7) * 9] : [0, 0]];   // primeira pessoa: a camera respira
  let cima = '';
  if(c.onda){ const a = quando(c.onda, i, desde + .05), [x, y] = c.onda.lugar || [540, 620]; treme.push(tremor(t, a, 26, .5)); cima += ONDA(t, a, x, y, c.onda.texto); }
  if(c.tranco) treme.push(tremor(t, quando(typeof c.tranco === 'object' ? c.tranco : {}, i, desde + .05), 34, .5));
  if(c.carimbo) treme.push(tremor(t, quando(typeof c.carimbo === 'string' ? {} : c.carimbo, i, desde + .3) + .14, 20));
  const [dx, dy] = treme.reduce((a, b) => [a[0] + b[0], a[1] + b[1]]), q = foco(p), desf = L.foco > .02 && q, W = (LARGO ? 3000 : 1400) / L.z, H = 2300 / L.z;
  const longe = (SUS && !c.lembranca && /noite|^porta/.test(c.fundo) ? `<g style="filter:saturate(.45) brightness(.6) contrast(1.08)">${cenario(c.fundo, t)}</g>` : cenario(c.fundo, t)) + coisas(p, t, true) + (desf ? pessoas(p, t, x => x !== q) : ''), perto = (desf ? pessoas(p, t, x => x === q) : pessoas(p, t)) + (c.balcao ? estica(BALCAO(1440)) : '') + coisas(p, t);
  let s = cam(L.z, L.x, L.y, dx, dy, (desf ? `<filter id="lente" filterUnits="userSpaceOnUse" x="${L.x - W / 2}" y="${L.y - H / 2}" width="${W}" height="${H}"><feGaussianBlur stdDeviation="${L.foco * 11 / L.z}"/></filter><g filter="url(#lente)">${longe}</g>` : longe) + perto);
  if(c.lanterna){ const [a, b = a] = c.lanterna.de ? [c.lanterna.de, c.lanterna.para] : [c.lanterna], m = eIO(prog(t, desde, p.fim - desde - .2)), ac = c.lanterna.acende ? prog(t, quando({ quando:c.lanterna.acende }, i, desde), .25) : 0;
    s += `<radialGradient id="lant" gradientUnits="userSpaceOnUse" cx="${lerp(a[0], b[0], m) + Math.sin(t * 3) * 14}" cy="${lerp(a[1], b[1], m) + Math.cos(t * 2.3) * 12}" r="${lerp(400, 2600, ac)}"><stop offset=".72" stop-color="#0b0618" stop-opacity="0"/><stop offset="1" stop-color="#0b0618" stop-opacity="${.88 * (1 - ac)}"/></radialGradient><rect x="-1200" width="3480" height="1920" fill="url(#lant)"/>`; }
  if(c.falha) s += `<rect x="-1200" width="3480" height="1920" fill="#030208" opacity="${Math.sin(t * 23) + Math.sin(t * 7.3) > .5 ? .82 : .1}"/>`;   // a luz falhando
  if(!SUS) s += POEIRA(t, /noite/.test(c.fundo));
  if(c.chuva) s += LARGO ? [-1, 0, 1].map(n => G(n * 1500, 0, 1, 0, NEBLINA(t)) + G(n * 1300, 0, 1, 0, GAROA(t))).join('') : NEBLINA(t) + GAROA(t);
  return (c.lembranca ? `<g style="filter:sepia(.8) saturate(1.1)">${s}</g>` : s) + estica(VINHETA + (SUS ? VINHETA : '')) + cima + extras(p, t);
}
// troca de plano com chicote: borrao horizontal saindo e entrando (so quando muda o lugar; "corte":"seco" desliga)
const lugarPov = p => /^detalhe:(camera|visor)/.test(p.c.fundo) ? 'tela' : String(p.c.fundo).split(':')[1];   // primeira pessoa: borrao so quando a pessoa vira pra outra coisa
function chicote(p, t, s){
  const n = PLANOS.indexOf(p), prox = PLANOS[n + 1], troca = (a, b) => a && b && b.c.corte !== 'seco' && !(ROT.pov && lugarPov(a) === lugarPov(b)) && (a.c.fundo !== b.c.fundo || b.i !== a.i);
  const sai = troca(p, prox) ? prog(t, p.fim - .09, .09) : 0, entra = troca(PLANOS[n - 1], p) ? 1 - eOut(prog(t, p.t, .2)) : 0, k = Math.max(sai, entra); if(k < .02) return s;
  return `<filter id="chic" filterUnits="userSpaceOnUse" x="${LARGO ? -1200 : -100}" y="0" width="${LARGO ? 3480 : 1280}" height="1920"><feGaussianBlur stdDeviation="${k * 70} 0"/></filter><g filter="url(#chic)"><g transform="translate(${sai ? -sai * 90 : entra * 90} 960) scale(${1 + k * .2}) translate(${-540 * (1 - 1 / (1 + k * .2))} -960)">${s}</g></g>`;
}
function cena(p, t){
  if(p.i >= nVot) return ROT.pov ? votacaoPov(t) : votacao(t);
  if(CINE) return chicote(p, t, cenaCine(p, t));
  if(p.c.close) return cenaClose(p, t);
  const { c, desde } = p, u = t - desde, treme = c.carimbo ? tremor(t, quando(typeof c.carimbo === 'string' ? {} : c.carimbo, p.i, desde + .3) + .14, 20) : [0, 0];
  return cam(1.02 + Math.min(u, 6) * .012, 540, 960, ...treme, cenario(c.fundo, t) + pessoas(p, t) + (c.balcao ? estica(BALCAO(1440)) : '') + coisas(p, t)) + extras(p, t);
}

// ---------- placar do topo ----------
const PL = (ROT.placar || []).map(([rot, v, cor]) => ({ rot, v:[[0, v, cor]] }));
ROT.cenas.forEach((c, i) => { for(const [rot, val] of Object.entries(c.placar || {})){ const x = PL.find(q => q.rot === rot); if(!x) throw new Error(`placar: "${rot}" não existe. Campos: ${PL.map(q => q.rot).join(', ')}`); const o = Array.isArray(val) ? { texto:val[0], cor:val[1] } : typeof val === 'object' ? val : { texto:val }; x.v.push([quando(o, i, TEMPO[i].ini), o.texto, o.cor]); } });
function PLACAR(t){
  if(!PL.length) return ''; const k = eBack(prog(t, .05, .4)), n = PL.length, L = 880 / n;
  return G(540, lerp(-160, 190, k), 1, 0, `<path d="M-300 -190V-60M300 -190V-60" stroke="${INK}" stroke-width="12"/><rect x="-434" y="-56" width="880" height="128" rx="26" fill="${INK}" opacity=".3"/>` + R(-440, -64, 880, 128, '#ffe9c4', 26, 10)
    + PL.map((x, j) => { const [a, v, cor] = x.v.filter(q => q[0] <= t).at(-1), cx = -440 + L * (j + .5), pulo = a > 0 ? 1 + Math.max(0, 1 - (t - a) / .3) * .25 : 1; return (j ? `<path d="M${cx - L / 2} -40V44" stroke="#d8b98c" stroke-width="6" stroke-dasharray="10 12"/>` : '') + texto(cx, -20, 30, esc(x.rot), '#8a5a3a') + G(cx, 42, pulo, 0, texto(0, 0, Math.min(62, (L - 30) / largura(62, String(v)) * 62), esc(v), cor === 'vermelho' ? '#d3261d' : cor === 'verde' ? '#1f8f55' : cor === 'azul' ? '#2f6fd6' : cor === 'roxo' ? '#7a4fd0' : INK)); }).join(''));
}

// ---------- legenda ----------
const COR_QUEM = { teo:'#6ff2b4', cida:'#ffb0c4', lurdes:'#ffb0c4', saci:'#ff8f7a', iara:'#7ff0dc', lobisomem:'#b9c8ff', leo:'#ffcf7a', clara:'#ffd95a' };
const LEG = []; ROT.cenas.forEach((c, i) => { const forte = new Set((c.destaque || []).flatMap(d => String(d).split(/\s+/)).map(norm)); for(const d of forte) if(!falasDe(i).some(w => norm(w.w) === d)) throw new Error(`cena ${i + 1}: destaque "${d}" não está na fala`);
  let b = []; const solta = () => { if(b.length) LEG.push([b, SUS ? '#ff5a4f' : COR_QUEM[c.quem] || '#ffd02e', i]); b = []; };
  for(const w of falasDe(i)){ b.push({ ...w, forte:forte.has(norm(w.w)) }); if(b.length === 3 || /[.,!?:…]$/.test(w.w) || b.map(x => x.w).join(' ').length > 13) solta(); } solta(); });
function alturaLegenda(p, t){   // sempre abaixo do queixo de quem esta em cena
  if(CINE && p.i < nVot && !contaPe(p.c)) return p.c.conta ? 1392 : 1470;
  if(p.i >= nVot) return 1500; if((p.c.conta && !contaPe(p.c)) || !(p.c.personagens || []).length) return 1392;
  if(p.c.personagens.some(x => x.segura)) return 440;   // objeto na mao: legenda sobe pra nao tampar
  return clamp(Math.max(...elenco(p, t).map(e => e.y - 165 * e.s)) + 120, 1392, 1660);
}
function LEGENDA(t, p){ if(SEM_LEG) return '';
  const i = LEG.findIndex(([ws], n) => t >= ws[0].start - .04 && t < Math.min(ws.at(-1).end + .22, LEG[n + 1] ? LEG[n + 1][0][0].start - .04 : D)); if(i < 0) return '';
  const [ws, cor] = LEG[i], s = 112, esp = 28, larg = ws.map(w => largura(s, w.w)), tot = larg.reduce((a, b) => a + b, 0) + esp * (ws.length - 1), f = Math.min(1, 940 / tot), k = eBack(prog(t, ws[0].start - .04, .2));
  let x = -tot / 2, out = ''; ws.forEach((w, n) => { const on = t >= w.start - .03 && t < w.end + .05; out += G(x + larg[n] / 2, 0, on ? 1.07 : 1, 0, texto(0, 0, s, esc(w.w), w.forte ? cor : '#fff', contorno(26))); x += larg[n] + esp; });
  return LARGO ? G(960, 1010, lerp(.7, 1, k) * f * .82, 0, out) : G(540, alturaLegenda(p, t), lerp(.7, 1, k) * f, 0, out);
}

// ---------- sons: saem sozinhos do que aparece na tela ----------
const PASSOS = [], AMB = f => { const a = String(f).split(':')[0]; return /noite/.test(a) ? 'noite' : /^(cidade|vila|predio|rua|feira|fachada|pensao)/.test(a) ? 'rua' : a === 'raios' ? null : 'sala'; };
PLANOS.forEach((p, n) => { const { c, i, desde } = p; if(i >= nVot) return CUES.push({ k:'pop', t:TEMPO[i].ini });
  const q = (k, o, padrao) => CUES.push({ k, t:quando(typeof o === 'object' && !Array.isArray(o) ? o : {}, i, padrao) });
  if(n && PLANOS[n - 1].c.fundo !== c.fundo && !(ROT.pov && c.som)) CUES.push({ k:'whoosh', t:desde });
  if((c.personagens || []).some(x => x.anda)) for(let a = desde + .1; a < p.fim - .15; a += Math.PI / 9) PASSOS.push({ k:'passo', t:a });
  const dt = SOM_DETALHE[String(c.fundo).split(':')[1]]; if(/^detalhe/.test(c.fundo) && dt && PLANOS[n - 1]?.c.fundo !== c.fundo) CUES.push({ k:dt, t:desde + .3 });
  if(c.close && !c.som && c.close !== PLANOS[n - 1]?.c.close) CUES.push({ k:c.close.faz === 'cai' ? 'impacto' : 'pop', t:desde + (c.close.faz === 'cai' ? .3 : .08) });
  if(c.onda) CUES.push({ k:c.onda.som || (/toc/i.test(c.onda.texto) ? 'toc' : 'impacto'), t:quando(c.onda, i, desde + .05) });
  if(c.tranco) CUES.push({ k:'impacto', t:quando(typeof c.tranco === 'object' ? c.tranco : {}, i, desde + .05) });
  if(c.som) CUES.push({ k:c.som.tipo || c.som, t:quando(typeof c.som === 'object' ? c.som : {}, i, desde + .1) });
  if(c.carimbo) q('impacto', c.carimbo, desde + .42); if(c.grande) q(/R\$/.test(c.grande.texto || c.grande) ? 'caixa' : 'brilho', c.grande, desde + .1); if(c.conta) CUES.push({ k:'papel', t:desde });
  (c.objetos || []).forEach((o, j) => CUES.push({ k:['moeda', 'nota'].includes(o.tipo) ? 'moeda' : ['carta', 'cartaz', 'calendario'].includes(o.tipo) ? 'papel' : o.mudo ? null : 'pop', t:quando(o, i, desde + .12 + j * .18) })); });
window.CUES = CUES.filter(c => c.k).sort((a, b) => a.t - b.t).filter((c, n, l) => !n || c.t - l[n - 1].t > .25).concat(PASSOS, PLANOS.map(p => ({ amb:p.c.chuva ? 'chuva' : AMB(p.c.fundo), t:p.t, ate:p.fim })).filter(a => a.amb));   // passos e ambiente vao por baixo, sem brigar com os outros sons

const HORA = t => { const p = PLANOS.findLast(x => t >= x.t - 1e-6 && x.c.hora); return p ? [p.c.hora, PLANOS.find(x => x.c.hora === p.c.hora).t] : ['', 0]; };
function desenha(t){
  UID = 0; const p = PLANOS.findLast(x => t >= x.t - 1e-6), flash = p.t > 0 && !CINE ? (1 - prog(t, p.t, .1)) * .35 : 0;
  if(LARGO) return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><g transform="translate(960 540) scale(${ZL}) translate(-540 ${-YL})">${cena(p, t)}</g><rect width="1920" height="1080" fill="#fff" opacity="${flash}"/><g transform="translate(1560 -60) scale(.75) translate(-540 0)">${PLACAR(t)}</g>${ROT.pov ? CANTO_POV(t, HORA(t)[0], ROT.parte, p, true) : CANTO(t, HORA(t)[0], ROT.parte, HORA(t)[1], true)}${LEGENDA(t, p)}</svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${cena(p, t)}<rect width="1080" height="1920" fill="#fff" opacity="${flash}"/>${PLACAR(t)}${ROT.pov ? CANTO_POV(t, HORA(t)[0], ROT.parte, p) : CANTO(t, HORA(t)[0], ROT.parte, HORA(t)[1])}${LEGENDA(t, p)}</svg>`;
}
window.confere = () => { for(let t = 0; t < D; t += .1){ const s = desenha(t), m = s.match(/NaN|undefined|Infinity/); if(m) throw new Error(`desenho quebrado em ${t.toFixed(1)}s: ${m[0]} ${s.slice(Math.max(0, m.index - 80), m.index + 30)}`); } return { planos:PLANOS.length, cues:window.CUES, maior:Math.max(...PLANOS.map(p => p.fim - p.t)) }; };
window.deita = v => { LARGO = v; Object.assign(stage.style, v ? { width:'1920px', height:'1080px' } : { width:'1080px', height:'1920px' }); };
let SEM_LEG = false;
window.mostra = (t, semLegenda) => { SEM_LEG = !!semLegenda; stage.innerHTML = desenha(t); };
// capa (em pe e deitada): raios, rosto gigante recortado, a coisa da historia enorme e ate 5 palavras. Sem gente na historia (primeira pessoa), a propria cena vira a capa
const RECORTE = 'filter:' + [[9, 0], [-9, 0], [0, 9], [0, -9]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(' ') + ' drop-shadow(0 18px 0 rgba(20,10,36,.45))';
window.capa = (k = ROT.capa || {}) => {
  UID = 0; const titulo = ROT.textos.shorts_titulo, forte = (titulo.replace(/\(.*?\)/g, '').match(/(?:R\$ ?)?[\d.,]*\d|\b[A-ZÀ-Ú]{3,}\b/g) || []).slice(0, 2).join('|') || titulo.split(/\s+/).slice(0, 3).join(' ');   // roteiro sem capa: as palavras fortes do titulo
  const l = (k.texto || forte).toUpperCase().split('|'), p = PLANOS.find(x => x.i === (k.cena || 1) - 1), t = p.fim - .1, c = p.c, todas = ROT.cenas, W = LARGO ? 1920 : 1080, H = LARGO ? 1080 : 1920;
  const quem = k.quem || c.personagens?.[0]?.quem || todas.find(x => x.personagens?.length)?.personagens[0].quem, visto = c.close || (k.cena ? null : todas.find(x => x.close)?.close), solto = visto && { tipo:'desenho', svg:(visto.svg || '') + (visto.partes || []).filter(q => !q.ate).map(q => G(q.x || 0, q.y || 0, q.tam || 1, q.gira || 0, q.svg)).join('') };
  const o = k.objeto !== undefined ? k.objeto : (c.objetos || []).find(x => !x.em) || (visto?.tipo ? visto : solto), larg = Math.max(...l.map(q => largura(1, q))), s = Math.min(LARGO ? (o ? 235 : 290) : 270, (LARGO ? quem ? 1120 : 900 : 960) / larg), bloco = s * l.length * 1.04;
  const frase = (x, y, cor) => l.map((q, i) => G(x, y + s * (i + .5) * 1.04, 1, -3, texto(0, s * .35, s, esc(q), i === l.length - 1 && l.length > 1 ? '#fff' : cor, contorno(s * .22)))).join('');
  let dentro;
  if(!quem) dentro = `<rect width="${W}" height="${H}" fill="#07040d"/><g style="filter:brightness(1.35) saturate(1.25)">` + (LARGO ? `<g transform="translate(1330 540) scale(${ZL * 1.1}) translate(-540 ${-YL})">${cena(p, t)}</g>` : `<g transform="translate(0 400)">${cam(1.05, 540, 960, 0, 0, cena(p, t))}</g>`)   // a cena sai de baixo do texto
    + `</g><linearGradient id="cpe" x1="0" y1="0" ${LARGO ? 'x2="1" y2="0"' : 'x2="0" y2="1"'}><stop offset=".45" stop-color="#07040d" stop-opacity=".92"/><stop offset="1" stop-color="#07040d" stop-opacity="0"/></linearGradient><rect width="${LARGO ? 1150 : W}" height="${LARGO ? H : 960}" fill="url(#cpe)"/>` + frase(LARGO ? 500 : 540, LARGO ? 540 - bloco / 2 : 250, '#ff4a3d');
  else {
    const rosto = pessoas({ ...p, desde:p.t, c:{ fundo:'', personagens:[{ quem, pose:k.pose || 'susto', lugar:[0, 1, 0] }] } }, t), cor = pega(CORES, k.cor || (SUS ? 'vermelho' : ({ pensao:['roxo', 'azul', 'rosa'], padaria:['amarelo', 'verde', 'laranja'] }[ROT.serie] || ['azul'])[titulo.length % 3] || 'azul'), 'cor da capa');
    const cx = LARGO ? 1450 : o ? 690 : 540, cy = LARGO ? 905 : o ? 1690 : 1830, ox = LARGO ? 600 : 345, oy = LARGO ? (o ? 90 + bloco + 235 : 0) : 1500;
    dentro = `<g transform="translate(${W / 2} ${H / 2}) scale(${LARGO ? 1.8 : 1}) translate(-540 -960)">${raios(...cor, 3, 540, 1100)}</g><ellipse cx="${cx}" cy="${LARGO ? 845 : 1080}" rx="640" ry="640" fill="#fff3c4" opacity=".5" style="filter:blur(70px)"/>` + `<g style="${RECORTE}">${G(cx, cy, LARGO ? 1.95 : o ? 1.95 : 2.35, 0, `<g transform="translate(0 -998)">${rosto}</g>`)}</g>`
      + (o ? `<g style="${RECORTE}">${G(ox, oy, LARGO ? 1.5 : 1.25, -7, objeto(o, t))}</g>` : '') + frase(LARGO ? 620 : 540, LARGO ? (o ? 90 : 540 - bloco / 2) : 270, '#ffe23d');
  }
  stage.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${dentro}</svg>`;
};
document.fonts.load("80px 'Lilita One'").then(f => { if(!f.length) throw new Error('fonte Lilita One não carregou'); mostra(0); window.ready = true; }).catch(e => { window.falha = e.message; });
