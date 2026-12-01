// Nico (modo aprovação): "Na minha cidade, todo dinheiro tem validade de 30 dias." Texto nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav", clock: "Diversos/Clock.mp3" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const t = (fala, fundo, palco, o = {}) => ({ fala, cena: { fundo, palco, ...(o.texto ? { texto: o.texto } : {}) }, ...(o.sons ? { sons: o.sons } : {}), ...(o.dest ? { destaques: o.dest } : {}) });
const trechos = [
  t("Na minha cidade, todo dinheiro tem validade de trinta dias.", "rua", [P("placa", 540, { y: 380, rotulo: "VALIDADE", valor: "30 dias", cor: "verm" })], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["validade"] }),
  t("Passou o prazo, a nota vira pó.", "rua", [P("nico", 540, { pose: "surpreso", luz: true })], { sons: s("neg", 0.4), dest: ["pó"] }),
  t("Minha vó era diferente. Nunca faltava nada pra ela.", "sala", [P("vo", 540, { luz: true })], { dest: ["vó"] }),
  t("Ela entrou num prédio pequeno, com um carimbo na porta.", "banco", [P("placa", 540, { y: 360, rotulo: "CARIMBO", valor: "RENOVA", cor: "ouro" })], { sons: s("pop3", 0.3) }),
  t("Dinheiro renovado antes de vencer não some. Cresce.", "banco", [P("placa", 540, { y: 340, rotulo: "RENOVADO", valor: "+5%", cor: "ouro" })], { sons: s("shine", 0.2), dest: ["cresce"] }),
  t("Aí o meu pai perdeu o emprego.", "cozinha", [P("pai", 540, { pose: "triste", luz: true })], { sons: s("neg"), dest: ["emprego"] }),
  t("Minha vó chegou com uma sacola de notas carimbadas.", "sala", [P("vo", 540, { pose: "feliz", luz: true })], { sons: s("coin", 0.3), dest: ["sacola"] }),
  t("Meu pai chorou e disse: vó, eu não posso aceitar.", "sala", [P("pai", 380, { pose: "triste" }), P("vo", 740)]),
  t("Ela respondeu: dinheiro parado envelhece. Dinheiro dividido volta.", "sala", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["dividido"] }),
  t("Na minha cidade, o dinheiro que dura é o que alguém soube guardar. E na sua, quanto vale?", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { texto: { it: "na cidade do Nico" }, sons: s("pop3", 0.4), dest: ["guardar"] }),
];
const slug = "dinheiro-com-validade", data = "2026-12-01", titulo = "Na minha cidade, todo dinheiro tem validade de 30 dias";
const out = { canal: "nico", modo: "historia", titulo, voz: "pm_santa", velocidade: 1.18, formatos: ["9x16"], aviso: false, musicaVol: 0.14, trechos,
  thumb: { selo: "NA CIDADE DO NICO", linhas: ["DINHEIRO COM", "*VALIDADE*"], palco: [P("vo", 420, { luz: true }), P("placa", 820, { y: 360, valor: "30 dias", cor: "verm" })] },
  textos: { shorts_titulo: titulo + " ⏳ #shorts", youtube_titulo: titulo,
    tiktok: titulo + "... ⏳ #naminhacidade #historiasanimadas #educacaofinanceira",
    descricao: "Na cidade do Nico, todo dinheiro tem validade de 30 dias. Quem deixa parado, perde.\n\nValores ilustrativos, não é recomendação de investimento.\n\nSegue o canal: toda semana uma regra nova da cidade do Nico.",
    tags: ["histórias animadas", "na minha cidade", "educação financeira", "investir", "grana com nico", "valores ilustrativos"] } };
const d = path.join(R, "fila/nico", `${data}-${slug}`); fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify({ revisao: true }));
console.log("ok", trechos.length, trechos.map(t => t.fala).join(" ").length);
