// Grana com Nico (04/12/2026): "E se você trocasse R$ 1 MILHÃO por 1 CENTAVO que dobra todo dia?" — 1 longo 16:9 + 2 shorts 9x16.
// Números escalam dia a dia (0,01 × 2^(n-1)); o Lucas gasta o dobro todo dia. Lição escondida: juros compostos, paciência, começar cedo.
// Valores ilustrativos. Texto 100% nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const pl = (y, rotulo, valor, cor = "ouro", tam = 90) => P("placa", 540, { y, rotulo, valor, cor, w: 560, h: 170, tam });
// spec: "nico:pensa" | "mae:triste+nico:feliz" | "placa:ROTULO|VALOR|cor|tam" | "pote:ROTULO"
const ps = (spec) => {
  const parts = spec.split("+");
  const xs = parts.length === 1 ? [540] : parts.length === 2 ? [380, 720] : [260, 540, 820];
  return parts.map((p, i) => {
    const [k, a = "", b = "", c = "", d = ""] = p.split(/[:|]/);
    if (k === "placa") return pl(300, a, b, c || "ouro", Number(d) || 80);
    if (k === "pote") return P("pote", xs[i], { de: 0.1, ate: 0.8, rotulo: a, s: .8, ...(b ? { ouro: true } : {}) });
    return P(k, xs[i], { ...(a ? { pose: a } : {}), ...(parts.length > 1 ? { s: .8 } : { luz: true }) });
  });
};
// [fala, fundo, spec, destaque, som, texto]
const T = ([fala, fundo, spec, dest, som, texto]) => ({ fala, cena: { fundo, palco: ps(spec), ...(texto ? { texto } : {}) }, ...(som ? { sons: s(som, som === "coin" ? 0.3 : 0.2) } : {}), ...(dest ? { destaques: [dest] } : {}) });
const brl = (n) => "R$ " + (0.01 * 2 ** (n - 1)).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dia = (n, fala, fundo = "banco", spec, dest) => [fala, fundo, spec || `placa:DIA ${n}|${brl(n)}|ouro|${brl(n).length > 12 ? 58 : 72}`, dest || "Dia", "coin"];
const gasto = (n, v, fala, fundo = "loja") => [fala, fundo, `placa:LUCAS GASTOU|R$ ${v}|verm|72`, "gastou", "cash"];

const longo = [
  ["No dia vinte e oito, o Nico tinha um milhão trezentos e quarenta e dois mil reais na conta. E tudo começou com um centavo.", "banco", `placa:DIA 28|${brl(28)}|ouro|58`, "milhão", "shine"],
  ["E se você trocasse um milhão de reais por um único centavo que dobra todo dia?", "banco", "placa:1 CENTAVO|DOBRA TODO DIA|ouro|64", "centavo", "pop", { pre: "E se…" }],
  ["Parece golpe. Parece pegadinha. Parece conversa de tio no churrasco.", "rua", "nico:pensa", "golpe"],
  ["Mas na cidade do Nico, essa escolha existe de verdade. E todo mundo precisa fazer uma vez na vida.", "rua", "nico:aponta", "escolha"],
  ["No dia em que completa dez anos, a criança vai ao Banco da Praça. Lá, a Dona Cida abre duas portas.", "banco", "tia:aponta", "duas portas", "sw"],
  ["A porta azul tem um milhão de reais. Na hora. Em dinheiro, com cheiro de dinheiro novo.", "banco", "placa:PORTA AZUL|R$ 1.000.000|ouro|66", "azul", "cash"],
  ["A porta verde tem uma moedinha. Um centavo. Daquelas que ninguém abaixa pra pegar na rua.", "banco", "placa:PORTA VERDE|R$ 0,01|ouro|80", "verde", "coin"],
  ["Mas a moedinha tem um truque. Todo dia, o valor dela dobra. Por trinta dias seguidos.", "banco", "placa:TODO DIA|× 2|ouro|100", "dobra", "shine"],
  ["Só tem uma regra. Você pode sacar quando quiser. Só que, no dia que você sacar, a dobradeira acaba pra sempre.", "banco", "placa:SACOU?|ACABOU A DOBRA|verm|60", "sacar", "neg"],
  ["Quase todo mundo escolhe a porta azul. Afinal, um milhão é um milhão. Quem é doido de pegar um centavo?", "rua", "tia+pai+lucas", "centavo"],
  ["O Nico era. Quer dizer, quase. Ele ficou três dias sem dormir direito, pensando.", "quarto", "nico:triste", "dormir"],
  ["A família dele mora numa casa pequena. O pai dirige entrega, a mãe costura e a vó Dora faz o melhor bolo da rua.", "sala", "pai+mae+vo", "família"],
  ["Na hora do jantar, o pai bateu a colher na mesa. Filho, pega o milhão! Dinheiro na mão é melhor que promessa.", "cozinha", "pai:aponta+nico:triste", "milhão", "pop3"],
  ["A mãe não falou nada. Pegou o caderno de costura e começou a fazer conta. Ela sempre faz conta quando está nervosa.", "cozinha", "mae:pensa", "conta"],
  ["E a vó Dora, comendo o bolo dela, soltou só uma frase: o tempo é o tempero do dinheiro.", "cozinha", "vo:feliz", "tempero", "shine"],
  ["Ninguém entendeu. Nem o Nico. Mas aquela frase ficou girando na cabeça dele a noite inteira.", "quarto", "nico:pensa", "frase"],
  ["Na manhã seguinte, o Nico entrou no banco e apontou pra porta verde. A Dona Cida arregalou os olhos.", "banco", "nico:aponta+tia:surpreso", "verde", "pop3"],
  ["Tem certeza, querido? Um centavo? O Nico respirou fundo e disse: tenho. E ela entregou uma moedinha minúscula.", "banco", "tia:surpreso+nico:feliz", "moedinha", "coin"],
  ["Do outro lado da fila, o Lucas saiu pela porta azul com uma mala cheia. Rindo, de cabeça erguida, como um rei.", "banco", "lucas:comemora", "mala", "cash"],
  ["Nico, você é maluco! Eu já sou milionário! E você, o que tem? Um troquinho que não paga nem uma bala!", "rua", "lucas:feliz+nico:triste", "milionário", "neg"],
  ["O Nico engoliu a vontade de responder. Só olhou pra moedinha e prometeu pra ela: eu confio em você.", "rua", "nico:pensa", "confio"],
  dia(1, "Dia um. O banco anotou o valor no painel. Um centavo. Só isso.", "banco"),
  gasto(1, "100", "Mesmo dia, na loja. O Lucas comprou uma pilha de gibis. Cem reais pra começar. Foi só o aperitivo."),
  dia(2, "Dia dois. Dois centavos. Dois. O Nico olhou pro painel e quase riu da própria coragem.", "banco"),
  gasto(2, "200", "O Lucas pagou duzentos reais de lanche pra turma inteira. Todo mundo fez festa, e ele adorou."),
  dia(3, "Dia três. Quatro centavos. A moedinha continuava ali, pequenininha, sem fazer barulho nenhum.", "banco"),
  gasto(3, "400", "O Lucas gastou quatrocentos reais num tênis que brilha no escuro. Sem nem calçar direito."),
  ["Uma coisa curiosa. Quem ganha muito de uma vez costuma gastar como se aquilo nunca acabasse.", "rua", "nico:pensa", "nunca acabasse"],
  ["E tem mais: o Lucas inventou uma regrinha. Todo dia, gastar o dobro do dia anterior. Pra ficar igual ao Nico, ele dizia.", "escola", "lucas:aponta", "regrinha", "pop3"],
  ["Só que a conta dele dobrava no sentido contrário. O Nico dobrava pra cima. O Lucas dobrava pra fora do bolso.", "escola", "placa:NICO SOBE|LUCAS DESCE|ouro|60", "contrário", "shine"],
  dia(4, "Dia quatro. Oito centavos. Dava pra comprar... nada. Absolutamente nada. Nem um clipe de papel.", "banco"),
  gasto(4, "800", "Oitocentos reais num videogame. O Lucas mostrou pra escola inteira e ninguém mais olhou pro Nico."),
  dia(5, "Dia cinco. Dezesseis centavos. A turma começou a zoar: olha o milionário dos centavinhos!", "escola"),
  ["O Nico ouviu tudo calado. Chegou em casa, abriu o caderno e escreveu: dia cinco, ainda estou aqui.", "quarto", "nico:triste", "ainda estou aqui", "pop"],
  ["Sabe quando você planta uma semente e fica cavando pra ver se já nasceu? O Nico tinha exatamente essa vontade.", "quarto", "nico:pensa", "semente"],
  dia(6, "Dia seis. Trinta e dois centavos. Dá pra comprar uma bala. Mas só uma. E meio mastigada.", "loja"),
  gasto(6, "3.200", "Três mil e duzentos reais numa bicicleta de corrida. Ele disse que ia entrar na Olimpíada."),
  dia(7, "Dia sete. Sessenta e quatro centavos. A primeira semana inteira, e o Nico ainda não tinha nem um real.", "banco"),
  ["A Dona Cida deu uma espiadinha por cima do balcão. Aguenta firme, querido. O começo é sempre a parte mais sem graça.", "banco", "tia:feliz", "aguenta", "shine"],
  ["O Nico sorriu sem graça. Era difícil acreditar numa moedinha que ainda cabia dentro do tampo de uma caneta.", "banco", "nico:triste", "tampo"],
  dia(8, "Dia oito. Um real e vinte e oito centavos. Passou de um real! A primeira vitória de verdade.", "banco"),
  ["O Nico saiu correndo e comprou um chiclete de um real. Mastigou devagarinho, o chiclete mais gostoso da vida.", "rua", "nico:comemora", "chiclete", "pop3"],
  ["Mas ele sabia que não devia gastar nada. Sacar significava matar a dobra. Então o chiclete foi só de mesada.", "rua", "nico:pensa", "mesada"],
  dia(9, "Dia nove. Dois reais e cinquenta e seis. A moedinha agora já cabia no cofrinho sem fazer vergonha.", "banco"),
  dia(10, "Dia dez. Cinco reais e doze centavos. Dá pra comprar um pastel! O Nico olhou pra vitrine e quase sacou.", "banco"),
  ["Quase. Ele pensou no pastel por trinta segundos. Depois pensou na frase da vó e deixou o pastel pra lá.", "loja", "nico:pensa", "pastel", "shine"],
  gasto(10, "51.200", "Do outro lado da cidade, o Lucas gastou cinquenta e um mil e duzentos reais num dia só. Com uma festa de arromba."),
  ["A festa tinha pula-pula, castelo inflável e até um pônei de verdade. O pônei se chamava Bilhete e comeu a cortina.", "escola", "lucas:comemora", "pônei", "pop3"],
  dia(11, "Dia onze. Dez reais e vinte e quatro centavos. O primeiro número de dois dígitos.", "banco"),
  dia(12, "Dia doze. Vinte reais e quarenta e oito centavos. Dava pra pagar uma pizza pequena. Sem borda recheada.", "banco"),
  gasto(12, "204.800", "O Lucas gastou duzentos e quatro mil reais naquele dia. Um mini carro de passeio, só pra andar no quintal."),
  ["A mala do Lucas já estava leve demais. Mas ele nem pensava nisso. Ele só pensava na próxima compra.", "loja", "lucas:feliz", "próxima compra", "neg"],
  dia(13, "Dia treze. Quarenta reais e noventa e seis centavos. O Nico já tinha mais do que a mesada do mês inteiro.", "banco"),
  gasto(13, "409.600", "Quatrocentos e nove mil e seiscentos reais naquele dia. O Lucas comprou um barco. Num lugar sem rio."),
  dia(14, "Dia catorze. Oitenta e um reais e noventa e dois centavos. E naquele mesmo dia, o Lucas bateu no fundo da mala.", "banco"),
  ["A conta dele estava vazia. No dia catorze, ele queria gastar oitocentos e dezenove mil. Só que restavam cento e oitenta mil.", "loja", "lucas:triste", "vazia", "neg"],
  ["Do milhão dele, sobraram cento e oitenta mil. O resto virou pula-pula, barco, pônei e gibi.", "loja", "placa:SOBROU|R$ 180.900|verm|64", "sobrou", "neg"],
  ["Ele voltou pra casa de cabeça baixa. O Nico encontrou ele na praça e tomou um susto: o Lucas estava chorando.", "rua", "lucas:triste+nico:surpreso", "chorando"],
  ["Eu achei que ia durar pra sempre, ele disse. Era muito dinheiro. Eu nem sabia que dava pra acabar.", "rua", "lucas:triste", "pra sempre", "pop3"],
  ["O Nico não riu. Também não falou nada. Só sentou do lado dele, e os dois dividiram o chiclete que sobrou.", "rua", "nico:triste+lucas:triste", "dividiram", "shine"],
  dia(15, "Dia quinze. Cento e sessenta e três reais e oitenta e quatro centavos. A metade do caminho, e o Nico ainda não tinha nem duzentos reais.", "banco"),
  ["Aí começou a parte difícil. Porque agora o valor era grande o bastante pra dar vontade. E pequeno o bastante pra não dar medo.", "banco", "nico:pensa", "vontade"],
  dia(16, "Dia dezesseis. Trezentos e vinte e sete reais e sessenta e oito centavos. Dava pra comprar um tênis legal.", "loja"),
  dia(17, "Dia dezessete. Seiscentos e cinquenta e cinco reais e trinta e seis centavos. Já cobria um mês inteiro da conta de luz da casa.", "banco"),
  ["E foi justamente nessa semana que a geladeira lá de casa resolveu ter um ataque. Parou de gelar de uma vez.", "cozinha", "mae:triste+pai:triste", "geladeira", "neg"],
  ["O pai tentou consertar. O pai tentou benzer. O pai tentou chutar. Nada. A comida começou a estragar, a casa fedeu a leite azedo.", "cozinha", "pai:triste", "chutar"],
  ["Um técnico olhou, olhou, coçou o queixo e falou o preço do conserto: mil e trezentos e dez reais.", "cozinha", "placa:CONSERTO|R$ 1.310|verm|72", "técnico", "cash"],
  dia(18, "Dia dezoito. Mil, trezentos e dez reais e setenta e dois centavos. O valor exato do conserto, chegando de mansinho no painel.", "banco", "placa:DIA 18|R$ 1.310,72|ouro|64"),
  ["O pai olhou pro painel do banco e olhou pro Nico. Filho... só dessa vez. Saca. A gente conserta a geladeira.", "banco", "pai:triste+nico:pensa", "saca", "pop3"],
  ["O Nico ficou parado. A moedinha dele ia resolver o problema da família. Mas ia parar de dobrar pra sempre.", "banco", "nico:triste", "parar", "neg"],
  ["A Dona Cida sussurrou: eu não posso aconselhar ninguém. Mas posso te contar que a vó Dora vem aqui toda semana.", "banco", "tia:aponta", "vó Dora", "shine"],
  ["O Nico saiu do banco e foi direto pra casa. Entrou na cozinha e encontrou a vó guardando o bolo dentro do forno. Pra não estragar.", "cozinha", "vo:feliz+nico:surpreso", "forno"],
  ["Vó, o pai quer que eu saque. Mas se eu sacar agora, a moedinha para de crescer. A vó sorriu e abriu a gaveta da cozinha.", "cozinha", "nico:triste+vo:aponta", "gaveta"],
  ["Dentro da gaveta, uma caderneta velha, de capa amarela. Todas as páginas escritas à mão, com números pequenininhos.", "cozinha", "placa:CADERNETA|DA VÓ DORA|ouro|70", "caderneta", "pop"],
  ["Eu guardei uma moedinha quando tinha a sua idade, ela disse. Todo mês eu colocava um pouquinho. E olha onde chegou.", "cozinha", "vo:feliz", "moedinha", "shine"],
  ["O Nico leu o último número da caderneta. Cinquenta e dois mil reais. De uma vida inteira de pouquinhos.", "cozinha", "placa:SALDO DA VÓ|R$ 52.000|ouro|70", "cinquenta e dois mil", "cash"],
  ["A vó deu uma piscadinha e disse: a geladeira eu pago com a minha. A sua moedinha, você deixa crescer.", "cozinha", "vo:feliz+nico:comemora", "geladeira", "shine"],
  ["O Nico abraçou a vó tão forte que o bolo caiu do forno. Ninguém ligou. Foi o melhor bolo de chão da história.", "cozinha", "nico:comemora+vo:feliz", "abraçou", "pop3"],
  dia(19, "Dia dezenove. Dois mil, seiscentos e vinte e um reais e quarenta e quatro centavos. A moedinha agora tinha cara de gente grande.", "banco"),
  dia(20, "Dia vinte. Cinco mil, duzentos e quarenta e dois reais e oitenta e oito centavos. O dia mais perigoso de todos.", "banco", `placa:DIA 20|${brl(20)}|ouro|58`),
  ["Porque ali, o Nico entendeu a pegadinha da regra. Cinco mil reais já é um dinheirão. Dá pra comprar muita coisa que ele sempre quis.", "loja", "nico:pensa", "pegadinha", "shine"],
  ["A bicicleta nova. O videogame. Um violão de verdade. O Nico chegou a ir até a loja e ficar olhando a vitrine.", "loja", "nico:triste", "vitrine"],
  ["O vendedor disse: dá pra levar os três e ainda sobra pra uma pizza. O Nico quase caiu na conversa.", "loja", "nico:surpreso", "pizza", "pop3"],
  ["Mas então ele lembrou do Lucas chorando na praça. E lembrou dos dias zoados no recreio. E segurou firme na própria mão.", "loja", "nico:pensa", "segurou", "shine"],
  ["Hoje não, ele disse pro vendedor. Mas daqui a dez dias, volto e compro a loja inteira. O vendedor riu. O Nico também.", "loja", "nico:aponta", "dez dias", "pop3"],
  ["Daquele dia em diante, uma coisa curiosa aconteceu. Os números começaram a crescer tão rápido que o painel precisou de mais espaço.", "banco", "tia:feliz", "painel"],
  dia(21, "Dia vinte e um. Dez mil, quatrocentos e oitenta e cinco reais e setenta e seis centavos. Seis dígitos já estavam batendo na porta.", "banco", `placa:DIA 21|${brl(21)}|ouro|56`),
  dia(22, "Dia vinte e dois. Vinte mil, novecentos e setenta e um reais. A mãe do Nico deu um grito e tropeçou na máquina de costura.", "banco", `placa:DIA 22|${brl(22)}|ouro|56`),
  dia(23, "Dia vinte e três. Quarenta e um mil, novecentos e quarenta e três reais. O preço de um carro popular usado.", "banco", `placa:DIA 23|${brl(23)}|ouro|56`),
  ["A cidade inteira começou a olhar o Nico diferente. Quem ria dele agora puxava papo na fila do pão.", "rua", "nico:feliz+lucas:triste", "fila do pão", "pop3"],
  ["Nico, amigão! Me empresta um pouquinho? Ele respondeu com a calma de uma vovó: empresta não, porque o tempo ainda não acabou.", "rua", "nico:cruzado", "empresta", "shine"],
  dia(24, "Dia vinte e quatro. Oitenta e três mil, oitocentos e oitenta e seis reais. A mãe já tinha desistido de fazer conta.", "banco", `placa:DIA 24|${brl(24)}|ouro|56`),
  dia(25, "Dia vinte e cinco. Cento e sessenta e sete mil, setecentos e setenta e dois reais. Mais dinheiro do que o Nico já viu na vida. Somado.", "banco", `placa:DIA 25|${brl(25)}|ouro|52`),
  dia(26, "Dia vinte e seis. Trezentos e trinta e cinco mil, quinhentos e quarenta e quatro reais. A cada dia, o susto dobrava junto.", "banco", `placa:DIA 26|${brl(26)}|ouro|52`),
  ["E o pai do Nico, que tinha mandado ele sacar tantas vezes, agora ficava em silêncio na janela, só olhando pro céu.", "sala", "pai:triste", "silêncio"],
  ["Uma noite, ele chamou o Nico pra sentar no degrau da porta. Desculpa, filho. Eu fiquei com medo. Medo de você perder.", "rua", "pai:triste+nico:triste", "desculpa", "shine"],
  ["O Nico respondeu: eu também tive. Mas a vó disse que o tempo é o tempero. E eu quis esperar o ponto certo.", "rua", "nico:pensa+pai:feliz", "tempero", "pop3"],
  dia(27, "Dia vinte e sete. Seiscentos e setenta e um mil e oitenta e oito reais. O Nico quase caiu da cadeira ao ler o painel.", "banco", `placa:DIA 27|${brl(27)}|ouro|52`),
  ["E então chegou o dia que o Nico esperava desde o começo. O dia em que a moedinha ultrapassa a porta azul.", "banco", "nico:pensa", "ultrapassa", "shine"],
  dia(28, "Dia vinte e oito. Um milhão, trezentos e quarenta e dois mil, cento e setenta e sete reais. Mais que a porta azul!", "banco", `placa:DIA 28|${brl(28)}|ouro|52`, "Mais que a porta azul", "shine"),
  ["O banco inteiro parou. A Dona Cida deu um pulo e derrubou o café. As pessoas na fila bateram palma, sem saber direito por quê.", "banco", "tia:comemora+nico:comemora", "palma", "pop3"],
  ["O Lucas olhou da porta, com os olhos cheios d'água. Parabéns, Nico, ele disse. Você tinha razão. E eu fui o maluco.", "banco", "lucas:triste", "razão", "shine"],
  dia(29, "Dia vinte e nove. Dois milhões, seiscentos e oitenta e quatro mil, trezentos e cinquenta e quatro reais.", "banco", `placa:DIA 29|${brl(29)}|ouro|50`),
  ["E agora uma conta que ninguém queria fazer. Dos vinte primeiros dias, o Nico ganhou cinco mil e duzentos reais. Do vigésimo primeiro ao vigésimo nono, ganhou quase dois milhões e setecentos mil.", "banco", "nico:pensa", "dois milhões e setecentos", "shine"],
  ["Ou seja: quem desiste no dia vinte joga fora noventa e nove por cento do prêmio. Em dinheiro nenhum.", "banco", "placa:DESISTIU NO DIA 20?|PERDEU 99,9%|verm|56", "desiste", "neg"],
  ["A última noite foi a mais longa. O Nico não conseguiu dormir. Ficou olhando o teto, ouvindo o relógio.", "quarto", "nico:pensa", "teto"],
  dia(30, "Dia trinta. Cinco milhões, trezentos e sessenta e oito mil, setecentos e nove reais e doze centavos.", "banco", `placa:DIA 30|${brl(30)}|ouro|50`, "Dia trinta", "shine"),
  ["Foi tudo isso. De um único centavo. Em trinta dias. O Nico encarou o painel por um minuto inteiro, sem piscar.", "banco", "nico:surpreso", "um centavo", "cash"],
  ["Ele sacou o dinheiro na frente da família, da Dona Cida e da cidade toda. Cinco milhões, em mala dessa vez. Uma mala de verdade.", "banco", "nico:comemora+tia:comemora", "mala", "cash"],
  ["A primeira coisa que ele fez? Pagou a geladeira nova do pai. A segunda, deu o conserto no telhado da vó. A terceira, uma máquina de costura nova pra mãe.", "sala", "pai:comemora+mae:feliz+vo:feliz", "geladeira", "pop3"],
  ["E a quarta foi a mais bonita. Chamou o Lucas, entregou uma parte e disse: isso aqui não é presente. É uma segunda chance. Dessa vez, você aprende a esperar.", "rua", "nico:feliz+lucas:comemora", "segunda chance", "shine"],
  ["O Lucas prometeu que ia guardar tudo numa moedinha e esperar. E dessa vez cumpriu. Ele ainda está esperando. Ainda não bateu o dia trinta.", "rua", "lucas:feliz", "esperando", "pop3"],
  ["Agora, a parte importante que ninguém conta: na vida real, nenhum banco dobra o seu dinheiro todo dia. Se alguém prometer isso, é golpe.", "rua", "nico:aponta", "golpe", "neg"],
  ["Mas existe um jeito de verdade de fazer o dinheiro crescer sozinho. Chama juros compostos. É devagar, é chato, e funciona.", "banco", "nico:pensa", "juros compostos", "shine"],
  ["Guardar um pouquinho por mês, sem mexer, por muitos anos. Quem começa cedo ganha dos mais espertos que começam tarde.", "banco", "placa:COMEÇAR CEDO|VALE MAIS|ouro|64", "cedo", "coin"],
  ["Cem reais por mês desde os dezoito dá muito mais que duzentos reais por mês desde os quarenta. É o tempo que trabalha pra você.", "banco", "nico:aponta", "tempo", "pop3"],
  ["Tudo isso é ilustrativo. Os valores são só exemplos e não são recomendação de investimento. Cada pessoa é de um jeito.", "rua", "nico:pensa", "ilustrativo"],
  ["Agora, uma coisa vale pra todo mundo: a parte mais chata do dinheiro é o começo. E quem desiste no começo nunca vê o final.", "rua", "nico:feliz", "começo", "shine"],
  ["Minha vó repete até hoje: o tempo é o tempero do dinheiro. E eu repito junto, porque agora eu sei o gosto que tem.", "cozinha", "vo:feliz+nico:comemora", "tempero", "pop3"],
  ["E foi assim que um centavo, uma vó e muita paciência viraram cinco milhões e uma geladeira nova.", "sala", "pai+mae+vo+nico:comemora", "paciência", "shine"],
  ["Agora me diz, nos comentários: você escolhia a porta azul, com um milhão na hora? Ou a porta verde, com um centavo e trinta dias de coragem?", "rua", "nico:aponta", "comentários", "pop3"],
];

const A = [
  ["Eu escolhi um centavo no lugar de um milhão. A cidade inteira riu de mim.", "banco", "nico:triste", "centavo", "neg", { pre: "E se…" }],
  ["Na minha cidade, aos dez anos, a gente escolhe: um milhão agora, ou um centavo que dobra todo dia por trinta dias.", "banco", "placa:1 CENTAVO|× 2 POR DIA|ouro|64", "dobra", "pop"],
  ["Dia dez. Cinco reais e doze centavos. Só dava pra comprar um pastel.", "loja", `placa:DIA 10|${brl(10)}|ouro|72`, "pastel", "coin"],
  ["Dia vinte. Cinco mil, duzentos e quarenta e dois reais. Quase saquei.", "banco", `placa:DIA 20|${brl(20)}|ouro|58`, "quase", "shine"],
  ["Dia vinte e cinco. Cento e sessenta e sete mil reais. Meu pai ficou mudo.", "banco", `placa:DIA 25|${brl(25)}|ouro|52`, "mudo", "coin"],
  ["Dia trinta. Mais de cinco milhões. Tudo de um centavo.", "banco", `placa:DIA 30|${brl(30)}|ouro|50`, "cinco milhões", "cash"],
  ["Mas no dia dezoito, a minha geladeira quebrou, e eu quase estraguei tudo.", "cozinha", "nico:triste+pai:triste", "geladeira", "neg"],
  ["O que a minha vó fez naquele dia eu só conto no vídeo completo, hoje às oito da noite.", "cozinha", "vo:feliz", "vó", "shine"],
  ["Comenta aí: você pegava o milhão ou o centavo? Valores ilustrativos.", "rua", "nico:aponta", "Comenta", "pop3"],
];
const B = [
  ["Meu amigo Lucas pegou um milhão e ficou sem nada em catorze dias.", "loja", "lucas:triste", "catorze dias", "neg", { pre: "E se…" }],
  ["Na minha cidade, ele gasta o dobro todo dia. É a regra do coitado. Dia um, cem reais.", "loja", `placa:DIA 1|R$ 100|verm|80`, "cem", "cash"],
  ["Dia dez. Cinquenta e um mil e duzentos reais numa festa com pônei.", "loja", "placa:DIA 10|R$ 51.200|verm|64", "pônei", "pop3"],
  ["Dia doze. Duzentos e quatro mil reais num mini carro de quintal.", "loja", "placa:DIA 12|R$ 204.800|verm|60", "carro", "cash"],
  ["Dia catorze. A conta zerou. Do milhão, sobraram cento e oitenta mil. E acabou.", "loja", "lucas:triste", "zerou", "neg"],
  ["Enquanto isso, o meu centavo estava em oitenta e um reais e dobrando.", "banco", `placa:DIA 14|${brl(14)}|ouro|72`, "dobrando", "coin"],
  ["No dia trinta, eu tinha mais de cinco milhões. E o Lucas? Isso eu conto no vídeo completo, hoje às oito.", "banco", "nico:aponta", "cinco milhões", "shine"],
  ["Segue o Nico pra não perder. Valores ilustrativos, não é recomendação.", "rua", "nico:aponta", "Segue", "pop3"],
];
const T2 = (a) => a.map(T);
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const LINK = "O vídeo completo está no canal: E se você trocasse R$ 1 MILHÃO por 1 CENTAVO que dobra todo dia?";
const tx = (titulo, desc) => ({ shorts_titulo: titulo + " 💸 #shorts", youtube_titulo: titulo, tiktok: titulo + " 💸 #ese #dinheiro #educacaofinanceira #juroscompostos", descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\n" + LINK, tags: ["e se", "e se você", "juros compostos", "educação financeira", "grana com nico", "dinheiro", "centavo"] });
const items = [
  ["nico/2026-12-04-centavo-dobra-longo", { ...base, titulo: "E se você trocasse R$ 1 MILHÃO por 1 CENTAVO que dobra todo dia?", gancho: "1 CENTAVO VIRA MILHÕES", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, trechos: longo.map(T),
    variante: { gancho: "e-se", premissa: "dinheiro", cta: "comenta", tom: "engracado" },
    thumb: { curta: "1 CENTAVO = R$ 5 MI", selo: "GRANA COM NICO", linhas: ["1 CENTAVO", "*DOBRANDO*", "30 DIAS"], palco: [P("nico", 420, { pose: "surpreso", luz: true }), P("placa", 840, { y: 360, rotulo: "DIA 30", valor: "R$ 5,3 MI", cor: "ouro", w: 520, h: 170, tam: 80 })] },
    textos: { youtube_titulo: "E se você trocasse R$ 1 MILHÃO por 1 CENTAVO que dobra todo dia?", descricao: "Na cidade do Nico, aos dez anos todo mundo escolhe: um milhão de reais na hora ou um centavo que dobra todo dia por trinta dias. O Nico escolheu o centavo. Dia a dia, os números crescem, o amigo Lucas gasta o dobro todo dia e a geladeira lá de casa quebra bem na hora errada. Quem vai rir por último?\n\nValores ilustrativos, não é recomendação financeira. Nenhum banco dobra dinheiro todo dia: a lição é sobre juros compostos, paciência e começar cedo.\n\nComenta: você escolhia a porta azul (um milhão) ou a porta verde (um centavo)?", tags: ["e se", "e se você", "juros compostos", "educação financeira", "grana com nico", "um centavo", "dobrar dinheiro", "investimento", "paciência"] } }, { longo: "2026-12-04T20:00:00-03:00" }],
  ["nico/2026-12-04-centavo-dobra-curto1", { ...base, titulo: "E se você trocasse R$ 1 milhão por 1 centavo que dobra?", gancho: "1 CENTAVO DOBRANDO", velocidade: 1.18, formatos: ["9x16"], trechos: T2(A), variante: { gancho: "e-se", premissa: "dinheiro", cta: "parte-2", tom: "engracado" }, textos: tx("E se você trocasse R$ 1 milhão por 1 centavo que dobra todo dia?", "Dia 10: R$ 5. Dia 20: R$ 5 mil. Dia 30: mais de R$ 5 milhões. Tudo de um centavo.") }, { shorts: "2026-12-04T13:30:00-03:00" }],
  ["nico/2026-12-04-centavo-dobra-curto2", { ...base, titulo: "O Lucas pegou R$ 1 milhão e ficou sem nada em 14 dias", gancho: "ZEROU EM 14 DIAS", velocidade: 1.18, formatos: ["9x16"], trechos: T2(B), variante: { gancho: "na-minha-cidade", premissa: "dinheiro", cta: "segue", tom: "engracado" }, textos: tx("O Lucas pegou R$ 1 milhão e ficou sem nada em 14 dias", "Gastando o dobro todo dia, o milhão do Lucas acabou na segunda semana. O centavo do Nico, não.") }, { shorts: "2026-12-04T16:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
