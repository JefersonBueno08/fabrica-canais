// Série do dia 01/12/2026: Pisadeira, partes 4 a 8 (curtos 9:16, 8h/11h/14h/17h/20h), com o Tião na casa do avô em Minas.
// A Pisadeira foi a lenda campeã (média 2,4 mil views por Short); a Parte 7 repete o formato "regras" que mais rendeu.
// A Parte 8 puxa o longo "7 noites" das 21h30. Folclore, nada de violência gráfica.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../motions");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sx = { imp: "Hits - impacts/Boom 2.mp3", sw: "Wooshes/Deep Sub Whoosh.wav" };
const tags = ["pisadeira", "lendas brasileiras", "folclore brasileiro", "terror", "histórias de terror", "lendas do brasil", "minas gerais"];
const desc = (t, n) => `${t}\n\nA Pisadeira, parte ${n}. Uma lenda por dia, em partes: 8h, 11h, 14h, 17h e 20h. Às 21h30, a história completa das 7 noites.\nSegue o canal pra não perder a próxima.`;
const partes = [
  { n: 4, fim: { titulo: "PARTE 5", sub: "hoje às 11h" },
    textos: { shorts_titulo: "Se acordar sem conseguir se mexer, NÃO tente gritar 😨 #shorts", tiktok: "Acordou e o corpo não mexe? Não grita... 😨 Pisadeira Parte 4 #lenda #terror #pisadeira" },
    trechos: [
      { fala: "Em Minas, se você acordar de madrugada e o corpo não mexer... não tente gritar.", cena: c("olhoFechado"), destaques: ["gritar"] },
      { fala: "Foi assim com o Tião, na primeira noite na casa do avô.", cena: c("casa", { de: 1, ate: 1.15 }) },
      { fala: "Ele jantou feijão tarde. E deitou de barriga pra cima.", cena: c("mesa"), destaques: ["barriga"] },
      { fala: "Lá pelas três da manhã, abriu os olhos. Os braços não respondiam.", cena: c("camaCima", { olhosAbertos: true, de: 1.05, ate: 1.2 }), destaques: ["braços"] },
      { fala: "E lá em cima, no telhado, alguém andava devagar. Telha por telha.", cena: c("telhado", { vazio: true, passos: 0.9, de: 1, ate: 1.15 }), destaques: ["telhado"] },
      { fala: "Até que os passos pararam. Bem em cima da cama dele.", cena: c("tiaoRosto", { pose: "assustado" }), destaques: ["pararam"] },
    ] },
  { n: 5, fim: { titulo: "PARTE 6", sub: "hoje às 14h" },
    textos: { shorts_titulo: "Se ouvir uma telha mexer de madrugada, NÃO olhe pro forro 😱 #shorts", tiktok: "A fresta no forro... 😱 Pisadeira Parte 5 #lenda #terror #pisadeira" },
    trechos: [
      { fala: "Em Minas, se uma telha mexer de madrugada... não olhe pro forro.", cena: c("telhado", { de: 1, ate: 1.12 }), destaques: ["forro"] },
      { fala: "O Tião olhou. Tinha uma fresta entre as tábuas.", cena: c("forro"), destaques: ["fresta"] },
      { fala: "E pela fresta, dois olhos amarelos olhavam pra ele.", cena: c("rostoDela"), destaques: ["amarelos"] },
      { fala: "Ela não piscava. Só esperava ele cansar de lutar contra o sono.", cena: c("tiaoQuarto", { pose: "assustado" }) },
      { fala: "Porque a Pisadeira não ataca quem está acordado. Ela espera.", cena: c("sentada"), destaques: ["espera"] },
      { fala: "E o Tião sentiu o olho pesar. Uma vez. Duas vezes.", cena: c("olhoFechado"), destaques: ["pesar"] },
    ] },
  { n: 6, fim: { titulo: "PARTE 7", sub: "hoje às 17h" },
    textos: { shorts_titulo: "Se sentir unha arranhando o lençol, NÃO puxe a coberta 😨 #shorts", tiktok: "A unha no lençol e a risada de criança... 😨 Pisadeira Parte 6 #lenda #terror #pisadeira" },
    trechos: [
      { fala: "Em Minas, se você sentir unha arranhando o lençol... não puxe a coberta.", cena: c("maoLencol"), destaques: ["unha"] },
      { fala: "O Tião puxou. E o peso veio de uma vez. Primeiro nos pés.", cena: c("camaCima", { treme: true, de: 1.1, ate: 1.25 }), destaques: ["peso"] },
      { fala: "Depois na barriga. Depois no peito. O ar não entrava.", cena: c("sentada"), destaques: ["peito"] },
      { fala: "Ele tentou chamar o avô. A boca abria, mas a voz não saía.", cena: c("tiaoRosto", { pose: "assustado" }), destaques: ["voz"] },
      { fala: "Aí, bem pertinho do ouvido, ele escutou uma risada fina. De criança.", cena: c("ouvido"), destaques: ["risada"] },
      { fala: "Mas não tinha criança nenhuma naquela casa.", cena: c("casa", { de: 1.1, ate: 1.2 }), destaques: ["nenhuma"] },
    ] },
  { n: 7, fim: { titulo: "PARTE 8", sub: "hoje às 20h" },
    textos: { shorts_titulo: "As 3 regras pra Pisadeira NUNCA escolher você 🛡️ #shorts", tiktok: "As regras do avô pra Pisadeira não voltar 🛡️ Pisadeira Parte 7 #lenda #folclore #pisadeira" },
    trechos: [
      { fala: "Em Minas, se a Pisadeira já te escolheu uma vez... não durma sem saber as regras.", cena: c("sentada"), destaques: ["regras"] },
      { fala: "De manhã, o avô do Tião ensinou as três.", cena: c("avo") },
      { fala: "Regra um: nada de comida pesada depois que escurece. Ela escolhe quem deita de barriga cheia.", cena: c("mesa"), destaques: ["pesada"] },
      { fala: "Regra dois: durma de lado, com o rosto virado pra parede.", cena: c("camaLado"), destaques: ["lado"] },
      { fala: "Regra três: uma tesoura velha, aberta, debaixo do travesseiro.", cena: c("tesoura"), destaques: ["tesoura"] },
      { fala: "Sua avó também falava dessas regras? Comenta de onde você é.", cena: c("avo"), destaques: ["comenta"] },
    ] },
  { n: 8, fim: { titulo: "HOJE 21H30", sub: "as 7 noites completas" },
    textos: { shorts_titulo: "O Tião esqueceu UMA regra da Pisadeira... 😱 #shorts", tiktok: "Ele esqueceu a tesoura... 😱 Pisadeira Parte 8, a história completa sai hoje 21h30 #lenda #terror #pisadeira" },
    trechos: [
      { fala: "Em Minas, se você esquecer uma só regra da Pisadeira... não durma naquela noite.", cena: c("telhado", { vazio: true, passos: 0.9, de: 1, ate: 1.12 }), destaques: ["uma"] },
      { fala: "O Tião seguiu tudo. Jantou cedo. Deitou de lado.", cena: c("camaLado") },
      { fala: "Mas a tesoura tinha ficado na cozinha.", cena: c("tesoura"), destaques: ["cozinha"] },
      { fala: "Meia-noite, os passos voltaram. E dessa vez, não pararam no telhado.", cena: c("forro"), destaques: ["voltaram"] },
      { fala: "Eles desceram. Pela parede. Até o pé da cama.", cena: c("tiaoQuarto", { pose: "assustado" }), destaques: ["desceram"] },
      { fala: "O que aconteceu nas sete noites seguintes... a história completa sai hoje, às nove e meia da noite, no canal.", cena: c("rostoDela"), destaques: ["sete"] },
    ] },
];
const pastas = ["60-terror-pisadeira-p4", "61-terror-pisadeira-p5", "62-terror-pisadeira-p6", "63-terror-pisadeira-p7", "64-terror-pisadeira-p8"];
partes.forEach((p, i) => {
  const out = { canal: "lendas", titulo: `A Pisadeira, parte ${p.n}`, voz: "pm_alex", velocidade: 0.95, formatos: ["9x16"], coracao: [8, 20],
    trechos: p.trechos.map((t, k) => ({ ...t, sons: k === 0 ? [{ arq: sx.sw, em: 0, vol: 0.3 }] : /peso|passos|pararam|olhos amarelos|risada|desceram/i.test(t.fala) ? [{ arq: sx.imp, em: 0.4, vol: 0.32 }] : [] })),
    fim: p.fim, textos: { ...p.textos, youtube_titulo: p.textos.shorts_titulo.replace(" #shorts", ""), descricao: desc(p.trechos[0].fala, p.n), tags } };
  fs.mkdirSync(path.join(M, pastas[i]), { recursive: true });
  fs.writeFileSync(path.join(M, pastas[i], "roteiro.json"), JSON.stringify(out, null, 1));
  console.log("ok", pastas[i]);
});
