#!/usr/bin/env node
// Montador automático dos dois canais: do roteiro.json ao MP4 pronto, sem passo manual.
// Uso: node auto.mjs <pasta-do-episodio> [--sem-render]
// A pasta precisa de roteiro.json:
// { "canal": "nico" | "lendas", "titulo": "...", "voz": "pm_santa", "velocidade": 1.05, "formatos": ["9x16"],
//   "trechos": [ { "fala": "frase falada", "cena": { ...cena do episodio.json SEM o ini... }, "destaques": ["palavra"], "sons": [{ "arq": "Diversos/Cash.wav", "em": 0.3, "vol": 0.3 }] } ],
//   "fim": { "titulo": "PARTE 2", "sub": "amanhã às 8h" },  (só Lendas, opcional)
//   "thumb": {...}, "textos": {...} }
// Faz: voz de cada trecho (Kokoro grátis; ou ElevenLabs se assets/audio/narracao.mp3 já existir) → tempo exato de cada cena →
// legenda palavra por palavra → música de fundo → episodio.json → montar → check → render (resultados/<pasta>-<fmt>.mp4) → thumb.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
// voz grátis (Kokoro): usa o Python que tem o kokoro-onnx (no Windows o "python3" pode cair no atalho da loja)
const PY_WIN = process.env.PY_WIN || "C:/Users/jefer/AppData/Local/Programs/Python/Python313/python.exe";
if (!process.env.HYPERFRAMES_PYTHON && process.platform === "win32" && fs.existsSync(PY_WIN)) process.env.HYPERFRAMES_PYTHON = PY_WIN;
// No Linux (GitHub Actions) o CLI do HyperFrames vem do npm pelo hf-cli.mjs
if (!process.env.HYPERFRAMES_CLI && process.platform !== "win32") process.env.HYPERFRAMES_CLI = path.join(AQUI, "hf-cli.mjs");
process.env.HYPERFRAMES_CLI ||= "";
const BASE = path.resolve(AQUI, "..");
const pasta = path.resolve(process.argv[2]);
const SEM_RENDER = process.argv.includes("--sem-render");
const R = JSON.parse(fs.readFileSync(path.join(pasta, "roteiro.json"), "utf8"));
const canal = R.canal === "nico" ? "nico" : "lendas";
const FAB = path.join(BASE, canal === "nico" ? "fabrica-nico" : "fabrica-terror");
const CLI = process.env.HYPERFRAMES_CLI || path.join(process.env.USERPROFILE || process.env.HOME || "", ".claude/skills/hyperframes/scripts/plugin-cli.mjs");
const run = (cmd, args, o = {}) => { const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1e8, ...o }); if (r.status && !o.ok) throw new Error(`${cmd} ${args.slice(0, 3).join(" ")}: ${(r.stderr || r.stdout || "").slice(-400)}`); return r; };
const dur = (f) => +run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout.trim();
const AUD = path.join(pasta, "assets/audio"); fs.mkdirSync(AUD, { recursive: true });
const TMP = path.join(pasta, ".tmp-voz"); fs.mkdirSync(TMP, { recursive: true });
const GAP = R.pausa ?? 0.28;

// 1a) ElevenLabs (voz paga, narração ÚNICA com tags de emoção tipo [sussurrando] [pausa]). O tempo de cada cena e de cada
//     palavra sai do alinhamento por letra que a própria API devolve. Se falhar ou não houver chave, cai no Kokoro (grátis).
const segs = []; let palavrasEL = null;
const EL_KEY = process.env.ELEVENLABS_API_KEY;
const VOZ_PADRAO = { nico: "dX7gRq1dIvLTgUaWpEFn", lendas: "dX7gRq1dIvLTgUaWpEFn" }; // Rafael Valente nos dois canais (escolha do dono, 02/12); voz nativa do Brasil; id não é segredo
const EL_VOZ = R.voz_id || process.env[`ELEVENLABS_VOICE_${canal.toUpperCase()}`] || process.env.ELEVENLABS_VOICE || VOZ_PADRAO[canal];
if (EL_KEY && EL_VOZ && !process.env.SEM_ELEVENLABS && !R.sem_elevenlabs) {
  try {
    // Modelos em ordem de preferência: v4 (o mais natural) → v3 → Multilingual v2. Só v3/v4 entendem [tags] de emoção.
    const MODELOS = R.modelo_voz ? [R.modelo_voz] : process.env.ELEVENLABS_MODELO ? [process.env.ELEVENLABS_MODELO] : ["eleven_v4", "eleven_v3", "eleven_multilingual_v2"];
    const comTags = (m) => m === "eleven_v3" || m === "eleven_v4";
    const semTags = (s) => s.replace(/\[[^\]]*\]\s*/g, "");
    const totalChars = R.trechos.reduce((s, t) => s + semTags(t.fala).length + 1, 0);
    // créditos: sem saldo → cai na voz grátis só deste vídeo; passou de 80% do mês → grava aviso em fila/aviso-creditos.json
    const sub = await fetch("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": EL_KEY } }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (sub?.character_limit) {
      const resta = sub.character_limit - sub.character_count, uso = sub.character_count / sub.character_limit;
      if (resta < totalChars) throw new Error(`sem créditos (restam ${resta})`);
      if (totalChars > 1500 && !R.voz_paga) throw new Error("vídeo longo na voz grátis (os créditos ficam pros Shorts)");
      if (uso >= 0.8) fs.writeFileSync(path.join(BASE, "fila", "aviso-creditos.json"), JSON.stringify({ uso_pct: Math.round(uso * 100), usados: sub.character_count, limite: sub.character_limit, quando: new Date().toISOString() }, null, 1));
    }
    // grupos de trechos de até 4500 caracteres (vídeo longo = vários pedidos, com o texto anterior como contexto pra manter o tom)
    const grupos = []; let gAtual = [], nAtual = 0;
    R.trechos.forEach((t, i) => { if (nAtual + t.fala.length + 1 > 4500 && gAtual.length) { grupos.push(gAtual); gAtual = []; nAtual = 0; } gAtual.push(i); nAtual += t.fala.length + 1; });
    grupos.push(gAtual);
    const sintetizar = async (M) => {
      const falas = R.trechos.map((t) => (comTags(M) ? t.fala : semTags(t.fala)));
      const mp3s = [], segsTmp = [], palTmp = []; let base = 0, textoAnterior = "";
      for (const [gi, idx] of grupos.entries()) {
        const texto = idx.map((i) => falas[i]).join(" ");
        const corpo = { text: texto, model_id: M, language_code: "pt", voice_settings: comTags(M) ? { stability: R.estabilidade ?? 0.5 } : { stability: R.estabilidade ?? 0.4, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: R.velocidade_el ?? 1.0 } };
        if (textoAnterior && M !== "eleven_v3") corpo.previous_text = textoAnterior.slice(-400);
        const url = `https://api.elevenlabs.io/v1/text-to-speech/${EL_VOZ}/with-timestamps?output_format=mp3_44100_128`;
        let resp = await fetch(url, { method: "POST", headers: { "xi-api-key": EL_KEY, "content-type": "application/json" }, body: JSON.stringify(corpo) });
        if (resp.status === 400 || resp.status === 422) { delete corpo.previous_text; resp = await fetch(url, { method: "POST", headers: { "xi-api-key": EL_KEY, "content-type": "application/json" }, body: JSON.stringify({ text: texto, model_id: M, language_code: "pt" }) }); }
        if (!resp.ok) throw new Error(`${M}: HTTP ${resp.status} ${(await resp.text()).slice(0, 200)}`);
        const j = await resp.json(); const al = j.alignment || j.normalized_alignment;
        if (!al || al.characters.length !== texto.length) throw new Error(`${M}: alinhamento não bate (${al?.characters.length} x ${texto.length})`);
        const mp3 = path.join(TMP, `el${gi}.mp3`); fs.writeFileSync(mp3, Buffer.from(j.audio_base64, "base64")); mp3s.push(mp3);
        const dG = dur(mp3), S = al.character_start_times_seconds, E = al.character_end_times_seconds;
        let off = 0;
        idx.forEach((i, pos) => {
          const fala = falas[i], nextOff = off + fala.length + 1;
          const ini = base + (gi === 0 && pos === 0 ? 0 : S[off]);
          const fimT = pos + 1 < idx.length ? base + S[nextOff] : base + dG;
          segsTmp[i] = { ini, d: fimT - ini };
          let dentro = false, w = "", ws = 0, we = 0;
          const fecha = () => { if (w) { palTmp.push({ w, s: +ws.toFixed(2), e: +we.toFixed(2), tr: i }); w = ""; } };
          for (let k = 0; k < fala.length; k++) {
            const ch = fala[k], ix = off + k;
            if (ch === "[") { fecha(); dentro = true; continue; }
            if (ch === "]") { dentro = false; continue; }
            if (dentro) continue;
            if (/\s/.test(ch)) { fecha(); continue; }
            if (!w) ws = base + S[ix]; w += ch; we = base + E[ix];
          }
          fecha(); off = nextOff;
        });
        base += dG; textoAnterior = texto;
      }
      fs.writeFileSync(path.join(TMP, "el-lista.txt"), mp3s.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"));
      run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(TMP, "el-lista.txt"), "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "192k", path.join(AUD, "narracao.mp3")]);
      return { segsTmp, palTmp };
    };
    let res = null, erroM = "";
    for (const M of MODELOS) { try { res = await sintetizar(M); console.log("voz: ElevenLabs", M, "·", EL_VOZ, "·", grupos.length, "parte(s)"); break; } catch (e) { erroM += e.message + " | "; console.log("modelo falhou:", e.message); } }
    if (!res) throw new Error(erroM);
    res.segsTmp.forEach((s) => segs.push(s)); palavrasEL = res.palTmp;
  } catch (e) { console.log("ElevenLabs falhou, usando Kokoro:", e.message); segs.length = 0; palavrasEL = null; }
}
// 1b) voz por trecho no Kokoro (reserva grátis; o tempo de cada cena sai do tamanho de cada pedaço de áudio)
if (!palavrasEL) R.trechos.forEach((t) => { t.fala = t.fala.replace(/\[[^\]]*\]\s*/g, ""); }); // Kokoro não entende tags: tira
if (!palavrasEL) for (const [i, t] of R.trechos.entries()) {
  const wav = path.join(TMP, `t${String(i).padStart(2, "0")}.wav`);
  if (!fs.existsSync(wav)) {
    fs.writeFileSync(path.join(TMP, "txt.txt"), t.fala);
    const voz = R.voz || (canal === "nico" ? "pm_santa" : "pm_alex"), vel = String(R.velocidade ?? (canal === "nico" ? 1.05 : 0.95));
    const KC = path.join(process.env.USERPROFILE || process.env.HOME || "", ".cache/hyperframes/tts");
    if (process.env.HYPERFRAMES_PYTHON && fs.existsSync(path.join(KC, "synth-v4.py")) && fs.existsSync(path.join(KC, "models/kokoro-v1.0.onnx")))
      run(process.env.HYPERFRAMES_PYTHON, [path.join(KC, "synth-v4.py"), path.join(KC, "models/kokoro-v1.0.onnx"), path.join(KC, "voices/voices-v1.0.bin"), t.fala, voz, vel, wav, "pt-br"]);
    else run(process.execPath, [CLI, "tts", "--text-file", path.join(TMP, "txt.txt"), "-v", voz, "-l", "pt-br", "-s", vel, "-o", wav]);
  }
  // corta silêncio do começo/fim de cada pedaço
  const limpo = path.join(TMP, `c${String(i).padStart(2, "0")}.wav`);
  run("ffmpeg", ["-v", "error", "-y", "-i", wav, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", "44100", "-ac", "1", limpo]);
  segs.push({ arq: limpo, d: dur(limpo) });
}
// junta com pausa curta entre os pedaços
let t0 = 0; const lista = [];
if (palavrasEL) t0 = segs.at(-1).ini + segs.at(-1).d;
const sil = path.join(TMP, "sil.wav"); run("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `anullsrc=r=44100:cl=mono`, "-t", String(GAP), sil]);
if (!palavrasEL) segs.forEach((s, i) => { s.ini = t0; t0 += s.d + (i < segs.length - 1 ? GAP : 0); lista.push(`file '${s.arq.replace(/\\/g, "/")}'`); if (i < segs.length - 1) lista.push(`file '${sil.replace(/\\/g, "/")}'`); });
if (!palavrasEL) {
  fs.writeFileSync(path.join(TMP, "lista.txt"), lista.join("\n"));
  const vozWav = path.join(TMP, "voz.wav");
  run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(TMP, "lista.txt"), "-c", "copy", vozWav]);
  run("ffmpeg", ["-v", "error", "-y", "-i", vozWav, "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "192k", path.join(AUD, "narracao.mp3")]);
}
const TOTAL = t0;

// 2) palavras com tempo (proporcional ao tamanho de cada palavra dentro do trecho) + destaques
const palavras = [], destaques = [];
const ehDest = (i, w) => (R.trechos[i].destaques || []).some((x) => w.toLowerCase().replace(/[^\p{L}\p{N}$]/gu, "").includes(x.toLowerCase()));
if (palavrasEL) palavrasEL.forEach((p) => { if (ehDest(p.tr, p.w)) destaques.push(palavras.length); palavras.push({ w: p.w, s: p.s, e: p.e }); });
else segs.forEach((s, i) => {
  const ws = R.trechos[i].fala.split(/\s+/).filter(Boolean);
  const pesos = ws.map((w) => Math.max(2, w.replace(/[^\p{L}\p{N}]/gu, "").length + (/[.,!?…:]$/.test(w) ? 2 : 0)));
  const soma = pesos.reduce((a, b) => a + b, 0); let c = s.ini;
  ws.forEach((w, k) => {
    const d = s.d * pesos[k] / soma;
    if ((R.trechos[i].destaques || []).some((x) => w.toLowerCase().replace(/[^\p{L}\p{N}$]/gu, "").includes(x.toLowerCase()))) destaques.push(palavras.length);
    palavras.push({ w, s: +c.toFixed(2), e: +(c + d * 0.92).toFixed(2) }); c += d;
  });
});
fs.writeFileSync(path.join(pasta, "palavras.json"), JSON.stringify(palavras));

// 3) música de fundo
const DUR = +(TOTAL + (canal === "lendas" && R.fim ? 2.6 : 1.4)).toFixed(2);
// cenas com imagem ilustrada estão DESLIGADAS (dono não gostou do personagem preto, 09/12): roteiro que usa só imagem não vira vídeo
if (process.env.USAR_CENAS !== "1" && R.trechos.some((t) => t.cena?.imagem && !(t.cena.palco?.length) && !t.cena.tipo)) throw new Error("roteiro usa cena com imagem (desligado). Refaça com o visual original: palco (Nico) ou tipo/o (Lendas), copiando fabrica-*/series/historia-01-*.mjs");
const TRIL = path.join(BASE, "sons/trilhas"), trilhas = fs.existsSync(TRIL) ? fs.readdirSync(TRIL).filter((x) => /\.mp3$/i.test(x)) : [];
if (canal === "nico" && trilhas.length) { // música de verdade (própria, Eleven Music): sorteia, repete até cobrir o vídeo, entra com fade
  // clima da música combina com a história: tenso/suspense/mistério → pulsos de tensão (bem baixos); alegre/comédia → videogame-alegre; emocionante → bossa-lofi; "nenhuma" → só voz e efeitos
  const tomR = String(R.musica || R.variante?.tom || R.variante?.genero || ""), seg = Math.ceil(DUR + 1);
  const humor = /nenhuma/i.test(tomR) ? "nenhuma" : /tens|suspens|mister|terror|urg/i.test(tomR) ? "tensa" : /aleg|comed|engra|fofo/i.test(tomR) ? "alegre" : /emoc|nostal|calm/i.test(tomR) ? "calma" : "tensa";
  const m = humor === "tensa" ? path.join(BASE, "sons/efeitos/biblioteca-sfx/Cinematics/Tense Pulses.wav") : path.join(TRIL, humor === "alegre" ? "videogame-alegre.mp3" : "bossa-lofi.mp3");
  R.__humor = humor;
  if (humor === "nenhuma") run("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", String(seg), path.join(AUD, "trilha.wav")]);
  else run("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", m, "-t", String(seg), "-af", "afade=t=in:d=1,afade=t=out:st=" + Math.max(0, seg - 2) + ":d=2,loudnorm=I=-24:TP=-3", "-ac", "2", path.join(AUD, "trilha.wav")]);
} else if (canal === "nico") run(process.execPath, [path.join(FAB, "trilha.mjs"), path.join(AUD, "trilha.wav"), String(Math.ceil(DUR + 1))]);
else run(process.execPath, [path.join(FAB, "ambiente.mjs"), path.join(AUD, "ambiente.wav"), String(Math.ceil(DUR + 1)), ...(R.coracao ? R.coracao.map(String) : [])]);

// 4) episodio.json
const sons = [];
const SFXDIR = path.join(BASE, "sons/efeitos/biblioteca-sfx");
const sfxOk = (a) => fs.existsSync(path.join(SFXDIR, a)) && spawnSync("ffprobe", ["-v", "error", path.join(SFXDIR, a)]).status === 0; // pula efeito com defeito
R.trechos.forEach((t, i) => (t.sons || []).forEach((s) => { if (sfxOk(s.arq)) sons.push({ arq: s.arq, t: +(segs[i].ini + (s.em || 0)).toFixed(2), vol: s.vol }); else console.log("efeito pulado (com defeito):", s.arq); }));
const ep = {
  titulo: R.titulo, gancho: R.gancho, legenda_estilo: R.legenda_estilo, modo: R.modo, duracao: DUR, atrasoVoz: 0.15, formatos: R.formatos || ["9x16"], palavras: "palavras.json",
  ambiente: canal === "nico" ? "trilha.wav" : "ambiente.wav", ambienteVol: R.musicaVol ?? (canal === "nico" ? (trilhas.length ? 0.28 : 0.16) : 0.55),
  aviso: canal === "nico" ? R.aviso !== false : undefined, destaques,
  cenas: R.trechos.map((t, i) => ({ ini: +segs[i].ini.toFixed(2), ...t.cena })),
  sons, fim: R.fim ? { t: +(TOTAL + 0.3).toFixed(2), ...R.fim } : undefined, thumb: R.thumb, textos: R.textos,
};
fs.writeFileSync(path.join(pasta, "episodio.json"), JSON.stringify(ep, null, 1));
console.log(`voz ${TOTAL.toFixed(1)}s, ${R.trechos.length} cenas, ${palavras.length} palavras`);
if (SEM_RENDER) process.exit(0);

// 5) montar → check → render → thumb
run(process.execPath, [path.join(FAB, "montar.mjs"), pasta], { cwd: FAB });
for (const f of ep.formatos) {
  const ch = run(process.execPath, [CLI, "check", "--json"], { cwd: path.join(pasta, f), ok: true });
  const erros = (ch.stdout.match(/"errorCount":\s*(\d+)/g) || []).map((x) => +x.split(":")[1]).reduce((a, b) => a + b, 0);
  if (erros) console.log(`aviso: check ${f} com ${erros} erro(s) — renderizando mesmo assim, conferir`);
}
const rr = run(process.execPath, [path.join(FAB, "renderizar.mjs"), pasta], { cwd: FAB, ok: true });
console.log(((rr.stdout || "") + " " + (rr.stderr || "")).trim().split("\n").join(" | ").slice(-2500));
fs.rmSync(TMP, { recursive: true, force: true });
