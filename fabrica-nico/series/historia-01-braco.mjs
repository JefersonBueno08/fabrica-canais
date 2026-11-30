// "Na cidade do Nico" #1: Na minha cidade, toda compra parcelada fica escrita no braço.
// Formato das histórias animadas (regra do mundo → exemplos → família → segredo → crise → virada → solução → frase final).
// Premissa e texto nossos; lição de dinheiro escondida (parcelamento e juros). Gera motions/40-nico-historia-01-braco/roteiro.json
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../motions");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", sw7: "Wooshes/Fast Swoosh 7.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav", clock: "Diversos/Clock.mp3", paper: "Diversos/Paper Page Flip.wav" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const t = (fala, fundo, palco, o = {}) => ({ fala, cena: { fundo, palco, ...(o.texto ? { texto: o.texto } : {}) }, ...(o.sons ? { sons: o.sons } : {}), ...(o.dest ? { destaques: o.dest } : {}) });

const trechos = [
  t("Na minha cidade, toda compra parcelada fica escrita no braço.", "rua", [P("braco", 540, { y: 640, marcas: ["3x", "10x", "12x"] })], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["braço"] }),
  t("E só some quando você paga a última parcela.", "rua", [P("braco", 540, { y: 640, marcas: ["3x", "10x"] })], { dest: ["última"] }),
  t("O tênis do Lucas? Dez vezes. Tá no pulso dele até hoje.", "rua", [P("lucas", 380, { pose: "feliz" }), P("placa", 780, { y: 380, rotulo: "TÊNIS", valor: "10x", cor: "verm" })], { sons: s("pop3", 0.6) }),
  t("Tem gente que anda de manga comprida até no calor.", "rua", [P("pai", 300, { camisa: "#3a3d46" }), P("tia", 560), P("vo", 820)]),
  t("E quem não deve nada anda de braço de fora, que nem rei.", "rua", [P("nico", 540, { pose: "comemora", luz: true, camisa: "#5a5d66" })]),
  t("A minha mãe sempre usou manga comprida.", "sala", [P("mae", 540, { luz: true })], { dest: ["mãe"] }),
  t("Ela dizia que era frio. Em janeiro.", "sala", [P("mae", 400), P("nico", 720, { pose: "pensa", s: .8 })], { dest: ["janeiro"] }),
  t("Eu tinha vergonha. Achava que ela comprava coisas pra ela, escondido.", "sala", [P("nico", 540, { pose: "triste", luz: true })]),
  t("Um dia, a professora pediu pra gente desenhar o braço dos pais.", "escola", [P("tia", 260), P("nico", 560, { s: .7 }), P("lucas", 820, { s: .7 })], { sons: s("paper") }),
  t("Todo mundo riu do meu desenho. Um braço todo coberto.", "escola", [P("lucas", 260, { pose: "feliz", s: .7 }), P("nico", 540, { pose: "triste", s: .7 }), P("tia", 820)], { sons: s("neg", 0.6) }),
  t("Naquela noite, eu perguntei: mãe, o que você compra tanto?", "cozinha", [P("nico", 340, { pose: "pensa", s: .8 }), P("mae", 720)]),
  t("Ela não respondeu. Só mandou eu ir dormir.", "cozinha", [P("mae", 540, { pose: "triste", luz: true })]),
  t("Mas eu fiquei acordado. E vi ela dobrando a manga na cozinha.", "cozinha", [P("mae", 700, { luz: true }), P("nico", 230, { s: .7, apagado: true })], { sons: s("sw") }),
  t("O braço dela estava cheio. Até o ombro.", "cozinha", [P("braco", 540, { y: 560, marcas: ["12x", "10x", "3x", "6x", "8x", "12x", "5x", "4x", "10x"] })], { sons: s("pop3", 0.3), dest: ["cheio"] }),
  t("Mochila. Doze vezes.", "cozinha", [P("placa", 540, { y: 330, rotulo: "MOCHILA", valor: "12x", cor: "verm", w: 460, h: 170, tam: 90 })], { sons: s("pop") }),
  t("Tênis da escola. Dez vezes.", "cozinha", [P("placa", 540, { y: 330, rotulo: "TÊNIS DA ESCOLA", valor: "10x", cor: "verm", w: 460, h: 170, tam: 90 })], { sons: s("pop") }),
  t("O bolo do meu aniversário. Três vezes.", "cozinha", [P("placa", 540, { y: 330, rotulo: "BOLO DE ANIVERSÁRIO", valor: "3x", cor: "verm", w: 520, h: 170, tam: 90 })], { sons: s("pop") }),
  t("Não tinha nada dela. Era tudo meu.", "cozinha", [P("nico", 540, { pose: "triste", luz: true })], { dest: ["meu"] }),
  t("E no meio, uma palavra maior que as outras: juros.", "cozinha", [P("placa", 540, { y: 300, valor: "JUROS", cor: "verm", w: 520, h: 170, tam: 110 })], { sons: s("neg", 0.5), dest: ["juros"] }),
  t("Cada parcela que atrasava ganhava mais uma linha.", "cozinha", [P("braco", 540, { y: 560, marcas: ["+ juros", "+ juros", "+ juros", "+ juros", "+ juros", "+ juros"] })]),
  t("No outro dia, eu fui na loja com o meu cofrinho.", "loja", [P("nico", 360, { pose: "pensa", luz: true }), P("pote", 760, { de: 0.08, ate: 0.08, rotulo: "COFRINHO", s: .6 })], { sons: s("coin", 0.4) }),
  t("Perguntei quanto faltava pra apagar o braço da minha mãe.", "loja", [P("nico", 300, { s: .8 }), P("pai", 760, { camisa: "#4a4d57" })]),
  t("O moço fez a conta. Mil e duzentos reais.", "loja", [P("placa", 540, { y: 300, rotulo: "FALTA PAGAR", valor: "R$ 1.200", cor: "verm", w: 560, h: 180, tam: 96 })], { sons: s("cash", 0.4) }),
  t("No meu cofrinho tinha trinta e sete.", "loja", [P("placa", 540, { y: 300, rotulo: "COFRINHO", valor: "R$ 37", cor: "ouro", w: 460, h: 180, tam: 96 })], { sons: s("coin", 0.3) }),
  t("Eu voltei chorando. Mas no caminho, eu tive uma ideia.", "rua", [P("nico", 540, { pose: "pensa", luz: true })], { sons: s("shine", 0.9), dest: ["ideia"] }),
  t("Eu parei de pedir as coisas parceladas.", "sala", [P("nico", 380, { pose: "cruzado" }), P("mae", 740, { pose: "surpreso" })], { dest: ["parei"] }),
  t("E a gente começou a juntar antes de comprar. Um pote, em cima da geladeira.", "cozinha", [P("nico", 300, { pose: "aponta", s: .8 }), P("pote", 720, { de: 0.1, ate: 0.7, ouro: true, rotulo: "PRIMEIRO JUNTA" })], { sons: s("coin", 0.8) }),
  t("Demorou um ano. A última linha sumiu numa terça-feira.", "cozinha", [P("braco", 540, { y: 560, marcas: [], cor: "ouro" })], { sons: s("shine", 0.6), dest: ["sumiu"] }),
  t("E pela primeira vez, a minha mãe foi na feira de manga curta.", "rua", [P("mae", 440, { pose: "feliz", luz: true }), P("nico", 760, { pose: "comemora", s: .8 })]),
  t("Na minha cidade, tem gente que carrega no braço o que deu pra gente.", "sala", [P("mae", 540, { pose: "feliz", luz: true })], { texto: { it: "na cidade do Nico" }, dest: ["braço"] }),
  t("Segue o Nico. Amanhã tem outra história da minha cidade.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { sons: s("pop3", 0.4) }),
];
const out = { canal: "nico", modo: "historia", titulo: "Na minha cidade, toda parcela fica no braço", voz: "pm_santa", velocidade: 1.18, formatos: ["9x16"], aviso: false, musicaVol: 0.14, trechos,
  thumb: { selo: "NA CIDADE DO NICO", linhas: ["TODA PARCELA", "*FICA NO BRAÇO*"], palco: [P("mae", 420, { luz: true }), P("placa", 820, { y: 360, valor: "12x", cor: "verm" })] },
  textos: { shorts_titulo: "Na minha cidade, toda parcela fica escrita no braço 😢 #shorts", youtube_titulo: "Na minha cidade, toda parcela fica escrita no braço",
    tiktok: "Na minha cidade, toda compra parcelada fica escrita no braço 😢 #naminhacidade #historiasanimadas #mae",
    descricao: "Na cidade do Nico, toda compra parcelada fica escrita no braço. E só some quando você paga a última parcela.\n\nSegue o canal: toda semana uma história nova da cidade do Nico.",
    tags: ["histórias animadas", "na minha cidade", "educação financeira", "mãe", "grana com nico", "parcelas"] } };
const pasta = path.join(M, "40-nico-historia-01-braco");
fs.mkdirSync(pasta, { recursive: true });
fs.writeFileSync(path.join(pasta, "roteiro.json"), JSON.stringify(out, null, 1));
console.log("ok", trechos.length, "trechos");
