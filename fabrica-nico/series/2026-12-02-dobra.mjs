// Grana com Nico (02/12/2026): "E se o seu dinheiro DOBRASSE todo dia?" — 1 longo 16:9 + 2 shorts 9x16.
// Valores ilustrativos. Contas: 1 real dobrando = 2^(n-1); R$100/mês a 1% ao mês por 10 anos ≈ R$ 23.000 (depositado 12.000).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const t = (fala, fundo, palco, o = {}) => ({ fala, cena: { fundo, palco, ...(o.texto ? { texto: o.texto } : {}) }, ...(o.sons ? { sons: o.sons } : {}), ...(o.dest ? { destaques: o.dest } : {}) });
const pl = (y, rotulo, valor, cor = "ouro", tam = 90) => P("placa", 540, { y, rotulo, valor, cor, w: 520, h: 170, tam });
const dia = (n, valor, fala, fundo, extra = [], o = {}) => t(fala, fundo, [pl(300, "DIA " + n, valor, o.cor || "ouro"), ...extra], { sons: s("coin", 0.3), dest: o.dest });
const longo = [
  t("No décimo quarto dia, o Nico tinha oito mil reais guardados. E uma geladeira queimada em casa.", "cozinha", [P("nico", 540, { pose: "triste", luz: true })], { dest: ["geladeira"], sons: s("neg", 0.8) }),
  t("E se o seu dinheiro dobrasse todo dia?", "rua", [pl(300, "SE O DINHEIRO", "x2", "ouro", 120)], { texto: { pre: "E se…" }, dest: ["dobrasse"], sons: s("pop") }),
  t("Parece ótimo. Mas o Nico descobriu que existe uma pegadinha.", "rua", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["pegadinha"] }),
  t("Na minha cidade, o dinheiro que fica parado dobra de valor todo dia.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["parado"], sons: s("shine") }),
  t("Mas se você tirar um centavo do monte, ele volta pra um real.", "banco", [pl(300, "MEXEU", "R$ 1", "verm", 100)], { dest: ["volta"], sons: s("neg", 0.3) }),
  t("Todo mundo ganha um real no primeiro dia. E tem que decidir: espera ou gasta.", "rua", [P("tia", 300), P("pai", 540), P("lucas", 780, { pose: "feliz" })], { dest: ["espera"] }),
  t("A maioria gasta no mesmo dia. Num chiclete, numa bala, numa figurinha.", "loja", [P("lucas", 540, { pose: "feliz" })], { sons: s("cash", 0.3) }),
  t("Quase ninguém tem paciência pra esperar um dia por um dinheiro dobrado.", "rua", [P("tia", 540, { pose: "cruzado" })], { dest: ["paciência"] }),
  t("O Nico olhou o próprio real e decidiu: eu vou esperar.", "quarto", [P("nico", 400, { pose: "pensa", luz: true }), P("pote", 760, { de: 0.1, ate: 0.12, rotulo: "R$ 1" })], { dest: ["esperar"], sons: s("coin") }),
  dia(1, "R$ 1", "Dia um. Um real. Dentro de um pote em cima da cômoda.", "quarto", [P("pote", 780, { de: 0.1, ate: 0.12, rotulo: "R$ 1", s: .7 })], { dest: ["Dia"] }),
  dia(2, "R$ 2", "Dia dois. Dois reais. O Lucas riu da cara dele.", "escola", [P("lucas", 780, { pose: "feliz", s: .7 })], { dest: ["riu"] }),
  dia(3, "R$ 4", "Dia três. Quatro reais. Ainda dava só pra um pão de queijo.", "loja", [P("nico", 300, { pose: "pensa", s: .7 })], { dest: ["pão"] }),
  dia(4, "R$ 8", "Dia quatro. Oito reais. O Nico olhava a vitrine e dizia: ainda não.", "loja", [P("nico", 300, { pose: "cruzado", s: .7 })], { dest: ["ainda"] }),
  dia(5, "R$ 16", "Dia cinco. Dezesseis reais. Um lanche inteiro. Ele não comprou.", "loja", [P("nico", 300, { pose: "triste", s: .7 })], { dest: ["lanche"] }),
  dia(6, "R$ 32", "Dia seis. Trinta e dois reais. A mãe falou: gasta um pouco, meu filho.", "cozinha", [P("mae", 780, { s: .8 })], { dest: ["mãe"] }),
  dia(7, "R$ 64", "Dia sete. Sessenta e quatro reais. Já dava pra comprar aquele tênis da vitrine, de segunda mão.", "loja", [P("nico", 300, { pose: "surpreso", s: .7 })], { dest: ["tênis"] }),
  t("O Lucas apareceu com um sorvete e uma proposta: me empresta o seu dinheiro, eu te devolvo amanhã.", "escola", [P("lucas", 540, { pose: "aponta", luz: true })], { dest: ["empresta"], sons: s("pop3", 0.3) }),
  t("O Nico quase aceitou. Mas lembrou da regra: dinheiro que sai do pote não dobra.", "escola", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["regra"] }),
  t("Ele disse não. O Lucas ficou bravo e foi embora.", "escola", [P("nico", 540, { pose: "cruzado", luz: true })], { dest: ["não"], sons: s("neg", 0.2) }),
  dia(8, "R$ 128", "Dia oito. Cento e vinte e oito reais. Agora o pote não cabia mais na cômoda.", "quarto", [P("pote", 780, { de: 0.1, ate: 0.4, rotulo: "R$ 128", s: .8 })], { dest: ["cômoda"] }),
  dia(9, "R$ 256", "Dia nove. Duzentos e cinquenta e seis reais. O pai olhou o pote e arregalou o olho.", "sala", [P("pai", 780, { pose: "surpreso", s: .8 })], { dest: ["pai"] }),
  dia(10, "R$ 512", "Dia dez. Quinhentos e doze reais. Nessa hora, a cidade inteira já sabia.", "rua", [P("nico", 300, { pose: "comemora", s: .8, luz: true })], { dest: ["cidade"], sons: s("shine") }),
  t("Apareceu fila na porta da casa dele. Gente pedindo emprestado, vendendo coisa, oferecendo sociedade.", "rua", [P("tia", 260), P("pai", 540), P("lucas", 820)], { dest: ["fila"], sons: s("sw") }),
  t("Todo mundo queria um pedacinho. Mas o dinheiro só dobra se ficar parado.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["parado"] }),
  dia(11, "R$ 1.024", "Dia onze. Mil e vinte e quatro reais. O primeiro dia com quatro dígitos.", "quarto", [P("pote", 780, { de: 0.1, ate: 0.6, rotulo: "R$ 1.024", s: .8 })], { dest: ["quatro"] }),
  dia(12, "R$ 2.048", "Dia doze. Dois mil e quarenta e oito reais. A bicicleta dos sonhos custava menos que isso.", "loja", [P("nico", 300, { pose: "pensa", s: .7 })], { dest: ["bicicleta"] }),
  t("Ele passou na frente da loja e ficou parado, de olho na bicicleta, por dez minutos inteiros.", "loja", [P("nico", 540, { pose: "triste", luz: true })], { dest: ["dez minutos"] }),
  t("Foi a coisa mais difícil que ele já fez. E ele foi embora de mãos vazias.", "rua", [P("nico", 540, { pose: "cruzado", luz: true })], { dest: ["difícil"] }),
  dia(13, "R$ 4.096", "Dia treze. Quatro mil e noventa e seis reais. O pote virou um cofre.", "banco", [P("nico", 300, { pose: "feliz", s: .7 })], { dest: ["cofre"] }),
  dia(14, "R$ 8.192", "Dia catorze. Oito mil, cento e noventa e dois reais. O Nico mal dormia, com medo de alguém mexer.", "quarto", [P("nico", 300, { pose: "triste", s: .7 })], { dest: ["medo"] }),
  t("Foi quando, naquela noite, a geladeira da casa queimou com um estalo.", "cozinha", [P("mae", 540, { pose: "triste", luz: true })], { dest: ["geladeira"], sons: s("neg", 0.3) }),
  t("A comida estragou. E a mãe contou o dinheiro que tinha: não dava pra comprar outra.", "cozinha", [P("mae", 400, { pose: "triste" }), pl(300, "GELADEIRA NOVA", "R$ 2.400", "verm", 80)], { dest: ["comida"], sons: s("cash", 0.4) }),
  t("O pai suspirou: a gente se vira com gelo, até o mês que vem.", "sala", [P("pai", 540, { pose: "triste", luz: true })], { dest: ["gelo"] }),
  t("O Nico escutou da porta. E o coração dele acelerou.", "quarto", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["coração"] }),
  t("Se ele tirasse dois mil e quatrocentos do pote, a regra dizia que tudo voltava a um real.", "banco", [pl(300, "SE TIRAR", "R$ 1", "verm", 100)], { dest: ["voltava"], sons: s("neg", 0.5) }),
  t("Oito mil reais, jogados fora por causa de uma geladeira.", "banco", [P("nico", 540, { pose: "triste", luz: true })], { dest: ["geladeira"] }),
  t("Ele passou a noite acordado. Ouvindo a família conversar baixinho, no escuro.", "quarto", [P("nico", 540, { pose: "triste", luz: true, apagado: false })], { dest: ["noite"] }),
  t("Perto do amanhecer, o Nico saiu do quarto e foi procurar a pessoa mais velha da cidade.", "rua", [P("vo", 540, { luz: true })], { dest: ["mais velha"] }),
  t("A vó Dora tinha sido a primeira pessoa a receber um real e esperar. Há mais de cinquenta anos.", "sala", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["cinquenta"] }),
  t("O Nico contou o problema. E ela deu risada, mansinha.", "sala", [P("vo", 400), P("nico", 760, { pose: "pensa", s: .8 })], { dest: ["risada"] }),
  t("Ela disse: a regra nunca foi sobre não gastar. Foi sobre saber o que é emergência.", "sala", [P("vo", 540, { pose: "aponta", luz: true })], { dest: ["emergência"], sons: s("shine", 0.5) }),
  t("Geladeira quebrada é emergência. Tênis bonito, sorvete e vitrine não são.", "sala", [pl(300, "EMERGÊNCIA", "GELADEIRA", "ouro", 70)], { dest: ["emergência"] }),
  t("E ainda tem mais: só o dinheiro que sai deixa de dobrar. O resto continua dobrando.", "sala", [P("vo", 540, { pose: "aponta", luz: true })], { dest: ["resto"], sons: s("pop3", 0.4) }),
  t("O Nico quase não acreditou. Ele tinha sofrido por uma regra que entendia pela metade.", "rua", [P("nico", 540, { pose: "surpreso", luz: true })], { dest: ["metade"] }),
  t("Voltou correndo pra casa, abriu o cofre e tirou dois mil e quatrocentos reais.", "banco", [pl(300, "SAIU", "R$ 2.400", "verm", 90)], { dest: ["tirou"], sons: s("cash", 0.3) }),
  t("Os outros cinco mil e setecentos ficaram lá. Parados. E na manhã seguinte, dobraram.", "banco", [pl(300, "FICOU", "R$ 5.792", "ouro", 80)], { dest: ["dobraram"], sons: s("coin", 0.4) }),
  t("A mãe chorou quando viu a geladeira nova chegando na porta. E o pai abraçou o Nico bem forte.", "cozinha", [P("mae", 400, { pose: "feliz", luz: true }), P("nico", 760, { pose: "comemora", s: .8 })], { dest: ["geladeira"], sons: s("shine") }),
  dia(15, "R$ 11.584", "Dia quinze. Onze mil e quinhentos e oitenta e quatro reais. O dinheiro continuava dobrando.", "banco", [P("nico", 300, { pose: "comemora", s: .7 })], { dest: ["dobrando"] }),
  dia(16, "R$ 23.168", "Dia dezesseis. Vinte e três mil reais. O Nico agora separava uma parte pro dia ruim.", "cozinha", [P("pote", 780, { de: 0.1, ate: 0.8, rotulo: "DIA RUIM", s: .8 })], { dest: ["separava"] }),
  t("Um pote só pra emergências. Outro, pra deixar dobrando. E nada pra gastar à toa.", "cozinha", [P("pote", 360, { de: 0.1, ate: 0.8, rotulo: "EMERGÊNCIA", s: .8 }), P("pote", 760, { de: 0.1, ate: 0.8, ouro: true, rotulo: "DOBRANDO", s: .8 })], { dest: ["emergências"], sons: s("coin", 0.3) }),
  dia(17, "R$ 46.336", "Dia dezessete. Quarenta e seis mil reais. A cidade começou a olhar o Nico com respeito.", "rua", [P("nico", 300, { pose: "aponta", luz: true, s: .8 })], { dest: ["respeito"] }),
  dia(18, "R$ 92.672", "Dia dezoito. Noventa e dois mil reais. E a vontade de gastar ficou ainda maior.", "loja", [P("nico", 300, { pose: "pensa", s: .7 })], { dest: ["vontade"] }),
  t("Porque quanto mais o dinheiro cresce, mais caro fica o arrependimento.", "loja", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["arrependimento"] }),
  dia(19, "R$ 185 mil", "Dia dezenove. Cento e oitenta e cinco mil reais. O Lucas voltou pedindo desculpa.", "escola", [P("lucas", 780, { pose: "triste", s: .8 })], { dest: ["desculpa"] }),
  t("O Nico perdoou. E não emprestou. Ele deu o conselho que a vó Dora tinha dado.", "escola", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["conselho"] }),
  dia(20, "R$ 370 mil", "Dia vinte. Trezentos e setenta mil reais. Bem mais do que uma casa simples naquela rua.", "rua", [P("nico", 300, { pose: "surpreso", s: .7 })], { dest: ["casa"] }),
  dia(21, "R$ 740 mil", "Dia vinte e um. Setecentos e quarenta mil reais. Já dava pra viver de renda, só com o que dobrava.", "banco", [P("nico", 300, { pose: "feliz", s: .7 })], { dest: ["renda"] }),
  dia(22, "R$ 1,4 mi", "Dia vinte e dois. Um milhão e quatrocentos mil. E aqui o Nico percebeu uma coisa estranha.", "banco", [P("nico", 300, { pose: "pensa", s: .7 })], { dest: ["estranha"] }),
  t("Quanto mais ele tinha, menos precisava. Toda a pressa tinha ido embora.", "rua", [P("nico", 540, { pose: "feliz", luz: true })], { dest: ["pressa"] }),
  t("O difícil nunca foi o dinheiro dobrar. O difícil foi esperar o primeiro mês inteiro.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["esperar"], sons: s("shine", 0.4) }),
  t("Agora eu te conto o que ninguém te conta: na vida real, o dinheiro não dobra todo dia.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["vida real"], sons: s("pop") }),
  t("Num investimento seguro, cem reais por mês rendendo um por cento ao mês viram bem mais ao longo de dez anos.", "banco", [pl(300, "R$ 100/MÊS", "10 ANOS", "ouro", 80)], { dest: ["cem reais"] }),
  t("Doze mil reais guardados viram uns vinte e três mil. Quase o dobro, sem você fazer nada além de esperar.", "banco", [pl(300, "GUARDOU R$ 12 MIL", "R$ 23 MIL", "ouro", 76)], { dest: ["esperar"], sons: s("coin", 0.4) }),
  t("Valores ilustrativos, não é recomendação. A conta real depende de cada investimento.", "banco", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["ilustrativos"] }),
  t("A regra é a mesma da cidade do Nico: começa cedo, não mexe à toa, e separa um pote pra emergência.", "cozinha", [P("pote", 360, { de: 0.1, ate: 0.8, rotulo: "EMERGÊNCIA", s: .8 }), P("pote", 760, { de: 0.1, ate: 0.8, ouro: true, rotulo: "CRESCENDO", s: .8 })], { dest: ["cedo"] }),
  t("E você? Se o seu dinheiro dobrasse todo dia, você aguentava esperar até o dia vinte?", "rua", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["aguentava"] }),
  t("Comenta aqui embaixo em que dia você ia gastar. E segue o canal pro próximo E se.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["Comenta"], sons: s("pop3", 0.4) }),
];

const ins = (a, k, xs) => { const i = a.findIndex((x) => x.fala.startsWith(k)); if (i < 0) throw new Error("âncora " + k); a.splice(i + 1, 0, ...xs); };
ins(longo, "Na minha cidade, o dinheiro que fica", [
  t("Quem inventou essa regra foi um padeiro, há muito tempo, que cansou de ver o povo gastar tudo no mesmo dia.", "rua", [P("pai", 540, { camisa: "#3a3d46" })], { dest: ["padeiro"] }),
  t("Ele falou: quem aprender a esperar um dia, aprende a esperar a vida inteira.", "rua", [P("vo", 540, { luz: true })], { dest: ["esperar"] }),
  t("E ninguém acreditou. Mas todo mundo testou. E a regra pegou.", "rua", [P("tia", 300), P("lucas", 780, { pose: "feliz" })], { dest: ["pegou"] }),
]);
ins(longo, "Dia dois. Dois reais", [
  t("Na escola, a professora fez uma aposta com a turma: quem chegasse ao dia dez sem gastar ganhava um caderno novo.", "escola", [P("tia", 540, { pose: "aponta" })], { dest: ["aposta"] }),
  t("Só o Nico e uma menina chamada Bia toparam. O resto riu e foi comprar figurinha.", "escola", [P("nico", 360, { pose: "feliz", s: .8 }), P("lucas", 760, { pose: "feliz", s: .8 })], { dest: ["Bia"] }),
]);
ins(longo, "Dia cinco. Dezesseis reais", [
  t("Naquele dia, o Nico passou na padaria e sentiu o cheiro de pão quente. A barriga roncou alto.", "loja", [P("nico", 540, { pose: "triste", luz: true })], { dest: ["roncou"] }),
  t("A moça do caixa perguntou: vai querer? E o Nico respondeu: hoje não, mas amanhã eu volto com mais.", "loja", [P("tia", 300), P("nico", 760, { pose: "cruzado", s: .8 })], { dest: ["amanhã"] }),
  t("Ela achou graça. Mas guardou o pãozinho mais bonito pra ele.", "loja", [P("tia", 540, { pose: "feliz" })], { dest: ["guardou"] }),
]);
ins(longo, "Ele disse não. O Lucas", [
  t("Naquela mesma tarde, apareceu um moço de terno, com um papel brilhante na mão.", "rua", [P("pai", 540, { camisa: "#1d1f26", pose: "aponta" })], { dest: ["terno"] }),
  t("Ele prometeu: me dá o seu dinheiro que eu faço ele triplicar em três dias. Sem risco nenhum.", "rua", [pl(300, "PROMESSA", "x3 EM 3 DIAS", "verm", 70)], { dest: ["triplicar"], sons: s("pop3", 0.3) }),
  t("O Nico fez a conta: o dinheiro dele já dobrava sozinho. Triplicar em três dias, com risco zero, era bom demais.", "rua", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["bom demais"] }),
  t("Quando uma promessa é maior que a regra da cidade, o problema não é a regra. É a promessa.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["promessa"], sons: s("shine", 0.3) }),
  t("Ele recusou. E dois dias depois, o moço de terno sumiu da cidade, com o dinheiro de metade da rua.", "rua", [P("lucas", 540, { pose: "triste" })], { dest: ["sumiu"], sons: s("neg", 0.4) }),
]);
ins(longo, "Dia doze. Dois mil", [
  t("A Bia, que também tinha esperado, apareceu na casa dele com um pote de doce e uma pergunta: como você aguenta?", "sala", [P("nico", 360, { pose: "feliz", s: .8 }), P("tia", 760, { pose: "feliz", s: .8 })], { dest: ["aguenta"] }),
  t("O Nico pensou um pouco. E respondeu: eu olho o pote e lembro que cada dia vale o dobro do anterior.", "sala", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["dobro"] }),
  t("Gastar hoje é comprar uma coisa pequena e perder a grande. Todo mundo sabe, mas ninguém sente.", "sala", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["sente"] }),
]);
ins(longo, "Dia dezoito. Noventa", [
  t("Nessa altura, os jornais da cidade já falavam dele. Menino de doze anos que dobra o dinheiro todo dia.", "rua", [P("nico", 300, { pose: "surpreso", s: .8 })], { dest: ["jornais"] }),
  t("Uma empresa apareceu e ofereceu um emprego pra ele, com salário de seis mil por mês.", "banco", [pl(300, "SALÁRIO", "R$ 6.000", "ouro", 80)], { dest: ["emprego"], sons: s("cash", 0.3) }),
  t("O Nico rejeitou. Disse que o pote dele pagava mais, enquanto ninguém mexesse.", "banco", [P("nico", 540, { pose: "cruzado", luz: true })], { dest: ["rejeitou"] }),
  t("Só que a mãe puxou a orelha: um pote não paga o aluguel de ninguém, meu filho. E se a regra mudar?", "cozinha", [P("mae", 540, { pose: "aponta", luz: true })], { dest: ["regra"] }),
  t("Foi a primeira vez que o Nico entendeu: nenhum dinheiro substitui o trabalho, o estudo e o plano B.", "cozinha", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["plano B"], sons: s("shine", 0.4) }),
]);
ins(longo, "Dia vinte e um.", [
  t("Na noite do vigésimo primeiro dia, o Nico sentou na calçada com a Bia e ficou olhando a rua vazia.", "rua", [P("nico", 400, { pose: "feliz", s: .8 }), P("tia", 760, { pose: "feliz", s: .8 })], { dest: ["calçada"] }),
  t("Ele disse: o difícil não é dobrar. É continuar sendo a mesma pessoa quando o número fica grande.", "rua", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["mesma pessoa"] }),
  t("Quando o dinheiro cresce, muita gente muda o jeito de gastar, de falar e de tratar os amigos.", "rua", [P("lucas", 300, { pose: "triste" }), P("pai", 780)], { dest: ["muda"] }),
  t("Ele decidiu doar uma parte pro asilo da cidade. Só uma parte pequena, que ele nem sentia falta.", "hospital", [pl(300, "DOAÇÃO", "R$ 5.000", "ouro", 80)], { dest: ["doar"], sons: s("coin", 0.3) }),
  t("Mas o mais bonito foi ver o rosto dos velhinhos. Eles esperaram a vida inteira por um pouquinho de atenção.", "hospital", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["atenção"] }),
]);
ins(longo, "Dia sete. Sessenta", [
  t("À noite, ele fez uma lista com tudo que poderia comprar com cada valor. E viu que a lista crescia a cada dia.", "quarto", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["lista"] }),
  t("Com sessenta e quatro reais, ele comprava um tênis usado. Com quinhentos, uma bicicleta. Com dois mil, uma moto velha.", "quarto", [pl(300, "O QUE DÁ PRA COMPRAR", "CRESCE", "ouro", 64)], { dest: ["bicicleta"] }),
  t("A lista sempre melhorava se ele esperasse mais um dia. Era uma competição entre o Nico de hoje e o Nico de amanhã.", "quarto", [P("nico", 400, { pose: "triste", s: .8 }), P("nico", 760, { pose: "comemora", s: .8, apagado: true })], { dest: ["amanhã"] }),
  t("E o Nico de amanhã sempre ganhava. Desde que o de hoje tivesse paciência.", "quarto", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["paciência"], sons: s("shine", 0.4) }),
]);
ins(longo, "Dia onze. Mil", [
  t("Nessa semana, a cidade ganhou um novo costume: todo mundo passou a cumprimentar o Nico com a mão no bolso, como se segurasse um tesouro.", "rua", [P("tia", 260), P("pai", 540), P("lucas", 820)], { dest: ["tesouro"] }),
  t("Mas o Nico estava ficando cansado de ser o centro das atenções. Só queria um dia normal.", "rua", [P("nico", 540, { pose: "triste", luz: true })], { dest: ["cansado"] }),
  t("Foi a vó Dora quem o convidou pra tomar café e contar histórias de quando ela era criança.", "sala", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["café"] }),
]);
ins(longo, "A mãe chorou quando viu", [
  t("Depois que a geladeira chegou, a família fez um jantar de comemoração. Arroz, feijão, ovo frito e bolo de cenoura.", "cozinha", [P("pai", 260), P("mae", 540, { pose: "feliz" }), P("nico", 820, { pose: "comemora", s: .8 })], { dest: ["jantar"] }),
  t("Foi o jantar mais simples e mais gostoso da vida do Nico. E ele nem tinha gastado quase nada.", "cozinha", [P("nico", 540, { pose: "feliz", luz: true })], { dest: ["simples"] }),
  t("A mãe disse, baixinho: obrigada por ter esperado, filho. E obrigada por saber a hora de tirar.", "cozinha", [P("mae", 540, { pose: "feliz", luz: true })], { dest: ["obrigada"] }),
]);
ins(longo, "Dia vinte e dois.", [
  t("No dia vinte e três, o pote dobrou de novo. Quase três milhões. E o Nico olhou pro número e não sentiu nada.", "banco", [pl(300, "DIA 23", "R$ 2,9 mi", "ouro", 80)], { dest: ["nada"] }),
  t("Foi estranho. Ele esperou tanto por aquilo, e quando chegou, parecia um número qualquer.", "banco", [P("nico", 540, { pose: "pensa", luz: true })], { dest: ["número"] }),
  t("Porque o que ele ganhou de verdade não estava no pote. Estava na paciência, no plano e nas pessoas.", "banco", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["paciência"], sons: s("shine", 0.5) }),
]);
const short1 = [
  t("Na minha cidade, o dinheiro dobra todo dia. Mas só se você não encostar nele.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { texto: { pre: "Na minha cidade…" }, dest: ["dobra"], sons: s("pop") }),
  t("Dia um, um real. Dia dois, dois reais.", "quarto", [pl(300, "DIA 2", "R$ 2")], { dest: ["dois"], sons: s("coin") }),
  t("Todo mundo gasta no primeiro dia. Em bala, chiclete, figurinha.", "loja", [P("lucas", 540, { pose: "feliz" })], { dest: ["gasta"] }),
  t("Eu decidi esperar. O Lucas riu da minha cara.", "escola", [P("nico", 400, { pose: "cruzado", s: .8 }), P("lucas", 760, { pose: "feliz", s: .8 })], { dest: ["esperar"] }),
  t("Dia cinco, dezesseis reais. Dia sete, sessenta e quatro.", "loja", [pl(300, "DIA 7", "R$ 64")], { dest: ["sessenta"], sons: s("coin") }),
  t("Quando bati cinco mil, as pessoas faziam fila na minha porta pedindo emprestado.", "rua", [P("tia", 260), P("pai", 540), P("lucas", 820)], { dest: ["fila"], sons: s("sw") }),
  t("Mas se eu tirasse um único centavo, o monte voltava pra um real.", "banco", [pl(300, "MEXEU", "R$ 1", "verm", 100)], { dest: ["centavo"], sons: s("neg", 0.3) }),
  t("Tentação é o preço de esperar. Só que no dia catorze, a minha geladeira queimou.", "cozinha", [P("mae", 540, { pose: "triste", luz: true })], { dest: ["geladeira"], sons: s("neg", 0.3) }),
  t("O vídeo completo está no canal: e se o seu dinheiro dobrasse todo dia?", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["canal"], sons: s("pop3", 0.3) }),
];
const short2 = [
  t("Na minha cidade, no dia catorze, a minha geladeira queimou.", "cozinha", [P("mae", 540, { pose: "triste", luz: true })], { texto: { pre: "Na minha cidade…" }, dest: ["geladeira"], sons: s("neg", 0.3) }),
  t("Eu tinha oito mil reais no cofre. Mas dobrando todo dia, sem poder encostar.", "banco", [pl(300, "NO COFRE", "R$ 8.192", "ouro", 80)], { dest: ["oito mil"], sons: s("coin") }),
  t("Se eu tirasse um centavo, o monte voltava pra um real.", "banco", [pl(300, "SE TIRAR", "R$ 1", "verm", 100)], { dest: ["centavo"], sons: s("neg", 0.3) }),
  t("Passei a noite em claro, ouvindo meus pais conversarem baixinho.", "quarto", [P("nico", 540, { pose: "triste", luz: true })], { dest: ["noite"] }),
  t("De manhã, fui perguntar pra pessoa mais velha da cidade.", "rua", [P("vo", 540, { luz: true })], { dest: ["mais velha"] }),
  t("Ela falou: a regra nunca foi sobre não gastar. É sobre saber o que é emergência.", "sala", [P("vo", 540, { pose: "aponta", luz: true })], { dest: ["emergência"], sons: s("shine", 0.5) }),
  t("Geladeira quebrada é emergência. Tênis de vitrine, não.", "sala", [pl(300, "EMERGÊNCIA", "GELADEIRA", "ouro", 70)], { dest: ["Geladeira"] }),
  t("Tirei só o que precisava. O resto continuou dobrando.", "banco", [pl(300, "FICOU", "R$ 5.792", "ouro", 80)], { dest: ["resto"], sons: s("coin", 0.4) }),
  t("E nunca mais fiquei sem um pote pro dia ruim. Valores ilustrativos.", "cozinha", [P("pote", 540, { de: 0.1, ate: 0.8, ouro: true, rotulo: "DIA RUIM" })], { dest: ["pote"] }),
  t("O vídeo completo está no canal. Lá eu conto até onde esse dinheiro chegou.", "rua", [P("nico", 540, { pose: "aponta", luz: true })], { dest: ["canal"], sons: s("pop3", 0.3) }),
];
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const tx = (titulo, desc, extraTags = []) => ({ shorts_titulo: titulo + " 💸 #shorts", youtube_titulo: titulo, tiktok: titulo + " 💸 #naminhacidade #educacaofinanceira #dinheiro #juroscompostos", descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\nO vídeo completo está no canal: E se o seu dinheiro DOBRASSE todo dia?", tags: ["na minha cidade", "educação financeira", "grana com nico", "juros compostos", "e se", ...extraTags] });
const items = [
  ["nico/2026-12-02-dinheiro-dobra-longo", { ...base, titulo: "E se o seu dinheiro DOBRASSE todo dia?", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, trechos: longo,
    thumb: { selo: "NA CIDADE DO NICO", linhas: ["DINHEIRO", "*DOBRANDO*", "TODO DIA"], palco: [P("nico", 420, { pose: "surpreso", luz: true }), P("placa", 840, { y: 360, rotulo: "DIA 20", valor: "R$ 370 MIL", cor: "ouro", w: 520, h: 190, tam: 70 })] },
    textos: { youtube_titulo: "E se o seu dinheiro DOBRASSE todo dia?", descricao: "Na cidade do Nico, o dinheiro que fica parado dobra todo dia. Mas se você tirar um centavo, o monte volta pra um real. O Nico aguentou a tentação, a fila de pedintes e até uma geladeira queimada.\n\nValores ilustrativos, não é recomendação financeira.\n\nComenta: em que dia você ia gastar?", tags: ["e se", "e se você", "dinheiro dobrando", "educação financeira", "juros compostos", "grana com nico", "na minha cidade", "reserva de emergência"] } }, { longo: "2026-12-02T20:00:00-03:00" }],
  ["nico/2026-12-02-dinheiro-dobra-curto1", { ...base, titulo: "Na minha cidade, o dinheiro dobra todo dia", velocidade: 1.18, formatos: ["9x16"], trechos: short1, textos: tx("Na minha cidade, o dinheiro dobra todo dia", "Na minha cidade, o dinheiro dobra todo dia, mas só se você não encostar nele.") }, { shorts: "2026-12-02T07:30:00-03:00" }],
  ["nico/2026-12-02-dinheiro-dobra-curto2", { ...base, titulo: "Na minha cidade, a geladeira queimou no dia 14", velocidade: 1.18, formatos: ["9x16"], trechos: short2, textos: tx("Na minha cidade, a geladeira queimou e o cofre dobrava", "O que fazer com o dinheiro que dobra quando acontece uma emergência?") }, { shorts: "2026-12-02T13:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
