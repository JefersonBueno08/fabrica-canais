// Motor do video longo: junta falas (tempos.json) e cenas, e desenha qualquer instante t em 1920x1080.
const EP = window.EP || null, palco = document.getElementById('palco');
let agora = { i:-1, t:0 };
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
  const u = t - p.t; palco.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${p.fn(u, t, clamp(u / (p.fim - p.t)))}${VINHETA}</svg>`;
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
