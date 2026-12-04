// Grana com Nico (04/12/2026): "E se uma dívida de R$ 50 DOBRASSE todo dia?" — 1 longo 16:9 + 2 shorts 9x16.
// Números escalam dia a dia (50 × 2^(n-1)). Lição escondida: juros compostos contra você, pague cedo. Valores ilustrativos. Texto 100% nosso.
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
// ---- número por extenso (pt-BR) ----
const U = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const D = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const C = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
const ate999 = (n) => { if (n === 100) return "cem"; const c = Math.floor(n / 100), r = n % 100; const p = []; if (c) p.push(C[c]); if (r) p.push(r < 20 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? " e " + U[r % 10] : "")); return p.join(" e "); };
const ext = (n) => { if (n === 0) return "zero"; const g = [[1e9, "bilhão", "bilhões"], [1e6, "milhão", "milhões"], [1e3, "mil", "mil"]]; let r = n, out = []; for (const [v, sg, pj] of g) { const q = Math.floor(r / v); if (q) { out.push(v === 1e3 ? (q === 1 ? "mil" : ate999(q) + " mil") : ate999(q) + " " + (q === 1 ? sg : pj)); r %= v; } } if (r) out.push(ate999(r)); return out.length > 1 && (r === 0 || r < 100 || r % 100 === 0) ? out.slice(0, -1).join(", ") + " e " + out.at(-1) : out.join(", "); };
const val = (n) => 50 * 2 ** (n - 1);
const brl = (n) => "R$ " + val(n).toLocaleString("pt-BR");
const reais = (n) => ext(val(n)) + (val(n) >= 1e6 && val(n) % 1e6 === 0 ? " de reais" : " reais");
const tam = (n) => (brl(n).length > 14 ? 50 : brl(n).length > 11 ? 58 : brl(n).length > 8 ? 70 : 84);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const dia = (n, fala, fundo = "banco", spec, dest, som = "coin") => [`Dia ${ext(n)}. ` + (n <= 10 ? cap(reais(n)) + ". " : "") + fala, fundo, spec || `placa:DIA ${n}|${brl(n)}|verm|${tam(n)}`, dest || "Dia", som];

const longo = [
  ["No dia trinta, a dívida do Lucas era de vinte e seis bilhões de reais. Tudo começou com cinquenta reais.", "banco", `placa:DIA 30|${brl(30)}|verm|50`, "bilhões", "shine"],
  ["E se uma dívida de cinquenta reais dobrasse todo dia?", "banco", "placa:R$ 50|DOBRA TODO DIA|verm|64", "dobrasse", "pop", { pre: "E se…" }],
  ["Cinquenta reais. Menos que um jantar. Menos que um tênis de feira. Quase nada.", "rua", "nico:pensa", "quase nada"],
  ["Mas na cidade do Nico, existe um banco que empresta dinheiro pra qualquer criança. Sem papel, sem fila, sem pergunta.", "banco", "tia:feliz", "sem pergunta", "pop3"],
  ["A dona do banco é a Dona Cida. Simpática, de óculos, com um caderno enorme e uma caneta que nunca falha.", "banco", "tia:aponta", "Dona Cida"],
  ["E tem uma regra, escrita num cartaz bem grande na parede. A dívida dobra todo dia, até o dia em que você pagar.", "banco", "placa:REGRA DA CASA|TODO DIA × 2|verm|64", "dobra", "neg"],
  ["Ninguém leu o cartaz. Ninguém nunca lê o cartaz. A gente só quer o dinheiro.", "banco", "nico:surpreso+lucas:feliz", "cartaz", "pop3"],
  ["O Nico queria uma pipa-dragão. Aquelas gigantes, com cauda de vinte metros, que ganham a feira de pipas lá da praça.", "rua", "nico:feliz", "pipa-dragão", "shine"],
  ["Ela custava cinquenta reais. No cofrinho dele, tinha quarenta. Faltavam dez reais. Dez!", "quarto", "placa:COFRINHO|R$ 40|ouro|84", "dez reais", "coin"],
  ["Foi aí que o Lucas, o melhor amigo e maior palpiteiro da turma, deu a ideia: pega no banco, Nico! Paga depois!", "escola", "lucas:aponta+nico:pensa", "paga depois", "pop3"],
  ["O Lucas também queria uma coisa. Uma caixa de figurinhas raras. Cinquenta reais, igualzinho.", "escola", "lucas:comemora", "figurinhas"],
  ["Os dois entraram no banco, de mãos dadas, rindo. E a Dona Cida carimbou o papel sem nem levantar o olho.", "banco", "tia:feliz+nico:feliz", "carimbou", "pop"],
  ["Pronto. Dívida de cinquenta reais cada um. O Nico saiu pulando de alegria, com a pipa-dragão debaixo do braço.", "rua", "nico:comemora", "pulando", "pop3"],
  ["Em casa, a família do Nico tem regra pra tudo. O pai dirige entrega, a mãe costura, e a vó Dora sabe de tudo.", "sala", "pai+mae+vo", "família"],
  ["Na hora do jantar, a mãe viu a pipa. Filho, de onde veio essa pipa? O Nico engoliu seco: peguei emprestado no banco.", "cozinha", "mae:surpreso+nico:triste", "emprestado", "neg"],
  ["A mãe largou a colher. E quando vai pagar? O Nico deu de ombros: logo, mãe. Uma semana, no máximo.", "cozinha", "mae:cruzado+nico:pensa", "uma semana"],
  ["A mãe pegou o caderno de costura e começou a fazer conta. Ela sempre faz conta quando está nervosa.", "cozinha", "mae:pensa", "conta", "shine"],
  ["Ela escreveu os números, um embaixo do outro. E quando terminou, virou o caderno pro Nico. Dia sete: três mil e duzentos reais.", "cozinha", "placa:DIA 7|R$ 3.200|verm|80", "três mil", "cash"],
  ["O Nico riu. Mãe, é só cinquenta! A mãe respondeu baixinho: era. Agora ele dobra todo dia.", "cozinha", "nico:surpreso", "dobra todo dia", "neg"],
  ["Aquela noite, o Nico dormiu mal. Sonhou com uma pipa-dragão que cuspia notas de cinquenta e depois cobrava de volta.", "quarto", "nico:triste", "sonhou"],
  dia(1, "Era o primeiro dia. Uma dívida minúscula, quase simpática. O Nico olhou o painel e achou até bonitinho.", "banco"),
  ["O cofrinho tinha quarenta reais. Se ele tivesse juntado dez a mais, pagava naquele mesmo dia. E acabava a história.", "quarto", "placa:FALTAVAM|R$ 10|verm|90", "dez", "neg"],
  dia(2, "O Nico passou na frente do banco e nem entrou. Cem reais não pesam quando você acabou de ganhar uma pipa.", "rua"),
  ["O Lucas, esse sim, passou o dia na loja de figurinhas. Abriu cinquenta pacotes. Saiu com doze repetidas e uma dor de barriga.", "loja", "lucas:feliz", "repetidas", "pop3"],
  dia(3, "Era dia de mesada. O Nico recebeu vinte reais e correu pro banco. Mas lá, o preço já era outro.", "banco", `placa:DIA 3|${brl(3)}|verm|${tam(3)}`, "mesada"),
  ["Ele tinha quarenta mais vinte. Sessenta reais. E a dívida estava em duzentos. Faltava muito mais que dez reais.", "banco", "nico:triste", "sessenta", "neg"],
  ["A Dona Cida debruçou no balcão. Querido, volta amanhã. Mas amanhã vai ser mais caro. Eu não escrevo as regras, só carimbo.", "banco", "tia:aponta", "mais caro", "shine"],
  dia(4, "O Nico ficou olhando o painel. Cada vez que ele piscava, a dívida parecia ganhar mais um zero escondido.", "banco"),
  ["Tem um truque nessa história que ninguém conta pra criança. O primeiro dia dobra pouco. O quinto dobra um monte. O décimo dobra uma casa.", "rua", "nico:pensa", "dobra", "pop3"],
  ["No começo, a dívida parece uma formiga. No fim, é um elefante que aprendeu a correr.", "rua", "nico:pensa", "elefante", "shine"],
  dia(5, "O Nico acordou com a barriga gelada. Ele já tinha entendido o tamanho do problema.", "banco"),
  ["Ele contou pro pai. O pai contou os dedos. Depois contou a carteira. Depois tirou os dedos da carteira, porque a carteira estava vazia.", "sala", "pai:triste+nico:triste", "carteira", "neg"],
  dia(6, "Naquele dia, a vó Dora chamou o Nico na cozinha e serviu um pedaço de bolo. Sinal de que vinha conversa séria.", "cozinha", `placa:DIA 6|${brl(6)}|verm|${tam(6)}`, "bolo"),
  ["Sabe qual é a maior dívida da vida, meu neto? A que você deixa pra amanhã. Porque amanhã ela vem com juros, e com fome.", "cozinha", "vo:feliz", "amanhã", "shine"],
  ["O Nico engoliu o bolo e a vergonha juntos. E se a gente fizer um mutirão, vó? A vó sorriu: finalmente alguém falou a palavra mágica.", "cozinha", "vo:comemora+nico:feliz", "mutirão", "pop3"],
  ["E o mutirão começou. A vó assou vinte bolos de fubá. A mãe costurou dez bandeirinhas de festa junina, fora de época.", "cozinha", "vo:feliz+mae:feliz", "bolos", "pop"],
  ["O pai fez entregas até de madrugada. De bicicleta, de chinelo, de pijama. O Nico vendeu cada bolo na praça.", "rua", "pai:comemora+nico:comemora", "madrugada", "pop3"],
  ["E a pipa-dragão? O Nico levou pra feira e alugou por dez minutos. Cinco reais cada voo. Deu fila.", "rua", "nico:aponta", "pipa", "coin"],
  dia(7, "Chegou o dia sete. O Nico entrou no banco com uma sacola de moedas e uma lata cheia de notas amassadas.", "banco", `placa:DIA 7|${brl(7)}|verm|${tam(7)}`, "sacola"),
  ["A Dona Cida contou tudo. Moeda por moeda, nota por nota. Demorou quarenta minutos e ninguém na fila reclamou.", "banco", "tia:pensa", "contou", "coin"],
  ["Três mil e duzentos reais. Certinho. Ela carimbou: QUITADO. O Nico quase desmaiou de alívio.", "banco", "placa:QUITADO|R$ 3.200|ouro|80", "quitado", "shine"],
  ["Foram sete dias. Um tênis de feira custaria cinquenta. A pipa-dragão custou sessenta e quatro vezes mais.", "banco", "placa:PAGOU 64×|O QUE PEGOU|verm|58", "sessenta e quatro", "neg"],
  ["O Nico saiu do banco e se sentou no meio-fio. Pela primeira vez, entendeu a diferença entre dever e dever com juros.", "rua", "nico:pensa", "juros"],
  ["Ele podia ter pagado no dia um. Com o cofrinho, a mesada e uma ajuda. Era só ter feito.", "rua", "nico:triste", "dia um"],
  ["Mas o Nico aprendeu. E quem aprende não repete. A pipa-dragão ficou, e a lição também.", "rua", "nico:feliz", "lição", "shine"],
  ["E o Lucas? Ah, o Lucas. O Lucas tinha outra teoria. Eu pago só quando eu tiver dinheiro sobrando.", "escola", "lucas:cruzado", "sobrando", "pop3"],
  dia(8, "O painel do banco ficava na praça, bem no meio. Todo mundo via o nome do devedor e o valor. O Lucas passava de cabeça baixa.", "rua", `placa:LUCAS DEVE|${brl(8)}|verm|${tam(8)}`, "Lucas", "neg"),
  dia(9, "O Lucas, pra esquecer o problema, abriu mais pacotes de figurinhas. Dinheiro dele, diz ele. Dívida é dívida, diz o painel.", "loja", `placa:LUCAS DEVE|${brl(9)}|verm|${tam(9)}`, "figurinhas"),
  dia(10, "O Nico passou na praça e viu uma multidão em volta do painel, com o nome do Lucas piscando.", "rua", `placa:LUCAS DEVE|${brl(10)}|verm|${tam(10)}`, "multidão"),
  ["O Nico chamou o Lucas pra conversar. Lucas, paga agora! Dá pra fazer mutirão! O Lucas só balançou a cabeça.", "escola", "nico:aponta+lucas:triste", "paga agora"],
  ["Eu tô sem coragem, Nico. Toda vez que eu penso, o número cresce mais ainda. Se eu não olho, parece que não existe.", "escola", "lucas:triste", "não olho", "shine"],
  ["Essa é a maior pegadinha das dívidas. A gente foge do número. E o número, bem nutrido, só cresce.", "escola", "nico:pensa", "foge", "neg"],
  dia(11, "Cinquenta mil reais. O pai do Lucas descobriu. Ele ficou calado, branco, com os olhos arregalados, olhando o filho como quem olha um fantasma.", "sala", `placa:LUCAS DEVE|${brl(11)}|verm|${tam(11)}`, "fantasma"),
  dia(12, "O Lucas tentou vender a bicicleta. Ofereceram trezentos reais. A dívida já era de cem mil, e a bicicleta, de trezentos.", "loja", `placa:LUCAS DEVE|${brl(12)}|verm|${tam(12)}`, "bicicleta", "neg"),
  ["Vendeu o videogame. Vendeu o tênis que brilha. Vendeu até o pônei. O pônei, coitado, voltou sozinho no dia seguinte.", "loja", "lucas:triste", "pônei", "pop3"],
  dia(13, "Duzentos mil. O Lucas vendeu tudo o que tinha e juntou mil e oitocentos reais. A diferença era tamanha que ele riu de nervoso.", "banco", `placa:LUCAS DEVE|${brl(13)}|verm|${tam(13)}`, "riu", "neg"),
  dia(14, "Quatrocentos mil. A cidade inteira já falava disso. No açougue, no ponto de ônibus, na fila da padaria.", "rua", `placa:LUCAS DEVE|${brl(14)}|verm|${tam(14)}`, "cidade inteira"),
  ["O seu Tonico, da padaria, fez uma promoção: pão de sal a vinte centavos pra quem ajudasse o Lucas. Ajudou. Mas não resolveu.", "loja", "tia:feliz", "padaria", "pop3"],
  dia(15, "Oitocentos e dezenove mil. A Dona Cida chamou os dois, Nico e Lucas, pra uma conversa no fundo do banco.", "banco", `placa:LUCAS DEVE|${brl(15)}|verm|${tam(15)}`, "conversa"),
  ["Ela abriu o caderno enorme. Olhou nos olhos do Lucas e falou sem raiva, quase com carinho. Isso não é maldade, querido. É matemática.", "banco", "tia:aponta+lucas:triste", "matemática", "shine"],
  ["Se você pagar hoje, são oitocentos e dezenove mil. Amanhã, um milhão seiscentos e trinta e oito mil. É assim que funciona.", "banco", "tia:pensa", "amanhã", "cash"],
  ["O Lucas não chorou. Mas os olhos ficaram tão cheios que deu pra ver o reflexo do painel dentro deles.", "banco", "lucas:triste", "reflexo", "neg"],
  ["Foi quando o Nico, que não tinha obrigação nenhuma, apoiou a mão no ombro do amigo. Eu fico aqui com você.", "banco", "nico:feliz+lucas:triste", "ombro", "pop"],
  ["Só que ficar do lado não paga conta. O Lucas olhou o painel de novo, respirou fundo e decidiu não olhar mais.", "banco", "lucas:cruzado", "não olhar", "neg"],
  dia(16, "Um milhão e meio. Uma casa de campo, com piscina e cavalo, custava menos que aquilo.", "rua", `placa:LUCAS DEVE|${brl(16)}|verm|${tam(16)}`, "casa de campo"),
  dia(17, "Três milhões e pouco. Dava pra comprar a pracinha inteira. Com banco, coreto, árvore e pombo.", "rua", `placa:LUCAS DEVE|${brl(17)}|verm|${tam(17)}`, "pracinha"),
  dia(18, "Seis milhões e meio. A mãe do Lucas começou a vender doce na porta de casa. Não adiantou muito. Mas ela não parou.", "rua", `placa:LUCAS DEVE|${brl(18)}|verm|${tam(18)}`, "doce"),
  dia(19, "Treze milhões. O Nico olhou o painel e disse: se a gente parar de dobrar, ainda dá pra respirar. Mas não parava.", "rua", `placa:LUCAS DEVE|${brl(19)}|verm|${tam(19)}`, "respirar"),
  dia(20, "Vinte e seis milhões. O dia em que o painel ganhou um refletor e uma plaquinha: dívida mais cara da história do banco.", "banco", `placa:DIA 20|${brl(20)}|verm|${tam(20)}`, "refletor", "shine"),
  ["A cidade fez fila pra ver. Teve vendedor de pipoca, de algodão-doce e até de camiseta com o rosto do Lucas. Coitado.", "rua", "lucas:triste", "camiseta", "pop3"],
  ["O Nico foi até o Lucas, com a vó Dora do lado. A vó entregou uma marmita e uma frase: a gente não paga a dívida do outro, mas pode ficar do lado.", "rua", "vo:feliz+nico:feliz", "marmita", "shine"],
  ["O Lucas comeu em silêncio. Depois pediu desculpas por ter dado aquele palpite lá no começo. O Nico riu: a gente erra junto, aprende junto.", "rua", "lucas:feliz+nico:comemora", "desculpas", "pop"],
  dia(21, "Cinquenta e dois milhões. O pai do Lucas chamou um advogado. O advogado leu o cartaz. Depois largou o caso.", "banco", `placa:LUCAS DEVE|${brl(21)}|verm|${tam(21)}`, "advogado"),
  dia(22, "Cento e quatro milhões. Tinha gente na cidade apostando se o painel ia aguentar o tamanho do número. Spoiler: não aguentou.", "banco", `placa:LUCAS DEVE|${brl(22)}|verm|${tam(22)}`, "painel"),
  dia(23, "Duzentos e nove milhões. A Dona Cida teve que chamar um técnico. O painel estava rangendo, piscando e soltando uma fumacinha.", "banco", `placa:LUCAS DEVE|${brl(23)}|verm|${tam(23)}`, "fumacinha", "neg"),
  dia(24, "Quatrocentos e dezenove milhões. O técnico instalou um painel novo, com dois zeros extras. Pra dívida não passar vergonha.", "banco", `placa:LUCAS DEVE|${brl(24)}|verm|${tam(24)}`, "zeros"),
  dia(25, "Oitocentos e trinta e oito milhões. Quase um bilhão. A cidade parou. Era uma dívida maior que o orçamento da cidade inteira.", "rua", `placa:LUCAS DEVE|${brl(25)}|verm|${tam(25)}`, "cidade inteira", "cash"),
  ["A prefeita foi até o banco. Dona Cida, isso é possível? Ela abriu o caderno e disse com a calma de sempre: é a regra, prefeita.", "banco", "tia:pensa+mae:surpreso", "prefeita", "pop3"],
  dia(26, "Um bilhão seiscentos e setenta e sete milhões. O Lucas apareceu na televisão local. Entrevistaram até o pônei.", "rua", `placa:LUCAS DEVE|${brl(26)}|verm|${tam(26)}`, "televisão"),
  dia(27, "Três bilhões trezentos e cinquenta e cinco milhões. A cidade fez uma vaquinha de cinco reais por cabeça. Arrecadou quatro mil e trezentos.", "rua", `placa:LUCAS DEVE|${brl(27)}|verm|${tam(27)}`, "vaquinha", "coin"),
  dia(28, "Seis bilhões setecentos e dez milhões. O Lucas parou de fugir. Foi sozinho até a praça e sentou embaixo do painel.", "rua", `placa:LUCAS DEVE|${brl(28)}|verm|${tam(28)}`, "sentou", "shine"),
  dia(29, "Treze bilhões quatrocentos e vinte e um milhões. O Nico sentou ao lado dele. A vó Dora, do outro. Depois a mãe, o pai, a Dona Cida.", "rua", `placa:LUCAS DEVE|${brl(29)}|verm|${tam(29)}`, "ao lado", "pop3"),
  dia(30, "Vinte e seis bilhões, oitocentos e quarenta e três milhões. Na praça, um silêncio de igreja. O painel piscou três vezes. E apareceu uma palavra: ERRO.", "rua", `placa:DIA 30|${brl(30)}|verm|50`, "erro", "neg"),
  ["Ele tinha estourado. O número não cabia mais nas casinhas do painel. A multidão aplaudiu, riu, e alguém soltou um rojão.", "rua", "lucas:surpreso+nico:surpreso", "rojão", "pop3"],
  ["A Dona Cida limpou a garganta e anunciou a única coisa que ela podia anunciar: a dívida continua. Mas o Lucas pode pagar em parcelas.", "banco", "tia:aponta", "parcelas", "shine"],
  ["Parcelas de quanto? Vinte reais por semana. A vó Dora ajudou a fazer a conta, e a mãe conferiu no caderno de costura.", "banco", "vo:pensa+mae:pensa", "vinte reais", "coin"],
  ["Vinte e seis bilhões, oitocentos e quarenta e três milhões, dividido por vinte reais por semana, dá mais de um bilhão de semanas.", "banco", "placa:SEMANAS|1,3 BI|ouro|84", "bilhão de semanas", "cash"],
  ["Isso dá vinte e cinco milhões de anos. O Lucas fez as contas e riu de desespero. Terminar de pagar só no ano vinte e cinco milhões.", "banco", "lucas:surpreso", "milhões de anos", "neg"],
  ["Mas ele aceitou. E hoje, toda segunda, o Lucas varre a calçada do banco pra pagar a parcela. Com um sorriso. De vez em quando.", "banco", "lucas:feliz", "varre", "pop3"],
  ["No fim, o Nico sentou com o Lucas e escreveu no caderno duas frases. Uma pra cada um. Pra nunca esquecer.", "rua", "nico:pensa+lucas:pensa", "duas frases", "shine"],
  ["Dívida pequena, paga cedo, é só um incômodo. Dívida pequena, esquecida, é um monstro com dentes que cresce no escuro.", "rua", "nico:aponta", "monstro", "neg"],
  ["O que fez a pipa-dragão custar sessenta e quatro vezes mais não foi o preço. Foi o tempo. A cada dia de espera, o preço dobrava.", "rua", "nico:pensa", "tempo", "shine"],
  ["Esse é o mesmo motor dos juros compostos. Quando ele trabalha a seu favor, vira patrimônio. Quando trabalha contra, vira o Lucas.", "rua", "placa:JUROS COMPOSTOS|A FAVOR OU CONTRA|ouro|50", "juros compostos", "shine"],
  ["Lição um: pague logo. Lição dois: se não conseguir, converse antes que o número cresça. Lição três: olhar pro número dói menos que fugir dele.", "rua", "nico:aponta", "pague logo", "pop3"],
  ["E lição quatro: antes de pegar qualquer dinheiro emprestado, leia o cartaz. O cartaz sempre está na parede.", "banco", "tia:feliz+nico:feliz", "cartaz", "pop"],
  ["O Nico guardou a pipa-dragão no armário. Quando olha pra ela, lembra do dia sete, do mutirão e da vó Dora com o bolo de fubá.", "quarto", "nico:feliz", "pipa", "shine"],
  ["Ele juntou o cofrinho de novo. Quarenta e dois reais. E decidiu: da próxima vez, ele só compra quando tiver tudo na mão.", "quarto", "placa:COFRINHO|R$ 42|ouro|84", "tudo na mão", "coin"],
  ["Mas e você? Se tivesse pegado cinquenta reais emprestados naquele banco, em que dia você teria pago?", "banco", "nico:aponta", "em que dia", "pop3"],
  ["Comenta aqui embaixo o dia em que você pagaria. E se conhece alguém que deixa dívida pra depois, manda esse vídeo pra essa pessoa.", "rua", "nico:feliz", "comenta", "pop"],
  ["Valores ilustrativos, nenhum banco dobra dívida todo dia. Mas a regra do tempo, essa vale. Até o próximo vídeo do Grana com Nico!", "rua", "nico:comemora", "tempo", "shine"],
];

const A = [
  ["Eu devia cinquenta reais. No dia trinta, eu devia vinte e seis bilhões.", "banco", `placa:DIA 30|${brl(30)}|verm|50`, "bilhões", "neg", { pre: "E se…" }],
  ["Na minha cidade, o banco empresta pra criança. Só que a dívida dobra todo dia.", "banco", "placa:R$ 50|× 2 POR DIA|verm|64", "dobra", "pop"],
  ["Peguei cinquenta pra comprar uma pipa-dragão. Faltavam dez reais no meu cofrinho.", "quarto", "nico:triste", "dez reais"],
  [`Dia três. ${ext(200)} reais. Dia cinco. ${ext(800)} reais. Eu já estava com frio na barriga.`, "banco", `placa:DIA 5|${brl(5)}|verm|84`, "frio", "coin"],
  [`Dia sete. ${ext(3200)} reais. Foi o mês de salário do meu pai, por causa de uma pipa.`, "banco", `placa:DIA 7|${brl(7)}|verm|80`, "salário", "cash"],
  ["Minha vó fez vinte bolos, minha mãe costurou até de madrugada, e a gente pagou.", "cozinha", "vo:comemora+mae:feliz", "mutirão", "pop3"],
  ["Já o meu amigo Lucas disse que pagava depois. No dia trinta, o painel quebrou.", "rua", "lucas:triste", "quebrou", "neg"],
  ["O que aconteceu com ele? O vídeo completo está no canal. E você, pagaria no dia um?", "banco", "nico:aponta", "dia um", "shine"],
];
const B = [
  ["Cinquenta reais. Esse é o preço da pipa-dragão. Só que eu paguei três mil e duzentos.", "rua", "nico:surpreso", "três mil", "neg", { pre: "E se…" }],
  ["Na minha cidade, o banco empresta sem papel. Mas tem um cartaz na parede que ninguém lê.", "banco", "tia:aponta", "cartaz", "pop"],
  ["O cartaz diz: a dívida dobra todo dia. Dia um, cinquenta. Dia dois, cem. Dia três, duzentos.", "banco", "placa:DIA 3|R$ 200|verm|84", "dobra", "coin"],
  ["Dia dez, vinte e cinco mil e seiscentos reais. Meu amigo Lucas deve isso até hoje.", "rua", `placa:LUCAS DEVE|${brl(10)}|verm|${tam(10)}`, "Lucas", "neg"],
  ["A dívida cresce devagar no começo. Depois ela corre. É igual a uma bola de neve rolando morro abaixo.", "rua", "nico:pensa", "bola de neve", "shine"],
  ["A lição é simples: dívida pequena, paga cedo, não assusta ninguém.", "rua", "nico:aponta", "paga cedo", "pop3"],
  ["Só que o Lucas escolheu fugir do número. O que ele ganhou? O vídeo completo está no canal.", "rua", "lucas:triste", "fugir", "neg"],
  ["Comenta: qual foi a maior dívida que você já deixou pra depois?", "banco", "nico:feliz", "comenta", "pop"],
];
const T2 = (a) => a.map(T);
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const LINK = "O vídeo completo está no canal: E se uma dívida de R$ 50 DOBRASSE todo dia?";
const tx = (titulo, desc) => ({ shorts_titulo: titulo + " 💸 #shorts", youtube_titulo: titulo, tiktok: titulo + " 💸 #ese #dinheiro #educacaofinanceira #juroscompostos #divida", descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\n" + LINK, tags: ["e se", "e se você", "dívida", "juros compostos", "educação financeira", "grana com nico", "dinheiro", "dobrar"] });
const items = [
  ["nico/2026-12-05-divida-dobra-longo", { ...base, titulo: "E se uma dívida de R$ 50 DOBRASSE todo dia?", gancho: "R$ 50 VIRA R$ 26 BI", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, trechos: longo.map(T),
    variante: { gancho: "e-se", premissa: "dinheiro", cta: "comenta", tom: "engracado" },
    thumb: { curta: "R$ 50 = R$ 26 BI", selo: "GRANA COM NICO", linhas: ["R$ 50 DOBRANDO", "*30 DIAS*", "= R$ 26 BI"], palco: [P("nico", 420, { pose: "surpreso", luz: true }), P("placa", 840, { y: 360, rotulo: "DIA 30", valor: "R$ 26 BI", cor: "verm", w: 520, h: 170, tam: 80 })] },
    textos: { youtube_titulo: "E se uma dívida de R$ 50 DOBRASSE todo dia?", descricao: "Na cidade do Nico, o banco empresta cinquenta reais pra qualquer criança. Só tem uma regra, escrita num cartaz que ninguém lê: a dívida dobra todo dia. O Nico pagou no dia sete, com mutirão da família. O Lucas deixou pra depois, e no dia trinta o painel do banco quebrou. Dia a dia, os números mostram como os juros compostos podem trabalhar contra você.\n\nValores ilustrativos, não é recomendação financeira. Nenhum banco dobra dívida todo dia: a lição é sobre juros compostos, pagar cedo e não fugir do número.\n\nComenta: em que dia você pagaria a dívida de R$ 50?", tags: ["e se", "e se você", "dívida", "juros compostos", "educação financeira", "grana com nico", "dobrar dinheiro", "pagar dívida", "dinheiro"] } }, { longo: "2026-12-05T20:00:00-03:00" }],
  ["nico/2026-12-05-divida-dobra-curto1", { ...base, titulo: "E se uma dívida de R$ 50 virasse R$ 26 bilhões?", gancho: "R$ 50 VIRA R$ 26 BI", velocidade: 1.18, formatos: ["9x16"], trechos: T2(A), variante: { gancho: "e-se", premissa: "dinheiro", cta: "pergunta", tom: "engracado" }, textos: tx("E se uma dívida de R$ 50 virasse R$ 26 bilhões?", "Dia 7: R$ 3.200. Dia 30: R$ 26 bilhões. Tudo de uma pipa de R$ 50.") }, { shorts: "2026-12-04T07:30:00-03:00" }],
  ["nico/2026-12-05-divida-dobra-curto2", { ...base, titulo: "Paguei R$ 3.200 por uma pipa de R$ 50", gancho: "PIPA DE R$ 3.200", velocidade: 1.18, formatos: ["9x16"], trechos: T2(B), variante: { gancho: "na-minha-cidade", premissa: "dinheiro", cta: "comenta", tom: "engracado" }, textos: tx("Paguei R$ 3.200 por uma pipa de R$ 50", "Na minha cidade, a dívida dobra todo dia. No dia 7, a pipa custava 64 vezes mais.") }, { shorts: "2026-12-04T19:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
