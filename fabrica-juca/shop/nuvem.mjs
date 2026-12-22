// TikTok Shop do Juca na nuvem (shop.yml), com o PC do dono desligado: voz + render, link público e aviso no celular pelo Buffer.
// O dono só liga o produto no app do TikTok e posta: nenhuma API deixa ligar o produto.
// Pasta <AAAA-MM-DD>-<produto>/ com audio.py, render.mjs, pagina.html e post.json { titulo, produto_id, nome_curto, hashtags, quando }.
// Registro em feito.json: nunca avisa duas vezes. Uso: node fabrica-juca/shop/nuvem.mjs [--conferir <pasta> | --teste]
import fs from "node:fs"; import path from "node:path"; import assert from "node:assert"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
import { contasBuffer, acharConta, contaOk, agendarBuffer, montarPost } from "../../fabrica-comum/buffer.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, "../.."), SHOP = path.join(RAIZ, "radar/tiktok-shop.json");
const lerJ = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } }, grava = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1));
export const legenda = (p) => `${p.titulo} 🎬 História inventada. Produto: ${p.nome_curto} 🛒 ${p.hashtags}`;

export function problemas(post, tempos, vitrine, temFoto) {
  const e = [], prod = vitrine.find((x) => x.id === post?.produto_id), txt = post ? legenda(post) + " " + (tempos?.cenas || []).map((c) => c.fala).join(" ") : "";
  if (!prod) e.push("produto_id não está na vitrine"); else if (/caro demais|não combina/.test(prod.uso)) e.push("produto vetado: " + prod.uso);
  if (!temFoto) e.push("falta a foto real em fabrica-juca/shop/fotos/<id>.jpg");
  if (!post?.titulo || !post?.nome_curto || post.nome_curto.length > 30) e.push("post.json precisa de titulo e nome_curto (até 30 letras)");
  if ((String(post?.hashtags).match(/#[\p{L}\d_]+/gu) || []).length !== 3) e.push("são 3 hashtags");
  if (!(Date.parse(post?.quando) > 0)) e.push("quando inválido");
  if (/R\$|\breais\b/i.test(txt)) e.push("não fale preço");
  if (!tempos) e.push("falta tempos.json (rode audio.py)");
  else { if (tempos.D < 50 || tempos.D > 85) e.push(`duração ${tempos.D.toFixed(0)}s, o certo é 60 a 75`); if (!(tempos.produto / tempos.D >= .6)) e.push(`produto aparece aos ${(tempos.produto / tempos.D * 100).toFixed(0)}%, tem que ser depois de 60%`); }
  return e;
}
const confere = (d) => { const p = lerJ(path.join(d, "post.json")); return problemas(p, lerJ(path.join(d, "tempos.json")), lerJ(SHOP).vitrine, fs.existsSync(path.join(AQUI, "fotos", p?.produto_id + ".jpg"))); };

if (process.argv.includes("--teste")) {
  const p = { titulo: "t", produto_id: "1", nome_curto: "n", hashtags: "#a #b #história", quando: "2026-12-23T11:00:00-03:00" }, t = { D: 70, produto: 45, cenas: [{ fala: "oi" }] }, v = [{ id: "1", uso: "na fila" }];
  assert.deepEqual(problemas(p, t, v, true), []); assert.equal(problemas(p, { ...t, produto: 20 }, v, true).length, 1); assert.equal(problemas({ ...p, titulo: "só 10 reais" }, t, v, true).length, 1);
  assert.equal(problemas(p, t, [{ id: "1", uso: "caro demais" }], false).length, 2); assert.ok(problemas(null, null, v, false).length > 3);
  const c = { id: "c" }; assert.equal(montarPost(c, "tiktok", "v", "x", new Date(), 0, true).schedulingType, "notification"); assert.equal(montarPost(c, "tiktok", "v", "x", new Date()).schedulingType, "automatic");
  console.log("shop na nuvem ok"); process.exit(0);
}
const i = process.argv.indexOf("--conferir");
if (i > 0) { const e = confere(path.resolve(process.argv[i + 1])); console.log(e.length ? "erros:\n- " + e.join("\n- ") : "vídeo ok"); process.exit(e.length ? 1 : 0); }
if (fs.existsSync(path.join(RAIZ, "PAUSADO.md"))) { console.log("pausado pelo dono"); process.exit(0); }

const chave = (process.env.BUFFER_JUCA || process.env.BUFFER_NICO || "").trim(), REPO = process.env.GITHUB_REPOSITORY || "JefersonBueno08/fabrica-canais";
let conta = null, falhas = 0;
if (chave) try { conta = acharConta(await contasBuffer(chave), "juca", "tiktok"); } catch (e) { falhas++; console.log("Buffer ERRO", e.message); }
console.log("TikTok @vaiquejuca:", contaOk(conta) ? "ligado no Buffer" : "FALTA LIGAR no Buffer");
const linha = (id, post, muda) => { const s = lerJ(SHOP), prod = s.vitrine.find((x) => x.id === post.produto_id); let v = s.videos.find((x) => x.pasta === id);
  if (!v) { s.videos.unshift(v = { quando: post.quando.slice(0, 16).replace("T", " "), titulo: post.titulo, produto: prod.nome, produto_id: prod.id, preco: prod.preco, link_produto: prod.link, link_video: "", pasta: id });
    prod.uso = `vídeo em ${post.quando.slice(8, 10)}/${post.quando.slice(5, 7)}`; const n = s.vitrine.find((x) => x.uso === "próximo") || s.vitrine.find((x) => x.uso === "na fila" && fs.existsSync(path.join(AQUI, "fotos", x.id + ".jpg"))); if (n) n.uso = "próximo"; }
  Object.assign(v, muda); grava(SHOP, s); };
for (const id of fs.readdirSync(AQUI).filter((x) => /^\d{4}-\d\d-\d\d-/.test(x))) {
  const d = path.join(AQUI, id), post = lerJ(path.join(d, "post.json")), F = path.join(d, "feito.json"), reg = lerJ(F, {}), nome = `shop-${id}.mp4`, up = path.join(d, "up.mp4");
  if (!post || reg.aviso || (reg.tentativas || 0) >= 3) continue;
  const roda = (c, a) => execFileSync(c, a, { cwd: d, stdio: "inherit" });
  try {
    if (!reg.video) {
      console.log("==", id); roda(process.env.PYTHON || "python3", ["audio.py"]);
      const e = confere(d); if (e.length) throw new Error(e.join("; "));
      roda("node", ["render.mjs"]); roda("ffmpeg", ["-y", "-v", "error", "-i", "video.mp4", "-c:v", "libx264", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", "up.mp4"]);
      fs.copyFileSync(up, path.join(d, nome)); roda("gh", ["release", "upload", "videos", nome, "--clobber", "-R", REPO]);
      reg.video = `https://github.com/${REPO}/releases/download/videos/${nome}`; grava(F, reg); linha(id, post, { arquivo: reg.video, status: "pronto, falta ligar o Buffer" });
    }
    if (!contaOk(conta)) continue;
    if (!fs.existsSync(up)) { const r = await fetch(reg.video); if (!r.ok) throw new Error("vídeo não está no link público: HTTP " + r.status); fs.writeFileSync(up, Buffer.from(await r.arrayBuffer())); }
    reg.aviso = await agendarBuffer(chave, conta, "tiktok", up, legenda(post), new Date(post.quando), (indo = true) => { if (indo) reg.aviso = { status: "ENVIANDO" }; else delete reg.aviso; grava(F, reg); }, true);
    grava(F, reg); linha(id, post, { status: "esperando você postar no celular" }); console.log(id, "aviso marcado para", reg.aviso.quando);
  } catch (e) { falhas++; reg.tentativas = (reg.tentativas || 0) + 1; reg.erro = String(e.message).slice(0, 400); grava(F, reg); console.log(id, "ERRO", reg.erro); }
}
process.exit(falhas ? 1 : 0);
