#!/usr/bin/env node
// Ambiente sombrio feito em código: vento + zumbido grave + (opcional) batida de coração.
// Uso: node ambiente.mjs <saida.wav> <duracao> [coracaoIni] [coracaoFim]
import { execFileSync } from "node:child_process";
const [saida, dur = "33", ci = "-1", cf = "-1"] = process.argv.slice(2);
const HB = `between(t,${ci},${cf})*(0.9*sin(2*PI*52*mod(t,0.85))*exp(-22*mod(t,0.85))+0.6*sin(2*PI*46*mod(t-0.22,0.85))*exp(-26*mod(t-0.22,0.85))*gte(mod(t,0.85),0.22))`;
const DRONE = `0.10*(sin(2*PI*55*t)+0.7*sin(2*PI*82.4*t+0.5)+0.35*sin(2*PI*110.3*t))*(0.7+0.3*sin(2*PI*0.09*t))`;
execFileSync("ffmpeg", ["-v", "error", "-y",
  "-f", "lavfi", "-i", `anoisesrc=d=${dur}:c=brown:a=0.5:r=44100`,
  "-f", "lavfi", "-i", `aevalsrc='${DRONE}+${HB}':d=${dur}:s=44100`,
  "-filter_complex", `[0]lowpass=f=520,highpass=f=60,volume='0.55+0.45*sin(2*PI*0.07*t)':eval=frame[v];[1]lowpass=f=900[d];[v][d]amix=inputs=2:normalize=0,loudnorm=I=-30:TP=-6,aformat=channel_layouts=stereo`,
  saida]);
console.log("ok", saida);
