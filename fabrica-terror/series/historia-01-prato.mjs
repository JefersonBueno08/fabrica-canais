// "Na minha cidade" (Lendas) #1: toda sexta a gente deixa um prato de comida na porteira.
// Formato histórias animadas (regra → exemplos → família → descrença → crise → coragem → virada → frase final). Texto nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../motions");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sw = { arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.3 }, boom = (em = 0.3) => ({ arq: "Hits - impacts/Boom 2.mp3", em, vol: 0.32 });
const T = (fala, cena, o = {}) => ({ fala, cena, ...(o.d ? { destaques: o.d } : {}), ...(o.s ? { sons: o.s } : {}) });
const trechos = [
  T("Na minha cidade, toda sexta-feira a gente deixa um prato de comida na porteira.", c("porteira", { vazia: true }), { d: ["prato"], s: [sw] }),
  T("Quem esquece, escuta passos no telhado a noite inteira.", c("telhado"), { d: ["telhado"] }),
  T("Ninguém sabe pra quem é. Só sabe que de manhã o prato tá vazio.", c("porteira", { vazia: true }), { d: ["vazio"] }),
  T("Lá em casa, quem levava o prato era o meu avô.", c("avo")),
  T("Toda sexta, sem falhar. Até com chuva.", c("estrada", { de: 1, ate: 1.15 })),
  T("Eu achava bobagem. Coisa de gente antiga.", c("tiaoRosto", { pose: "normal" })),
  T("Até que o vô ficou doente e não conseguiu mais levantar da cama.", c("avo")),
  T("E a minha mãe decidiu: esse ano ninguém leva nada. Isso é crendice.", c("casa"), { d: ["crendice"] }),
  T("Naquela sexta, ninguém levou o prato.", c("mesa"), { d: ["ninguém"] }),
  T("Meia-noite. Os passos começaram no telhado.", c("telhado"), { d: ["passos"], s: [boom(0.6)] }),
  T("Um. Dois. Três. E pararam bem em cima do quarto do vô.", c("tiaoQuarto", { pose: "assustado" }), { d: ["vô"] }),
  T("Eu peguei o prato da janta e corri pra porteira, no escuro.", c("tiaoCampo", { pose: "determinado", lanterna: true }), { s: [sw] }),
  T("Quando cheguei, tinha alguém sentado no mourão.", c("porteira"), { d: ["alguém"], s: [boom(0.5)] }),
  T("Magro. Comprido. Esperando.", c("porteira", { de: 1.15, ate: 1.3 })),
  T("Eu deixei o prato no chão e fechei os olhos.", c("tiaoRosto", { pose: "assustado" })),
  T("Quando abri, o prato tava vazio. E ele tinha sumido.", c("porteira", { vazia: true }), { d: ["vazio"] }),
  T("Voltei pra casa correndo. Os passos tinham parado.", c("casa")),
  T("De manhã, o vô tava sentado na mesa. Melhor. Comendo.", c("mesa"), { d: ["melhor"] }),
  T("Ele olhou pra mim e disse: eu sei que foi você.", c("avo"), { d: ["você"] }),
  T("E me contou de quem era a comida.", c("tiaoRosto", { pose: "assustado" })),
  T("Não era pra assombração. Era pra quem segura a assombração longe da nossa casa.", c("estrada", { vulto: true }), { d: ["segura"], s: [boom(0.4)] }),
  T("Na minha cidade, tem quem passe a noite na porteira pra gente dormir em paz.", c("porteira", { vazia: true }), { d: ["porteira"] }),
  T("Comenta qual regra estranha tem na sua cidade.", c("tiaoCampo", { pose: "normal" })),
];
const out = { canal: "lendas", titulo: "Na minha cidade, toda sexta a gente deixa um prato na porteira", voz: "pm_alex", velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos,
  fim: { titulo: "SUA CIDADE?", sub: "comenta a regra" },
  textos: { shorts_titulo: "Na minha cidade, toda sexta a gente deixa um prato na porteira 😨 #shorts", youtube_titulo: "Na minha cidade, toda sexta a gente deixa um prato na porteira",
    tiktok: "Na minha cidade, toda sexta a gente deixa um prato na porteira... 😨 #naminhacidade #historiasdeterror #lendas",
    descricao: "Na minha cidade, toda sexta-feira a gente deixa um prato de comida na porteira. Quem esquece, escuta passos no telhado.\n\nSegue o canal: histórias do interior do Brasil, contadas do jeito que dá medo.",
    tags: ["na minha cidade", "histórias de terror", "lendas brasileiras", "folclore", "terror", "lendas do brasil"] } };
const pasta = path.join(M, "41-terror-historia-01-prato");
fs.mkdirSync(pasta, { recursive: true });
fs.writeFileSync(path.join(pasta, "roteiro.json"), JSON.stringify(out, null, 1));
console.log("ok", trechos.length, "trechos");
