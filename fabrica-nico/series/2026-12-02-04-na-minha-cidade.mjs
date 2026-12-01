// Grana com Nico "Na minha cidade" #2 a #7: 6 histórias de ~45 s (2 por dia, 02 a 04/12/2026), formatos 9x16 e 16x9.
// Valores ilustrativos, não é recomendação. Contas: 30% de 2.000 = 600; R$50/mês a 0,8% a.m. por 20 anos ≈ 36.057 (depositado 12.000).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const t = (fala, fundo, palco, o = {}) => ({ fala, cena: { fundo, palco, ...(o.texto ? { texto: o.texto } : {}) }, ...(o.sons ? { sons: o.sons } : {}), ...(o.dest ? { destaques: o.dest } : {}) });
const pl = (y, rotulo, valor, cor = "verm", tam = 90) => P("placa", 540, { y, rotulo, valor, cor, w: 520, h: 170, tam });
const H = [
{ data: "2026-12-02", hora: "10:30", slug: "dinheiro-passarinho", titulo: "Na minha cidade, o dinheiro que sobra vira passarinho e voa", tags: ["reserva de emergência", "sobra"],
  trechos: [
    t("Na minha cidade, o dinheiro que sobra no fim do mês vira passarinho.", "rua", [P("nico", 540, { pose: "pensa", luz: true })], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["passarinho"] }),
    t("Se você não guarda, ele voa pra casa de outra pessoa.", "rua", [pl(330, "SOBROU", "R$ 300", "ouro")], { sons: s("sw"), dest: ["voa"] }),
    t("O Lucas deixava os passarinhos soltos na carteira.", "sala", [P("lucas", 540, { pose: "feliz" })]),
    t("Aí, de repente, o carro quebrou. E ele não tinha nada.", "sala", [P("lucas", 540, { pose: "triste" })], { sons: s("neg", 0.5), dest: ["nada"] }),
    t("A minha mãe prendia os passarinhos num pote, em cima da geladeira.", "cozinha", [P("mae", 360, { luz: true }), P("pote", 760, { de: 0.1, ate: 0.5, rotulo: "RESERVA" })], { sons: s("coin", 0.5) }),
    t("Quando o carro dela quebrou, ela abriu o pote e pagou na hora.", "cozinha", [P("mae", 540, { pose: "feliz", luz: true })], { sons: s("cash", 0.4), dest: ["pagou"] }),
    t("Reserva de emergência é isso: um pote pro dia ruim.", "cozinha", [P("pote", 540, { de: 0.1, ate: 0.8, ouro: true, rotulo: "PRO DIA RUIM" })], { sons: s("shine", 0.4), dest: ["reserva"] }),
    t("Valores ilustrativos, não é recomendação. Segue o Nico, amanhã tem mais.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { sons: s("pop3", 0.3) }),
  ] },
{ data: "2026-12-02", hora: "19:30", slug: "cartao-fome", titulo: "Na minha cidade, o cartão de crédito tem fome", tags: ["cartão de crédito", "juros"],
  trechos: [
    t("Na minha cidade, o cartão de crédito tem fome.", "rua", [P("nico", 540, { pose: "surpreso", luz: true })], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["fome"] }),
    t("Se você paga a fatura inteira, ele fica quietinho.", "sala", [P("tia", 540, { pose: "feliz" })], { dest: ["inteira"] }),
    t("Mas se você paga só o mínimo, ele come o resto.", "sala", [pl(330, "SÓ O MÍNIMO", "R$ 150", "verm")], { sons: s("neg", 0.4), dest: ["mínimo"] }),
    t("O Lucas devia mil reais e pagou só o mínimo.", "loja", [P("lucas", 540, { pose: "triste" })]),
    t("No mês seguinte, o cartão cobrou juros sobre o que sobrou.", "loja", [pl(330, "JUROS", "14% ao mês", "verm", 80)], { sons: s("cash", 0.3), dest: ["juros"] }),
    t("Em um ano, aquela dívida de mil virou quase cinco mil.", "banco", [pl(330, "DÍVIDA DE R$ 1.000", "R$ 4.818", "verm", 80)], { sons: s("neg", 0.5), dest: ["cinco mil"] }),
    t("Fatura inteira, sempre que der. Senão, o cartão engorda.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { sons: s("shine", 0.5), dest: ["inteira"] }),
    t("Valores ilustrativos, não é recomendação. Segue o Nico.", "rua", [P("nico", 540, { pose: "feliz", luz: true })], { sons: s("pop3", 0.3) }),
  ] },
{ data: "2026-12-03", hora: "10:30", slug: "promocao-so-hoje", titulo: "Na minha cidade, toda promoção só hoje faz fila de sombras", tags: ["promoção", "compra por impulso"],
  trechos: [
    t("Na minha cidade, toda promoção só hoje faz fila de sombras na porta da loja.", "loja", [P("fila", 540, {}) ], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["sombras"] }),
    t("As sombras são as compras que a gente nem queria.", "loja", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["nem queria"] }),
    t("A minha tia entrou pra comprar pão e saiu com três panelas.", "loja", [P("tia", 540, { pose: "surpreso" })], { sons: s("cash", 0.4), dest: ["panelas"] }),
    t("Ela achou que economizou. Mas gastou o que não tinha planejado.", "loja", [pl(330, "ECONOMIZEI", "R$ 90", "ouro")], { sons: s("coin", 0.3) }),
    t("Tem uma regra que espanta as sombras: esperar vinte e quatro horas.", "sala", [P("nico", 540, { pose: "aponta", luz: true })], { sons: s("shine", 0.4), dest: ["vinte e quatro horas"] }),
    t("Se no dia seguinte você ainda quer, aí é desejo de verdade.", "sala", [P("mae", 540, { pose: "feliz", luz: true })]),
    t("Se não quer mais, o seu dinheiro agradece.", "cozinha", [P("pote", 540, { de: 0.1, ate: 0.7, ouro: true, rotulo: "GUARDADO" })], { sons: s("coin", 0.5) }),
    t("Valores ilustrativos, não é recomendação. Segue o Nico.", "rua", [P("nico", 540, { pose: "feliz", luz: true })], { sons: s("pop3", 0.3) }),
  ] },
{ data: "2026-12-03", hora: "19:30", slug: "arvore-do-cofrinho", titulo: "Na minha cidade, todo cofrinho vira uma árvore com o tempo", tags: ["juros compostos", "investir"],
  trechos: [
    t("Na minha cidade, todo cofrinho vira uma árvore com o tempo.", "rua", [P("pote", 540, { de: 0.1, ate: 0.4, rotulo: "COFRINHO" })], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["árvore"] }),
    t("Quem planta cedo, mesmo pouquinho, senta na sombra depois.", "rua", [P("nico", 540, { pose: "comemora", luz: true })], { dest: ["cedo"] }),
    t("O meu pai começou com cinquenta reais por mês.", "sala", [P("pai", 540, { camisa: "#4a4d57" })], { sons: s("coin", 0.3) }),
    t("Todo mundo ria: cinquenta reais não compra nada.", "sala", [P("tia", 300, { pose: "feliz" }), P("pai", 780, { camisa: "#4a4d57" })]),
    t("Mas em vinte anos, ele depositou doze mil reais.", "banco", [pl(330, "DEPOSITADO", "R$ 12.000", "ouro")], { sons: s("cash", 0.3), dest: ["doze mil"] }),
    t("E o dinheiro, com os juros, virou mais de trinta e seis mil.", "banco", [pl(330, "COM JUROS", "R$ 36.057", "ouro", 80)], { sons: s("shine", 0.4), dest: ["trinta e seis mil"] }),
    t("Quem plantou o dinheiro foi ele. Quem cresceu a árvore foi o tempo.", "rua", [P("pai", 540, { camisa: "#4a4d57" })], { dest: ["tempo"] }),
    t("Valores ilustrativos, não é recomendação. Segue o Nico.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { sons: s("pop3", 0.3) }),
  ] },
{ data: "2026-12-04", hora: "10:30", slug: "emprestimo-amigo", titulo: "Na minha cidade, quem empresta dinheiro pro amigo perde os dois", tags: ["empréstimo", "amizade"],
  trechos: [
    t("Na minha cidade, quem empresta dinheiro pro amigo perde os dois.", "rua", [P("nico", 540, { pose: "surpreso", luz: true })], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["perde"] }),
    t("O dinheiro vai embora. E a amizade vai junto, de vergonha.", "rua", [P("lucas", 300, { pose: "triste" }), P("nico", 780, { pose: "triste" })], { dest: ["vergonha"] }),
    t("O meu tio emprestou quinhentos reais pro compadre.", "sala", [P("pai", 540, { camisa: "#3a3d46" })], { sons: s("cash", 0.3), dest: ["quinhentos"] }),
    t("O compadre não pagou. E passou a atravessar a rua quando via ele.", "rua", [P("lucas", 540, { pose: "triste" })], { sons: s("neg", 0.5) }),
    t("Agora o meu tio só empresta o que pode dar de presente.", "sala", [P("pai", 540, { camisa: "#3a3d46", pose: "feliz" })], { dest: ["presente"] }),
    t("Se voltar, é bônus. Se não voltar, a amizade fica intacta.", "cozinha", [P("pote", 540, { de: 0.1, ate: 0.6, ouro: true, rotulo: "SE VOLTAR, BÔNUS" })], { sons: s("shine", 0.4), dest: ["bônus"] }),
    t("Só empresta o que você aguenta nunca ver de novo.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { sons: s("shine", 0.2) }),
    t("Valores ilustrativos, não é recomendação. Segue o Nico.", "rua", [P("nico", 540, { pose: "feliz", luz: true })], { sons: s("pop3", 0.3) }),
  ] },
{ data: "2026-12-04", hora: "19:30", slug: "tres-potes", titulo: "Na minha cidade, todo salário se divide em três potes", tags: ["orçamento", "50 30 20"],
  trechos: [
    t("Na minha cidade, todo salário se divide em três potes.", "cozinha", [P("pote", 540, { de: 0.1, ate: 0.5, rotulo: "3 POTES" })], { texto: { pre: "Na minha cidade…" }, sons: s("pop"), dest: ["três potes"] }),
    t("O primeiro é o das contas: cinquenta por cento.", "cozinha", [pl(330, "CONTAS", "50%", "ouro")], { sons: s("coin", 0.3), dest: ["cinquenta"] }),
    t("O segundo é o dos gostos: trinta por cento.", "cozinha", [pl(330, "GOSTOS", "30%", "ouro")], { sons: s("coin", 0.3), dest: ["trinta"] }),
    t("O terceiro é o do futuro: vinte por cento.", "cozinha", [pl(330, "FUTURO", "20%", "ouro")], { sons: s("coin", 0.3), dest: ["futuro"] }),
    t("Quem ganha dois mil reais separa seiscentos pros gostos.", "sala", [pl(330, "R$ 2.000 → GOSTOS", "R$ 600", "ouro", 80)], { sons: s("cash", 0.3), dest: ["seiscentos"] }),
    t("Quando o pote dos gostos acaba, acabou. Sem pegar do vizinho.", "sala", [P("mae", 540, { pose: "cruzado", luz: true })], { dest: ["acabou"] }),
    t("É simples, mas quase ninguém faz. Quem faz, dorme em paz.", "rua", [P("nico", 540, { pose: "comemora", luz: true })], { sons: s("shine", 0.4), dest: ["paz"] }),
    t("Valores ilustrativos, não é recomendação. Segue o Nico.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { sons: s("pop3", 0.3) }),
  ] },
];
for (const h of H) {
  const out = { canal: "nico", modo: "historia", titulo: h.titulo, voz: "pm_santa", velocidade: 1.18, formatos: ["9x16", "16x9"], aviso: false, musicaVol: 0.14, trechos: h.trechos,
    textos: { shorts_titulo: `${h.titulo} 💸 #shorts`, youtube_titulo: h.titulo,
      tiktok: `${h.titulo} 💸 #naminhacidade #educacaofinanceira #dinheiro`,
      descricao: `${h.titulo}.\n\nValores ilustrativos, não é recomendação financeira.\n\nSegue o canal: toda semana uma história nova da cidade do Nico.`,
      tags: ["histórias animadas", "na minha cidade", "educação financeira", "grana com nico", ...h.tags] } };
  const [hh, mm] = h.hora.split(":").map(Number);
  const ag = { shorts: `${h.data}T${h.hora}:00-03:00`, longo: `${h.data}T${hh}:${String(mm + 20).padStart(2, "0")}:00-03:00` };
  const nome = `${h.data}-${h.slug}`;
  for (const dir of [path.join(R, "motions", "nico-" + nome), path.join(R, "fila", "nico", nome)]) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "roteiro.json"), JSON.stringify(out, null, 1));
  }
  fs.writeFileSync(path.join(R, "fila", "nico", nome, "agendar.json"), JSON.stringify(ag));
  console.log(nome, h.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
