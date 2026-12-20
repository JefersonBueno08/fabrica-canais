// Renderiza pagina.html quadro a quadro (30 fps) e junta com audio.wav. node render.mjs [segundos de previa...]
import fs from "node:fs"; import { spawn } from "node:child_process"; import { createRequire } from "node:module";
const req = createRequire(new URL("../../../package.json", import.meta.url)), puppeteer = req("puppeteer-core");
const T = JSON.parse(fs.readFileSync("tempos.json", "utf8")), FPS = 30, previas = process.argv.slice(2).map(Number);
const nav = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--allow-file-access-from-files"] });
const p = await nav.newPage(); await p.setViewport({ width: 1080, height: 1920 });
await p.goto("file:///" + process.cwd().replace(/\\/g, "/") + "/pagina.html"); await p.evaluate((t) => (window.TEMPOS = t), T);
await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode?.().catch(() => {}))));
const quadro = async (t) => { await p.evaluate((t) => window.desenha(t), t); await p.evaluate(() => Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r))))); return p.screenshot({ type: "jpeg", quality: 92 }); };
if (previas.length) { for (const s of previas) fs.writeFileSync(`previa-${s}.jpg`, await quadro(s)); await nav.close(); process.exit(0); }
const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-i", "audio.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", "video.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
const N = Math.ceil(T.D * FPS);
for (let i = 0; i < N; i++) { const b = await quadro(i / FPS); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once("drain", r)); }
ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await nav.close(); console.log("ok", N, "quadros");
