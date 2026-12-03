// Grana com Nico (03/12/2026): "E se você pagasse um PEDÁGIO a cada 'eu quero'?" — 1 longo 16:9 + 2 shorts 9x16.
// Lição escondida: desejo x necessidade, regra das 24 horas, lista de desejos, ler as letras miúdas. Valores ilustrativos.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = (el, x, o = {}) => ({ el, x, ...o });
const S = { pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", neg: "Ui/Negative (2).wav", shine: "Ui/Magic Shine.wav", coin: "Diversos/Coins/Coins_3.mp3", cash: "Diversos/Cash.wav" };
const s = (k, em = 0.1, vol = 0.25) => [{ arq: S[k], em, vol }];
const pl = (y, rotulo, valor, cor = "ouro", tam = 90) => P("placa", 540, { y, rotulo, valor, cor, w: 520, h: 170, tam });
// especificação compacta: "nico:pensa" | "mae:triste+nico:feliz" | "placa:ROTULO|VALOR|cor|tam" | "pote:ROTULO"
const COBR = { camisa: "#1d1f26" };
const ps = (spec) => {
  const parts = spec.split("+");
  const xs = parts.length === 1 ? [540] : parts.length === 2 ? [380, 720] : [260, 540, 820];
  return parts.map((p, i) => {
    const [k, a = "", b = "", c = "", d = ""] = p.split(/[:|]/);
    if (k === "placa") return pl(300, a, b, c || "ouro", Number(d) || 80);
    if (k === "pote") return P("pote", xs[i], { de: 0.1, ate: 0.8, rotulo: a, s: .8, ...(b ? { ouro: true } : {}) });
    if (k === "cobrador") return P("pai", xs[i], { ...COBR, pose: a || "aponta", ...(parts.length > 1 ? { s: .8 } : {}) });
    return P(k, xs[i], { ...(a ? { pose: a } : {}), ...(parts.length > 1 ? { s: .8 } : { luz: true }) });
  });
};
// [fala, fundo, spec, destaque, som]
const T = ([fala, fundo, spec, dest, som, texto]) => ({ fala, cena: { fundo, palco: ps(spec), ...(texto ? { texto } : {}) }, ...(som ? { sons: s(som, som === "coin" ? 0.3 : 0.2) } : {}), ...(dest ? { destaques: [dest] } : {}) });
const dia = (n, tox, fala, fundo, spec, dest) => [fala, fundo, spec || `placa:DIA ${n}|${tox}|ouro|90`, dest || "Dia", "coin"];

const L = [
  ["No décimo segundo dia, o Nico já tinha pagado sessenta e oito reais de pedágio. Só por falar uma palavrinha.", "rua", "nico:triste", "pedágio", "neg"],
  ["E se você pagasse um pedágio a cada eu quero?", "rua", "placa:SE VOCÊ DISSER|EU QUERO|ouro|100", "pedágio", "pop", { pre: "E se…" }],
  ["Parece pegadinha. Mas na cidade do Nico, essa palavra custa dinheiro de verdade.", "rua", "nico:pensa", "palavra"],
  ["Na minha cidade, toda vez que alguém diz eu quero, aparece um cobrador do nada.", "rua", "nico:aponta", "cobrador", "sw"],
  ["O nome dele é Seu Tostão. Camisa escura, boné torto e uma maquininha na mão.", "rua", "cobrador:aponta", "Tostão"],
  ["Ele sai de dentro de lixeira, de forno de padaria, de debaixo do sofá. A gente nunca sabe de onde vem.", "sala", "cobrador:aponta", "sofá", "pop3"],
  ["Quem disse a palavra paga na hora. E se não tiver dinheiro, esquece o que queria. Pra sempre.", "banco", "placa:SEM GRANA|ESQUECE|verm|80", "Esquece", "neg"],
  ["Parece maluquice, eu sei. Mas ninguém na cidade acha estranho. Todo mundo cresceu assim.", "rua", "tia+pai+lucas", "ninguém"],
  ["A família do Nico mora numa casa pequena. O pai dirige entrega, a mãe costura e a vó Dora cuida de todo mundo.", "sala", "pai+mae+vo", "família"],
  ["A mesada do Nico é vinte reais por semana. E ele estava prestes a descobrir quanto uma palavra pode custar.", "quarto", "nico:pensa", "vinte reais"],
  ["Era uma segunda-feira, na escola. Fim do recreio. O Lucas chegou com um álbum de figurinhas todo brilhante.", "escola", "lucas:feliz", "álbum"],
  ["Nico olhou aquele pacote e a boca saiu sozinha: nossa, eu quero uma dessas.", "escola", "nico:surpreso", "quero", "pop3"],
  ["Plim. Do bebedouro, saiu o Seu Tostão, secando o boné. Um real, por favor.", "escola", "cobrador:aponta", "Plim", "shine"],
  ["O Nico pagou um real, com a cara que a gente faz quando pisa em tampinha de garrafa descalço.", "escola", "nico:triste", "real", "cash"],
  dia(1, "R$ 1", "Dia um. Pedágio de um real. Parecia barato. Parecia.", "escola"),
  ["À tarde, ele falou eu quero lanche. Plim. Um real. Falou eu quero ir no banheiro. Plim. Mais um real.", "loja", "nico:triste", "banheiro", "cash"],
  ["Descobriu na marra que o Seu Tostão não perdoa nem emergência de bexiga.", "escola", "cobrador:cruzado", "bexiga"],
  ["Chegou em casa e a mãe perguntou: quer jantar? E o Nico respondeu só com a cabeça, com medo da palavra.", "cozinha", "mae+nico:triste", "medo"],
  ["A mãe achou estranho. Mas só entendeu tudo quando falou: eu quero que você lave a louça. Plim.", "cozinha", "mae:surpreso", "louça", "shine"],
  ["O Seu Tostão surgiu de dentro do armário. A mãe pagou e ainda reclamou: nem em casa tem sossego.", "cozinha", "cobrador+mae:cruzado", "armário", "pop3"],
  ["O Nico quase riu. Mas riu baixinho, porque rir não custa nada. Ainda.", "cozinha", "nico:feliz", "rir"],
  dia(2, "R$ 2", "Dia dois. O pedágio subiu pra dois reais. Ninguém avisou. Subiu porque subiu.", "banco"),
  ["O preço do eu quero aumenta um real todo dia. É a regra. Quem inventou foi o prefeito, em uma reunião que durou cinco minutos.", "banco", "placa:O PEDÁGIO|MAIS R$ 1 POR DIA|verm|64", "regra", "neg"],
  ["No segundo dia, o povo da cidade se organizou. Ninguém mais falava eu quero. A palavra virou proibida.", "rua", "tia+pai+lucas", "proibida"],
  ["Todo mundo começou a falar eu gostaria. Eu desejo. Me dá vontade. Me apetece. Uma ginástica de palavra.", "rua", "tia:aponta+lucas:feliz", "gostaria"],
  ["Mas o Seu Tostão era esperto. Plim, plim, plim. Vontade também conta, disse ele, apontando pra maquininha.", "rua", "cobrador:aponta", "Vontade", "shine"],
  ["Até o jeito de pensar passou a custar. Quem fazia cara de quero, pagava. O Seu Tostão tinha olho clínico.", "rua", "cobrador:cruzado", "olho"],
  ["A padaria colocou uma plaquinha: aqui não se fala de pão com os olhos.", "loja", "placa:PROIBIDO|OLHAR COM VONTADE|verm|56", "olhos", "pop3"],
  dia(3, "R$ 3", "Dia três. Três reais por palavra. O Lucas, que se achava muito inteligente, teve uma ideia.", "escola", "lucas:aponta", "ideia"),
  ["Ele disse: eu não quero nada. Pensou que nunca ia pagar. Plim. Três reais, falou o Seu Tostão.", "escola", "lucas:surpreso+cobrador", "não quero", "shine"],
  ["Porque a palavra quero estava lá, no meio da frase. O Lucas bateu o pé: isso é injusto!", "escola", "lucas:triste", "injusto", "neg"],
  ["Injusto, não. Está escrito no regulamento, disse o Seu Tostão. E tirou um papelzinho enorme do bolso.", "escola", "cobrador:aponta", "regulamento"],
  ["Ninguém nunca leu aquele papel até o fim. Eram quarenta páginas, com letrinha miúda e muita linha apertada.", "escola", "placa:REGULAMENTO|40 PÁGINAS|ouro|70", "quarenta", "pop3"],
  ["O Nico guardou essa informação na cabeça. Um bom detetive sempre guarda o detalhe que ninguém leu.", "escola", "nico:pensa", "detalhe"],
  ["Naquela noite, a vó Dora percebeu que o neto andava de boca fechada. E puxou conversa.", "sala", "vo:feliz+nico:triste", "boca"],
  ["Ele contou tudo. O pedágio, o Seu Tostão, os dias passando e a mesada indo embora.", "sala", "nico:triste", "mesada"],
  ["A vó fez um silêncio, e depois perguntou: me diz uma coisa, meu neto. Quando você diz quero, você precisa mesmo?", "sala", "vo:aponta", "precisa", "shine"],
  ["O Nico abriu a boca pra responder. Parou. E ficou pensando mais tempo do que gostaria.", "sala", "nico:pensa", "pensando"],
  dia(4, "R$ 4", "Dia quatro. Quatro reais. E uma chuva de tentação caiu sobre a cidade.", "loja"),
  ["Era dia de liquidação. Cartazes vermelhos, música alta e um cheiro de pipoca na calçada.", "loja", "placa:LIQUIDAÇÃO|TUDO PELA METADE|verm|60", "liquidação", "pop3"],
  ["O Nico passou na frente de uma vitrine de tênis. Quase falou. Mordeu a língua. Literalmente.", "loja", "nico:triste", "língua"],
  ["Ele fez o que a vó sugeriu: pegou um caderninho e escreveu, em vez de falar. Quero um tênis.", "loja", "nico:pensa", "caderninho", "pop"],
  ["Ficou um pouco chocado. Escrever não custa nada. Nenhum plim, nenhum cobrador, nenhum susto.", "loja", "nico:surpreso", "escrever", "shine"],
  ["Mas o Seu Tostão estava logo ali atrás, lendo por cima do ombro, com cara de desconfiado.", "loja", "cobrador:cruzado", "ombro"],
  ["Ele coçou o queixo. Olhou o regulamento. Coçou de novo. Nada falava de escrever.", "loja", "cobrador:cruzado", "regulamento"],
  ["O Nico sorriu. Primeiro ponto pra ele. Primeiro dia sem pagar nada, depois de quatro dias de prejuízo.", "loja", "nico:comemora", "ponto", "shine"],
  ["Só que a regra da cidade ainda ia dar um jeito de cobrar. Ela sempre dava.", "banco", "placa:DIA 5|R$ 5|ouro|90", "regra"],
  dia(5, "R$ 5", "Dia cinco. Cinco reais. O Seu Tostão decidiu colocar uma novidade: o pedágio por pensamento.", "rua"),
  ["Ele passou a usar um chapéu com antena. Dizia que captava vontade no ar. E captava mesmo.", "rua", "cobrador:aponta", "antena", "sw"],
  ["Cada pessoa que passava pela rua recebia um plim. A cidade inteira andava de cabeça baixa, sem querer nada.", "rua", "tia+pai+lucas", "cabeça"],
  ["Foi aí que o Nico percebeu o óbvio: ninguém estava feliz. Quem não quer nada, também não sonha com nada.", "rua", "nico:pensa", "sonha", "shine"],
  ["Uma criança chorou no meio da praça porque queria um balão. Só queria. E a mãe pagou o pedágio com os olhos cheios de lágrima.", "rua", "tia:triste", "balão", "neg"],
  ["O Nico respirou fundo. Ele não aguentava mais ver aquilo. Tinha de entender a regra do avesso.", "rua", "nico:aponta", "regra"],
  dia(6, "R$ 6", "Dia seis. Seis reais. A mesada dele tinha acabado e o caderno estava cheio de querer.", "quarto", "nico:triste", "mesada"),
  ["Na página um, tênis. Na dois, videogame. Na três, uma bicicleta. Na quatro, um cachorro. Na cinco, férias na praia.", "quarto", "placa:LISTA|DESEJOS|ouro|80", "lista", "pop3"],
  ["Ele olhou aquela lista imensa e sentiu uma coisa esquisita: já não queria metade do que estava escrito.", "quarto", "nico:surpreso", "metade"],
  ["Tinha querido o videogame na terça. Na quinta, nem lembrava o nome do jogo.", "quarto", "nico:pensa", "terça", "shine"],
  ["Foi um estalo. Muita coisa que a gente quer, a gente quer por uma hora. E depois passa.", "quarto", "nico:pensa", "estalo"],
  ["Ele cortou o videogame da lista. Cortou os doces. Cortou o tênis da vitrine. Sobraram três coisas.", "quarto", "nico:feliz", "sobraram", "coin"],
  ["Uma bicicleta, um livro de ciências e o cachorro. As três ainda faziam o coração dele bater mais forte.", "quarto", "nico:comemora", "coração"],
  dia(7, "R$ 7", "Dia sete. Sete reais. E um sábado de manhã que o Nico nunca vai esquecer.", "cozinha"),
  ["A mãe acordou com dor nas costas. De tanto costurar. E o pai suspirou: mulher, você precisa de uma cadeira boa.", "cozinha", "pai:triste+mae:triste", "cadeira"],
  ["A mãe respondeu: eu queria muito. Plim. O Seu Tostão saiu do ralo da pia e cobrou sete reais.", "cozinha", "cobrador+mae:triste", "ralo", "neg"],
  ["Ela pagou calada. Ficou com o rosto vermelho de vergonha, de raiva e de cansaço.", "cozinha", "mae:triste", "vergonha"],
  ["O Nico olhou aquilo e sentiu a garganta apertar. Sua mãe precisava de uma coisa de verdade, e o querer dela custava ainda mais caro.", "cozinha", "nico:triste", "mãe"],
  ["Foi quando ele fez as contas. Sete reais por dia, cada um da casa. Seis pessoas, quarenta e dois reais por dia.", "cozinha", "placa:A FAMÍLIA PAGA|R$ 42/DIA|verm|64", "quarenta e dois", "cash"],
  ["Quarenta e dois reais todo dia, só em palavras. Em um mês, mil duzentos e sessenta reais pra pagar pra ninguém.", "banco", "placa:EM UM MÊS|R$ 1.260|verm|80", "mil duzentos", "neg"],
  ["E tudo isso com o preço subindo um real por dia. A conta não fecha. O Nico percebeu que a cidade ia quebrar.", "banco", "nico:surpreso", "quebrar"],
  ["Ele precisava entender o que o Seu Tostão fazia com tanto dinheiro. Naquela noite, foi atrás dele.", "rua", "nico:aponta", "atrás"],
  ["Seguiu o homem escondido, rua por rua, atrás de lixeiras e postes. O Seu Tostão entrou numa casinha sem janela.", "rua", "nico:pensa", "casinha", "sw"],
  ["Pela fresta, o Nico viu um quarto cheio de potes. Centenas. Cada um com um nome na etiqueta.", "sala", "placa:POTES|CENTENAS|ouro|80", "potes", "shine"],
  ["Eram os potes de cada morador. O Seu Tostão guardava o pedágio de cada um ali dentro. Nada tinha sido gasto.", "sala", "cobrador:aponta", "guardava", "coin"],
  ["Ele entrou. Pediu desculpa pelo susto. E o Seu Tostão, em vez de se irritar, sorriu pela primeira vez.", "sala", "cobrador:cruzado+nico:surpreso", "sorriu"],
  ["Ele disse: finalmente alguém quis saber. Faz quarenta anos que eu trabalho nisso e ninguém nunca perguntou.", "sala", "cobrador:aponta", "quarenta anos", "pop3"],
  ["O Nico perguntou: então o dinheiro não é seu? E o Seu Tostão respondeu: nunca foi. É de vocês.", "sala", "nico:surpreso", "vocês", "shine"],
  ["A regra é simples: o pedágio é a prova de que você quer de verdade. Se, depois de vinte e quatro horas, o quero continuar, eu devolvo tudo.", "sala", "placa:SE O QUERO FICAR|24 HORAS|ouro|70", "vinte e quatro", "shine"],
  ["Era a cláusula escondida na página trinta e sete. Ninguém lia. Todo mundo pagava, brigava e desistia.", "sala", "cobrador:aponta", "trinta e sete"],
  ["Só que o Nico tinha anotado a data de cada querer. E de cada dia que passou. Estava com a prova nas mãos.", "quarto", "nico:comemora", "prova"],
  ["Tinha pagado sessenta e oito reais. Mas desse total, só o querer da bicicleta, do livro e do cachorro durou mais de um dia.", "banco", "placa:FICOU DE VERDADE|3 DESEJOS|ouro|70", "bicicleta"],
  ["O Seu Tostão olhou o caderninho e assentiu: devolvo esses três. O resto foi vontade de uma hora.", "sala", "cobrador:cruzado", "devolvo", "coin"],
  ["Ele abriu o pote do Nico e contou. Nove reais da bicicleta, sete do livro, cinco do cachorro. Vinte e um reais de volta.", "banco", "placa:DEVOLVEU|R$ 21|ouro|90", "vinte e um", "cash"],
  ["Pouco. Mas o que o Nico ganhou foi muito maior que vinte e um reais. Foi um jeito novo de olhar pra vontade.", "sala", "nico:feliz", "jeito", "shine"],
  ["Ele saiu dali correndo, animado, e foi contar pra vó Dora. Ela deu risada: eu sabia que você ia ler o papel.", "sala", "vo:feliz+nico:comemora", "papel"],
  ["A vó confessou. Quando era menina, ela também tinha descoberto a cláusula. Mas nunca contou pra ninguém.", "sala", "vo:aponta", "confessou"],
  ["Por quê, vó? Porque eu achei que cada um devia descobrir sozinho. E porque a gente só valoriza a regra que dói.", "sala", "vo:aponta", "dói", "shine"],
  ["O Nico pensou nisso a noite inteira. Ele podia contar pra cidade. Mas será que a cidade ia acreditar?", "quarto", "nico:pensa", "cidade"],
  dia(8, "R$ 8", "Dia oito. Oito reais. De manhã bem cedo, o Nico colou cartazes pela cidade inteira.", "rua", "nico:aponta", "cartazes"),
  ["O cartaz dizia: A REGRA DAS VINTE E QUATRO HORAS. Se o quero durar um dia, o dinheiro volta. Leia a página trinta e sete.", "rua", "placa:PÁGINA 37|LEIA!|ouro|80", "trinta e sete", "pop3"],
  ["No começo, ninguém acreditou. O Lucas até riu: o Nico enlouqueceu, está inventando regra.", "escola", "lucas:feliz", "enlouqueceu"],
  ["Mas a dona Cida, da padaria, foi conferir o regulamento. Leu a página inteira, de óculos na ponta do nariz.", "loja", "tia:pensa", "óculos"],
  ["Ela leu uma vez. Leu de novo. E gritou no meio da rua: o menino tem razão! Está escrito aqui!", "loja", "tia:surpreso", "razão", "pop"],
  ["Foi uma gritaria só. Gente correndo pra casa, procurando o regulamento esquecido numa gaveta.", "rua", "tia+pai+lucas", "gaveta", "sw"],
  ["O Seu Tostão ficou parado, com a maquininha na mão, vendo a cidade pela primeira vez entender o que ele fazia.", "rua", "cobrador:cruzado", "entender"],
  ["Naquela noite, mais de quatrocentas pessoas anotaram o que queriam em vez de falar alto. E esperaram um dia.", "rua", "placa:ANOTARAM|400 PESSOAS|ouro|80", "quatrocentas", "shine"],
  dia(9, "R$ 9", "Dia nove. Nove reais. De manhã, o Seu Tostão devolveu o dinheiro de quem tinha passado no teste.", "banco"),
  ["Fila na porta dele. Mas dessa vez, não era fila de reclamação. Era fila pra descobrir quem ainda queria de verdade.", "rua", "tia+pai+lucas", "fila", "cash"],
  ["O Lucas apareceu com cara de arrependido. Anotou doze coisas na lista. Dez sumiram no dia seguinte.", "escola", "lucas:triste", "doze"],
  ["Sobraram duas. Um skate e um capacete. E ele nem se lembrava de ter pedido o capacete.", "escola", "lucas:surpreso", "capacete", "pop3"],
  ["O Nico riu: viu? Às vezes a gente quer a coisa certa sem saber. A espera só tira o barulho de cima.", "escola", "nico:aponta", "barulho", "shine"],
  ["Mas ainda faltava uma coisa. A mesada acabava e a bicicleta custava trezentos reais.", "loja", "placa:BICICLETA|R$ 300|ouro|80", "trezentos"],
  ["Com vinte reais por semana, a conta era simples. Quinze semanas. Quase quatro meses. Ele podia dar um jeito de acelerar.", "banco", "nico:pensa", "quinze"],
  ["O Nico fez um plano. Dez reais por semana, pra bicicleta. Cinco, pro cachorro. Cinco, pro que a vida inventar.", "banco", "pote:BICICLETA+pote:CACHORRO|x+pote:IMPREVISTO", "plano", "coin"],
  ["Três potes. Cada um com o nome do desejo. E um quarto pote, pequeno, só pra lanche e besteira.", "cozinha", "pote:LANCHE", "besteira"],
  ["Ele chamou de pote do pedágio. Toda vez que queria alguma coisa, colocava um real nele. Ele mesmo era o seu cobrador.", "cozinha", "nico:feliz", "cobrador", "shine"],
  dia(10, "R$ 10", "Dia dez. Dez reais. O Seu Tostão voltou a aparecer, desta vez com um recado nada simpático.", "rua"),
  ["O prefeito estava furioso. Descobrir a cláusula das vinte e quatro horas tinha acabado com a arrecadação da cidade.", "banco", "pai:triste", "arrecadação"],
  ["Porque a cidade fazia uma festa grande, todo ano, com o dinheiro das multas de quem desistia.", "rua", "placa:FESTA DA CIDADE|SEM DINHEIRO|verm|60", "festa", "neg"],
  ["O Nico ficou chateado. Ele não queria estragar a festa de ninguém. Mas também não ia desfazer o que tinha aprendido.", "rua", "nico:triste", "estragar"],
  ["Foi a vó Dora quem teve a ideia. Por que a gente não faz a festa com o dinheiro que sobrou nos potes?", "sala", "vo:aponta", "sobrou"],
  ["Cada morador deixaria uma moedinha na festa, só se quisesse. De livre e espontânea vontade. Sem pedágio.", "sala", "vo:feliz", "moedinha", "pop3"],
  ["Foi a festa mais bonita da história da cidade. Com bolo, balão e música ao vivo. E ninguém brigou por conta.", "rua", "tia+pai+lucas", "festa", "shine"],
  ["O Seu Tostão tocou sanfona, de boné torto. E dançou com a dona Cida, de óculos na ponta do nariz.", "rua", "cobrador:feliz+tia:feliz", "sanfona"],
  dia(11, "R$ 11", "Dia onze. Onze reais. O pedágio ainda existia, mas quase ninguém pagava mais.", "banco"),
  ["Porque quase ninguém dizia eu quero sem pensar. As pessoas pensavam, escreviam e deixavam passar o dia.", "rua", "tia+pai+lucas", "pensavam"],
  ["A cidade ficou mais calma. As lojas venderam menos coisa por impulso, mas mais coisa que as pessoas queriam de verdade.", "loja", "placa:VENDAS DE IMPULSO|MENOS|verm|64", "impulso"],
  ["O dono da loja de brinquedos reclamou um tempo. Depois reparou que os clientes voltavam, e ninguém devolvia o brinquedo.", "loja", "pai:cruzado", "devolvia"],
  ["E aconteceu uma coisa incrível. A mesada do Nico, de vinte reais, passou a render mais do que antes.", "banco", "nico:comemora", "render", "coin"],
  dia(12, "R$ 12", "Dia doze. Doze reais. E o Nico chegou no pote da bicicleta com cento e vinte reais guardados.", "cozinha", "pote:BICICLETA|x", "cento e vinte"),
  ["Faltavam cento e oitenta. Nove semanas pela frente. E nenhuma pressa. Era a primeira vez na vida que ele não tinha pressa.", "cozinha", "nico:feliz", "pressa", "shine"],
  ["Foi aí que a vitrine da bicicleta ganhou uma plaquinha: promoção só hoje, metade do preço. Oportunidade imperdível!", "loja", "placa:SÓ HOJE|R$ 150|verm|80", "só hoje", "pop3"],
  ["O Nico sentiu o coração acelerar. Cento e cinquenta era menos do que ele tinha no pote.", "loja", "nico:surpreso", "acelerar"],
  ["A vontade gritou: compra agora! Mas ele respirou fundo, escreveu no caderninho, e foi pra casa.", "loja", "nico:pensa", "caderninho"],
  ["Ele não comprou. Dormiu pensando. E na manhã seguinte, o desejo continuava ali, intacto.", "quarto", "nico:feliz", "intacto", "shine"],
  ["Voltou na loja. A promoção tinha acabado. A bicicleta voltou ao preço normal. Mas o vendedor, que tinha visto tudo, piscou o olho.", "loja", "tia:feliz+nico:surpreso", "piscou"],
  ["Ele disse: eu mantenho o preço de ontem pra quem espera um dia. É a minha regra. Não conta pra ninguém.", "loja", "tia:aponta", "regra", "pop3"],
  ["Em toda cidade, quem espera paga menos. Mas só descobre quem tem paciência pra esperar.", "loja", "nico:aponta", "espera"],
  ["O Nico saiu da loja com a bicicleta azul, pagando cento e cinquenta reais à vista, com o dinheiro que ele mesmo guardou.", "rua", "nico:comemora", "bicicleta azul", "coin"],
  ["O Seu Tostão passou pedalando do lado, em uma bicicleta velha, e fez continência. Nem precisou cobrar.", "rua", "cobrador:feliz", "continência", "pop3"],
  ["Agora eu te conto o que ninguém te conta: na vida real, não tem Seu Tostão. Ninguém aparece pra te cobrar pelo eu quero.", "rua", "nico:aponta", "vida real", "pop"],
  ["Quem faz esse papel é você mesmo. E o pedágio de verdade chama regra das vinte e quatro horas.", "rua", "placa:REGRA|24 HORAS|ouro|90", "vinte e quatro", "shine"],
  ["Quando bater vontade de comprar, espera um dia. Se passou, era vontade. Se ficou, vira meta.", "rua", "nico:aponta", "meta"],
  ["Anote o desejo numa lista. Pergunte: eu preciso ou eu quero? E quanto isso vale em horas do meu trabalho?", "banco", "placa:PRECISO|OU QUERO?|ouro|90", "preciso"],
  ["Tem um segredo escondido aqui: o dinheiro que você não gasta por impulso é o mesmo que realiza o desejo grande.", "banco", "nico:pensa", "impulso", "shine"],
  ["Um exemplo ilustrativo: quem gasta vinte reais por semana em besteira que esquece no dia seguinte, em um ano são mil e quarenta reais.", "banco", "placa:R$ 20 POR SEMANA|R$ 1.040/ANO|verm|64", "mil e quarenta", "cash"],
  ["Mil e quarenta reais dão uma bicicleta boa. Ou a entrada de um computador. Ou um fundo de emergência pra sentir menos medo.", "banco", "nico:aponta", "bicicleta"],
  ["Valores ilustrativos, não é recomendação. Cada pessoa tem uma realidade, e tudo bem querer coisa boa.", "banco", "nico:aponta", "ilustrativos"],
  ["O problema nunca foi o querer. O problema é querer sem pensar. Querer com calma é só sonho com plano.", "rua", "nico:feliz", "plano", "shine"],
  ["E uma última dica do Seu Tostão: leia a página trinta e sete de tudo que você assina. Contrato, promoção, aplicativo.", "rua", "cobrador:aponta", "página", "pop3"],
  ["Muita coisa boa, e muita armadilha, mora nas letrinhas miúdas. Quem lê, economiza. Quem não lê, paga o pedágio.", "banco", "placa:LETRA MIÚDA|LEIA!|ouro|80", "letrinhas"],
  ["Agora me diz, de verdade: qual foi a última coisa que você quis e esqueceu no dia seguinte?", "rua", "nico:pensa", "esqueceu"],
  ["Comenta aí embaixo o seu último eu quero. E segue o canal pro próximo E se você.", "rua", "nico:aponta", "Comenta", "pop3"],
];
const longo = L.map((x) => T(x));

const A = [
  ["Na minha cidade, toda vez que você diz eu quero, aparece um cobrador de pedágio.", "rua", "nico:aponta", "pedágio", "pop", { pre: "Na minha cidade…" }],
  ["Ele sai de lixeira, de forno, de debaixo do sofá. Plim. Um real, por favor.", "sala", "cobrador:aponta", "Plim", "shine"],
  ["Eu disse eu quero uma figurinha. Plim. Um real.", "escola", "nico:surpreso", "figurinha", "cash"],
  ["Falei eu quero ir ao banheiro. Plim. Mais um real.", "escola", "nico:triste", "banheiro", "cash"],
  ["Tentei disfarçar: eu não quero nada. Plim. A palavra quero está lá, no meio.", "escola", "lucas:surpreso", "não quero", "shine"],
  ["Todo dia o preço sobe um real. No dia sete, sete reais por palavra.", "banco", "placa:DIA 7|R$ 7|verm|90", "sobe", "neg"],
  ["Minha mãe disse eu queria uma cadeira boa. Plim. Sete reais pra falar da própria dor nas costas.", "cozinha", "mae:triste", "cadeira", "neg"],
  ["Eu anotei no caderninho em vez de falar. Escrever não custa nada.", "quarto", "nico:comemora", "caderninho", "shine"],
  ["Mas o Seu Tostão tinha um segredo escondido na página trinta e sete.", "sala", "cobrador:cruzado", "segredo"],
  ["O vídeo completo está no canal: e se você pagasse um pedágio a cada eu quero?", "rua", "nico:aponta", "canal", "pop3"],
];
const B = [
  ["Imagina que a sua mesada fosse sumindo a cada palavra que você fala. Pois é, na minha cidade é assim.", "banco", "nico:triste", "mesada", "neg", { pre: "Imagina…" }],
  ["Eu tinha vinte reais. Disse eu quero um lanche. Plim. Eu quero um pirulito. Plim.", "loja", "nico:triste", "lanche", "cash"],
  ["O Seu Tostão, o cobrador, sabia até quando eu só pensava. Ele usa um chapéu com antena.", "rua", "cobrador:aponta", "antena", "sw"],
  ["No dia doze, eu já tinha pagado sessenta e oito reais. Só em palavras.", "banco", "placa:JÁ PAGUEI|R$ 68|verm|90", "sessenta e oito", "neg"],
  ["Foi quando eu segui o Seu Tostão até a casa dele. E vi um quarto cheio de potes.", "sala", "placa:POTES|CENTENAS|ouro|80", "potes", "shine"],
  ["Ele me disse: se o seu querer durar vinte e quatro horas, eu devolvo tudo.", "sala", "cobrador:aponta", "vinte e quatro", "shine"],
  ["Quase tudo que eu queria passou no dia seguinte. Só a bicicleta ficou.", "quarto", "nico:comemora", "bicicleta", "coin"],
  ["Na vida real não tem cobrador. Mas você pode esperar um dia. Valores ilustrativos.", "rua", "nico:aponta", "esperar"],
  ["No canal tem o vídeo completo. Comenta qual foi o último eu quero que você esqueceu.", "rua", "nico:aponta", "Comenta", "pop3"],
];
const T2 = (a) => a.map(T);
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const tx = (titulo, desc, v) => ({ shorts_titulo: titulo + " 💸 #shorts", youtube_titulo: titulo, tiktok: titulo + " 💸 #naminhacidade #educacaofinanceira #dinheiro #mesada", descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\nO vídeo completo está no canal: E se você pagasse um PEDÁGIO a cada eu quero?", tags: ["na minha cidade", "educação financeira", "grana com nico", "mesada", "e se", "pedágio"] });
const items = [
  ["nico/2026-12-03-pedagio-do-quero-longo", { ...base, titulo: "E se você pagasse um PEDÁGIO a cada eu quero?", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, trechos: longo,
    variante: { gancho: "e-se", premissa: "jogo", cta: "comenta", tom: "engracado" },
    thumb: { selo: "NA CIDADE DO NICO", linhas: ["EU QUERO", "*R$ 1*", "POR PALAVRA"], palco: [P("nico", 420, { pose: "surpreso", luz: true }), P("pai", 840, { ...COBR, pose: "aponta", luz: true })] },
    textos: { youtube_titulo: "E se você pagasse um PEDÁGIO a cada eu quero?", descricao: "Na cidade do Nico, toda vez que alguém diz eu quero, aparece o Seu Tostão com a maquininha: um real no primeiro dia, dois no segundo, e assim por diante. O Nico vai descobrir o segredo escondido na página trinta e sete do regulamento.\n\nValores ilustrativos, não é recomendação financeira.\n\nComenta: qual foi o seu último eu quero que passou no dia seguinte?", tags: ["e se", "e se você", "educação financeira", "mesada", "impulso", "grana com nico", "na minha cidade", "regra das 24 horas"] } }, { longo: "2026-12-03T21:00:00-03:00" }],
  ["nico/2026-12-03-pedagio-do-quero-curto1", { ...base, titulo: "Na minha cidade, toda vez que você diz eu quero, paga pedágio", velocidade: 1.18, formatos: ["9x16"], trechos: T2(A), variante: { gancho: "na-minha-cidade", premissa: "jogo", cta: "parte-2", tom: "engracado" }, textos: tx("Na minha cidade, toda vez que você diz eu quero, paga pedágio", "Na minha cidade, cada eu quero custa dinheiro. O preço sobe um real por dia.") }, { shorts: "2026-12-03T16:30:00-03:00" }],
  ["nico/2026-12-03-pedagio-do-quero-curto2", { ...base, titulo: "Imagina a sua mesada sumindo a cada palavra", velocidade: 1.18, formatos: ["9x16"], trechos: T2(B), variante: { gancho: "imagina-se", premissa: "dinheiro", cta: "comenta", tom: "engracado" }, textos: tx("Imagina a sua mesada sumindo a cada palavra que você fala", "O segredo do Seu Tostão: quase tudo que a gente quer passa em vinte e quatro horas.") }, { shorts: "2026-12-04T07:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
