// Cortes em pe (Shorts) de um video longo automatico: um capitulo por corte, com titulo em cima, legenda palavra por palavra e convite no fim.
// Sai em resultados/<pasta>-corte<N>-9x16.mp4. Cada estado da legenda e um quadro 1080x1920 com a janela do video transparente.
import fs from "node:fs"; import path from "node:path";
const JAN = { y: 560, h: 729 }, FIM = 2.6;   // janela 1080x729 = recorte 1600x1080 do video deitado; FIM = tela final
export async function cortes({ ROT, falas, T, pasta, saida, abre, roda }) {
  const caps = falas.flatMap((f, i) => (f.cap ? [i] : [])), feitos = [], base = saida.replace(/-16x9\.mp4$/, "");
  const b = await abre(); try {
    await b.p.setViewport({ width: 1080, height: 1920 });
    await b.p.addStyleTag({ content: "html,body{background:transparent!important}#palco{width:1080px!important;height:1920px!important}" });
    for (const [n, c] of ROT.cortes.entries()) {
      const ini = caps[c.cap - 1], prox = caps[c.cap] ?? falas.length, ult = c.cap === 1 ? prox - 2 : prox - 1;   // depois do capitulo 1 vem a vinheta, que fica fora
      const de = T[ini].ini, ate = T[ult + 1]?.ini ?? T[ult].fim, dur = ate - de + FIM, dir = path.join(pasta, "corte-" + (n + 1)), lista = []; let q = 0;
      fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
      const quadro = async (seg, grupo, ativa, fim) => {
        await b.p.evaluate(({ V, J, grupo, ativa, fim }) => {
          const e = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;"), tx = (s, y, t, cor, w) => `<text x="540" y="${y}" font-size="${Math.min(t, 1000 / (s.length * .56))}" text-anchor="middle" fill="${cor}" stroke="#22141f" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke">${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
          let leg = ""; if (grupo) { const letras = grupo.join(" ").length, t = Math.min(120, 960 / (letras * .56)); leg = `<text x="540" y="1455" font-size="${t}" text-anchor="middle" stroke="#22141f" stroke-width="22" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">${grupo.map((w, i) => `<tspan fill="${i === ativa ? "#ffe23d" : "#fff"}">${e(w.toUpperCase())}${i < grupo.length - 1 ? " " : ""}</tspan>`).join("")}</text>`; }
          // a tela final guarda um fio de transparencia: se o PNG mudar de formato, o ffmpeg reinicia o filtro e perde os quadros ja lidos
          const tela = fim ? `<rect x="0" y="${J.y}" width="1080" height="${J.h}" fill="#e7343f" opacity=".996"/><g transform="translate(0 ${J.y - 95})">${tx("HISTÓRIA", 300, 190, "#fff", 30)}${tx("COMPLETA", 490, 190, "#ffe23d", 30)}${tx("NO CANAL", 680, 190, "#fff", 30)}</g>` : "";
          palco.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><mask id="jan"><rect width="1080" height="1920" fill="#fff"/><rect y="${J.y}" width="1080" height="${J.h}" fill="#000"/></mask><g mask="url(#jan)"><g transform="translate(-420 390)">${RAIOS("#1677c9", "#2fb6ff", 1)}</g></g>${tela}<path d="M0 ${J.y}H1080M0 ${J.y + J.h}H1080" stroke="#22141f" stroke-width="14"/>${tx(V[0], 225, 88, "#fff", 18)}${tx(V[1], 365, 125, "#ffe23d", 22)}${tx(V[2], 487, 94, "#fff", 18)}${leg}</svg>`;
        }, { V: ROT.vinheta, J: JAN, grupo, ativa, fim });
        const arq = `q${String(q++).padStart(4, "0")}.png`; await b.p.screenshot({ path: path.join(dir, arq), omitBackground: true }); lista.push([arq, seg]);
      };
      const passos = []; for (let i = ini; i <= ult; i++) for (let w = [...(T[i].w || [])]; w.length;) { const p = w.slice(0, 3).findIndex((y) => /[.!?]$/.test(y.w)), g = w.splice(0, p < 0 ? 3 : p + 1); g.forEach((x, j) => passos.push({ t: x.start, f: g[j + 1]?.start ?? x.end + .12, g: g.map((y) => y.w), j })); }
      let t = de; for (const [i, p] of passos.entries()) { const f = Math.min(p.f, passos[i + 1]?.t ?? ate, ate); if (p.t - t > .04) { await quadro(p.t - t, null, 0); t = p.t; } if (f - t > .001) { await quadro(f - t, p.g, p.j); t = f; } }
      if (ate - t > .001) await quadro(ate - t, null, 0); await quadro(FIM, null, 0, true);
      fs.writeFileSync(path.join(dir, "lista.txt"), lista.map(([a, s]) => `file '${a}'\nduration ${s.toFixed(4)}`).join("\n") + `\nfile '${lista.at(-1)[0]}'\n`);
      const arq = `${base}-corte${n + 1}-9x16.mp4`, D = (ate - de).toFixed(3);
      roda("ffmpeg", ["-y", "-v", "error", "-ss", de.toFixed(3), "-t", D, "-i", saida, "-f", "concat", "-safe", "0", "-i", path.join(dir, "lista.txt"), "-filter_complex",
        `[0:v]crop=1600:1080,scale=1080:${JAN.h + 1},crop=1080:${JAN.h},setsar=1,pad=1080:1920:0:${JAN.y},tpad=stop_mode=clone:stop_duration=${FIM}[v];[1:v]fps=30,format=rgba[l];[v][l]overlay=shortest=0,format=yuv420p[o];[0:a]afade=t=out:st=${(D - .5).toFixed(3)}:d=0.5,apad=pad_dur=${FIM}[s]`,
        "-map", "[o]", "-map", "[s]", "-t", dur.toFixed(3), "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", arq]);
      fs.rmSync(dir, { recursive: true, force: true }); feitos.push(`corte ${n + 1}: ${dur.toFixed(0)}s`);
    }
  } finally { await b.nav.close(); }
  console.log("em pé: " + feitos.join(", "));
}
