#!/usr/bin/env node
// Trilha de fundo própria do Grana com Nico (feita por código, sem direito autoral): batida lo-fi calma,
// acordes Am–F–C–G e chimbal leve. Uso: node trilha.mjs <saida.wav> <segundos> [bpm]
import { spawnSync } from "node:child_process";
const [saida, segs = "40", bpm = "88"] = process.argv.slice(2);
const T = 60 / +bpm, C = T * 4; // 1 compasso
// cada acorde: 3 notas (Hz) por 1 compasso, em loop de 4 compassos
const ac = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
const nota = (i) => ac.map((a, k) => `(between(mod(t,${4 * C}),${k * C},${(k + 1) * C})*sin(2*PI*${a[i]}*t))`).join("+");
const pad = `0.06*(${nota(0)}+${nota(1)}+${nota(2)})*(0.7+0.3*sin(2*PI*t/${C}))`;
const kick = `0.35*exp(-18*mod(t,${T}))*sin(2*PI*(48+70*exp(-30*mod(t,${T})))*mod(t,${T}))`;
const hat = `0.025*exp(-60*mod(t+${T / 2},${T}))*(random(0)*2-1)`;
const expr = `${pad}+${kick}+${hat}`;
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=${segs}`, "-af", `lowpass=f=5000,afade=t=in:d=1.5,afade=t=out:st=${Math.max(0, +segs - 2)}:d=2,volume=1.6`, "-ac", "2", saida], { encoding: "utf8" });
if (r.status) { console.log("erro trilha:", (r.stderr || "").slice(0, 300)); process.exit(1); }
console.log("ok trilha", saida);
