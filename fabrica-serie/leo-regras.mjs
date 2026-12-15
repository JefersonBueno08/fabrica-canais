#!/usr/bin/env node
// Série "O Novo Léo": confere se o dinheiro do episódio bate com o cofre contado e com o episódio anterior. Sem dependências.
// Uso: node fabrica-serie/leo-regras.mjs <pasta com roteiro.json> | --teste
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), FILA = path.join(RAIZ, "fila/lendas");
const lerJ = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const igual = (a, b) => Math.abs(a - b) < 0.005;

export function confereLeo(rot, anterior, contado) {
  const e = [], c = rot.cofre || {}, campos = ["total_contado", "entrou", "gastou", "sobrou"];
  if (!(rot.episodio >= 1 && rot.episodio <= 30)) e.push("a série tem episódios de 1 a 30");
  if (campos.some((k) => typeof c[k] !== "number" || c[k] < 0)) return [...e, `"cofre" precisa de ${campos.join(", ")} (números, sem negativo)`];
  if (rot.placar?.[0]?.[1] !== `${rot.episodio}/30`) e.push(`o placar DIA precisa ser "${rot.episodio}/30"`);
  if (!rot.leo?.cabelo || !rot.leo?.roupa) e.push('falta o visual do dia em "leo" (sujo, cabelo, roupa, mosca)');
  if (!/mentirinha/.test(rot.textos?.descricao || "")) e.push('a descrição precisa dizer que o dinheiro do Léo é de mentirinha');
  if (rot.episodio === 1) { if (campos.some((k) => c[k] !== 0)) e.push("no episódio 1 o cofre é zero"); return e; }
  if (!anterior?.cofre) return [...e, `não achei o cofre do episódio ${rot.episodio - 1}`];
  const a = anterior.cofre, entrou = Math.max(0, c.total_contado - a.total_contado);
  if (contado != null && c.total_contado > contado + 0.005) e.push(`total_contado ${c.total_contado} é maior que o contado de verdade (${contado})`);
  if (c.total_contado < a.total_contado) e.push(`total_contado não pode ser menor que o anterior (${a.total_contado})`);
  if (!igual(c.entrou, entrou)) e.push(`entrou deveria ser ${entrou} (total_contado menos o do episódio anterior)`);
  if (!igual(c.sobrou, a.sobrou + c.entrou - c.gastou)) e.push(`sobrou deveria ser ${a.sobrou + c.entrou - c.gastou} (${a.sobrou} + ${c.entrou} - ${c.gastou})`);
  return e;
}
export const episodiosLeo = () => (fs.existsSync(FILA) ? fs.readdirSync(FILA) : []).map((id) => lerJ(path.join(FILA, id, "roteiro.json"))).filter((r) => r?.serie === "leo").sort((a, b) => a.episodio - b.episodio);
export const regrasLeo = (rot) => confereLeo(rot, episodiosLeo().find((r) => r.episodio === rot.episodio - 1), lerJ(path.join(RAIZ, "radar/votos.json"))?.leo?.cofre?.total);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "--teste") {
    const base = (n, cofre) => ({ episodio: n, cofre, placar: [["DIA", `${n}/30`]], leo: { cabelo: "ninho", roupa: "trapo" }, textos: { descricao: "de mentirinha" } });
    const z = base(1, { total_contado: 0, entrou: 0, gastou: 0, sobrou: 0 }), b = base(2, { total_contado: 80.5, entrou: 80.5, gastou: 20, sobrou: 60.5 });
    assert.deepEqual(confereLeo(z), []); assert.deepEqual(confereLeo(b, z, 80.5), []); assert.deepEqual(confereLeo(base(3, { total_contado: 100, entrou: 19.5, gastou: 80, sobrou: 0 }), b, 120), []);
    assert.equal(confereLeo(b, z, 50).length, 1); assert.equal(confereLeo({ ...b, cofre: { ...b.cofre, sobrou: 70 } }, z, 99).length, 1); assert.equal(confereLeo({ ...b, cofre: undefined }, z).length, 1); assert.equal(confereLeo({ ...b, leo: undefined, placar: [["DIA", "9/30"]] }, z, 99).length, 2); assert.equal(confereLeo(b, null, 90).length, 1);
    console.log("regras do Léo ok");
  } else { const e = regrasLeo(lerJ(path.join(path.resolve(process.argv[2]), "roteiro.json"))); console.log(e.length ? "REPROVADO:\n- " + e.join("\n- ") : "cofre ok"); process.exitCode = e.length ? 1 : 0; }
}
