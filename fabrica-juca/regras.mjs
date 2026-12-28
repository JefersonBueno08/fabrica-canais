#!/usr/bin/env node
// Confere um roteiro automatico do Juca antes de gastar producao: regras do canal + desenho de todas as cenas (sem navegador e sem voz).
// Uso: node fabrica-juca/regras.mjs fila/juca/<pasta> | --teste
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import assert from "node:assert"; import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, "..");
export const PECAS = ["fabrica-serie/motor/personagens.js", "fabrica-serie/motor/elenco-pensao.js", "fabrica-serie/motor/cenarios.js", "fabrica-juca/elenco.js", "fabrica-juca/cenarios.js", "fabrica-juca/pecas.js"];
const MUSICAS = ["tensao", "triste", "epica", "feliz", "alegre", "animada", "calma", "nada"];
const palavras = (s) => String(s || "").split(/\s+/).filter(Boolean), simples = (s) => String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").trim();
// tempo estimado de cada palavra, para conferir e fotografar sem a voz
export function tempos(falas) {
  let t = 0; const T = falas.map((f) => { t += f.p ?? 0.22; const ini = t; if (!f.quem) { t += f.dur; return { ini, fim: t, w: [] }; } const w = palavras(f.fala).map((x) => { const s = t; t += 0.14 + x.length * 0.042; return { w: x, start: s, end: t }; }); return { ini, fim: t, w }; });
  return { D: t + 0.3, T };
}
export function desenha(rot) {   // roda o mesmo codigo do video aqui dentro; qualquer nome errado vira mensagem clara
  const palco = { innerHTML: "" }, ctx = vm.createContext({ console, document: { getElementById: () => palco, fonts: { load: () => Promise.resolve() } } });
  ctx.window = ctx; ctx.ROTEIRO = JSON.parse(JSON.stringify(rot));
  const roda = (f) => vm.runInContext(fs.readFileSync(path.join(RAIZ, f), "utf8"), ctx, { filename: f });
  for (const f of PECAS) roda(f); roda("fabrica-juca/auto.js");
  const falas = JSON.parse(vm.runInContext("JSON.stringify(VIDEO.falas, (k, v) => k === 'cenas' ? undefined : v)", ctx)); ctx.EP = tempos(falas); roda("fabrica-juca/motor.js");
  const r = vm.runInContext("CAPA(); confere()", ctx), longas = vm.runInContext("PLANOS.filter(p => p.fim - p.t > 9.5).map(p => VIDEO.falas[p.i].fala || 'cena muda')", ctx);
  return { falas, D: ctx.EP.D, planos: r.planos, sons: r.cues.map((c) => c.k), longas: [...longas] };
}
const CONHECIDOS = new Set([...fs.readFileSync(path.join(AQUI, "som.py"), "utf8").matchAll(/k == '(\w+)'/g), ...fs.readFileSync(path.join(AQUI, "som.py"), "utf8").match(/^ARQ = .*$/m)[0].matchAll(/'(\w+)':/g), ...fs.readFileSync(path.join(RAIZ, "fabrica-serie/som.py"), "utf8").match(/^SFX = .*$/m)[0].matchAll(/'(\w+)':/g)].map((m) => m[1]).concat("ranger", "freada", "raspa"));
// devolve { erros, info }; "curto" libera o tamanho (so para amostras)
export function confereRoteiro(r, { curto = false, antigos = [] } = {}) {
  const M = r.tamanho === "medio" ? { pal: [650, 950], antes: 130, caps: [6, 8], cenas: 70, lug: 5, ditas: 10, fim: 3 } : { pal: [1150, 1700], antes: 210, caps: [9, 13], cenas: 120, lug: 7, ditas: 18, fim: 5 };   // medio = os dias que nao sao quarta nem sabado
  const E = [], caps = r.capitulos || [], falas = caps.flatMap((c) => c.falas || []), cenas = falas.flatMap((f) => f.cenas || []), tx = r.textos || {}, total = falas.reduce((s, f) => s + palavras(f.texto).length, 0);
  if (r.serie !== "juca") E.push('"serie" tem que ser "juca"');
  if (JSON.stringify(r.formatos) !== '["16x9"]') E.push('"formatos" tem que ser ["16x9"]');
  if (!/^E se você .+\?$/.test(r.titulo || "") || r.titulo.length > 60) E.push('"titulo" começa com "E se você", termina com "?" e tem até 60 letras');
  if (tx.youtube_titulo !== r.titulo) E.push('"textos.youtube_titulo" tem que ser igual ao titulo');
  if (!(tx.descricao?.length >= 120 && tx.descricao.length <= 1500) || !/inventad/i.test(tx.descricao)) E.push('"textos.descricao" de 120 a 1500 letras, dizendo que a história é inventada');
  if (!(Array.isArray(tx.tags) && tx.tags.length >= 6 && tx.tags.join(",").length <= 400)) E.push('"textos.tags": 6 ou mais, até 400 letras somadas');
  if (!(Array.isArray(r.vinheta) && r.vinheta.length === 3 && r.vinheta.every((v) => v && v.length <= 24))) E.push('"vinheta": 3 pedaços do título, até 24 letras cada');
  const tc = String(r.capa?.texto || "").split("|"); if (!r.capa?.coisa?.tipo || !tc[0] || tc.length > 2 || tc.some((l) => l.length > 10)) E.push('"capa": coisa com tipo e texto de 1 ou 2 linhas (separadas por |), até 10 letras cada');
  if (!r.capa?.cena?.fundo || !(r.capa.cena.pessoas?.length && r.capa.cena.coisas?.length)) E.push('"capa.cena": o momento mais forte da história, com fundo, pessoas e coisas');
  if (antigos.map(simples).includes(simples(r.titulo))) E.push("título repetido: já existe um vídeo com ele");
  const cs = Array.isArray(r.cortes) ? r.cortes : []; if (!curto || r.cortes) { if (!(curto ? cs.length === 1 : cs.length >= 2 && cs.length <= 4) || cs[0]?.cap !== 1 || new Set(cs.map((c) => c.cap)).size !== cs.length || cs.some((c) => !Number.isInteger(c.cap) || c.cap < 1 || c.cap > Math.max(1, caps.length - M.fim) || !(c.titulo?.length >= 15 && c.titulo.length <= 70)) || new Set(cs.map((c) => c.titulo)).size !== cs.length) E.push(`"cortes" (vídeos em pé): 2 itens { "cap", "titulo" }; o primeiro é o capítulo 1 e o outro é um capítulo até o ${Math.max(1, caps.length - M.fim)} (sem contar o segredo), com títulos diferentes de 15 a 70 letras`);
    const cp = cs.map((c) => String(c.capa || "")); if (cp.some((t) => !t || t.split("|").length > 2 || t.split("|").some((l) => !l || l.length > 12)) || new Set(cp).size !== cp.length) E.push('"cortes": cada um com "capa" própria e diferente ("LINHA|LINHA", até 12 letras por linha)');
    for (const c of cs) for (const [cap, a, z] of c.trechos || []) if (!(caps[cap - 1] && a >= 1 && a <= z && z <= caps[cap - 1].falas.length)) E.push(`"cortes": o trecho [${cap}, ${a}, ${z}] não existe`); }
  const ab = (caps[0]?.falas || []).slice(0, 3).map((f) => f.texto || ""); if (!/\bnão\b/i.test(ab[0]) || !/^(Senão|Se )/.test(ab[1]) || !/^Nesta cidade,/.test(ab[2]) || palavras(ab.join(" ")).length > 40) E.push('abertura do capítulo 1: fala 1 com a hora e "Não ...", fala 2 com "Senão, ...", fala 3 com "Nesta cidade, ..." (até 40 palavras as três)');
  if (!curto) {
    if (total < M.pal[0] || total > M.pal[1]) E.push(`o roteiro tem ${total} palavras; o certo é de ${M.pal.join(" a ")}`);
    const v = r.vitoria, antes = caps.slice(0, v - 1).flatMap((c) => c.falas || []).reduce((s, f) => s + palavras(f.texto).length, 0); if (!(v >= 2 && v <= 4) || antes > M.antes) E.push(`"vitoria": número do capítulo da primeira vitória do Juca (2 a 4), com até ${M.antes} palavras antes dele (tem ${antes}), para chegar antes de 1 minuto e meio`);
    if (caps.length < M.caps[0] || caps.length > M.caps[1]) E.push(`${caps.length} capítulos; o certo é de ${M.caps.join(" a ")}`);
    if (cenas.length < M.cenas) E.push(`${cenas.length} cenas; o mínimo é ${M.cenas}`);
    const lug = new Set(cenas.map((c) => String(c.fundo).split(":")[0])); if (lug.size < M.lug) E.push(`só ${lug.size} lugares diferentes; use ${M.lug} ou mais`);
    const ditas = falas.filter((f) => f.quem && f.quem !== "narrador").length; if (ditas < M.ditas) E.push(`só ${ditas} falas de personagem; use ${M.ditas} ou mais`);
    const abertas = cenas.filter((c) => !c.camera || c.camera === "aberta").length; if (abertas > cenas.length * 0.5) E.push(`${abertas} de ${cenas.length} cenas com a câmera aberta; no máximo metade`);
  }
  caps.forEach((c, i) => { if (!c.nome || c.nome.length > 34) E.push(`capítulo ${i + 1}: nome de até 34 letras`); if (!MUSICAS.includes(c.musica)) E.push(`capítulo "${c.nome}": música "${c.musica}" não existe. Use: ${MUSICAS.join(", ")}`); if (!c.falas?.[0]?.cenas?.length) E.push(`capítulo "${c.nome}": a primeira fala precisa de cena`); });
  let antes = "";
  falas.forEach((f, i) => {
    const q = `fala ${i + 1} ("${String(f.texto || "muda").slice(0, 45)}")`, n = palavras(f.texto).length, cs = f.cenas || [];
    if (f.musica && !MUSICAS.includes(f.musica)) E.push(`${q}: música "${f.musica}" não existe`);
    if (n > 36) E.push(`${q}: ${n} palavras; até 36 por fala`);
    if (/\d/.test(f.texto || "")) E.push(`${q}: escreva os números por extenso (a voz lê melhor)`);
    if (/[—–*_#]|\.\.\.\.|["“”]/.test(f.texto || "")) E.push(`${q}: sem travessão, aspas nem símbolos na fala`);
    const dono = f.quem === "jucap" ? "juca" : f.quem;
    if (dono && dono !== "narrador" && !f.fora && cs.length && !cs.some((c) => (c.pessoas || []).some((p) => p.quem === dono))) E.push(`${q}: quem fala ("${f.quem}") não aparece em nenhuma cena (se for de propósito, "fora": true)`);
    cs.forEach((c, j) => {
      const ps = c.pessoas || [], s = JSON.stringify({ ...c, na: 0, sons: 0 }); if (s === antes) E.push(`${q}: cena ${j + 1} igual à anterior; mude a câmera ou a ação`); antes = s;
      if (!ps.length && !(c.coisas || []).length && !["feira", "pista", "quadra"].includes(String(c.fundo).split(":")[0])) E.push(`${q}: cena ${j + 1} está vazia`);
      if (ps.length > 5) E.push(`${q}: cena ${j + 1} com ${ps.length} pessoas; até 5 (multidão é a coisa "turma")`);
      if (c.faixa?.length > 22) E.push(`${q}: faixa de até 22 letras`); if (c.balao?.texto.length > 22) E.push(`${q}: balão de até 22 letras`);
      for (const x of [].concat(c.selo || [])) if (String(x.texto ?? x).length > 18) E.push(`${q}: selo de até 18 letras`);
      const larg = (p) => 150 * (p.quem === "bolacha" ? 0.9 : p.idade && +p.idade < 13 ? 0.55 : 0.76) * (p.tam || 1);
      for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) for (const fim of [0, 1]) { const A = ps[a], B = ps[b], xa = (fim && A.ate) || A.x || 960, xb = (fim && B.ate) || B.x || 960; if (!c.junto && Math.abs(xa - xb) < larg(A) + larg(B) && Math.abs((A.y || 965) - (B.y || 965)) < 80) { E.push(`${q}: cena ${j + 1}, "${A.quem}" e "${B.quem}" um em cima do outro (afaste o x; abraço ou fila: "junto": true)`); break; } }
    });
  });
  if (E.length) return { erros: [...new Set(E)] };
  let d; try { d = desenha(r); } catch (e) { return { erros: [e.message] }; }
  for (const k of new Set(d.sons)) if (k !== "silencio" && !CONHECIDOS.has(k)) E.push(`som "${k}" não existe. Use: silencio, ${[...CONHECIDOS].sort().join(", ")}`);
  for (const l of d.longas) E.push(`mais de 9 segundos sem trocar de cena em "${l.slice(0, 60)}"; acrescente um corte`);
  return { erros: E, info: `${total} palavras, ${caps.length} capítulos, ${d.planos} cenas, ${d.sons.length} sons, uns ${(d.D / 60).toFixed(1)} min` };
}
export const titulosAntigos = (menos) => { const b = path.join(RAIZ, "fila/juca"); return ["E se você usasse um chinelo de 500 kg por 10 anos?", ...(fs.existsSync(b) ? fs.readdirSync(b) : []).filter((d) => d !== menos && fs.existsSync(path.join(b, d, "roteiro.json"))).map((d) => JSON.parse(fs.readFileSync(path.join(b, d, "roteiro.json"), "utf8")).titulo)]; };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "--teste") {
    const ex = JSON.parse(fs.readFileSync(path.join(AQUI, "exemplo.json"), "utf8")), muda = (f) => { const r = structuredClone(ex); f(r); return confereRoteiro(r, { curto: true }).erros.join(" "); }, um = (r) => r.capitulos[0].falas[0];
    assert.deepEqual(confereRoteiro(ex, { curto: true }).erros, []);
    assert.match(muda((r) => { um(r).cenas[0].fundo = "marte"; }), /fundo desconhecido: "marte"/); assert.match(muda((r) => { um(r).cenas[0].pessoas[0].cara = "x"; }), /cara desconhecido/); assert.match(muda((r) => { um(r).cenas[1].na = "abacaxi"; }), /"abacaxi" nao aparece/);
    assert.match(muda((r) => { um(r).cenas[0].sons = [["miau", 0]]; }), /som "miau" não existe/); assert.match(muda((r) => { um(r).texto += " 500"; }), /por extenso/); assert.match(muda((r) => { Object.values(r.desenhos)[0].formas.push(["p", "M0 0<script>", "#fff"]); }), /caminho invalido/);
    assert.match(muda((r) => { const p = um(r).cenas[0].pessoas; p.push({ ...p[0], quem: "caio" }); }), /em cima do outro/); assert.match(confereRoteiro(ex).erros.join(), /palavras; o certo/); assert.match(muda((r) => { r.cortes[0].cap = 3; }), /"cortes"/); assert.match(confereRoteiro(ex, { curto: true, antigos: [ex.titulo] }).erros.join(), /repetido/);
    assert.match(muda((r) => { delete r.capa.cena; }), /capa\.cena/); assert.match(muda((r) => { delete r.cortes[0].capa; }), /"capa" própria/); assert.match(muda((r) => { r.cortes[0].trechos = [[1, 1, 99]]; }), /trecho/); assert.match(confereRoteiro(ex).erros.join(), /"vitoria"/); assert.doesNotMatch(confereRoteiro({ ...ex, vitoria: 2 }).erros.join(), /"vitoria"/);
    assert.match(muda((r) => { r.capitulos[0].falas.shift(); }), /abertura do capítulo 1/); assert.match(muda((r) => { r.capitulos[0].falas = []; }), /abertura do capítulo 1/);
    console.log("regras do Juca ok");
  } else {
    const p = path.resolve(process.argv[2] || "."), r = confereRoteiro(JSON.parse(fs.readFileSync(path.join(p, "roteiro.json"), "utf8")), { antigos: titulosAntigos(path.basename(p)), curto: process.argv.includes("--curto") });
    if (r.erros.length) { console.error(`${r.erros.length} erro(s):\n- ` + r.erros.join("\n- ")); process.exit(1); }
    console.log("roteiro ok: " + r.info);
  }
}
