// Renderiza pagina.html (30 fps, 2 navegadores ao mesmo tempo, em prioridade baixa: o dono usa o PC enquanto grava) e junta com audio.wav. node render.mjs          -> video.mp4
// node render.mjs folha   -> folha.jpg: um quadro no meio de cada pedaco de legenda, para conferir
import fs from "node:fs"; import { spawn, spawnSync } from "node:child_process"; import { createRequire } from "node:module"; import os from "node:os";
os.setPriority(os.constants.priority.PRIORITY_LOW);   // chrome e ffmpeg herdam
const puppeteer = createRequire(new URL("../../../package.json", import.meta.url))("puppeteer-core");
const T = JSON.parse(fs.readFileSync("tempos.json", "utf8")), FPS = 30, ABAS = 2;
const navs = await Promise.all([...Array(ABAS)].map(() => puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--allow-file-access-from-files"] })));   // um navegador por aba: aba de fundo trava a foto
const nav = { close: () => Promise.all(navs.map((n) => n.close())) };
const abas = await Promise.all([...Array(ABAS)].map(async (_, i) => { const p = await navs[i].newPage(); p.on("pageerror", (e) => { console.error(e.message); process.exit(1); }); await p.setViewport({ width: 1080, height: 1920 });
  await p.goto("file:///" + process.cwd().replace(/\\/g, "/") + "/pagina.html", { waitUntil: "networkidle0" }); await p.evaluate(async (t) => { window.TEMPOS = t; await document.fonts.load("100px 'Lilita One'"); if (!document.fonts.check("100px 'Lilita One'")) throw new Error("fonte Lilita One nao carregou"); }, T); return p; }));
const quadro = async (p, t) => { await p.evaluate(async (t) => { window.desenha(t); await Promise.all([...document.querySelectorAll("image")].map((i) => { const m = new Image(); m.src = i.getAttribute("href"); return m.decode(); })); }, t); return p.screenshot({ type: "jpeg", quality: 92, optimizeForSpeed: true }); };
const emLotes = async (ts, faz) => { for (let i = 0; i < ts.length; i += ABAS) for (const b of await Promise.all(ts.slice(i, i + ABAS).map((t, j) => quadro(abas[j], t)))) await faz(b); };
if (process.argv[2] === "folha") {
  const ps = T.cenas.flatMap((c) => c.p.map((p, i) => (p.ini + (c.p[i + 1]?.ini ?? c.fim)) / 2 + .15)); fs.mkdirSync("q", { recursive: true }); let n = 0;
  await emLotes(ps, (b) => fs.writeFileSync(`q/${String(n++).padStart(3, "0")}.jpg`, b)); await nav.close();
  spawnSync("ffmpeg", ["-y", "-v", "error", "-i", "q/%03d.jpg", "-vf", `scale=270:-2,tile=8x${Math.ceil(n / 8)}`, "-frames:v", "1", "folha.jpg"], { stdio: "inherit" }); fs.rmSync("q", { recursive: true }); console.log("folha.jpg", n, "quadros"); process.exit(0);
}
const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-i", "audio.wav", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-threads", "2", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", "video.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
const N = Math.ceil(T.D * FPS);
await emLotes([...Array(N)].map((_, i) => i / FPS), async (b) => { if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once("drain", r)); });
ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await nav.close(); console.log("ok", N, "quadros");
