// Cortes em pe (Shorts) de um video longo automatico, redesenhados na tela inteira (nunca o deitado encolhido), com legenda palavra por palavra e convite no fim.
// "trechos": [[capitulo, fala inicial, fala final], ...] junta pedacos para o corte ter comeco, meio e fim; sem ele, vai o capitulo "cap" inteiro. "final": "LINHA|LINHA" troca o convite.
// Sai em resultados/<pasta>-corte<N>-9x16.mp4.
import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { once } from "node:events";
const FIM = 1.8, CAPA = .5, FPS = 30, TITULO = 3.2;   // segundos da tela final, da capa (ultimo quadro, de onde o TikTok tira a imagem) e do titulo em cima
export async function cortes({ ROT, falas, T, pasta, saida, abre }) {
  const caps = falas.flatMap((f, i) => (f.cap ? [i] : [])), base = saida.replace(/-16x9\.mp4$/, "");
  const ms = {};
  const faz = async (c, n) => {
    const partes = (c.trechos || [[c.cap, 1, Infinity]]).map(([cap, a, z]) => {
      const i0 = caps[cap - 1], prox = caps[cap] ?? falas.length, i = i0 + a - 1, f = Math.min(i0 + z - 1, cap === 1 ? prox - 2 : prox - 1);   // depois do capitulo 1 vem a vinheta, que fica fora
      if (i0 === undefined || !(i <= f) || (z !== Infinity && i0 + z - 1 > f)) throw new Error(`corte ${n + 1}: trecho [${cap}, ${a}, ${z}] não existe`);
      return { i, f, de: T[i].ini - (i ? .05 : 0), ate: Math.min(T[f].fim + .3, T[f + 1]?.ini ?? Infinity) };
    });
    const passos = partes.flatMap(({ i, f }) => { const l = []; for (let k = i; k <= f; k++) for (let w = [...(T[k].w || [])]; w.length;) { const p = w.slice(0, 3).findIndex((y) => /[.!?]$/.test(y.w)), g = w.splice(0, p < 0 ? 3 : p + 1); g.forEach((x, j) => l.push({ t: x.start, f: g[j + 1]?.start ?? x.end + .12, g: g.map((y) => y.w), j })); } return l; });
    const quadros = partes.flatMap((p) => [...Array(Math.round((p.ate - p.de) * FPS))].map((_, k) => p.de + k / FPS)), D = quadros.length / FPS, arq = `${base}-corte${n + 1}-9x16.mp4`;
    const som = partes.map((p, k) => `[1:a]atrim=${p.de.toFixed(3)}:${p.ate.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=${(p.ate - p.de - .06).toFixed(3)}:d=0.06[a${k}]`).join(";") + ";" + partes.map((_, k) => `[a${k}]`).join("") + `concat=n=${partes.length}:v=0:a=1,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000,apad=pad_dur=${FIM + CAPA}[s]`;
    const b = await abre(); try {
      await b.p.setViewport({ width: 1080, height: 1920 }); await b.p.addStyleTag({ content: "#palco{width:1080px!important;height:1920px!important}" });
      const v = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-i", path.join(pasta, "audio.wav"), "-filter_complex", som, "-map", "0:v", "-map", "[s]", "-t", (D + FIM + CAPA).toFixed(3), "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-movflags", "+faststart", arq], { stdio: ["pipe", "ignore", "inherit"] }), pronto = once(v, "close");
      const foto = async (t, o) => { await b.p.evaluate((t, o) => mostraEmPe(t, o), t, o); return b.p.screenshot({ type: "jpeg", quality: 92 }); };
      const manda = async (q) => { if (!v.stdin.write(q)) await once(v.stdin, "drain"); };
      for (const [k, t] of quadros.entries()) { const p = passos.find((x) => t >= x.t && t < x.f); await manda(await foto(t, { v: k / FPS < TITULO ? c.vinheta || ROT.vinheta : null, g: p?.g, j: p?.j })); }
      const ultimo = await foto(quadros.at(-1), { fim: (c.final || "HISTÓRIA|COMPLETA|NO CANAL").split("|") }); for (let k = 0; k < FIM * FPS; k++) await manda(ultimo);
      await b.p.evaluate((c, n) => { palco.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${CAPA_EM_PE(c, n)}</svg>`; }, c, n); await b.p.screenshot({ path: path.join(pasta, `capa-corte${n + 1}.png`) }); const capa = await b.p.screenshot({ type: "jpeg", quality: 92 }); for (let k = 0; k < CAPA * FPS; k++) await manda(capa);
      v.stdin.end(); if ((await pronto)[0] !== 0) throw new Error(`ffmpeg do corte ${n + 1}`);
    } finally { await b.nav.close(); }
    ms[`corte${n + 1}`] = Math.round((D + FIM + CAPA / 2) * 1000);
    return `corte ${n + 1}: ${(D + FIM).toFixed(0)}s`;
  };
  console.log("em pé: " + (await Promise.all(ROT.cortes.map(faz))).join(", "));
  if (process.env.ITEM_FILA) fs.writeFileSync(path.join(process.env.ITEM_FILA, "capa.json"), JSON.stringify(ms));   // instante da capa em cada corte, para o Buffer
}
