#!/usr/bin/env node
// Renderiza um ou mais episódios já montados (9x16 e 16x9), ajusta o volume e gera a thumbnail.
// Uso: node renderizar.mjs <pasta-do-episodio> [outra-pasta ...]
// Saída: motion 2.0/resultados/<nome>-9x16.mp4 e -16x9.mp4
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RES = path.resolve(AQUI, "../resultados");
fs.mkdirSync(RES, { recursive: true });
const CLI = process.env.HYPERFRAMES_CLI || path.join(process.env.USERPROFILE || "", ".claude/skills/hyperframes/scripts/plugin-cli.mjs");
const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1e9 });

for (const arg of process.argv.slice(2)) {
  const pasta = path.resolve(arg), nome = path.basename(pasta);
  for (const f of ["9x16", "16x9"]) {
    const proj = path.join(pasta, f), fim = path.join(RES, `${nome}-${f}.mp4`);
    if (fs.existsSync(fim)) { console.log(`${nome} ${f}: já existe`); continue; }
    if (!fs.existsSync(path.join(proj, "index.html"))) { console.log(`${nome} ${f}: não montado (rode montar.mjs)`); continue; }
    const tmp = path.join(proj, "render-bruto.mp4");
    const r = run(process.execPath, [CLI, "render", "-o", tmp], proj);
    fs.writeFileSync(path.join(pasta, `log-render-${f}.txt`), `status=${r.status} signal=${r.signal} error=${r.error}
--stdout--
${(r.stdout||"").slice(-4000)}
--stderr--
${(r.stderr||"").slice(-4000)}`);
    if (!fs.existsSync(tmp)) { console.log(`${nome} ${f}: ERRO no render ${(r.stderr || r.stdout || "").slice(-300)}`); continue; }
    const ff = run("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", fim]);
    if (!fs.existsSync(fim)) { console.log(`${nome} ${f}: ERRO no ffmpeg ${(ff.stderr || "").slice(-400)}`); continue; }
    fs.rmSync(tmp, { force: true });
    console.log(`${nome} ${f}: ok → ${fim}`);
  }
  if (!fs.existsSync(path.join(pasta, "thumb-youtube.png"))) {
    const t = run(process.execPath, [path.join(AQUI, "thumb.mjs"), pasta], AQUI);
    console.log(`${nome} thumb: ${(t.stdout || t.stderr || "").trim().split("\n").pop()}`);
  }
}
