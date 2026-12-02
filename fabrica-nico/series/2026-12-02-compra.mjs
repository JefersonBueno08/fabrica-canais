// Grana com Nico (02/12/2026): "E se tudo ficasse mais CARO a cada compra sua?" — 1 longo 16:9 + 2 shorts 9x16.
// Valores ilustrativos. Regra: cada compra sobe 10% o preço de tudo pra você (1,1^n); um dia sem comprar nada derruba um degrau.
// Fatores: n=3 1,33 | 5 1,61 | 8 2,14 | 10 2,59 | 12 3,14 | 15 4,18 | 18 5,56 | 20 6,73 | 25 10,83.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const t = (fala, fundo, palco, o = {}) => ({ fala, cena: { fundo, palco, ...(o.texto ? { texto: o.texto } : {}) }, ...(o.sons ? { sons: o.sons } : {}), ...(o.dest ? { destaques: o.dest } : {}) });
const pl = (y, rotulo, valor, cor = "ouro", tam = 90) => P("placa", 540, { y, rotulo, valor, cor, w: 520, h: 170, tam });
const N = (pose = "pensa", x = 540, o = {}) => P("nico", x, { pose, luz: true, ...o });
// d(dia, fator, fala, fundo, extra, opções)
const d = (n, fator, fala, fundo, extra = [], o = {}) => t(fala, fundo, [pl(300, "DIA " + n, "PREÇO x" + fator, o.cor || "ouro", 70), ...extra], { sons: s("coin", 0.3), dest: o.dest });

const longo = [
  t("No décimo quinto dia, o Nico precisou comprar um remédio. E o preço era quatro vezes o normal.", "hospital", [N("triste")], { dest: ["remédio"], sons: s("neg", 0.8) }),
  t("E se tudo ficasse mais caro a cada compra sua?", "rua", [pl(300, "A CADA COMPRA", "+10%", "verm", 100)], { texto: { pre: "E se…" }, dest: ["caro"], sons: s("pop") }),
  t("Parece só uma pegadinha de loja. Mas o Nico vai aprender que ela pode virar uma bola de neve.", "rua", [N("pensa")], { dest: ["bola de neve"] }),
  t("Se você ficar até o fim, vai entender por que compra por impulso é a conta que mais cresce.", "rua", [N("aponta")], { dest: ["impulso"], sons: s("shine", 0.4) }),
  t("Na minha cidade, existe uma regra que todo mundo conhece e ninguém comenta.", "rua", [P("tia", 300), P("pai", 780)], { dest: ["regra"] }),
  t("Cada vez que você compra alguma coisa, o preço de tudo sobe dez por cento. Só pra você.", "loja", [N("aponta")], { dest: ["dez por cento"], sons: s("pop3") }),
  t("O vizinho paga um preço, você paga outro. Cada um com a sua conta, escrita na testa.", "loja", [pl(300, "SÓ PRA VOCÊ", "+10%", "verm", 100)], { dest: ["sua conta"] }),
  t("E tem um detalhe. Esse aumento nunca desce sozinho.", "banco", [N("cruzado")], { dest: ["nunca desce"], sons: s("neg", 0.3) }),
  t("Pra baixar um degrau, você precisa passar um dia inteiro sem comprar nada. Nem um chiclete.", "rua", [N("aponta")], { dest: ["sem comprar"] }),
  t("As crianças aprendem isso na escola, junto com a tabuada.", "escola", [P("lucas", 300, { pose: "feliz" }), N("pensa", 780)], { dest: ["tabuada"] }),
  t("Mas a regra só pesa de verdade quando você tem pressa. E o Nico tinha muita.", "rua", [N("surpreso")], { dest: ["pressa"] }),
  t("Tudo começou numa segunda-feira, dia de mesada.", "cozinha", [P("mae", 300), N("feliz", 780)], { dest: ["mesada"] }),
  t("A mãe entregou cinquenta reais e falou: é pro mês inteiro, filho. Pensa com calma.", "cozinha", [P("mae", 540, { pose: "aponta", luz: true })], { dest: ["calma"], sons: s("cash") }),
  t("O Nico guardou o dinheiro no bolso e saiu pra rua cantando.", "rua", [N("feliz")], { dest: ["cantando"] }),
  t("Na primeira esquina, uma barraca de figurinhas. Um pacote por cinco reais.", "loja", [pl(300, "FIGURINHAS", "R$ 5", "ouro", 80)], { dest: ["figurinhas"], sons: s("coin") }),
  t("Ele comprou dois pacotes. Rasgou, abriu, trocou com um colega. Sentiu aquele friozinho bom.", "loja", [N("comemora")], { dest: ["friozinho"], sons: s("pop") }),
  t("Mais adiante, um picolé de limão. Quatro reais. E o calor estava forte.", "rua", [pl(300, "PICOLÉ", "R$ 4", "ouro", 80)], { dest: ["picolé"], sons: s("coin") }),
  t("Três compras no primeiro dia. O Nico nem percebeu que a conta já tinha começado.", "rua", [N("feliz")], { dest: ["três"] }),
  d(1, "1,3", "Dia um. Três compras. O preço de tudo já estava um pouquinho mais caro.", "rua", [N("pensa", 780, { s: 0.8 })], { dest: ["Dia"] }),
  t("De noite, ele passou na padaria. O pão que custava um real saiu por um e trinta e três.", "loja", [pl(300, "PÃO", "R$ 1,33", "verm", 80)], { dest: ["trinta e três"], sons: s("neg", 0.3) }),
  t("Foi pouco. Ele deu de ombros e pagou. E esse foi o primeiro erro do Nico.", "loja", [N("cruzado")], { dest: ["erro"] }),
  t("Cada compra pequena é um degrau. E ele acabava de subir o quarto.", "loja", [N("surpreso")], { dest: ["degrau"], sons: s("pop3", 0.3) }),
  d(2, "1,6", "Dia dois. Mais duas compras. O gibi e uma bala de goma. O preço subiu de novo.", "escola", [N("feliz", 780, { s: 0.8 })], { dest: ["gibi"] }),
  t("O gibi, que custava doze, saiu por quase vinte. Ele não percebeu a diferença. Só queria ler.", "loja", [pl(300, "GIBI", "R$ 19", "verm", 80)], { dest: ["doze"], sons: s("neg", 0.3) }),
  t("O Lucas viu o gibi e riu: esse eu comprei faz tempo, por menos da metade.", "escola", [P("lucas", 540, { pose: "feliz", luz: true })], { dest: ["metade"] }),
  t("O Nico respondeu: eu pago mais porque comprei mais. E não ligou.", "escola", [N("cruzado")], { dest: ["comprei"] }),
  d(3, "2,1", "Dia três. Um lanche na cantina, uma caneta nova e um chaveiro de moeda. O preço dobrou.", "escola", [N("pensa", 780, { s: 0.8 })], { dest: ["dobrou"], cor: "verm" }),
  t("A cantina cobrou doze reais por um lanche que valia seis. O Nico pagou sem reclamar.", "escola", [pl(300, "LANCHE", "R$ 12", "verm", 80)], { dest: ["seis"], sons: s("neg", 0.3) }),
  t("Quando a mesada chegou na metade, ele percebeu que ainda era quarta-feira.", "banco", [pl(300, "SOBROU", "R$ 21", "ouro", 80)], { dest: ["metade"], sons: s("neg", 0.3) }),
  t("Foi a primeira vez que ele sentiu medo do próprio bolso.", "rua", [N("triste")], { dest: ["medo"] }),
  t("Em casa, ele quis contar pro pai. Mas o pai estava de cara amarrada, olhando a conta de luz.", "sala", [P("pai", 540, { pose: "triste", luz: true })], { dest: ["conta de luz"] }),
  t("Na casa dele, ninguém tinha muito. Todo mundo contava as moedas duas vezes antes de gastar.", "cozinha", [P("mae", 300), P("pai", 780)], { dest: ["duas vezes"] }),
  t("Menos o Nico. Ele só contava depois.", "quarto", [N("cruzado")], { dest: ["depois"] }),
  d(4, "2,6", "Dia quatro. Seis compras no mesmo dia: um jogo, um refrigerante, bala, um boné, um copo e uma ficha de fliperama.", "loja", [N("surpreso", 780, { s: 0.8 })], { dest: ["seis"], cor: "verm" }),
  t("Ele não estava com fome nem com sede. Mas a vitrine falava mais alto que a razão.", "loja", [N("surpreso")], { dest: ["vitrine"] }),
  t("O refrigerante saiu por onze reais. O boné, por quarenta. O Nico desistiu do boné na boca do caixa.", "loja", [pl(300, "BONÉ", "R$ 40", "verm", 80)], { dest: ["quarenta"], sons: s("neg", 0.3) }),
  t("Ficou com o refrigerante na mão e a sensação de ter feito um bom negócio.", "rua", [N("pensa")], { dest: ["negócio"] }),
  t("Mas quando a gente compra pra sentir algo, o preço de sentir é sempre maior do que o da coisa.", "rua", [N("aponta")], { dest: ["sentir"], sons: s("shine", 0.4) }),
  d(5, "3,2", "Dia cinco. Doze compras desde o começo. O preço de tudo já estava três vezes mais caro.", "rua", [N("triste", 780, { s: 0.8 })], { dest: ["três vezes"], cor: "verm" }),
  t("O pão custava três reais e vinte. O leite, quase vinte. A passagem de ônibus, mais de dez.", "loja", [pl(300, "PÃO", "R$ 3,20", "verm", 80)], { dest: ["passagem"], sons: s("neg", 0.3) }),
  t("Ele pagou a passagem do ônibus com a última nota de dez. E voltou pra casa a pé, chutando pedra.", "rua", [N("triste")], { dest: ["pé"] }),
  t("No caminho, passou pela casa do Lucas e viu o menino jogando bola no quintal, todo feliz.", "rua", [P("lucas", 540, { pose: "feliz", luz: true })], { dest: ["bola"] }),
  t("O Lucas gritou: Nico, vem jogar! A bola é grátis!", "rua", [P("lucas", 540, { pose: "comemora", luz: true })], { dest: ["grátis"], sons: s("pop3") }),
  t("O Nico entrou e jogou duas horas sem gastar um centavo. Foi a melhor tarde da semana.", "rua", [N("comemora")], { dest: ["melhor"] }),
  t("E ele fez uma conta rápida: naquela tarde, o preço de tudo não subiu nada.", "rua", [N("surpreso")], { dest: ["não subiu"], sons: s("shine", 0.4) }),
  t("Mas na manhã seguinte, o instinto ganhou. Ele passou na barraca de novo e comprou outro pacote.", "loja", [N("triste")], { dest: ["instinto"], sons: s("neg", 0.3) }),
  d(6, "3,5", "Dia seis. O Nico quebrou o seu próprio recorde. Dezoito compras no total.", "banco", [N("cruzado", 780, { s: 0.8 })], { dest: ["recorde"], cor: "verm" }),
  t("Foi quando o Lucas apareceu com um sorriso diferente. Estava rindo da pressa do Nico.", "escola", [P("lucas", 540, { pose: "aponta", luz: true })], { dest: ["pressa"] }),
  t("Ele falou: meu avô me ensinou a esperar três dias antes de comprar qualquer coisa.", "escola", [P("lucas", 540, { pose: "aponta", luz: true })], { dest: ["três dias"], sons: s("shine", 0.4) }),
  t("Se depois de três dias eu ainda quiser, eu compro. Se esquecer, é porque não precisava.", "escola", [P("lucas", 540, { pose: "feliz", luz: true })], { dest: ["esquecer"] }),
  t("O Nico achou besteira. Naquele dia, ele ainda achava que querer e precisar eram a mesma coisa.", "escola", [N("cruzado")], { dest: ["querer"] }),
  d(7, "4,0", "Dia sete. Vinte e três compras. O preço de tudo estava quatro vezes mais alto.", "loja", [N("triste", 780, { s: 0.8 })], { dest: ["quatro"], cor: "verm" }),
  t("Agora até o pão de queijo da mãe, que ela fazia em casa, saía mais caro, porque ele precisava comprar a farinha.", "cozinha", [P("mae", 540, { pose: "triste", luz: true })], { dest: ["farinha"] }),
  t("A mãe percebeu que o Nico estava com um problema. E sentou no banco da cozinha pra conversar.", "cozinha", [P("mae", 300), N("triste", 780)], { dest: ["conversar"] }),
  t("Ela explicou, devagar: filho, o preço sobe porque você mostra pra cidade que tem pressa.", "cozinha", [P("mae", 540, { pose: "aponta", luz: true })], { dest: ["pressa"] }),
  t("Quem tem pressa paga mais. É assim com o dinheiro, com o tempo e com o amor.", "cozinha", [P("mae", 540, { pose: "aponta", luz: true })], { dest: ["paga mais"], sons: s("shine", 0.4) }),
  t("O Nico baixou a cabeça. Ele sabia que ela estava certa, mas ainda não conseguia parar.", "cozinha", [N("triste")], { dest: ["parar"] }),
  d(8, "4,6", "Dia oito. Três compras de manhã e quatro à tarde. Mais um degrau, e mais outro.", "rua", [N("triste", 780, { s: 0.8 })], { dest: ["degrau"], cor: "verm" }),
  t("Os vizinhos começaram a evitar o Nico na rua. Ninguém queria vender nada pra ele.", "rua", [P("tia", 300, { pose: "cruzado" }), N("triste", 780)], { dest: ["evitar"] }),
  t("Não era maldade. É que a venda, pra um comprador com preço alto, vira um problema.", "loja", [P("tia", 540, { pose: "cruzado", luz: true })], { dest: ["problema"] }),
  t("Se ele pagasse tão caro por algo barato, ia dar briga com os outros fregueses.", "loja", [pl(300, "PRA ELE", "R$ 18", "verm", 80)], { dest: ["briga"], sons: s("neg", 0.3) }),
  d(9, "5,0", "Dia nove. O pão de um real custava cinco. O Nico passou a comer só arroz com ovo.", "cozinha", [N("triste", 780, { s: 0.8 })], { dest: ["arroz"], cor: "verm" }),
  t("Ele ficou dois dias sem comprar nada, pra tentar baixar o preço. Mas teve a ficha do fliperama.", "rua", [N("cruzado")], { dest: ["fliperama"], sons: s("neg", 0.3) }),
  t("Foi só uma ficha. Uma. Mas aquela única compra apagou a vitória de dois dias inteiros.", "rua", [N("triste")], { dest: ["vitória"], sons: s("neg", 0.4) }),
  t("E ele aprendeu o pior pedaço da regra: cair é devagar, subir é rápido.", "rua", [N("aponta")], { dest: ["devagar"], sons: s("shine", 0.4) }),
  d(10, "5,6", "Dia dez. Trinta e uma compras. O Nico tinha doze reais sobrando. E um monte de coisa que nem usava.", "quarto", [N("triste", 780, { s: 0.8 })], { dest: ["sobrando"], cor: "verm" }),
  t("Ele deitou na cama e olhou pro teto. O quarto cheio de coisa dava uma sensação vazia.", "quarto", [N("triste")], { dest: ["vazia"] }),
  t("Um chaveiro, um boné, três gibis, uma bola murcha, duas canetas. Tudo comprado caro, tudo esquecido.", "quarto", [P("pote", 780, { de: 0.1, ate: 0.5, rotulo: "COISAS" })], { dest: ["esquecido"] }),
  t("Foi quando a avó Dora chegou, de repente, trazendo uma panela de sopa.", "cozinha", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["sopa"], sons: s("pop") }),
  t("Ela tinha vindo de longe pra ver se tinha alguém precisando. E achou o Nico, com cara de dois dias sem dormir.", "cozinha", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["longe"] }),
  t("Ele chorou no colo dela. Contou a regra, a pressa, a ficha do fliperama.", "cozinha", [P("vo", 300, { pose: "feliz" }), N("triste", 780)], { dest: ["chorou"] }),
  t("A vó deu um sorriso cansado e respondeu: meu filho, eu já fui pior que você.", "sala", [P("vo", 540, { pose: "aponta", luz: true })], { dest: ["pior"] }),
  t("Quando eu era moça, eu tinha um preço de cem vezes. Eu comprava tudo, o tempo todo.", "sala", [P("vo", 540, { pose: "aponta", luz: true })], { dest: ["cem vezes"] }),
  t("Eu só consegui baixar o preço quando aprendi uma coisa: comprar com a cabeça, não com a vontade.", "sala", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["cabeça"], sons: s("shine", 0.4) }),
  t("Ela ensinou ao Nico um truque simples. Antes de comprar qualquer coisa, escrever num papel e esperar.", "cozinha", [P("vo", 300, { pose: "aponta" }), N("pensa", 780)], { dest: ["papel"] }),
  t("O Nico guardou o papel no bolso. Mas ainda faltava ele aprender o resto sozinho.", "cozinha", [N("pensa")], { dest: ["sozinho"] }),
  d(11, "6,0", "Dia onze. O Nico passou o dia inteiro sem comprar nada. O preço desceu um degrau.", "rua", [N("comemora", 780, { s: 0.8 })], { dest: ["degrau"], cor: "ouro" }),
  t("Foi uma sensação estranha. O preço estava alto, mas ele sentiu que tinha ganhado alguma coisa.", "rua", [N("feliz")], { dest: ["ganhado"], sons: s("shine", 0.4) }),
  d(12, "5,5", "Dia doze. Outro dia sem gastar. Outro degrau. O Nico começou a anotar tudo numa folha de caderno.", "quarto", [N("pensa", 780, { s: 0.8 })], { dest: ["anotar"] }),
  t("Ele escreveu dois cabeçalhos: preciso e quero. E foi colocando cada compra numa coluna.", "quarto", [N("pensa")], { dest: ["preciso"] }),
  t("A coluna do quero era enorme. A do preciso tinha só três itens: comida, caderno e remédio da vó.", "quarto", [pl(300, "PRECISO", "3 ITENS", "ouro", 80)], { dest: ["três itens"], sons: s("coin", 0.3) }),
  t("O pai, passando pelo corredor, viu a folha e não falou nada. Só ficou um tempo parado, com um sorriso orgulhoso.", "sala", [P("pai", 540, { pose: "feliz", luz: true })], { dest: ["orgulhoso"] }),
  d(13, "5,1", "Dia treze. Mais um dia limpo. O Nico estava tão leve que parecia ter perdido um peso da cabeça.", "rua", [N("feliz", 780, { s: 0.8 })], { dest: ["leve"] }),
  t("Ele devolveu o boné que tinha comprado caro. A loja aceitou, mas só devolveu a metade.", "loja", [pl(300, "DEVOLVEU", "R$ 20", "ouro", 80)], { dest: ["metade"], sons: s("cash", 0.3) }),
  t("Foi duro ver o dinheiro encolher. Mas ele entendeu que uma compra errada tem dois preços: o que paga e o que perde.", "loja", [N("pensa")], { dest: ["dois preços"] }),
  t("No fim do dia, a vó Dora o chamou pra tomar sopa. E aconteceu a pior coisa.", "cozinha", [P("vo", 540, { pose: "triste", luz: true })], { dest: ["pior"], sons: s("neg", 0.5) }),
  t("Ela passou mal, de repente. Segurou o peito e escorregou da cadeira.", "cozinha", [P("vo", 540, { pose: "triste", luz: true })], { dest: ["peito"], sons: s("neg", 0.6) }),
  t("O pai pegou a vó no colo, a mãe chamou a vizinha, e o Nico correu atrás, com o coração na boca.", "rua", [P("pai", 300), N("surpreso", 780)], { dest: ["correu"] }),
  t("No hospital da cidade, o médico examinou ela por vinte minutos. E voltou com uma receita na mão.", "hospital", [P("vo", 540, { pose: "triste", luz: true })], { dest: ["receita"] }),
  t("O remédio era caro. Mesmo pra quem tem o preço normal, custava quarenta reais.", "hospital", [pl(300, "REMÉDIO", "R$ 40", "ouro", 80)], { dest: ["quarenta"], sons: s("neg", 0.3) }),
  t("A mãe do Nico estava com preço quase normal, porque nunca gastou à toa. Ela foi à farmácia.", "loja", [P("mae", 540, { pose: "triste", luz: true })], { dest: ["farmácia"] }),
  t("Mas o farmacêutico explicou: pra comprar remédio de uso controlado, o paciente precisa ter o cadastro dele.", "loja", [pl(300, "SÓ PRO PACIENTE", "CADASTRO", "verm", 70)], { dest: ["cadastro"], sons: s("neg", 0.3) }),
  t("Quem comprava era a própria vó. Mas ela estava internada e sem condições. A única pessoa autorizada era o Nico.", "loja", [N("surpreso")], { dest: ["autorizada"], sons: s("neg", 0.4) }),
  t("Porque, na cidade deles, quem cuida da vó da família é o neto que mora com ela. E ele mesmo, por culpa dele, tinha o preço lá em cima.", "banco", [N("triste")], { dest: ["culpa"] }),
  d(15, "4,2", "Dia quinze. O preço do Nico estava em quatro vírgula dois. O remédio saiu por cento e setenta e cinco reais.", "hospital", [N("triste", 780, { s: 0.8 })], { dest: ["cento e setenta"], cor: "verm" }),
  t("Ele tinha vinte e um reais no bolso. E uma vó que dependia dele.", "hospital", [pl(300, "NO BOLSO", "R$ 21", "verm", 80)], { dest: ["vinte e um"], sons: s("neg", 0.5) }),
  t("O Nico olhou pra mãe. Ela tinha só trinta. O pai, quinze. A conta não fechava.", "hospital", [P("mae", 300), P("pai", 780)], { dest: ["conta"], sons: s("neg", 0.4) }),
  t("Ele sentiu o chão sumir. Todas as compras bobas passaram na cabeça dele, uma por uma.", "hospital", [N("triste")], { dest: ["bobas"] }),
  t("A figurinha. O picolé. O gibi. O refrigerante. A ficha do fliperama.", "hospital", [N("triste")], { dest: ["figurinha"] }),
  t("Cada uma parecia pequena. Mas somadas, tinham comido o remédio da vó.", "hospital", [pl(300, "FALTAM", "R$ 154", "verm", 80)], { dest: ["somadas"], sons: s("neg", 0.5) }),
  t("Foi quando o Nico lembrou do conselho da vó: comprar com a cabeça. Ele respirou fundo e fez um plano.", "hospital", [N("pensa")], { dest: ["plano"] }),
  t("Em vez de uma pessoa comprar o remédio inteiro, cada pessoa podia comprar um pedacinho.", "hospital", [N("aponta")], { dest: ["pedacinho"], sons: s("shine", 0.4) }),
  t("Porque cada compra pequena sobe só dez por cento. Mas quem nunca comprou quase nada tem o preço baixo.", "hospital", [N("aponta")], { dest: ["baixo"] }),
  t("A mãe ficou pensando. Tinha o fator dois. O pai, o dois e meio. Era uma conta possível.", "hospital", [P("mae", 300, { pose: "pensa" }), P("pai", 780, { pose: "pensa" })], { dest: ["possível"] }),
  t("O Nico correu até a casa da dona Cida, a vizinha que nunca gastava, e pediu ajuda.", "rua", [P("tia", 540, { pose: "feliz", luz: true })], { dest: ["dona Cida"] }),
  t("Ela pagava as coisas pelo preço normal, um fator de um e dez. Comprou um pedacinho do remédio. E sorriu.", "loja", [P("tia", 540, { pose: "feliz", luz: true })], { dest: ["pedacinho"], sons: s("coin", 0.3) }),
  t("Depois foi o seu Antônio, da padaria. Depois a professora Marta. Depois o pai do Lucas.", "rua", [P("lucas", 300, { pose: "feliz" }), P("pai", 780)], { dest: ["professora"] }),
  t("Cada um comprou um pedacinho com o preço baixo deles. E ninguém sentiu o peso.", "loja", [pl(300, "CADA UM", "R$ 15", "ouro", 80)], { dest: ["peso"], sons: s("coin", 0.4) }),
  t("Em quarenta minutos, a farmácia inteira estava cheia de gente da cidade, entregando dinheiro pelo remédio da dona Dora.", "loja", [P("tia", 300), P("pai", 540), P("lucas", 780, { pose: "feliz" })], { dest: ["quarenta minutos"], sons: s("pop") }),
  t("O Lucas apareceu por último. Veio correndo, ofegante, com um saquinho de moedas.", "loja", [P("lucas", 540, { pose: "comemora", luz: true })], { dest: ["moedas"] }),
  t("Era a mesada dele inteira. Ele disse: eu não preciso de nada. Mas você precisa de um amigo.", "loja", [P("lucas", 540, { pose: "feliz", luz: true })], { dest: ["amigo"], sons: s("shine", 0.5) }),
  t("O Nico abraçou o Lucas tão forte que quase derrubou ele no chão.", "loja", [N("comemora", 300), P("lucas", 780, { pose: "feliz" })], { dest: ["abraçou"] }),
  t("O remédio chegou nas mãos do médico antes do fim da tarde. A vó melhorou na mesma noite.", "hospital", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["melhorou"], sons: s("shine", 0.5) }),
  t("De manhã, ela acordou perguntando se a sopa tinha esfriado. A família inteira riu junto.", "hospital", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["sopa"] }),
  t("A vó pediu pra ficar sozinha com o Nico. E segurou a mão dele com os dedos finos.", "hospital", [P("vo", 300, { pose: "feliz" }), N("pensa", 780)], { dest: ["mão"] }),
  t("Ela disse: viu o que a cidade fez? Ninguém pagou o remédio sozinho. Cada um carregou um pedacinho.", "hospital", [P("vo", 540, { pose: "aponta", luz: true })], { dest: ["pedacinho"] }),
  t("A regra do preço é só um espelho. Ela mostra quem compra com pressa e quem compra com calma.", "hospital", [P("vo", 540, { pose: "aponta", luz: true })], { dest: ["espelho"], sons: s("shine", 0.4) }),
  t("Mas o jeito de sair da conta é o mesmo de sempre: gente que ajuda gente.", "hospital", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["ajuda"] }),
  t("O Nico guardou aquela frase. E pelos próximos dias, passou a viver diferente.", "rua", [N("feliz")], { dest: ["diferente"] }),
  d(16, "3,8", "Dia dezesseis. Nenhuma compra. O preço desceu um degrau. E o Nico nem sentiu falta.", "rua", [N("feliz", 780, { s: 0.8 })], { dest: ["nenhuma"] }),
  d(17, "3,5", "Dia dezessete. Nenhuma compra. Ele passou o dia ajudando o seu Antônio a varrer a padaria.", "loja", [N("comemora", 780, { s: 0.8 })], { dest: ["varrer"] }),
  d(18, "3,2", "Dia dezoito. Nenhuma compra. Ele ganhou quinze reais de gorjeta e guardou no pote.", "quarto", [P("pote", 780, { de: 0.1, ate: 0.3, rotulo: "R$ 15", s: 0.8 })], { dest: ["gorjeta"] }),
  t("O pote foi crescendo. Primeiro, um por cento do que ele ganhava. Depois, cinco. Depois, dez.", "quarto", [P("pote", 540, { de: 0.1, ate: 0.5, ouro: true, rotulo: "RESERVA" })], { dest: ["pote"], sons: s("coin") }),
  t("A mãe olhou aquilo e falou: esse pote é a sua reserva. Ele é pra quando a vida apertar.", "cozinha", [P("mae", 540, { pose: "feliz", luz: true })], { dest: ["reserva"] }),
  t("Reserva é o dinheiro que você guarda pra emergência de verdade, não pra um desejo. Não importa o tamanho.", "cozinha", [P("mae", 540, { pose: "aponta", luz: true })], { dest: ["emergência"], sons: s("shine", 0.4) }),
  t("O Nico entendeu que o preço da cidade só dobrava quando ele não tinha plano.", "cozinha", [N("pensa")], { dest: ["plano"] }),
  t("Com plano e reserva, a emergência pesa menos. E a vontade passa antes de virar compra.", "rua", [N("aponta")], { dest: ["passa"] }),
  d(19, "2,9", "Dia dezenove. Uma compra de verdade: o remédio da vó, na hora certa. O preço subiu só um degrau.", "loja", [N("pensa", 780, { s: 0.8 })], { dest: ["remédio"] }),
  t("Ele pagou sem tremer. Pela primeira vez, o dinheiro saiu por um motivo que valia a pena.", "loja", [N("feliz")], { dest: ["valia"], sons: s("coin", 0.3) }),
  d(20, "2,6", "Dia vinte. Nenhuma compra. Ele aprendeu a esperar três dias antes de qualquer desejo.", "escola", [N("feliz", 780, { s: 0.8 })], { dest: ["três dias"] }),
  t("Na escola, o Lucas perguntou: ainda quer o boné? O Nico pensou um instante e respondeu: nem lembrava dele.", "escola", [P("lucas", 300, { pose: "feliz" }), N("comemora", 780)], { dest: ["lembrava"] }),
  t("Era o teste do papel funcionando. O que não faz falta depois de três dias, não valia a compra.", "escola", [N("aponta")], { dest: ["três dias"] }),
  d(25, "1,8", "Dia vinte e cinco. Cinco dias sem gastar. O preço estava quase normal de novo.", "rua", [N("comemora", 780, { s: 0.8 })], { dest: ["quase normal"], sons: s("shine", 0.4) }),
  t("No fim do mês, o Nico fez as contas. Ele tinha gasto muito mais do que precisava no começo, e muito menos no fim.", "banco", [N("pensa")], { dest: ["gasto"] }),
  t("Mas o que ele tinha conquistado nesses trinta dias não cabia num cofre: hábito, calma e amigos.", "banco", [N("aponta")], { dest: ["hábito"], sons: s("shine", 0.5) }),
  t("Na segunda-feira, a mãe entregou os cinquenta reais da mesada de novo.", "cozinha", [P("mae", 300, { pose: "feliz" }), N("feliz", 780)], { dest: ["mesada"], sons: s("cash") }),
  t("O Nico dividiu o dinheiro em três partes: gastar, guardar e ajudar.", "cozinha", [P("pote", 300, { de: 0.1, ate: 0.4, rotulo: "GASTAR" }), P("pote", 540, { de: 0.1, ate: 0.4, ouro: true, rotulo: "GUARDAR" }), P("pote", 780, { de: 0.1, ate: 0.4, rotulo: "AJUDAR" })], { dest: ["três partes"], sons: s("coin") }),
  t("E a regra da cidade nunca mais foi um problema pra ele. Porque ele aprendeu a conversar com o próprio desejo.", "rua", [N("feliz")], { dest: ["desejo"] }),
  t("Na minha cidade, quem compra com pressa paga o dobro. Mas quem compra junto paga quase nada.", "rua", [N("aponta")], { dest: ["junto"], sons: s("pop3", 0.3) }),
  t("E você? Quantas compras por impulso já te custaram mais do que o preço da etiqueta?", "rua", [N("pensa")], { dest: ["impulso"] }),
  t("Comenta aqui embaixo. E segue o canal pra ver o próximo E se do Nico. Valores ilustrativos, não é recomendação financeira.", "rua", [N("aponta")], { dest: ["Comenta"], sons: s("pop3", 0.3) }),
];

const ins = (a, k, xs) => { const i = a.findIndex((x) => x.fala.startsWith(k)); if (i < 0) throw new Error("âncora " + k); a.splice(i + 1, 0, ...xs); };
ins(longo, "As crianças aprendem", [
  t("O professor de matemática usa a regra pra ensinar juros. Cada compra é um número multiplicado por um e um.", "escola", [pl(300, "CADA COMPRA", "x 1,1", "ouro", 80)], { dest: ["juros"], sons: s("pop") }),
  t("Cinco compras viram um e sessenta. Dez compras viram dois e meio. Vinte, quase sete vezes o preço.", "escola", [pl(300, "20 COMPRAS", "x 6,7", "verm", 80)], { dest: ["vinte"], sons: s("neg", 0.3) }),
  t("É a mesma conta do cartão de crédito, quando a dívida cresce em cima da dívida.", "escola", [N("aponta")], { dest: ["cartão"] }),
]);
ins(longo, "O Nico guardou o dinheiro", [
  t("Ele tinha uma regra pessoal, que nunca contou pra ninguém: o dinheiro é pra sentir alegria agora.", "rua", [N("feliz")], { dest: ["alegria"] }),
  t("Só que a alegria de comprar dura uns dez minutos. A conta dura o mês inteiro.", "rua", [N("pensa")], { dest: ["dez minutos"] }),
]);
ins(longo, "Cada compra pequena", [
  t("Em casa, quando a mãe foi pagar a luz, o Nico viu que o preço dela era diferente do dele.", "sala", [P("mae", 540, { pose: "pensa", luz: true })], { dest: ["luz"] }),
  t("Ela quase nunca comprava nada fora do necessário. O fator dela era um e meio, e tinha ficado ali por anos.", "sala", [pl(300, "FATOR DA MÃE", "x 1,5", "ouro", 70)], { dest: ["um e meio"] }),
  t("Isso significava que, pra mesma coisa, ela pagava menos da metade do que ele pagaria no dia seguinte.", "sala", [P("mae", 540, { pose: "feliz", luz: true })], { dest: ["metade"] }),
]);
ins(longo, "O Lucas viu o gibi", [
  t("O Lucas tinha um fator de um e dez. Quase nunca comprava nada, e quando comprava, era pensado.", "escola", [pl(300, "FATOR DO LUCAS", "x 1,1", "ouro", 70)], { dest: ["pensado"] }),
  t("O Nico olhou o tênis dele, rasgado no dedão. E começou a perceber que dinheiro bonito não aparecia na roupa.", "escola", [N("pensa")], { dest: ["tênis"] }),
]);
ins(longo, "Foi a primeira vez que ele sentiu medo", [
  t("Ele passou na frente da vitrine do mercado e viu um cartaz: promoção, só hoje, leve três, pague dois.", "loja", [pl(300, "PROMOÇÃO", "LEVE 3", "verm", 80)], { dest: ["promoção"], sons: s("pop3", 0.3) }),
  t("Quase caiu. Mas ficou olhando o cartaz e pensando: promoção é pra quem precisava, não pra quem passa.", "loja", [N("pensa")], { dest: ["precisava"] }),
]);
ins(longo, "Cada uma parecia pequena", [
  t("É assim que a gente se perde. Uma compra pequena nunca assusta. Trinta compras pequenas, sim.", "hospital", [N("aponta")], { dest: ["trinta"], sons: s("shine", 0.4) }),
]);
ins(longo, "Ela tinha vindo de longe", [
  t("A vó Dora morava do outro lado da cidade, num sítio simples, com galinha e horta. Trazia pra eles tudo que sobrava.", "cozinha", [P("vo", 540, { pose: "feliz", luz: true })], { dest: ["horta"] }),
]);

const short1 = [
  t("Na minha cidade, cada compra deixa tudo dez por cento mais caro pra você.", "loja", [N("aponta")], { texto: { pre: "Na minha cidade…" }, dest: ["dez por cento"], sons: s("pop") }),
  t("Um picolé. Uma figurinha. Um pão. Só três compras no primeiro dia.", "rua", [pl(300, "DIA 1", "3 COMPRAS", "ouro", 80)], { dest: ["três"], sons: s("coin") }),
  t("No dia seguinte, o pão de um real custava um e trinta e três.", "loja", [pl(300, "PÃO", "R$ 1,33", "verm", 80)], { dest: ["trinta e três"], sons: s("neg", 0.3) }),
  t("Eu dei de ombros. E comprei mais. Um gibi, um boné, um lanche.", "loja", [N("surpreso")], { dest: ["comprei"] }),
  t("No quinto dia, tudo custava três vezes mais.", "loja", [pl(300, "DIA 5", "x 3,2", "verm", 90)], { dest: ["três vezes"], sons: s("neg", 0.3) }),
  t("Pra baixar o preço, só um dia sem comprar nada. Nem um chiclete.", "rua", [N("cruzado")], { dest: ["sem comprar"] }),
  t("No décimo dia, eu tinha doze reais e um quarto cheio de coisa que nem usava.", "quarto", [N("triste")], { dest: ["doze"] }),
  t("No décimo quinto, a minha avó passou mal. E o remédio custou quatro vezes mais pra mim.", "hospital", [P("vo", 540, { pose: "triste", luz: true })], { dest: ["avó"], sons: s("neg", 0.5) }),
  t("O vídeo completo está no canal: e se tudo ficasse mais caro a cada compra sua? Valores ilustrativos.", "rua", [N("aponta")], { dest: ["canal"], sons: s("pop3", 0.3) }),
];
const short2 = [
  t("Na minha cidade, a minha avó passou mal no dia quinze. E eu não tinha como pagar o remédio.", "hospital", [P("vo", 540, { pose: "triste", luz: true })], { texto: { pre: "Na minha cidade…" }, dest: ["quinze"], sons: s("neg", 0.4) }),
  t("O remédio custava quarenta reais. Pra mim, saiu por cento e setenta e cinco.", "hospital", [pl(300, "PRA MIM", "R$ 175", "verm", 80)], { dest: ["cento e setenta"], sons: s("neg", 0.3) }),
  t("Eu tinha vinte e um reais no bolso. E uma lista de compras bobas na cabeça.", "hospital", [N("triste")], { dest: ["vinte e um"] }),
  t("A figurinha, o picolé, o gibi, a ficha do fliperama. Cada uma parecia pequena.", "hospital", [N("triste")], { dest: ["pequena"] }),
  t("Foi quando eu lembrei do conselho da vó: compra com a cabeça. E tive uma ideia.", "hospital", [N("pensa")], { dest: ["ideia"], sons: s("shine", 0.4) }),
  t("Em vez de uma pessoa pagar o remédio inteiro, cada vizinho pagou um pedacinho.", "loja", [P("tia", 300), P("pai", 540), P("lucas", 780, { pose: "feliz" })], { dest: ["pedacinho"], sons: s("coin", 0.3) }),
  t("Em quarenta minutos, a cidade inteira estava na fila da farmácia.", "loja", [pl(300, "FILA", "40 MIN", "ouro", 80)], { dest: ["cidade"], sons: s("pop") }),
  t("Quando o Lucas chegou com a mesada dele inteira, eu não consegui falar.", "loja", [P("lucas", 540, { pose: "comemora", luz: true })], { dest: ["mesada"] }),
  t("O vídeo completo está no canal. Lá eu conto como a vó ficou e o que eu aprendi sobre reserva.", "rua", [N("aponta")], { dest: ["canal"], sons: s("pop3", 0.3) }),
];
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const tx = (titulo, desc, extraTags = []) => ({ shorts_titulo: titulo + " 💸 #shorts", youtube_titulo: titulo, tiktok: titulo + " 💸 #naminhacidade #educacaofinanceira #dinheiro #comprasporimpulso", descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\nO vídeo completo está no canal: E se tudo ficasse mais CARO a cada compra sua?", tags: ["na minha cidade", "educação financeira", "grana com nico", "compras por impulso", "e se", ...extraTags] });
const items = [
  ["nico/2026-12-03-compra-mais-cara-longo", { ...base, titulo: "E se tudo ficasse mais CARO a cada compra sua?", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, trechos: longo,
    thumb: { selo: "NA CIDADE DO NICO", linhas: ["TUDO MAIS", "*CARO*", "A CADA COMPRA"], palco: [N("surpreso", 420), P("placa", 840, { y: 360, rotulo: "DIA 15", valor: "PREÇO x4", cor: "verm", w: 520, h: 190, tam: 70 })] },
    textos: { youtube_titulo: "E se tudo ficasse mais CARO a cada compra sua?", descricao: "Na cidade do Nico, cada compra deixa tudo 10% mais caro só pra você. O Nico comprou por impulso, viu o preço virar bola de neve e descobriu o que fazer quando a emergência bate na porta: reserva, plano e ajuda.\n\nValores ilustrativos, não é recomendação financeira.\n\nComenta: qual foi sua compra por impulso mais cara?", tags: ["e se", "e se você", "compras por impulso", "educação financeira", "grana com nico", "reserva de emergência", "na minha cidade", "dinheiro"] } }, { longo: "2026-12-03T20:00:00-03:00" }],
  ["nico/2026-12-03-compra-mais-cara-curto1", { ...base, titulo: "Na minha cidade, cada compra deixa tudo mais caro", velocidade: 1.18, formatos: ["9x16"], trechos: short1, textos: tx("Na minha cidade, cada compra deixa tudo mais caro", "Na minha cidade, cada compra sobe em dez por cento o preço de tudo pra você. E ele só desce com um dia sem comprar.") }, { shorts: "2026-12-03T07:30:00-03:00" }],
  ["nico/2026-12-03-compra-mais-cara-curto2", { ...base, titulo: "Na minha cidade, o remédio da vó custou o quádruplo", velocidade: 1.18, formatos: ["9x16"], trechos: short2, textos: tx("Na minha cidade, o remédio da vó custou o quádruplo", "Quando o preço sobe a cada compra, uma emergência pode virar uma conta impossível. A solução veio da cidade inteira.") }, { shorts: "2026-12-03T13:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const dd = path.join(R, "fila", rel); fs.mkdirSync(dd, { recursive: true });
  fs.writeFileSync(path.join(dd, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(dd, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
