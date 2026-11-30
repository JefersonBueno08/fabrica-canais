// Série do dia 30/11/2026: Mula sem Cabeça, novela em 5 partes com o Tião (curtos 9:16, 8h/11h/14h/17h/20h).
// Folclore brasileiro contado do nosso jeito; nada de violência gráfica.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../motions");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sx = { imp: "Hits - impacts/Boom 2.mp3", sw: "Wooshes/Deep Sub Whoosh.wav", riser: "Risers/Dark Riser 1.mp3", galope: "Diversos/Radar.mp3" };
const tags = ["mula sem cabeça", "lendas brasileiras", "folclore brasileiro", "terror", "histórias de terror", "lendas do brasil"];
const desc = (t, n) => `${t}\n\nMula sem Cabeça, parte ${n} de 5. Uma lenda nova por dia, em partes: 8h, 11h, 14h, 17h e 20h.\nSegue o canal pra não perder a próxima.`;
const partes = [
  { fim: { titulo: "PARTE 2", sub: "hoje às 11h" }, textos: { shorts_titulo: "Se ouvir galope numa quinta à noite, apague a luz 😨 #shorts", tiktok: "Galope e cheiro de enxofre numa quinta à noite... 😨 Parte 1 #lenda #terror #mulasemcabeca" },
    trechos: [
      { fala: "No interior, se você ouvir galope numa quinta-feira à noite, apague a luz.", cena: c("estrada", { de: 1, ate: 1.18 }), destaques: ["apague"] },
      { fala: "E se sentir cheiro de enxofre, não chegue perto da janela.", cena: c("casa", { de: 1, ate: 1.12 }), destaques: ["enxofre"] },
      { fala: "O Tião não sabia disso. Ele tinha acabado de chegar na roça do avô.", cena: c("tiaoCampo", { pose: "normal" }) },
      { fala: "Era quinta. Quase meia-noite. Ele saiu pra fechar a porteira.", cena: c("porteira", { vazia: true }) },
      { fala: "Foi quando ouviu. Ferradura batendo na pedra. Cada vez mais perto.", cena: c("tiaoRosto", { pose: "assustado" }), destaques: ["ferradura"] },
      { fala: "Lá na estrada, uma luz vinha correndo. Não era farol. Era fogo.", cena: c("mula"), destaques: ["fogo"] },
      { fala: "E o fogo saía de onde devia estar a cabeça.", cena: c("mula", { perto: true }), destaques: ["cabeça"] },
    ] },
  { fim: { titulo: "PARTE 3", sub: "hoje às 14h" }, textos: { shorts_titulo: "Por que ela vira mula toda quinta-feira 🔥 #shorts", tiktok: "A moça que vira mula toda quinta... 🔥 Parte 2 #lenda #folclore #mulasemcabeca" },
    trechos: [
      { fala: "Parte dois. O avô do Tião não quis falar. Só fechou as janelas.", cena: c("avo"), destaques: ["janelas"] },
      { fala: "Mas a vila inteira conhecia a história.", cena: c("igreja") },
      { fala: "Dizem que uma moça quebrou uma promessa feita na igreja.", cena: c("igreja", { mula: false }), destaques: ["promessa"] },
      { fala: "E como castigo, toda quinta à meia-noite, ela vira uma mula sem cabeça.", cena: c("mula", { perto: true }), destaques: ["meia-noite"] },
      { fala: "Corre sete povoados antes do galo cantar. E queima tudo por onde passa.", cena: c("mula"), destaques: ["sete"] },
      { fala: "Quem cruza com ela na estrada, nunca mais esquece o barulho.", cena: c("tiaoRosto", { pose: "assustado" }) },
      { fala: "E naquela noite, ela tinha passado na porteira do avô.", cena: c("rastro"), destaques: ["porteira"] },
    ] },
  { fim: { titulo: "PARTE 4", sub: "hoje às 17h" }, textos: { shorts_titulo: "O rastro que ela deixou na porteira 😱 #shorts", tiktok: "De manhã, o pasto estava queimado em linha reta... 😱 Parte 3 #lenda #terror #mulasemcabeca" },
    trechos: [
      { fala: "Parte três. De manhã, o Tião foi ver a porteira.", cena: c("porteira", { vazia: true }) },
      { fala: "O pasto estava queimado. Em linha reta. Até sumir no mato.", cena: c("rastro"), destaques: ["linha"] },
      { fala: "No chão, marcas de ferradura. E as marcas ainda estavam quentes.", cena: c("rastro"), destaques: ["quentes"] },
      { fala: "O vizinho chegou e disse baixinho: ela vai voltar na quinta que vem.", cena: c("tiaoPorta", { pose: "assustado" }), destaques: ["voltar"] },
      { fala: "Ela volta sempre onde alguém viu ela passar.", cena: c("mula"), destaques: ["sempre"] },
      { fala: "E o Tião tinha visto. E ela tinha visto o Tião.", cena: c("tiaoRosto", { pose: "assustado" }) },
    ] },
  { fim: { titulo: "PARTE 5", sub: "hoje às 20h" }, textos: { shorts_titulo: "As 3 regras pra sobreviver à Mula sem Cabeça 🛡️ #shorts", tiktok: "As regras pra ela não te pegar 🛡️ Parte 4 #lenda #folclore #mulasemcabeca" },
    trechos: [
      { fala: "Parte quatro. A avó do Tião ensinou as regras.", cena: c("avo"), destaques: ["regras"] },
      { fala: "Regra um: quando ouvir o galope, deite de bruços e esconda as unhas e os dentes.", cena: c("tiaoQuarto", { pose: "assustado" }), destaques: ["bruços"] },
      { fala: "Ela procura o brilho. Unha, dente, olho aberto.", cena: c("mula", { perto: true }), destaques: ["brilho"] },
      { fala: "Regra dois: nunca olhe pro fogo. Quem olha, fica cego por sete dias.", cena: c("mula"), destaques: ["nunca"] },
      { fala: "Regra três: só tem um jeito de quebrar o encanto. Tirar o freio de ferro da boca que ela não tem.", cena: c("tiaoRosto", { pose: "determinado" }), destaques: ["freio"] },
      { fala: "E o Tião decidiu que, na quinta, ia tentar.", cena: c("tiaoCampo", { pose: "determinado", lanterna: true }) },
    ] },
  { fim: { titulo: "QUAL LENDA?", sub: "comenta a próxima" }, textos: { shorts_titulo: "O Tião tirou o freio da Mula sem Cabeça... 🔥 #shorts", tiktok: "Ele conseguiu tirar o freio... e ouviu o nome dele 🔥 Parte 5 #lenda #terror #mulasemcabeca" },
    trechos: [
      { fala: "Parte cinco. Quinta-feira. Meia-noite. O Tião esperou na porteira.", cena: c("porteira", { vazia: true }), destaques: ["meia-noite"] },
      { fala: "O galope veio. O cheiro de enxofre veio. E o fogo veio junto.", cena: c("mula", { perto: true }), destaques: ["fogo"] },
      { fala: "Ele não olhou pro fogo. Esticou o braço no escuro e puxou o freio.", cena: c("tiaoRosto", { pose: "determinado" }), destaques: ["freio"] },
      { fala: "O fogo apagou. E no meio da estrada, apareceu uma moça. Chorando.", cena: c("estrada", { de: 1.1, ate: 1.2 }), destaques: ["moça"] },
      { fala: "Ela agradeceu. E chamou o Tião pelo nome. Um nome que ele nunca tinha dito pra ninguém.", cena: c("tiaoRosto", { pose: "assustado" }), destaques: ["nome"] },
      { fala: "Comenta qual lenda o Tião enfrenta agora. E segue pra não perder.", cena: c("tiaoCampo", { pose: "normal" }) },
    ] },
];
const pastas = ["30-terror-mula-sem-cabeca-p1", "31-terror-mula-sem-cabeca-p2", "32-terror-mula-sem-cabeca-p3", "33-terror-mula-sem-cabeca-p4", "34-terror-mula-sem-cabeca-p5"];
partes.forEach((p, i) => {
  const out = { canal: "lendas", titulo: `Mula sem Cabeça, parte ${i + 1}`, voz: "pm_alex", velocidade: 0.95, formatos: ["9x16"], coracao: [8, 20],
    trechos: p.trechos.map((t, k) => ({ ...t, sons: k === 0 ? [{ arq: sx.sw, em: 0, vol: 0.3 }] : /fogo|galope|ferradura|freio/i.test(t.fala) ? [{ arq: sx.imp, em: 0.4, vol: 0.32 }] : [] })),
    fim: p.fim, textos: { ...p.textos, youtube_titulo: p.textos.shorts_titulo.replace(" #shorts", ""), descricao: desc(p.trechos[0].fala, i + 1), tags } };
  fs.mkdirSync(path.join(M, pastas[i]), { recursive: true });
  fs.writeFileSync(path.join(M, pastas[i], "roteiro.json"), JSON.stringify(out, null, 1));
  console.log("ok", pastas[i]);
});
