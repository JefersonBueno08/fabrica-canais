#!/usr/bin/env node
// Produz um video longo deitado. Uso: node fabrica-juca/produzir.mjs <video-1 | pasta com roteiro.json> [--fotos] [--de=seg --ate=seg] [--curto]
// --fotos = conferencia e folhas de imagem, sem renderizar (se a voz nao responder, usa tempos estimados).
// Feito a mao (video-1): saida em resultados/juca-<video>.mp4 + capitulos e legenda. Roteiro automatico: resultados/<pasta>-16x9.mp4, e na pasta episodio.json, capa e legenda.
import fs from "node:fs"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process"; import { fileURLToPath, pathToFileURL } from "node:url"; import { once } from "node:events";
import puppeteer from "puppeteer-core"; import { RAIZ, CHROME, CHROME_ARGS, NA_NUVEM } from "../ambiente.mjs"; import { confereRoteiro, titulosAntigos, tempos } from "./regras.mjs"; import { cortes } from "./em-pe.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), nome = process.argv[2], arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1], FPS = 30, ABAS = +(arg("abas") || (NA_NUVEM ? 4 : 5)), FOTOS = process.argv.includes("--fotos");
const ROT = nome && fs.existsSync(path.join(nome, "roteiro.json")) ? JSON.parse(fs.readFileSync(path.join(nome, "roteiro.json"), "utf8")) : null;
if (!ROT && !(nome && fs.existsSync(path.join(AQUI, nome + ".js")))) { console.error("uso: node fabrica-juca/produzir.mjs <video-1 | pasta com roteiro.json> [--fotos]"); process.exit(1); }
const pasta = ROT ? path.resolve(nome) : path.join(RAIZ, "resultados", "juca-" + nome), pag = path.join(pasta, "pagina"), saida = ROT ? path.join(RAIZ, "resultados", path.basename(pasta) + "-16x9.mp4") : pasta + ".mp4", PY = process.env.PYTHON || (NA_NUVEM ? "python3" : "python");
const roda = (c, a) => { const r = spawnSync(c, a, { encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf8" }, maxBuffer: 1e9 }); if (r.status !== 0) throw new Error(`${path.basename(a[0] || c)}: ${(r.stderr || r.stdout || "").slice(-900)}`); if (r.stdout.trim()) console.log(r.stdout.trim()); return r; };
if (ROT) { const r = confereRoteiro(ROT, { curto: process.argv.includes("--curto"), antigos: FOTOS ? [] : titulosAntigos(path.basename(process.env.ITEM_FILA || pasta)) }); if (r.erros.length) { console.error("ERRO: roteiro com " + r.erros.length + " problema(s): " + r.erros.join(" | ")); process.exit(1); } console.log("roteiro ok: " + r.info); }
fs.mkdirSync(path.dirname(saida), { recursive: true }); fs.cpSync(path.join(RAIZ, "fabrica-serie/motor"), path.join(pag, "serie"), { recursive: true });
for (const f of ["elenco.js", "cenarios.js", "pecas.js", "motor.js", "pagina.html"]) fs.copyFileSync(path.join(AQUI, f), path.join(pag, f));
fs.copyFileSync(path.join(AQUI, (ROT ? "auto" : nome) + ".js"), path.join(pag, "video.js")); fs.writeFileSync(path.join(pag, "roteiro.js"), ROT ? "window.ROTEIRO = " + JSON.stringify(ROT).replace(/</g, "\\u003c") + ";" : ""); fs.writeFileSync(path.join(pag, "episodio.js"), "");
const abre = async () => {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS }), p = await nav.newPage(); let erro; p.on("pageerror", (e) => { erro ||= e.message; });
  await p.setViewport({ width: 1920, height: 1080 }); await p.goto(pathToFileURL(path.join(pag, "pagina.html")).href, { waitUntil: "networkidle0" }); await p.waitForFunction(() => window.ready, { timeout: 15000 }).catch(() => {});
  if (erro) { await nav.close(); throw new Error(erro); } return { nav, p, foto: async (t, q = 92) => { await p.evaluate((x) => mostra(x), t); return p.screenshot({ type: "jpeg", quality: q }); } };
};
const abertos = [];
try {
  let a = await abre(); abertos.push(a);
  const falas = await a.p.evaluate(() => JSON.parse(JSON.stringify(VIDEO.falas, (k, v) => (k === "cenas" ? undefined : v)))); fs.writeFileSync(path.join(pasta, "falas.json"), JSON.stringify(falas)); await a.nav.close();
  let voz = true; try { roda(PY, [path.join(AQUI, "som.py"), "voz", pasta]); } catch (e) { if (!FOTOS) throw e; voz = false; console.log("sem voz aqui: fotos com tempos estimados"); }
  const { D, T } = voz ? JSON.parse(fs.readFileSync(path.join(pasta, "tempos.json"), "utf8")) : tempos(falas); fs.writeFileSync(path.join(pag, "episodio.js"), "window.EP = " + JSON.stringify({ D, T }).replace(/</g, "\\u003c") + ";");
  a = await abre(); abertos.push(a); const c = await a.p.evaluate(() => confere()), pl = await a.p.evaluate(() => PLANOS.map((p) => [p.t, p.fim]));
  console.log(`desenho ok: ${c.planos} cenas, a mais longa com ${c.maior.toFixed(1)}s, ${c.cues.length} sons, ${(D / 60).toFixed(1)} min`);
  const musicas = falas.flatMap((f, i) => (f.mus || f.cap?.musica ? [{ musica: f.mus || f.cap.musica, t: i ? T[i].ini - (f.p ?? 0.22) : 0 }] : []));
  fs.writeFileSync(path.join(pasta, "cues.json"), JSON.stringify({ cues: c.cues, musicas })); if (voz) roda(PY, [path.join(AQUI, "som.py"), "mix", pasta]);
  const hms = (s, l) => { const m = Math.floor(s / 60); return l ? `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")},${String(Math.floor((s % 1) * 1000)).padStart(3, "0")}` : `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`; };
  const capitulos = c.caps.map((x) => `${hms(x.t)} ${x.nome}`).join("\n"); let n = 0;
  if (ROT) {   // o que o publicador le: textos com os capitulos, e a capa em 1280x720
    fs.writeFileSync(path.join(pasta, "episodio.json"), JSON.stringify({ titulo: ROT.titulo, textos: { ...ROT.textos, cortes: ROT.cortes, descricao: `${ROT.textos.descricao.trim()}\n\nCapítulos:\n${capitulos}` } }));
    await a.p.evaluate(() => { palco.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${CAPA()}${VINHETA}</svg>`; }); await a.p.screenshot({ path: path.join(pasta, "capa.png") }); roda("ffmpeg", ["-y", "-v", "error", "-i", path.join(pasta, "capa.png"), "-vf", "scale=1280:720:flags=lanczos", path.join(pasta, "thumb-youtube.png")]);
  } else fs.writeFileSync(pasta + "-capitulos.txt", capitulos);
  fs.writeFileSync(ROT ? path.join(pasta, "legenda.srt") : pasta + "-legenda.srt", falas.flatMap((f, i) => { const w = T[i].w, l = []; for (let k = 0; k < w.length; k += 9) { const q = w.slice(k, k + 9); l.push(`${++n}\n${hms(q[0].start, 1)} --> ${hms(q.at(-1).end, 1)}\n${q.map((x) => x.w).join(" ")}\n`); } return l; }).join("\n"));
  if (process.argv.includes("--so-cortes")) { await a.nav.close(); await cortes({ ROT, falas, T, pasta, saida, abre });
  } else if (FOTOS) {   // folhas: comeco, meio e fim de cada cena, 30 imagens por folha
    for (const f of fs.readdirSync(pasta)) if (/^folha-/.test(f)) fs.rmSync(path.join(pasta, f));
    const ts = pl.flatMap(([x, y]) => [x + 0.3 * (y - x), y - 0.08]); for (let k = 0; k < ts.length; k += 30) { const l = []; for (const t of ts.slice(k, k + 30)) l.push(await a.foto(t, 80)); spawnSync("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-vf", "scale=384:-2,tile=5x6:padding=4", "-frames:v", "1", "-q:v", "4", path.join(pasta, `folha-${String(k / 30 + 1).padStart(2, "0")}.jpg`)], { input: Buffer.concat(l) }); }
  } else {
    await a.nav.close(); const tot = Math.round(D * FPS), de = Math.round((+arg("de") || 0) * FPS), ate = Math.min(tot, Math.round((+arg("ate") || D) * FPS)), t0 = Date.now(), passo = Math.ceil((ate - de) / ABAS);
    const pedacos = await Promise.all([...Array(ABAS)].map(async (_, i) => {
      const b = await abre(); abertos.push(b); const arq = path.join(pasta, `parte-${i}.mp4`), v = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", arq], { stdio: ["pipe", "ignore", "inherit"] }), fim = once(v, "close");
      for (let f = de + i * passo; f < Math.min(ate, de + (i + 1) * passo); f++) if (!v.stdin.write(await b.foto(f / FPS))) await once(v.stdin, "drain");
      v.stdin.end(); if ((await fim)[0] !== 0) throw new Error("ffmpeg do pedaço " + i); await b.nav.close(); return arq;
    }));
    fs.writeFileSync(path.join(pasta, "lista.txt"), pedacos.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
    const L = "loudnorm=I=-16:TP=-2:LRA=11", corte = ["-ss", String(de / FPS), "-t", String((ate - de) / FPS)], med = spawnSync("ffmpeg", ["-hide_banner", ...corte, "-i", path.join(pasta, "audio.wav"), "-af", L + ":print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr, j = JSON.parse(med.slice(med.lastIndexOf("{"), med.lastIndexOf("}") + 1));
    roda("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(pasta, "lista.txt"), ...corte, "-i", path.join(pasta, "audio.wav"), "-af", `${L}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000`, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-movflags", "+faststart", saida]);
    const d = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", saida], { encoding: "utf8" }).stdout; if (Math.abs(d - (ate - de) / FPS) > 0.3) throw new Error(`vídeo com ${d}s, esperado ${(ate - de) / FPS}s`);
    console.log(`pronto em ${((Date.now() - t0) / 60000).toFixed(1)} min: ${saida}`);
    if (ROT?.cortes && de === 0 && ate === tot) await cortes({ ROT, falas, T, pasta, saida, abre }).catch((e) => console.error("cortes em pé falharam (o vídeo deitado segue):", e.message));
  }
} catch (e) { console.error("ERRO:", e.message); process.exitCode = 1; } finally { for (const b of abertos) await b.nav.close().catch(() => {}); }
