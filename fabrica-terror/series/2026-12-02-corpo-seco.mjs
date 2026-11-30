// Série do dia 02/12/2026: Corpo-Seco, partes 4 a 8 (curtos 9:16, 8h/11h/14h/17h/20h), com o Tião na estrada de Minas.
// Cada parte é um caso com gancho próprio; a Parte 7 é a de REGRAS (formato campeão); a Parte 8 puxa o longo "7 noites" das 21h30.
// Folclore, sem violência gráfica (a agressão à mãe só é citada, nunca mostrada).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../motions");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sx = { imp: "Hits - impacts/Boom 2.mp3", sw: "Wooshes/Deep Sub Whoosh.wav" };
const tags = ["corpo seco", "lendas brasileiras", "folclore brasileiro", "terror", "histórias de terror", "lendas do brasil", "minas gerais"];
const desc = (t, n) => `${t}\n\nCorpo-Seco, parte ${n}. Uma lenda por dia, em partes: 8h, 11h, 14h, 17h e 20h. Às 21h30, a história completa das 7 noites.\nSegue o canal pra não perder a próxima.`;
const partes = [
  { n: 4, fim: { titulo: "PARTE 5", sub: "hoje às 11h" }, thumb: { cena: "estrada", linhas: ["NÃO PEGUE", "*ATALHO*", "DEPOIS DAS 6"], selo: "CORPO-SECO · PARTE 4" },
    textos: { shorts_titulo: "Se o caminho tiver uma árvore seca, NÃO pegue o atalho 😨 #shorts", tiktok: "O atalho da árvore seca... 😨 Corpo-Seco Parte 4 #lenda #terror #corposeco" },
    trechos: [
      { fala: "Em Minas, se o atalho de casa passar por uma árvore seca... não pegue esse atalho depois das seis.", cena: c("estrada", { de: 1, ate: 1.15 }), destaques: ["atalho"] },
      { fala: "O Tião pegou. Estava voltando da venda com o pão do avô.", cena: c("tiaoCampo", { pose: "normal" }) },
      { fala: "No meio do pasto, só uma árvore. Seca. Sem uma folha.", cena: c("arvore", { pasto: true }), destaques: ["seca"] },
      { fala: "E não tinha vento nenhum. Mas os galhos balançavam.", cena: c("arvore", { pasto: true, respira: true }), destaques: ["vento"] },
      { fala: "Quando ele passou do lado, um galho estalou. Bem atrás dele.", cena: c("pes", { galho: true }), destaques: ["estalou"] },
      { fala: "E uma voz rouca, colada no ouvido, pediu: me dá um pedaço desse pão.", cena: c("tiaoRosto", { pose: "assustado" }), destaques: ["pão"] },
    ] },
  { n: 5, fim: { titulo: "PARTE 6", sub: "hoje às 14h" }, thumb: { cena: "rostoSeco", linhas: ["NÃO RESPONDA", "*A VOZ*", "DA ÁRVORE"], selo: "CORPO-SECO · PARTE 5" },
    textos: { shorts_titulo: "Se uma árvore pedir comida, NÃO responda 😱 #shorts", tiktok: "A voz que saiu do tronco... 😱 Corpo-Seco Parte 5 #lenda #terror #corposeco" },
    trechos: [
      { fala: "Em Minas, se uma voz pedir comida perto de uma árvore morta... não responda.", cena: c("arvore", { olhos: true }), destaques: ["responda"] },
      { fala: "O Tião respondeu. Disse: quem tá aí?", cena: c("tiaoRosto", { pose: "assustado" }) },
      { fala: "E no tronco, dois buracos se abriram. Fundos. Escuros. Olhando pra ele.", cena: c("rostoSeco"), destaques: ["buracos"] },
      { fala: "Os galhos começaram a descer. Devagar. Igual braços se esticando.", cena: c("arvore", { pasto: true, bracos: true }), destaques: ["braços"] },
      { fala: "O Tião jogou o pão no chão e saiu andando. Sem correr.", cena: c("pes"), destaques: ["correr"] },
      { fala: "Mas atrás dele, ele ouviu passos secos. Igual graveto pisando em graveto.", cena: c("corpoSeco"), destaques: ["passos"] },
    ] },
  { n: 6, fim: { titulo: "PARTE 7", sub: "hoje às 17h" }, thumb: { cena: "porteira", linhas: ["ELE ESPERA", "*NA PORTEIRA*", "TODA NOITE"], selo: "CORPO-SECO · PARTE 6" },
    textos: { shorts_titulo: "Ele não entra em casa. Mas espera na porteira 😨 #shorts", tiktok: "O vulto magro do lado da porteira... 😨 Corpo-Seco Parte 6 #lenda #terror #corposeco" },
    trechos: [
      { fala: "Em Minas, se você vir um vulto magro do lado da porteira... não abra pra ele.", cena: c("porteira"), destaques: ["porteira"] },
      { fala: "O Tião chegou em casa correndo e trancou tudo.", cena: c("tiaoPorta", { pose: "assustado" }) },
      { fala: "Da janela, ele viu. Lá fora, encostado no mourão, tinha alguém parado.", cena: c("porteira"), destaques: ["parado"] },
      { fala: "Magro demais. Pele colada no osso. Sem se mexer.", cena: c("corpoSeco"), destaques: ["osso"] },
      { fala: "O avô puxou o Tião pra longe da janela e falou baixo: ele não entra.", cena: c("avo"), destaques: ["entra"] },
      { fala: "Mas se alguém daqui de dentro abrir a porteira... aí ele entra.", cena: c("rostoSeco"), destaques: ["abrir"] },
    ] },
  { n: 7, fim: { titulo: "PARTE 8", sub: "hoje às 20h" }, thumb: { cena: "arvore", linhas: ["AS 3", "*REGRAS*", "DO MEU AVÔ"], selo: "CORPO-SECO · PARTE 7" },
    textos: { shorts_titulo: "As 3 regras pra o Corpo-Seco NUNCA te seguir 🛡️ #shorts", tiktok: "O que o avô ensinou pra ele não seguir ninguém 🛡️ Corpo-Seco Parte 7 #lenda #folclore #corposeco" },
    trechos: [
      { fala: "Em Minas, se o Corpo-Seco já te seguiu uma vez... não saia de casa sem saber as regras.", cena: c("arvore", { olhos: true }), destaques: ["regras"] },
      { fala: "Naquela noite, o avô ensinou três.", cena: c("avo") },
      { fala: "Regra um: depois que escurece, passe sempre do outro lado da estrada. Longe de árvore morta.", cena: c("estrada", { de: 1, ate: 1.1 }), destaques: ["outro"] },
      { fala: "Regra dois: se ele pedir alguma coisa, não responda. Nem pra dizer não.", cena: c("arvore", { olhos: true }), destaques: ["responda"] },
      { fala: "Regra três: peça a bênção pra sua mãe antes de dormir. É isso que deixa a terra do seu lado.", cena: c("mae"), destaques: ["bênção"] },
      { fala: "Na sua família também tinha essa regra da bênção? Comenta de onde você é.", cena: c("avo"), destaques: ["comenta"] },
    ] },
  { n: 8, fim: { titulo: "HOJE 21H30", sub: "as 7 noites completas" }, thumb: { cena: "cemiterio", o: { aberta: true }, linhas: ["A COVA", "*ESTAVA*", "VAZIA"], selo: "CORPO-SECO · PARTE 8" },
    textos: { shorts_titulo: "O Tião foi ver a cova do Corpo-Seco... 😱 #shorts", tiktok: "A cova estava vazia... 😱 Corpo-Seco Parte 8, a história completa sai hoje 21h30 #lenda #terror #corposeco" },
    trechos: [
      { fala: "Em Minas, se você achar uma cova aberta num cemitério de roça... não olhe dentro.", cena: c("cemiterio", { aberta: true }), destaques: ["cova"] },
      { fala: "O Tião olhou. Queria saber se a história era verdade.", cena: c("tiaoCampo", { pose: "determinado" }) },
      { fala: "A cova estava vazia. A terra jogada pra fora. Como se tivesse sido cuspida.", cena: c("cemiterio", { aberta: true }), destaques: ["vazia"] },
      { fala: "E na beira, marcas de pés descalços. Magros. Indo pra estrada.", cena: c("pes"), destaques: ["descalços"] },
      { fala: "Pro mesmo lado da casa do avô.", cena: c("porteira"), destaques: ["avô"] },
      { fala: "O que aconteceu nas sete noites seguintes... a história completa sai hoje, às nove e meia da noite, no canal.", cena: c("rostoSeco"), destaques: ["sete"] },
    ] },
];
const pastas = ["66-terror-corpo-seco-p4", "67-terror-corpo-seco-p5", "68-terror-corpo-seco-p6", "69-terror-corpo-seco-p7", "70-terror-corpo-seco-p8"];
partes.forEach((p, i) => {
  const out = { canal: "lendas", titulo: `Corpo-Seco, parte ${p.n}`, voz: "pm_alex", velocidade: 0.95, formatos: ["9x16"], coracao: [8, 20],
    trechos: p.trechos.map((t, k) => ({ ...t, sons: k === 0 ? [{ arq: sx.sw, em: 0, vol: 0.3 }] : /estalou|buracos|passos|osso|abrir|vazia/i.test(t.fala) ? [{ arq: sx.imp, em: 0.4, vol: 0.32 }] : [] })),
    fim: p.fim, thumb: p.thumb, textos: { ...p.textos, youtube_titulo: p.textos.shorts_titulo.replace(" #shorts", ""), descricao: desc(p.trechos[0].fala, p.n), tags } };
  fs.mkdirSync(path.join(M, pastas[i]), { recursive: true });
  fs.writeFileSync(path.join(M, pastas[i], "roteiro.json"), JSON.stringify(out, null, 1));
  console.log("ok", pastas[i]);
});
