// Motor do video longo: junta falas (tempos.json) e cenas, e desenha qualquer instante t em 1920x1080.
const EP = window.EP || null, palco = document.getElementById('palco');
let agora = { i:-1, t:0 }, CENA = '';
// boca de quem esta falando agora; quem esta calado fica com a expressao da cena
function M(q, calado){
  const f = VIDEO.falas[agora.i]; if(!f || !EP || (f.quem === 'jucap' ? 'juca' : f.quem) !== q) return calado;
  return visema(EP.T[agora.i].w, agora.t) || (['susto', 'A', 'O'].includes(calado) ? 'M' : calado);
}
const PLANOS = [];
if(EP){
  VIDEO.falas.forEach((f, i) => { const T = EP.T[i]; (f.cenas || []).forEach(([n, fn], j) => PLANOS.push({ i, fn, t:j ? T.w[Math.min(n, T.w.length - 1)].start - .06 : T.ini - Math.min(.14, (f.p ?? .22) / 2) })); });
  PLANOS.sort((a, b) => a.t - b.t); PLANOS[0].t = 0; PLANOS.forEach((p, i) => { p.fim = PLANOS[i + 1]?.t ?? EP.D; });
}
const VINHETA = `<radialGradient id="vin" cx=".5" cy=".48" r=".75"><stop offset=".62" stop-color="#140a24" stop-opacity="0"/><stop offset="1" stop-color="#140a24" stop-opacity=".42"/></radialGradient><rect width="1920" height="1080" fill="url(#vin)"/>`;
function mostra(t){
  UID = 1000; TOPOS = []; agora.t = t; agora.i = EP.T.findIndex(x => t >= x.ini && t <= x.fim);
  let p = PLANOS[0]; for(const q of PLANOS) if(q.t <= t + 1e-6) p = q;
  const u = t - p.t; CENA = p.fn(u, t, clamp(u / (p.fim - p.t))); palco.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${CENA}${VINHETA}</svg>`;
}
// corte em pe: a mesma cena desenhada na tela inteira. o = { v:titulo (3 linhas) | null, g:palavras da legenda, j:a que esta sendo dita, fim:linhas da tela final }
function mostraEmPe(t, o){
  EMPE = o.v ? 'titulo' : true; mostra(t); const cena = CENA + todo(VINHETA); EMPE = false;
  const tx = (s, y, m, cor) => G(540, y, 1, 0, texto(0, 0, Math.min(m, 1000 / (s.length * .56)), esc(s), cor, contorno(m * .2))), leg = (o.g || []).join(' ');
  palco.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><g transform="translate(-420 520)">${cena}</g>`
    + (o.v ? tx(o.v[0], 200, 78, '#fff') + tx(o.v[1], 315, 116, '#ffe23d') + tx(o.v[2], 420, 84, '#fff') : '')
    + (leg ? `<text x="540" y="1500" font-size="${Math.min(120, 960 / (leg.length * .56))}" text-anchor="middle" stroke="#22141f" stroke-width="24" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">${o.g.map((w, i) => `<tspan fill="${i === o.j ? '#ffe23d' : '#fff'}">${esc(w.toUpperCase())}${i < o.g.length - 1 ? ' ' : ''}</tspan>`).join('')}</text>` : '')
    + (o.fim ? '<rect width="1080" height="1920" fill="#140a24" opacity=".72"/>' + o.fim.map((s, i) => tx(s, 960 + (i - (o.fim.length - 1) / 2) * 210, 180, i % 2 ? '#ffe23d' : '#fff')).join('') : '') + '</svg>';
}
// sons com o instante certo; palavra inexistente = erro claro
function sons(){
  const l = [];
  VIDEO.falas.forEach((f, i) => (f.s || []).forEach(([k, q, d = 0]) => { const T = EP.T[i]; if(typeof q === 'number' && !T.w[q]) throw new Error(`som "${k}" pede a palavra ${q} de "${f.fala}"`); l.push({ k, t:Math.max(0, typeof q === 'number' ? T.w[q].start : T.ini + parseFloat(q)) + d }); }));
  return l;
}
function confere(){
  for(const f of VIDEO.falas) for(const [n] of f.cenas || []) if(n && n >= f.fala.split(/\s+/).length) throw new Error(`cena pede a palavra ${n} de "${f.fala}"`);
  for(const p of PLANOS) for(const k of [0, .3, .5, .7, .99]){ mostra(lerp(p.t, p.fim, k)); const h = palco.innerHTML; if(/NaN|undefined/.test(h)) throw new Error(`desenho quebrado em "${VIDEO.falas[p.i].fala || 'cena muda'}" (${k}): ` + h.match(/.{40}(NaN|undefined).{30}/)?.[0]); }
  return { planos:PLANOS.length, maior:Math.max(...PLANOS.map(p => p.fim - p.t)), cues:sons(), caps:VIDEO.falas.flatMap((f, i) => f.cap ? [{ ...f.cap, t:i ? EP.T[i].ini - .2 : 0 }] : []) };
}
document.fonts.load("80px 'Lilita One'").then(() => { window.ready = true; });
