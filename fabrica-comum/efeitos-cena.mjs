// Animação por código em cima das cenas ilustradas (sem custo, sem IA de vídeo):
// "soco" de zoom na entrada, tremida nos momentos de impacto, partículas (moedas, notas, brilhos, tensão) e balão de fala.
// Uso nos montadores: const e = efeitosCena({ id, c, T, D, vert, FW, FH, k }); html += e.html; js += e.js;
// Em c (a cena do roteiro): efeito: "moedas"|"notas"|"brilho"|"tensao"|"nenhum"|["moedas","tensao"]; tremer: true; balao: {texto, lado:"esq"|"dir"}
const AUTO = { // se a cena não pedir, o efeito vem do tipo de imagem
  "rua-dinheiro": ["moedas", "notas"], "cofre-ouro": ["moedas", "brilho"], "grafico-festa": ["notas", "brilho"], "arvore-celular": ["brilho"],
  "relogio-vermelho": ["tensao"], "divida-monstro": ["tensao"], "banco-zero": ["tensao"], "mercado-precos": ["tensao"], "carteira-vazia": ["tensao"], "quarto-saldo": ["tensao"],
  "mentor-cofrinho": ["brilho"], "mae-pote": ["brilho"],
  "superpoder-mao": ["brilho"], "espirito-abraco": ["brilho"], "floresta-lua": ["brilho"], "sombra-lua": ["tensao"], "voo-cidade": ["brilho"],
};
const IMPACTO = new Set(["relogio-vermelho", "divida-monstro", "sombra-lua", "banco-zero"]);
const rnd = (seed) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const f = (n) => (+n).toFixed(3);

export function efeitosCena({ id, c, T, D, vert, FW, FH, k = 0 }) {
  const nome = (c.imagem || "").split("/").pop().replace(/\.jpg$/, "");
  let ef = c.efeito ?? AUTO[nome] ?? [];
  if (typeof ef === "string") ef = ef === "nenhum" ? [] : [ef];
  const R = rnd(k + 7);
  let html = "", js = "";
  // soco de zoom na entrada (a cena "bate" na tela)
  js += `tl.fromTo("#${id}",{scale:1.12,transformOrigin:"50% 45%"},{scale:1,duration:.32,ease:"power3.out",immediateRender:false},${f(T)});\n`;
  // tremida em impacto
  if (c.tremer || (c.tremer !== false && IMPACTO.has(nome))) js += `tl.to("#${id}",{x:"+=14",y:"-=8",duration:.045,repeat:7,yoyo:true,ease:"none"},${f(T + 0.12)});\ntl.set("#${id}",{x:0,y:0},${f(T + 0.5)});\n`;
  // partículas
  let n = 0;
  const peca = (cls, css, txt = "") => { const pid = `${id}-p${n++}`; html += `<div id="${pid}" class="${cls}" style="${css}">${txt}</div>`; return pid; };
  if (ef.includes("moedas")) for (let i = 0; i < 14; i++) {
    const x = R() * FW, s = 46 + R() * 40, d = 1.6 + R() * 1.6, t0 = T + 0.15 + R() * Math.min(1.2, D * 0.5);
    const p = peca("moeda", `left:${f(x)}px;top:-120px;width:${f(s)}px;height:${f(s)}px;font-size:${f(s * 0.62)}px;line-height:${f(s)}px`, "$");
    js += `tl.fromTo("#${p}",{y:0,rotation:0,opacity:0},{y:${FH + 220},rotation:${Math.round((R() - 0.5) * 900)},opacity:1,duration:${f(d)},ease:"power1.in",immediateRender:false},${f(t0)});\n`;
  }
  if (ef.includes("notas")) for (let i = 0; i < 9; i++) {
    const x = R() * (FW - 150), w = 150 + R() * 60, d = 2 + R() * 1.8, t0 = T + 0.2 + R() * Math.min(1.4, D * 0.5);
    const p = peca("nota", `left:${f(x)}px;top:-160px;width:${f(w)}px;height:${f(w * 0.5)}px;font-size:${f(w * 0.3)}px;line-height:${f(w * 0.5)}px`, "$");
    js += `tl.fromTo("#${p}",{y:0,rotation:${Math.round((R() - 0.5) * 60)},opacity:0},{y:${FH + 260},x:${Math.round((R() - 0.5) * 220)},rotation:${Math.round((R() - 0.5) * 200)},opacity:1,duration:${f(d)},ease:"sine.in",immediateRender:false},${f(t0)});\n`;
  }
  if (ef.includes("brilho")) for (let i = 0; i < 12; i++) {
    const x = R() * FW, y = R() * FH * 0.8, s = 18 + R() * 30, t0 = T + R() * Math.min(1.5, D * 0.6);
    const p = peca("brilho", `left:${f(x)}px;top:${f(y)}px;width:${f(s)}px;height:${f(s)}px`);
    js += `tl.fromTo("#${p}",{scale:0,opacity:0,rotation:0},{scale:1,opacity:1,rotation:90,duration:.45,ease:"power2.out",immediateRender:false},${f(t0)});\ntl.to("#${p}",{scale:0,opacity:0,duration:.5,ease:"power2.in"},${f(t0 + 0.55)});\n`;
  }
  if (ef.includes("tensao")) {
    html += `<div id="${id}-tens" class="tensao"></div>`;
    js += `tl.fromTo("#${id}-tens",{opacity:0},{opacity:.85,duration:.55,repeat:${Math.max(1, Math.floor(D / 0.55) - 1)},yoyo:true,ease:"sine.inOut",immediateRender:false},${f(T + 0.1)});\n`;
  }
  // balão de fala
  if (c.balao?.texto) {
    const lado = c.balao.lado === "dir" ? "right" : "left";
    const esc = String(c.balao.texto).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    html += `<div id="${id}-bal" class="balao" style="${lado}:${vert ? 60 : 160}px;top:${vert ? 250 : 120}px">${esc}</div>`;
    js += `tl.fromTo("#${id}-bal",{scale:0,opacity:0,transformOrigin:"${lado === "left" ? "0%" : "100%"} 100%"},{scale:1,opacity:1,duration:.4,ease:"back.out(2.2)",immediateRender:false},${f(T + 0.7)});\n`;
  }
  return { html, js };
}

export const cssEfeitos = (vert) => `
  .moeda { position:absolute; border-radius:50%; background:radial-gradient(circle at 35% 30%, #fff3a0 0%, #ffd02a 45%, #c98a00 100%); border:4px solid #a86f00; color:#8a5a00; font-weight:900; text-align:center; z-index:15; opacity:0; }
  .nota { position:absolute; border-radius:10px; background:linear-gradient(135deg, #7fd48a, #2f9a49); border:4px solid #1d6b30; color:#14501f; font-weight:900; text-align:center; z-index:15; opacity:0; }
  .brilho { position:absolute; z-index:15; opacity:0; background:radial-gradient(circle, #fff 0%, #fff6a8 35%, rgba(255,240,120,0) 70%); clip-path:polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); }
  .tensao { position:absolute; inset:0; z-index:14; opacity:0; background:radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(190,0,0,.55) 100%); }
  .balao { position:absolute; z-index:30; max-width:${vert ? 640 : 760}px; padding:22px 30px; background:#fff; color:#111; font-family:Inter, sans-serif; font-weight:900; font-size:${vert ? 52 : 46}px; line-height:1.12; border-radius:34px; border:6px solid #111; box-shadow:0 10px 0 rgba(0,0,0,.35); opacity:0; }
`;
