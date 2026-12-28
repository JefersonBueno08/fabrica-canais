#!/usr/bin/env node
// Roteiro da serie -> video pronto em resultados/<pasta>-9x16.mp4 (nao publica nada).
// Uso: node fabrica-serie/produzir.mjs <pasta com roteiro.json> [--so-fotos]   (--so-fotos: confere tudo e gera fotos.jpg e fotos-deitado.jpg, sem renderizar; --so-deitado: só a versão 16:9)
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import { regrasLeo } from "./leo-regras.mjs"; import { capa } from "./capa.mjs";
import { CHROME, CHROME_ARGS, RAIZ } from "../ambiente.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url)), pasta = path.resolve(process.argv[2]), SO_FOTOS = process.argv.includes("--so-fotos"), SO_DEITADO = process.argv.includes("--so-deitado");
const PY = process.env.HYPERFRAMES_PYTHON || (process.platform === "win32" ? "python" : "python3"), FPS = 30;
const roda = (cmd, a) => { const r = spawnSync(cmd, a, { encoding: "utf8", maxBuffer: 1e8, env: { ...process.env, PYTHONIOENCODING: "utf-8" } }); if (r.status !== 0) throw new Error(`${path.basename(cmd)} ${a.slice(0, 2).map((x) => path.basename(x)).join(" ")}: ${(r.stderr || r.error?.message || r.stdout || "").trim().slice(-900)}`); if (r.stdout.trim() && cmd === PY) console.log(r.stdout.trim()); return r; };
const rot = JSON.parse(fs.readFileSync(path.join(pasta, "roteiro.json"), "utf8"));

// episodio de estreia, ja finalizado a mao: so entrega o arquivo que veio junto do roteiro
if (rot.video_pronto) {
  if (SO_DEITADO) { console.error("ERRO: episódio feito à mão não tem versão deitada: tire da maratona"); process.exit(1); }
  const origem = process.env.ITEM_FILA ? path.join(process.env.ITEM_FILA, path.basename(rot.video_pronto)) : path.join(pasta, path.basename(rot.video_pronto));
  fs.mkdirSync(path.join(RAIZ, "resultados"), { recursive: true }); fs.copyFileSync(origem, path.join(RAIZ, "resultados", path.basename(pasta) + "-9x16.mp4"));
  fs.writeFileSync(path.join(pasta, "episodio.json"), JSON.stringify({ titulo: rot.titulo, textos: rot.textos }, null, 1)); console.log("video pronto entregue"); process.exit(0);
}

// maratona: junta a versão deitada (16:9) de cada episódio num vídeo só para o YouTube. Uso no roteiro: "maratona": ["2026-12-12-pensao-ep1", ...]
if (rot.maratona) {
  try {
    if (!(rot.maratona.length >= 2 && rot.maratona.length <= 10)) throw new Error("a maratona precisa de 2 a 10 episódios");
    if (!rot.textos?.youtube_titulo || !rot.textos?.descricao || !rot.textos?.tags?.length) throw new Error("faltam textos.youtube_titulo, descricao ou tags");
    const canal = rot.canal || path.basename(path.dirname(process.env.ITEM_FILA || "")), REPO = process.env.GITHUB_REPOSITORY || "JefersonBueno08/fabrica-canais", eps = []; fs.mkdirSync(path.join(RAIZ, "resultados"), { recursive: true });
    for (const id of rot.maratona) {
      const f = path.join(pasta, `ep-${eps.length}.mp4`), nome = `${canal}-${id}-16x9.mp4`, local = path.join(RAIZ, "resultados", nome);
      if (!fs.existsSync(local)) {
        const r = await fetch(`https://github.com/${REPO}/releases/download/videos/${nome}`);
        if (r.ok) fs.writeFileSync(local, Buffer.from(await r.arrayBuffer()));
        else {   // episódio de antes da versão deitada: grava agora a partir do roteiro
          const ep = path.join(RAIZ, "motions", `${canal}-${id}`); fs.mkdirSync(ep, { recursive: true }); fs.copyFileSync(path.join(RAIZ, "fila", canal, id, "roteiro.json"), path.join(ep, "roteiro.json"));
          console.log(`gravando ${id} deitado`); roda(process.execPath, [fileURLToPath(import.meta.url), ep, "--so-deitado"]);
        }
      }
      fs.copyFileSync(local, f);
      eps.push(f);
    }
    const fil = eps.map((_, i) => `[${i}:v]fps=30,setsar=1,format=yuv420p[v${i}];[${i}:a]aresample=44100,aformat=channel_layouts=stereo[s${i}]`).join(";")
      + ";" + eps.map((_, i) => `[v${i}][s${i}]`).join("") + `concat=n=${eps.length}:v=1:a=1[v][s]`;
    const saida = path.join(RAIZ, "resultados", path.basename(pasta) + "-16x9.mp4");
    roda("ffmpeg", ["-y", "-v", "error", ...eps.flatMap((f) => ["-i", f]), "-filter_complex", fil, "-map", "[v]", "-map", "[s]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida]);
    await capa(rot, path.basename(process.env.ITEM_FILA || pasta).match(/\d{4}-\d\d-\d\d/)?.[0] || new Date().toISOString().slice(0, 10), path.join(pasta, "thumb-youtube.png"));
    const d = +roda("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", saida]).stdout;
    fs.writeFileSync(path.join(pasta, "episodio.json"), JSON.stringify({ titulo: rot.titulo || rot.textos.youtube_titulo, textos: rot.textos }, null, 1));
    for (const f of eps) fs.rmSync(f, { force: true });
    console.log(`maratona pronta: ${eps.length} episódios, ${Math.round(d)}s:`, saida);
  } catch (e) { console.error("ERRO:", e.message); process.exitCode = 1; }
  process.exit();
}

// ---------- regras que barram um episodio ruim antes de gastar voz ----------
// modelo "Na minha cidade": historia completa com segredo no meio, por isso pode ser mais longa
const CINE = ["cidade", "suspense"].includes(rot.modelo), LONGA = (rot.formatos || []).includes("16x9"), MAX = rot.modelo === "suspense" || LONGA ? { cenas: 60, letras: 2600, seg: 178 } : CINE ? { cenas: 36, letras: 1550, seg: 120 } : { cenas: 22, letras: 800, seg: 70 };
const EXTRA = .5;   // a capa fica no ultimo meio segundo do video em pe: e de la que o TikTok e o Instagram tiram a imagem
const faltam = [];
if (rot.modelo && !CINE) faltam.push('"modelo" só pode ser "cidade" ou "suspense"');
if (!["pensao", "padaria", "leo"].includes(rot.serie)) faltam.push('"serie" precisa ser "pensao", "padaria" ou "leo"');
if (!(rot.cenas?.length >= 8 && rot.cenas.length <= MAX.cenas)) faltam.push(`entre 8 e ${MAX.cenas} cenas (tem ${rot.cenas?.length})`);
const letras = (rot.cenas || []).reduce((s, c) => s + (c.fala || "").replace(/\[[^\]]*\]\s*/g, "").length, 0);
if (letras < 380 || letras > MAX.letras) faltam.push(`falas somando de 380 a ${MAX.letras} letras (tem ${letras})`);
(rot.cenas || []).forEach((c, i) => { if (!c.fala) faltam.push(`cena ${i + 1} sem fala`); if (!c.fundo) faltam.push(`cena ${i + 1} sem fundo`); if (!c.personagens?.length && !c.objetos?.length && !c.close && !c.grande && !c.conta && !c.carimbo && !/^detalhe:/.test(c.fundo || "")) faltam.push(`cena ${i + 1} vazia`); });
if (rot.avulso ? rot.votacao : !rot.votacao?.A?.fala || !rot.votacao?.B?.fala || !rot.votacao?.quem) faltam.push(rot.avulso ? "história solta não tem votacao" : "votacao com quem, A e B");
for (const k of ["shorts_titulo", "descricao", "tags", ...(LONGA ? ["youtube_titulo"] : [])]) if (!rot.textos?.[k]?.length) faltam.push("textos." + k);
if (rot.serie === "padaria" && !/não é recomendação|nao e recomendacao/i.test(rot.textos?.descricao || "")) faltam.push('a descrição da padaria precisa dizer "valores ilustrativos, não é recomendação de investimento"');
if (rot.serie === "leo") faltam.push(...regrasLeo(rot));
if (faltam.length) { console.error("ROTEIRO REPROVADO:\n- " + faltam.join("\n- ")); process.exit(1); }

let nav;
try {
  roda(PY, [path.join(AQUI, "som.py"), "voz", pasta]);
  const { D, T } = JSON.parse(fs.readFileSync(path.join(pasta, "tempos.json"), "utf8")), R = JSON.parse(fs.readFileSync(path.join(pasta, "roteiro-pronto.json"), "utf8"));
  if (D < 25 || D > MAX.seg) throw new Error(`duração ${D.toFixed(1)}s fora de 25 a ${MAX.seg} s`);
  const pag = path.join(pasta, "pagina"); fs.cpSync(path.join(AQUI, "motor"), pag, { recursive: true });
  fs.writeFileSync(path.join(pag, "episodio.js"), "window.EP = " + JSON.stringify({ D, T, R }).replace(/</g, "\\u003c") + ";");

  nav = await puppeteer.launch({ executablePath: CHROME, headless: true, args: CHROME_ARGS });
  const p = await nav.newPage(); let erro = null; p.on("pageerror", (e) => { erro ||= e.message; });
  await p.setViewport({ width: 1080, height: 1920 }); await p.goto(pathToFileURL(path.join(pag, "pagina.html")).href, { waitUntil: "networkidle0" });
  for (let i = 0; i < 60 && !erro && !(await p.evaluate(() => window.ready || window.falha)); i++) await new Promise((r) => setTimeout(r, 250));
  erro ||= await p.evaluate(() => window.falha || (window.ready ? null : "a página não ficou pronta")); if (erro) throw new Error(erro);
  const c = await p.evaluate(() => confere()); console.log(`desenho ok: ${c.planos} quadros, o mais longo com ${c.maior.toFixed(1)}s, ${c.cues.length} sons`);
  if (c.maior > 7) throw new Error(`um quadro fica parado ${c.maior.toFixed(1)}s: divida com "cortes" (máximo 7 s)`);
  fs.writeFileSync(path.join(pasta, "cues.json"), JSON.stringify(c.cues));
  const foto = async (t) => { await p.evaluate((x) => mostra(x), t); return p.screenshot({ type: "jpeg", quality: 93 }); };

  // folha de conferencia: um instante por fala
  const folha = async (arq, larg, col) => {
    const fotos = []; for (const x of T) fotos.push(await foto((x.ini + x.fim) / 2));
    const ff = spawnSync("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-i", "-", "-vf", `scale=${larg}:-2,tile=${col}x${Math.ceil(fotos.length / col)}`, "-frames:v", "1", "-q:v", "3", path.join(pasta, arq)], { input: Buffer.concat(fotos) });
    if (ff.status !== 0) throw new Error("fotos: " + ff.stderr);
  };
  const deitar = async () => { await p.setViewport({ width: 1920, height: 1080 }); await p.evaluate(() => { deita(true); confere(); }); };
  const capaCena = async (arq) => {
    if (!T[(rot.capa?.cena || 1) - 1]) throw new Error(`capa: não existe a cena ${rot.capa.cena}`);
    await p.evaluate(() => capa()); return p.screenshot(arq ? { path: path.join(pasta, arq) } : { type: "jpeg", quality: 93 });
  };
  await folha("fotos.jpg", 300, 6);
  if (SO_FOTOS) { await capaCena("capa-em-pe.png"); await deitar(); await capaCena("thumb-youtube.png"); await folha("fotos-deitado.jpg", 640, 3); }
  roda(PY, [path.join(AQUI, "som.py"), "mix", pasta]);
  if (!SO_FOTOS) {
    const L = "loudnorm=I=-16:TP=-2:LRA=11", med = spawnSync("ffmpeg", ["-hide_banner", "-i", path.join(pasta, "audio.wav"), "-af", L + ":print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr, j = JSON.parse(med.slice(med.lastIndexOf("{"), med.lastIndexOf("}") + 1));
    const grava = async (formato) => {
      const mais = formato === "9x16" ? EXTRA : 0;
      const mudo = path.join(pasta, "mudo.mp4"), v = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", mudo], { stdio: ["pipe", "ignore", "inherit"] });
      const fim = new Promise((ok, ruim) => v.on("close", (k) => (k === 0 ? ok() : ruim(new Error("ffmpeg do vídeo: código " + k)))));
      const t0 = Date.now(); for (let i = 0; i < Math.round(D * FPS); i++) if (!v.stdin.write(await foto(i / FPS))) await new Promise((r) => v.stdin.once("drain", r));
      if (mais) for (let i = 0, q = await capaCena(); i < mais * FPS; i++) if (!v.stdin.write(q)) await new Promise((r) => v.stdin.once("drain", r));
      v.stdin.end(); await fim; console.log(`vídeo ${formato} em ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      const saida = path.join(RAIZ, "resultados", `${path.basename(pasta)}-${formato}.mp4`), parcial = path.join(pasta, "final.mp4"); fs.mkdirSync(path.dirname(saida), { recursive: true });
      roda("ffmpeg", ["-y", "-v", "error", "-i", mudo, "-i", path.join(pasta, "audio.wav"), "-af", `${L}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=44100${mais ? `,apad=pad_dur=${mais}` : ""}`, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-movflags", "+faststart", parcial]);
      const d = +roda("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", parcial]).stdout; if (Math.abs(d - D - mais) > .3) throw new Error(`vídeo com ${d}s, esperado ${D + mais}s`);
      fs.copyFileSync(parcial, saida); return saida;
    };
    if (!SO_DEITADO) {
      const saida = await grava("9x16");
      await capaCena("capa-em-pe.png"); if (process.env.ITEM_FILA) {   // capa do painel, e o instante dela no vídeo para o Buffer
        roda("ffmpeg", ["-y", "-v", "error", "-i", path.join(pasta, "capa-em-pe.png"), "-vf", "scale=360:-2", path.join(process.env.ITEM_FILA, "thumb.png")]); fs.writeFileSync(path.join(process.env.ITEM_FILA, "capa.json"), JSON.stringify({ ms: Math.round((D + EXTRA / 2) * 1000) }));
      }
      fs.writeFileSync(path.join(pasta, "episodio.json"), JSON.stringify({ titulo: rot.titulo || rot.textos.shorts_titulo, textos: rot.textos }, null, 1)); console.log("pronto:", saida);
    }
    // toda história sai também deitada, com a mesma voz (ordem do dono, 28/12/2026). Se falhar, o vídeo em pé sai do mesmo jeito
    try { await deitar(); await capaCena("thumb-youtube.png"); console.log("deitado pronto:", await grava("16x9")); } catch (e) { if (SO_DEITADO) throw e; console.error("versão deitada falhou:", e.message); }
  }
} catch (e) { console.error("ERRO:", e.message); process.exitCode = 1; } finally { await nav?.close(); }
