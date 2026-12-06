// Grana com Nico (06/12/2026): "E se o preço de tudo subisse 5% por DIA?" — inflação escalando dia a dia: pão, cesta, mesada. Mãe guarda no colchão (derrete), pai põe no pote da Dona Cida (acompanha).
// 1 longo 16:9 + 2 shorts 9x16. Números calculados no código (1,05^n). Lição escondida: dinheiro parado perde poder de compra; o dinheiro precisa render pelo menos o aumento dos preços. Valores ilustrativos. Texto 100% nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const pl = (y, rotulo, valor, cor = "ouro", tam = 90) => P("placa", 540, { y, rotulo, valor, cor, w: 560, h: 170, tam });
const ps = (spec) => {
  const parts = spec.split("+");
  const xs = parts.length === 1 ? [540] : parts.length === 2 ? [380, 720] : [260, 540, 820];
  return parts.map((p, i) => {
    const [k, a = "", b = "", c = "", d = ""] = p.split(/[:|]/);
    if (k === "placa") return pl(300, a, b, c || "ouro", Number(d) || 80);
    return P(k, xs[i], { ...(a ? { pose: a } : {}), ...(parts.length > 1 ? { s: .8 } : { luz: true }) });
  });
};
const T = ([fala, fundo, spec, dest, som, texto]) => ({ fala, cena: { fundo, palco: ps(spec), ...(texto ? { texto } : {}) }, ...(som ? { sons: s(som, som === "coin" ? 0.3 : 0.2) } : {}), ...(dest ? { destaques: [dest] } : {}) });
const U = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const D = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const C = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
const ate999 = (n) => { if (n === 100) return "cem"; const c = Math.floor(n / 100), r = n % 100; const p = []; if (c) p.push(C[c]); if (r) p.push(r < 20 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? " e " + U[r % 10] : "")); return p.join(" e "); };
const ext = (n) => { if (n === 0) return "zero"; const q = Math.floor(n / 1000), r = n % 1000; const a = q ? (q === 1 ? "mil" : ate999(q) + " mil") : ""; const b = r ? ate999(r) : ""; return a && b ? a + (r < 100 || r % 100 === 0 ? " e " : " ") + b : a || b; };
const f = (n) => 1.05 ** n;
const br = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v < 100 ? 2 : 0, maximumFractionDigits: v < 100 ? 2 : 0 });
// preço falado do pão (R$ 1 no dia zero)
const pao = (n) => {
  const v = f(n);
  if (v >= 1000000) return ext(Math.round(v / 1e6)) + " milhões de reais";
  if (v >= 1000) return ext(Math.round(v)) + " reais";
  const r = Math.floor(v), c = Math.round((v - r) * 100);
  return ext(r) + (r === 1 ? " real" : " reais") + (c ? " e " + ext(c) + (c === 1 ? " centavo" : " centavos") : "");
};
const paoB = (n) => { const v = f(n); return v >= 1e6 ? "R$ " + (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " MI" : br(v); };
const colchao = (n) => 2000 / f(n); // quantos pães a reserva parada compra
const PA = (n) => `placa:DIA ${n}|PÃO ${paoB(n)}|ouro|${paoB(n).length > 9 ? 56 : 66}`;
const CO = (n) => `placa:COLCHÃO DIA ${n}|${Math.round(colchao(n)).toLocaleString("pt-BR")} PÃES|verm|60`;
const PO = (n) => `placa:POTE DIA ${n}|2.000 PÃES|ouro|66`;

const longo = [
  [`Dia trezentos e sessenta e cinco. Um pãozinho custava ${pao(365)}. Isso mesmo. Um pão. Na cidade do Nico, em um ano.`, "loja", `placa:PÃO NO DIA 365|${paoB(365)}|ouro|56`, "pão", "shine"],
  ["E se o preço de tudo subisse cinco por cento por dia?", "loja", "placa:PREÇO DE TUDO|+5% POR DIA|ouro|64", "cinco por cento", "pop", { pre: "E se…" }],
  ["Cinco por cento. Parece pouco. É menos que uma gorjeta generosa. Num pão de um real, dá cinco centavos.", "rua", "nico:pensa", "pouco"],
  ["Mas o Nico descobriu do jeito mais caro que existe: cinco centavos hoje, mais cinco por cento em cima disso amanhã, e assim sem parar.", "rua", "nico:aponta", "sem parar", "pop3"],
  ["O Nico mora com o pai, a mãe e a vó Dora. O pai dirige entrega. A mãe costura. E a vó guarda as receitas e as contas da casa.", "sala", "pai+mae+vo", "família"],
  ["O pai e a mãe tinham dois mil reais guardados cada um, pra emergência. Não era muito. Mas dava um sossego.", "sala", "placa:RESERVA DE CADA UM|R$ 2.000|ouro|80", "dois mil", "coin"],
  ["Até que numa segunda-feira, a Dona Cida pregou um cartaz na porta do banco e do mercado ao mesmo tempo.", "banco", "tia:aponta", "cartaz", "pop3"],
  ["O cartaz dizia: a partir de hoje, o preço de tudo sobe cinco por cento por dia. Pão, arroz, tênis, tudo. Salário e mesada ficam iguais.", "banco", "placa:TUDO SOBE|5% POR DIA|ouro|64", "tudo", "shine"],
  ["O Nico leu duas vezes. Depois olhou pra mãe e perguntou: mãe, isso é permitido? A mãe respondeu: filho, a Dona Cida é a lei.", "banco", "nico:surpreso+mae:surpreso", "lei", "pop"],
  ["A vó Dora serviu café e falou: calma, gente. Cinco por cento é pouquinho. E não sabia ainda do que estava falando.", "cozinha", "vo:pensa", "pouquinho", "pop3"],
  ["O pai fez uma pergunta que ninguém tinha feito: e o dinheiro que a gente guardou? Esse também sobe cinco por cento? A Dona Cida sorriu.", "sala", "pai:pensa", "dinheiro guardado", "shine"],
  ["Ela disse: o dinheiro parado não sobe nada. Fica do jeitinho que está. Só que o que ele compra, esse sim, muda todo dia.", "banco", "tia:aponta", "parado", "pop3"],
  ["O Nico pegou o caderno e anotou uma coisa só: quantos pães cabem em dois mil reais. Hoje, dois mil pães.", "sala", "nico:pensa", "dois mil pães", "coin"],
  [`Dia um. O pão custava ${pao(1)}. Quase nada. A mãe olhou pro pão, olhou pro caderno e falou: ah, é só um pouco. E comprou seis.`, "loja", PA(1), "dia um", "coin"],
  [`Dia dois. ${pao(2)}. O pai ainda brincou: o pão está ficando chique. E pediu um café com leite, que também subiu.`, "loja", PA(2), "chique", "coin"],
  [`Dia três. ${pao(3)}. Nada de mais. Em três dias, o preço subiu só dezesseis por cento. Ninguém falou nada.`, "rua", PA(3), "dezesseis", "coin"],
  [`Dia sete. Uma semana. O pão custava ${pao(7)}. A cesta da semana, que era duzentos reais, foi pra duzentos e oitenta e um.`, "loja", PA(7), "semana", "coin"],
  ["E aqui está o primeiro truque do aumento de preço. Nas primeiras semanas, parece que nada aconteceu. Parece que é um susto de mentira.", "rua", "nico:pensa", "susto", "shine"],
  ["É como uma bola de neve no alto da montanha. Lá em cima, ela é do tamanho de uma bola de gude. Lá embaixo, ela derruba a casa.", "rua", "nico:aponta", "bola de neve", "pop3"],
  [`Dia dez. O pão: ${pao(10)}. A cesta da semana: trezentos e vinte e seis reais. A mãe começou a reclamar com a sacola na mão.`, "loja", PA(10), "dez", "coin"],
  ["O Lucas, melhor amigo do Nico, tinha uma barraquinha de limonada. Ele cobrava dois reais o copo. E aproveitou a regra a favor dele.", "escola", "lucas:feliz", "Lucas", "pop3"],
  ["Ele subiu o preço da limonada cinco por cento por dia também. Vendeu bem até o dia vinte. Depois ninguém mais conseguia comprar.", "escola", "lucas:triste", "ninguém", "neg"],
  [`Dia quatorze. O pão passou de um real para ${pao(14)}. Quase o dobro de duas semanas atrás. A vó Dora derrubou o pano de prato.`, "cozinha", PA(14), "quase o dobro", "shine"],
  ["Repara no que aconteceu. Em catorze dias, o preço quase dobrou. Parece que o número é pequeno, mas o tempo faz ele crescer em cima dele mesmo.", "cozinha", "vo:aponta", "em cima dele mesmo", "pop"],
  ["Foi aí que a mãe teve uma ideia. Vamos guardar nosso dinheiro bem escondido. Debaixo do colchão. Aí ninguém mexe e ele não some.", "sala", "mae:feliz", "colchão", "pop3"],
  ["O pai fez cara de dúvida. Ele lembrou da frase da Dona Cida: o dinheiro parado não sobe. E o preço sobe. Alguma coisa não fechava.", "sala", "pai:pensa", "não fechava", "shine"],
  ["Então ele foi ao banco e perguntou. A Dona Cida abriu uma gaveta e mostrou um pote de vidro, com uma etiqueta: pote que rende cinco por cento por dia.", "banco", "tia:aponta+pai:surpreso", "pote", "pop"],
  ["Era isso. Quem colocasse o dinheiro no pote da Dona Cida, ganhava cinco por cento por dia. O mesmo tanto que os preços subiam.", "banco", "placa:POTE DA DONA CIDA|+5% POR DIA|ouro|60", "mesmo tanto", "shine"],
  ["O pai respirou fundo e sorriu: então o dinheiro corre atrás do preço. Dona Cida respondeu: corre, mas só se você deixar ele correr.", "banco", "pai:feliz+tia:feliz", "corre", "pop3"],
  ["A família ficou dividida. O pai colocou os dois mil reais dele no pote da Dona Cida. A mãe preferiu guardar os dela no colchão. Cada um com seu método.", "sala", "pai:comemora+mae:cruzado", "dividida", "pop"],
  ["Pra deixar tudo claro, o Nico montou um quadro na parede da sala. De um lado, o colchão da mãe. Do outro, o pote do pai.", "sala", "nico:aponta", "quadro", "pop3"],
  ["E o jogo era simples: cada dia, ele ia contar quantos pãezinhos cada lado conseguia comprar. Começaram os dois empatados.", "sala", "nico:comemora", "pãezinhos", "coin"],
  [`Dia vinte. O pão: ${pao(20)}. O colchão da mãe comprava ${ext(Math.round(colchao(20)))} pães. Quase mil e trezentos pães já tinham sumido.`, "sala", CO(20), "vinte", "neg"],
  ["Dois mil reais iguais pros dois. Mesma nota, mesma mesa. Só que a nota já não comprava o mesmo. Esse nome tem: perda de poder de compra.", "sala", "nico:pensa", "poder de compra", "shine"],
  [`Dia vinte e cinco. O pão custava ${pao(25)}. A mesada do Nico, vinte reais, já não pagava nem seis pães.`, "loja", PA(25), "mesada", "neg"],
  ["O Nico olhou pra mesada, olhou pro pão e fez uma cara de quem tinha sido enganado pelo próprio dinheiro. A vó riu e deu um beijo na testa dele.", "loja", "nico:triste+vo:feliz", "mesada", "pop"],
  [`Dia trinta. Um mês inteiro. O pão: ${pao(30)}. A cesta da semana, oitocentos e sessenta e quatro reais. O salário do pai mal cobria duas semanas de compras.`, "loja", PA(30), "mês", "shine"],
  [`No quadro da sala: o colchão da mãe comprava ${ext(Math.round(colchao(30)))} pães. O pote do pai? Dois mil pães, igualzinho ao primeiro dia.`, "sala", CO(30), "dois mil pães", "neg"],
  ["A mãe ficou olhando o quadro. Ela falou baixinho: então eu não perdi dinheiro. Eu perdi pão. O Nico respondeu: é a mesma coisa, mãe.", "sala", "mae:triste", "perdi pão", "neg"],
  ["O pai não debochou. Ele só levantou o pote da Dona Cida, que tinha acabado de passar de oito mil reais, e falou: o seu dinheiro também pode vir pro pote.", "sala", PO(30), "pote", "coin"],
  ["Mas a mãe teimou. Ela falou: eu quero sentir o dinheiro na mão. Aquele papelzinho debaixo do colchão me dá segurança. O pai respeitou.", "sala", "mae:cruzado", "segurança", "pop3"],
  ["Esse é o segundo truque. Segurança não é guardar o dinheiro onde ninguém acha. Segurança é guardar de um jeito que ele continue valendo.", "rua", "nico:aponta", "continue valendo", "shine"],
  ["A vó Dora, que sabe de tudo, resolveu fazer a parte dela. Ela arrancou o jardim da frente e plantou feijão, couve e tomate.", "cozinha", "vo:comemora", "horta", "pop"],
  [`Dia quarenta. Pão: ${pao(40)}. A vó colheu a primeira couve. Não pagou um centavo. A couve não sobe, porque ela é da casa.`, "cozinha", PA(40), "couve", "coin"],
  ["Por isso, quando tudo sobe, quem produz o que consome sofre menos. A vó Dora virou a mais rica da casa sem ter mais dinheiro nenhum.", "cozinha", "vo:feliz", "rica", "shine"],
  [`Dia cinquenta. Pão: ${pao(50)}. O pai trocou o café por chá de erva da horta. Dizia que era por saúde. Era por preço.`, "sala", PA(50), "chá", "coin"],
  ["Nessa altura, a cidade inteira já tinha entendido. As filas no banco da Dona Cida iam até a esquina. Todo mundo queria o pote.", "banco", "tia:comemora", "fila", "pop3"],
  [`Dia sessenta. Dois meses. O pão custava ${pao(60)}. A cesta da semana passou de três mil e setecentos reais. O colchão da mãe comprava só ${ext(Math.round(colchao(60)))} pães.`, "loja", CO(60), "dois meses", "neg"],
  ["A mãe passou três noites sem dormir. Na quarta, levantou, foi até a sala e disse: me leva no banco, amor. O pai pegou a chave sem falar nada.", "sala", "mae:triste+pai:feliz", "me leva", "pop"],
  ["Ela entregou o que sobrava do colchão. A Dona Cida contou as notas, olhou pra mãe e falou: não precisa se culpar. Todo mundo começa em algum dia.", "banco", "mae:triste+tia:feliz", "culpar", "pop3"],
  ["E aqui está a lição que muita gente aprende tarde. Não existe dia perfeito pra começar. Existe o dia de hoje, que é melhor que amanhã.", "banco", "tia:aponta", "hoje", "shine"],
  [`Dia setenta e cinco. Pão: ${pao(75)}. O Nico fez a conta e achou que tinha errado. Não tinha. Trinta e oito reais por um pão de forma.`, "loja", PA(75), "trinta e oito", "shine"],
  ["Um moço da padaria se recusou a vender pão em reais. Ele só aceitava troca por serviço. Nico varreu a calçada por meio pão.", "rua", "nico:cruzado", "troca", "pop3"],
  ["Foi a primeira vez que o Nico entendeu o que era inflação sem ninguém explicar. Inflação é quando o dinheiro encolhe e o preço incha.", "rua", "nico:pensa", "inflação", "shine"],
  [`Dia noventa. Pão: ${pao(90)}. A cesta da semana: dezesseis mil reais. Quem não tinha o pote, quase não comia. Quem tinha, comia igual.`, "loja", PA(90), "noventa", "neg"],
  ["O Lucas apareceu na casa do Nico com a cara de choro. A barraquinha tinha fechado. Ninguém mais tinha dinheiro pra limonada.", "escola", "lucas:triste", "fechado", "neg"],
  ["O Nico, sem saber direito o que falar, abriu o caderno e mostrou: olha, a gente pode entrar no pote. Mesmo com pouco. Mesmo com dez reais.", "escola", "nico:aponta+lucas:surpreso", "dez reais", "pop3"],
  ["Lucas colocou os últimos catorze reais no pote da Dona Cida. E aquilo, que parecia nada, começou a crescer sozinho, todo santo dia.", "banco", "lucas:feliz+tia:feliz", "crescer sozinho", "coin"],
  [`Dia cem. O pão custava ${pao(100)}. Cento e trinta e um reais e meio. O colchão que sobrou comprava ${ext(Math.round(colchao(100)))} pães. O pote? Dois mil, certinho.`, "sala", PA(100), "cem", "shine"],
  ["Cem dias. Foi quando a cidade fez uma festa. Não porque estivesse tudo bem, mas porque todo mundo tinha aprendido a mesma lição junto.", "rua", "nico:comemora", "festa", "pop"],
  ["Na festa, a Dona Cida subiu num caixote e fez um discurso: o preço sobe pra todo mundo. Mas quem coloca o dinheiro pra trabalhar não é pego de surpresa.", "rua", "tia:aponta", "discurso", "pop3"],
  ["Ninguém aplaudiu na hora. O pessoal estava com fome. Mas depois que a vó Dora distribuiu pão de milho da horta, aí sim, foi aplauso até a lua.", "rua", "vo:comemora", "aplauso", "pop"],
  [`Dia cento e vinte. O pão: ${pao(120)}. O Nico dividiu o pão em quatro e ainda sobrou migalha pro passarinho. Na cidade, passarinho virou milionário.`, "rua", PA(120), "passarinho", "pop3"],
  [`Dia cento e cinquenta. O pão custava ${pao(150)}. Mil quinhentos e oito reais. O colchão da mãe, se ela tivesse deixado, compraria um pão e uma casquinha.`, "loja", PA(150), "cento e cinquenta", "neg"],
  ["O pai olhou pra mãe e disse: a gente quase perdeu tudo. A mãe olhou pro pote e disse: a gente quase perdeu por medo. Os dois se abraçaram.", "sala", "pai:feliz+mae:feliz", "medo", "shine"],
  ["Medo faz a gente guardar no lugar errado. Pra quem tem pouco, o medo de arriscar é o mesmo que o medo de perder. Só que o pote é mais seguro que o colchão.", "sala", "pai:aponta", "medo", "pop3"],
  [`Dia duzentos. O pão: ${pao(200)}. O quadro da sala, que o Nico mantinha com carinho, tinha uma só linha: pote, dois mil pães. Colchão, zero vírgula um pão.`, "sala", PA(200), "duzentos", "shine"],
  ["O Nico olhou pro número e prendeu a respiração. Zero vírgula um. Era menos que uma mordida. A reserva da mãe tinha virado uma lembrança.", "sala", "nico:surpreso", "mordida", "neg"],
  ["E olha que o dinheiro da mãe estava ali, inteirinho. Dois mil reais. Nenhuma nota tinha sumido. O que sumiu foi o que ela comprava.", "quarto", "nico:pensa", "inteirinho", "shine"],
  ["A mãe confessou ao Nico: eu fiquei com vergonha de dizer que tinha errado. O Nico respondeu: mãe, quem aprende, ensina. E o erro vira lição pra cidade.", "quarto", "mae:triste+nico:feliz", "vergonha", "pop3"],
  ["Foi aí que ela decidiu dar uma aula na praça. Pra quem tinha ficado pra trás. Pra quem tinha medo do pote. Pra quem guardava no colchão.", "rua", "mae:comemora", "aula", "pop"],
  [`Dia duzentos e cinquenta. O pão: ${pao(250)}. A aula da mãe lotou a praça. Cento e doze pessoas anotaram a mesma frase: dinheiro parado perde.`, "escola", PA(250), "lotou", "coin"],
  ["Aí começou a segunda parte da história. Os preços ainda subiam. Mas ninguém mais tinha medo. Todo mundo tinha o seu pote.", "rua", "nico:feliz", "ninguém", "shine"],
  [`Dia trezentos. O pão custava ${pao(300)}. Um pãozinho, dois milhões e pouco. O Nico recortou a manchete do jornal e guardou de lembrança.`, "loja", PA(300), "trezentos", "shine"],
  ["Os potes da cidade já estavam na casa dos milhões. Mas isso não era riqueza. Era só o mesmo valor, com um número maior. O Nico entendeu.", "banco", "nico:pensa", "mesmo valor", "pop3"],
  ["Número grande não é dinheiro rico. Dinheiro rico é o que compra a mesma coisa hoje e amanhã. Isso é o poder de compra, o grande segredo.", "banco", "nico:aponta", "poder de compra", "shine"],
  [`E chegamos ao dia trezentos e sessenta e cinco. Um ano. O pão custava ${pao(365)}. Mas na casa do Nico, ainda eram dois mil pães no pote.`, "sala", `placa:DIA 365|PÃO ${paoB(365)}|ouro|56`, "um ano", "cash"],
  ["O pote da família tinha mais de cento e oito milhões de reais. Mas o que o Nico escreveu na capa do caderno foi só: dois mil pães. Sempre.", "sala", "placa:O POTE COMPRA|2.000 PÃES|ouro|66", "dois mil pães", "shine"],
  ["Já o colchão da mãe, se ela tivesse deixado lá, não compraria nem uma migalha. Dinheiro parado só tem um destino: virar saudade.", "quarto", "placa:COLCHÃO|0,00004 PÃO|verm|60", "saudade", "neg"],
  ["A vó Dora fez um bolo de aniversário pra comemorar um ano do cartaz. Custou quatro bananas da horta e uma pitada de orgulho.", "cozinha", "vo:comemora", "bolo", "pop"],
  ["A Dona Cida tirou o cartaz da porta. Dobrou com cuidado e entregou ao Nico. Ela disse: guarda. Um dia você vai precisar explicar isso pra alguém.", "banco", "tia:feliz+nico:feliz", "cartaz", "pop3"],
  ["Foi o que o Nico fez. Esse é exatamente o vídeo que você está vendo agora. Então vamos às lições, que são quatro.", "rua", "nico:aponta", "lições", "shine"],
  ["Lição um: dinheiro parado perde. A nota continua igual, mas o que ela compra encolhe um pouquinho por dia, sem barulho.", "rua", "nico:aponta", "dinheiro parado", "pop3"],
  ["Lição dois: guardar não basta. O dinheiro precisa render pelo menos o tanto que os preços sobem. Senão você corre e fica no mesmo lugar.", "rua", "nico:aponta", "render", "pop3"],
  ["Lição três: comece pequeno, mas comece hoje. O Lucas entrou com catorze reais. O que importa não é o tamanho, é a data.", "escola", "lucas:feliz+nico:feliz", "hoje", "shine"],
  ["Lição quatro: o que você produz em casa não sobe de preço. Uma horta, um curso, uma habilidade. Isso é um jeito de se proteger também.", "cozinha", "vo:aponta", "horta", "pop"],
  ["Aqui no mundo de verdade, os preços não sobem cinco por cento por dia. Sobem alguns por cento por ano. Mas o efeito é o mesmo, só mais devagar.", "rua", "nico:pensa", "mais devagar", "shine"],
  ["E é por isso que tanta gente de verdade guarda a vida inteira e sente que não rende. O preço foi crescendo escondido, no pé da escada.", "rua", "nico:triste", "escondido", "neg"],
  ["O Nico guardou o cartaz da Dona Cida dentro do caderno. Às vezes ele abre e lê de novo, só pra lembrar do dia em que o pão custou milhões.", "quarto", "nico:feliz", "cartaz", "pop"],
  ["Agora me conta, de coração: se tudo subisse cinco por cento por dia, você guardava o dinheiro debaixo do colchão ou colocava no pote?", "sala", "nico:aponta", "colchão ou pote", "pop3"],
  ["Comenta aqui embaixo a sua resposta. E manda esse vídeo pra quem guarda dinheiro debaixo do colchão. A gente também já foi essa pessoa.", "rua", "nico:feliz", "comenta", "pop"],
  ["Valores ilustrativos: nenhum preço sobe cinco por cento por dia, e isso não é recomendação financeira. Mas a lição do poder de compra vale ouro. Até o próximo Grana com Nico!", "rua", "nico:comemora", "poder de compra", "shine"],
];

const A = [
  [`Eu tinha dois mil reais no colchão. No dia trezentos e sessenta e cinco, eles não compravam uma migalha de pão. Só porque os preços subiam cinco por cento por dia.`, "loja", `placa:PÃO NO DIA 365|${paoB(365)}|ouro|56`, "um pão", "shine", { pre: "Imagina…" }],
  ["Na minha cidade, o preço de tudo sobe cinco por cento por dia. Mas o salário e a mesada ficam iguais.", "banco", "placa:TUDO SOBE|5% POR DIA|ouro|64", "cinco por cento", "pop"],
  [`Dia dez. Pão, ${pao(10)}. Ninguém ligou. Dia trinta, ${pao(30)}. Meu pai deixou o café esfriar.`, "loja", PA(30), "trinta", "coin"],
  [`Dia cem. O pão custava ${pao(100)}. A mesada de vinte reais não comprava nem um pedaço.`, "loja", PA(100), "cem", "neg"],
  ["Minha mãe guardou os dois mil reais debaixo do colchão. As notas ficaram inteiras. Mas não compravam nada.", "quarto", "mae:triste", "colchão", "neg"],
  [`Dia duzentos. O colchão dela comprava zero vírgula um pão. Menos que uma mordida.`, "sala", CO(200), "mordida", "neg"],
  ["Meu pai colocou o dinheiro no pote da Dona Cida, que rende cinco por cento por dia. O pote comprou dois mil pães o ano todo.", "banco", "pai:feliz+tia:feliz", "pote", "shine"],
  ["O vídeo completo está no canal. E você, colchão ou pote?", "rua", "nico:aponta", "colchão ou pote", "pop3"],
];
const B = [
  [`Na minha cidade, minha mãe guardou dois mil reais debaixo do colchão. No dia sessenta, eles compravam ${ext(Math.round(colchao(60)))} pães.`, "quarto", CO(60), "colchão", "neg", { pre: "Na minha cidade…" }],
  ["No primeiro dia, eram dois mil pães. Mas o preço de tudo sobe cinco por cento por dia. E o pão foi de um real pra dezoito.", "loja", PA(60), "dezoito", "coin"],
  ["Minha mãe não sabia disso. Ela achava que dinheiro guardado era dinheiro seguro. Foi o susto da vida dela.", "sala", "mae:surpreso", "susto", "pop3"],
  ["Meu pai foi ao banco da Dona Cida. Lá tem um pote que rende cinco por cento por dia. Acompanha o preço.", "banco", "pai:pensa+tia:aponta", "pote", "shine"],
  ["Ele pôs os dois mil dele no pote. No dia sessenta, o pote comprava os mesmos dois mil pães do primeiro dia.", "sala", PO(60), "mil pães", "coin"],
  ["Minha mãe olhou pro quadro do Nico, aqui, em casa. De um lado, o colchão encolhendo. Do outro, o pote parado em pé.", "sala", "mae:triste+nico:aponta", "quadro", "neg"],
  ["No dia sessenta e um, ela me chamou: Nico, me leva no banco? Foi a melhor coisa que ela já fez com o dinheiro.", "banco", "mae:feliz+nico:comemora", "banco", "pop"],
  ["A segunda parte está no vídeo completo, aqui no canal. E você, onde guardaria o seu dinheiro?", "rua", "nico:feliz", "onde", "pop3"],
];
const T2 = (a) => a.map(T);
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const LINK = "O vídeo completo está no canal: E se o preço de tudo subisse 5% por DIA?";
const tx = (titulo, desc) => ({ shorts_titulo: titulo + " 💸 #shorts", youtube_titulo: titulo, tiktok: titulo + " 💸 #ese #dinheiro #educacaofinanceira #inflacao #investir", descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\n" + LINK, tags: ["e se", "e se você", "inflação", "poder de compra", "educação financeira", "grana com nico", "dinheiro", "investir"] });
const items = [
  ["nico/2026-12-06-mercado-5-por-cento-longo", { ...base, titulo: "E se o preço de tudo SUBISSE 5% por dia?", gancho: "UM PÃO A R$ 54 MILHÕES", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, trechos: longo.map(T),
    variante: { gancho: "e-se", premissa: "dinheiro", cta: "comenta", tom: "engracado" },
    thumb: { curta: "PÃO A R$ 54 MI?", selo: "GRANA COM NICO", linhas: ["TUDO SOBE", "*5% POR DIA*", "PÃO = R$ 54 MI"], palco: [P("nico", 420, { pose: "surpreso", luz: true }), P("placa", 840, { y: 360, rotulo: "PÃO DIA 365", valor: "R$ 54 MI", cor: "verm", w: 520, h: 170, tam: 70 })] },
    textos: { youtube_titulo: "E se o preço de tudo SUBISSE 5% por dia?", descricao: "Na cidade do Nico, a Dona Cida avisa: o preço de tudo sobe cinco por cento por dia, mas salário e mesada ficam iguais. Dia a dia, o pão vai de um real pra dezoito, depois pra cento e trinta e um, e no fim do ano custa milhões. A mãe guarda dois mil reais debaixo do colchão. O pai põe o dinheiro no pote da Dona Cida, que rende cinco por cento por dia. O quadro da sala mostra quantos pães cada um consegue comprar. Uma aventura sobre inflação e poder de compra, contada com números que escalam.\n\nValores ilustrativos, não é recomendação financeira. Nenhum preço sobe cinco por cento por dia: a lição é sobre dinheiro parado, inflação e juros.\n\nComenta: colchão ou pote?", tags: ["e se", "e se você", "inflação", "poder de compra", "educação financeira", "grana com nico", "investir", "guardar dinheiro", "dinheiro"] } }, { longo: "2026-12-06T20:00:00-03:00" }],
  ["nico/2026-12-06-mercado-5-por-cento-curto1", { ...base, titulo: "R$ 2.000 que não compram nem um pão", gancho: "NEM UM PÃO", velocidade: 1.18, formatos: ["9x16"], trechos: T2(A), variante: { gancho: "imagina-se", premissa: "dinheiro", cta: "pergunta", tom: "engracado" }, textos: tx("R$ 2.000 que não compram nem um pão", "Dia 100: pão a R$ 131,50. Dia 365: pão a R$ 54 milhões. O segredo: o pote que rende.") }, { shorts: "2026-12-06T07:30:00-03:00" }],
  ["nico/2026-12-06-mercado-5-por-cento-curto2", { ...base, titulo: "Minha mãe guardou R$ 2.000 no colchão e perdeu tudo", gancho: "COLCHÃO OU POTE?", velocidade: 1.18, formatos: ["9x16"], trechos: T2(B), variante: { gancho: "na-minha-cidade", premissa: "dinheiro", cta: "parte-2", tom: "engracado" }, textos: tx("Minha mãe guardou R$ 2.000 no colchão e perdeu tudo", "Na minha cidade, o preço sobe 5% por dia. Dinheiro parado compra cada vez menos. O pote rende o mesmo tanto.") }, { shorts: "2026-12-06T16:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
