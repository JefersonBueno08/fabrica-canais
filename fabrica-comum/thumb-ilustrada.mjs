// Capa com ILUSTRAÇÃO de IA já pronta (biblioteca capas-banco/<canal>/<cena>.jpg) + frase gigante com contorno por cima.
// Uso: paginaIlustrada({ canal: "nico"|"lendas", cena: "cofre-aberto", texto: "R$ 1 DOBRA", fw: 1280, fh: 720 }) -> HTML (ou null se a cena não existir)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function cenasDisponiveis(canal) {
  const d = path.join(RAIZ, "capas-banco", canal);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".jpg")).map((f) => f.replace(/\.jpg$/, "")) : [];
}

export function paginaIlustrada({ canal, cena, texto, fw = 1280, fh = 720 }) {
  const img = path.join(RAIZ, "capas-banco", canal, `${cena}.jpg`);
  if (!fs.existsSync(img)) return null;
  const fundo = "data:image/jpeg;base64," + fs.readFileSync(img).toString("base64");
  const fonte = "data:font/woff2;base64," + fs.readFileSync(path.join(RAIZ, "fontes", "oswald-700.woff2")).toString("base64");
  const t = String(texto || "").toUpperCase().trim().slice(0, 28);
  const duasLinhas = t.length > 13 && t.includes(" ");
  // quebra em 2 linhas equilibradas quando o texto é longo
  let linhas = [t];
  if (duasLinhas) {
    const pal = t.split(" "); let melhor = 1, dif = 1e9;
    for (let i = 1; i < pal.length; i++) { const a = pal.slice(0, i).join(" ").length, b = pal.slice(i).join(" ").length; if (Math.abs(a - b) < dif) { dif = Math.abs(a - b); melhor = i; } }
    linhas = [pal.slice(0, melhor).join(" "), pal.slice(melhor).join(" ")];
  }
  const maior = Math.max(...linhas.map((l) => l.length));
  const tam = Math.round(Math.min(fh * (duasLinhas ? 0.27 : 0.33), (fw * 0.94) / (maior * 0.52)));
  const stroke = Math.round(tam * 0.085);
  const marca = canal === "nico" ? "GRANA COM NICO" : "LENDAS DO BRASIL";
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Oswald; src: url(${fonte}); font-weight: 700; }
* { margin:0; padding:0; box-sizing:border-box; }
body { width:${fw}px; height:${fh}px; overflow:hidden; position:relative; font-family:Oswald; background:#000 url(${fundo}) center/cover no-repeat; }
.sombra { position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.62) 0%, rgba(0,0,0,.18) 40%, rgba(0,0,0,0) 58%); }
.txt { position:absolute; left:20px; right:20px; top:${Math.round(fh * 0.02)}px; text-align:center; font-size:${tam}px; line-height:.92; color:#fff; text-transform:uppercase; -webkit-text-stroke:${stroke}px #0b0b10; paint-order:stroke fill; text-shadow:0 ${Math.round(tam * 0.05)}px 0 #0b0b10; letter-spacing:.01em; }
.txt .l2 { color:#ffd21f; }
.marca { position:absolute; right:22px; bottom:20px; padding:6px 18px; background:rgba(0,0,0,.72); color:#fff; font-size:${Math.round(fh * 0.04)}px; letter-spacing:.1em; border-radius:8px; border:3px solid #ffd21f; }
</style></head><body><div class="sombra"></div>
<div class="txt">${linhas.map((l, i) => `<div class="${i === linhas.length - 1 && linhas.length > 1 ? "l2" : ""}">${l.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</div>`).join("")}</div>
<div class="marca">${marca}</div></body></html>`;
}
