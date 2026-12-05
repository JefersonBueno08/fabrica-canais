// Grana com Nico (05/12/2026): "E se seu salário subisse 1% por DIA?" — pai guarda um pouco todo dia (sobe 1%/dia), mãe gasta tudo (cai 1%/dia).
// 1 longo 16:9 + 2 shorts 9x16. Números calculados no código (2000 × 1,01^n e 2000 × 0,99^n). Lição escondida: pequenos hábitos compostos. Valores ilustrativos. Texto 100% nosso.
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
const pai = (n) => Math.round(2000 * 1.01 ** n), mae = (n) => Math.round(2000 * 0.99 ** n);
const mae2 = (n) => Math.round(mae(200) * 1.01 ** (n - 200));
const br = (v) => "R$ " + v.toLocaleString("pt-BR");
const rs = (v) => ext(v) + (v === 1 ? " real" : " reais");
const tm = (v) => (br(v).length > 8 ? 70 : 84);
const PP = (n) => `placa:DIA ${n}|${br(pai(n))}|ouro|${tm(pai(n))}`;
const MM = (n) => `placa:DIA ${n}|${br(mae(n))}|verm|${tm(mae(n))}`;

const longo = [
  [`Dia trezentos e sessenta e cinco. O salário do meu pai: ${rs(pai(365))}. O da minha mãe: ${rs(mae(365))}. Os dois começaram com dois mil.`, "sala", `placa:DIA 365|${br(pai(365))}|ouro|60`, "dois mil", "shine"],
  ["E se o seu salário subisse um por cento por dia?", "banco", "placa:SALÁRIO|+1% POR DIA|ouro|64", "um por cento", "pop", { pre: "E se…" }],
  ["Um por cento. Parece nada. É menos que a gorjeta de um lanche. Dá vinte reais num salário de dois mil.", "rua", "nico:pensa", "nada"],
  ["Mas na cidade do Nico, esse um por cento mexe com tudo. Porque ele vem todo santo dia. Sem folga. Sem feriado.", "rua", "nico:aponta", "todo santo dia", "pop3"],
  ["O Nico mora com o pai, a mãe e a vó Dora. O pai dirige entrega. A mãe costura. A vó sabe de tudo.", "sala", "pai+mae+vo", "família"],
  ["Os dois ganham igualzinho: dois mil reais por mês. Ninguém na casa é rico, ninguém é pobre. É uma casa normal.", "sala", "placa:SALÁRIO DE CADA UM|R$ 2.000|ouro|80", "dois mil", "coin"],
  ["Até que numa segunda-feira apareceu um cartaz novo na porta do banco, assinado pela Dona Cida.", "banco", "tia:aponta", "cartaz", "pop3"],
  ["O cartaz dizia: quem guardar um pouquinho hoje, ganha um por cento a mais amanhã. Quem gastar tudo, perde um por cento.", "banco", "placa:GUARDOU +1%|GASTOU TUDO -1%|ouro|50", "um por cento", "shine"],
  ["Todo dia. Pra sempre. Sem limite de tempo. Quem quiser, pode olhar o painel da praça pra ver como está o seu salário.", "rua", "tia:feliz", "painel", "pop"],
  ["O pai leu o cartaz, coçou o queixo e fez uma conta de cabeça. Guardar cinco reais por dia não faz falta pra ninguém.", "sala", "pai:pensa", "cinco reais", "coin"],
  ["Já a mãe leu o cartaz e riu. Um por cento? Isso é migalha! Eu só compro o que me faz feliz. Vida curta, filho.", "sala", "mae:feliz", "migalha", "pop3"],
  ["E assim a casa do Nico virou um experimento. De um lado do sofá, o pai. Do outro lado, a mãe. No meio, o Nico, com um caderno.", "sala", "pai:pensa+mae:cruzado", "experimento", "shine"],
  ["A vó Dora serviu bolo e avisou: eu não me meto. Mas guardem as notinhas. Número a gente não discute, a gente confere.", "cozinha", "vo:aponta", "notinhas", "pop"],
  [`Dia um. O pai guardou cinco reais no pote. A mãe comprou um sorvete de doze. No painel: pai, ${rs(pai(1))}. Mãe, ${rs(mae(1))}.`, "rua", PP(1), "Dia", "coin"],
  ["Uma diferença de quarenta reais. Ninguém nem olhou. O Nico anotou no caderno e foi pra escola, bocejando.", "escola", "nico:feliz", "quarenta reais"],
  [`Dia dois. Pai, ${rs(pai(2))}. Mãe, ${rs(mae(2))}. Oitenta reais de diferença. A mãe deu de ombros: depois eu recupero.`, "sala", PP(2), "oitenta", "coin"],
  [`Dia três. O pai guardou outros cinco. A mãe comprou uma blusa que nem combinava com nada. Pai, ${ext(pai(3))}. Mãe, ${ext(mae(3))}.`, "loja", MM(3), "blusa", "neg"],
  [`Dia cinco. Pai, ${rs(pai(5))}. Mãe, ${rs(mae(5))}. Duzentos reais de diferença. Ainda cabe num cafezinho.`, "cozinha", PP(5), "cafezinho"],
  [`Dia sete. Uma semana. Pai, ${rs(pai(7))}. Mãe, ${rs(mae(7))}. Duzentos e oitenta reais de diferença. Ainda parece pouco.`, "sala", PP(7), "semana", "coin"],
  ["E aqui está o primeiro truque. Nas primeiras semanas, ninguém sente nada. É como uma planta que cresce debaixo da terra.", "rua", "nico:pensa", "planta", "shine"],
  ["Você rega, rega, rega e não vê nada. E aí, quando você desiste, ela brotou. Pro lado de quem não desistiu.", "rua", "nico:aponta", "desiste", "pop3"],
  [`Dia dez. Pai, ${rs(pai(10))}. Mãe, ${rs(mae(10))}. Quatrocentos reais de diferença. A mãe parou de rir e começou a olhar o painel de lado.`, "rua", PP(10), "painel", "coin"],
  ["O Lucas, o melhor amigo do Nico, achou o sistema genial. Ele ganhava três reais de mesada e guardava um. Era o mais disciplinado da turma.", "escola", "lucas:feliz", "Lucas", "pop3"],
  [`Dia catorze. Pai, ${rs(pai(14))}. Mãe, ${rs(mae(14))}. A diferença já era de quinhentos e sessenta e dois reais. Mais que uma geladeira usada.`, "loja", PP(14), "geladeira", "coin"],
  ["A mãe resolveu reagir. Gastou menos? Não. Gastou mais. Comprou um liquidificador, um tapete e um peixe de aquário.", "loja", "mae:triste", "peixe", "neg"],
  ["O peixe se chamava Seu Moreira. Morreu em dois dias. Mas o tapete aguentou firme.", "sala", "mae:surpreso", "tapete", "pop3"],
  [`Dia vinte. Pai, ${rs(pai(20))}. Mãe, ${rs(mae(20))}. Oitocentos e quatro reais de diferença. O pai usou o aumento pra consertar o pneu da moto.`, "rua", PP(20), "pneu", "coin"],
  ["A moto do pai, que vivia quebrando, parou de quebrar. Mais entregas por dia. Mais gorjeta. Mais um por cento, ainda por cima.", "rua", "pai:comemora", "moto", "pop"],
  ["Esse é o segredo do dinheiro que nasce do dinheiro. Ele não vem só do juro. Vem das decisões que o juro libera.", "rua", "nico:pensa", "decisões", "shine"],
  [`Dia trinta. Um mês inteiro. Pai, ${rs(pai(30))}. Mãe, ${rs(mae(30))}. Mil duzentos e dezessete reais de diferença. A conta da mãe fechou no vermelho.`, "sala", PP(30), "mês", "shine"],
  ["O pai guardou cento e cinquenta reais no mês inteiro. E ganhou seiscentos e noventa e seis a mais por causa disso. Isso dá quase cinco pra um.", "sala", "placa:GUARDOU R$ 150|GANHOU R$ 696|ouro|50", "cinco pra um", "cash"],
  ["O Nico bateu na mesa. Pai, isso é mágico! O pai sorriu: não é mágica, filho. É paciência com juros. É a mesma coisa.", "sala", "nico:comemora+pai:feliz", "paciência", "pop3"],
  ["A mãe ficou olhando o painel. Estava com mil quatrocentos e setenta e nove reais, e o salário caindo todo dia. Finalmente ela sentou.", "sala", "mae:triste", "sentou", "neg"],
  ["Ela abriu o caderno do Nico, leu cada linha, e disse baixinho: eu estou perdendo dinheiro por causa de gastos que eu nem lembro.", "sala", "mae:pensa", "gastos", "shine"],
  ["Parou de comprar? Quase. Prometeu parar. Mas na hora da liquidação, a promessa escorregou e caiu no carrinho.", "loja", "mae:triste", "liquidação", "neg"],
  [`Dia quarenta. Pai, ${rs(pai(40))}. Mãe, ${rs(mae(40))}. Mil seiscentos e quarenta reais de diferença. O pai mandou pintar a casa.`, "rua", PP(40), "pintar", "coin"],
  ["A vó Dora olhou a casa nova, amarela e brilhante, e falou: antes cabiam cinco na foto. Agora cabe uma casa inteira.", "cozinha", "vo:feliz", "foto", "pop"],
  [`Dia cinquenta. Pai, ${rs(pai(50))}. Mãe, ${rs(mae(50))}. A diferença passou de dois mil reais. Mais que um salário inteiro de um dos dois.`, "banco", PP(50), "salário inteiro", "cash"],
  ["Foi quando a Dona Cida chamou o pai no banco. Seu Antônio, o senhor está virando referência. Todo mundo quer saber seu segredo.", "banco", "tia:feliz+pai:feliz", "segredo", "pop3"],
  ["O pai respondeu com a maior simplicidade do mundo: eu não tenho segredo. Eu só faço todo dia. Mesmo quando dá preguiça.", "banco", "pai:aponta", "todo dia", "shine"],
  [`Dia sessenta. Pai, ${rs(pai(60))}. Mãe, ${rs(mae(60))}. Dois meses. A mãe quase chorou ao ver que o salário dela já não pagava as contas.`, "rua", MM(60), "contas", "neg"],
  ["Sabe o que dói mais? Não é o número. É perceber que você escolheu cada centavo desse número. Sem ninguém forçar.", "sala", "mae:triste", "escolheu", "neg"],
  ["O Nico sentou no colo da mãe e falou: mãe, eu também já gastei tudo uma vez. Dá pra voltar. A mãe sorriu, meio chorando.", "sala", "mae:triste+nico:feliz", "voltar", "pop"],
  [`Dia setenta. Pai, ${rs(pai(70))}. Mãe, ${rs(mae(70))}. Marco histórico: o salário do pai dobrou. E o da mãe caiu pra menos da metade.`, "banco", PP(70), "dobrou", "shine"],
  ["Perceba a ironia. O pai guardou cinco reais por dia. A mãe gastou dez a mais por dia. Quase a mesma coisa. E o resultado ficou quatro vezes diferente.", "sala", "nico:pensa", "ironia", "pop3"],
  ["Nessa época, o Lucas fez um comentário que mudou o jogo: e se a gente ensinar isso pra turma toda? O Nico arregalou o olho.", "escola", "lucas:aponta+nico:surpreso", "turma", "pop3"],
  ["Eles montaram um clube na escola. O Clube do Um por Cento. Pra entrar, era só guardar um pouquinho por dia. A lista passou de dez nomes.", "escola", "nico:comemora+lucas:comemora", "clube", "pop"],
  [`Dia oitenta. Pai, ${rs(pai(80))}. Mãe, ${rs(mae(80))}. O pai comprou uma bicicleta nova pro Nico. Pagou à vista, sem parcela, sem susto.`, "loja", PP(80), "bicicleta", "coin"],
  ["O Nico aprendeu a conversar com o vendedor. Desconto, moço? O moço riu: com um cliente desses, até pago eu.", "loja", "nico:aponta", "desconto", "pop3"],
  [`Dia cem. Cem dias. Pai, ${rs(pai(100))}. Mãe, ${rs(mae(100))}. A diferença chegou a quatro mil seiscentos e setenta e oito reais.`, "banco", PP(100), "cem dias", "shine"],
  ["A cidade inteira parou pra olhar. Na praça, o painel mostrava duas barras. Uma subindo devagar. Outra caindo devagar. Um X enorme.", "rua", "placa:PAI × MÃE|DIA 100|ouro|64", "X", "pop3"],
  ["E tem uma coisa curiosa nessa história. A subida de cima parece lenta. A queda de baixo também. Mas o X só aumenta.", "rua", "nico:pensa", "X", "shine"],
  ["Dá pra ver o poder do tempo bem no meio do caminho. No começo, tudo parecia empatado. Agora, são dois mundos diferentes.", "rua", "nico:aponta", "dois mundos", "pop"],
  [`Dia cento e vinte. Pai, ${rs(pai(120))}. Mãe, ${rs(mae(120))}. O pai matriculou a vó num curso de pintura. Ela sempre quis.`, "cozinha", PP(120), "pintura", "coin"],
  ["A vó Dora pintou o primeiro quadro: a família inteira, de mãos dadas, na frente da casa amarela. Mas faltava uma pessoa sorrindo de verdade.", "cozinha", "vo:pensa", "quadro", "shine"],
  ["Era a mãe. A mãe, de cabeça baixa, olhando o chão. A vó pintou assim mesmo. Porque pintura boa não mente.", "sala", "mae:triste", "mente", "neg"],
  [`Dia cento e cinquenta. Pai, ${rs(pai(150))}. Mãe, ${rs(mae(150))}. Quatrocentos e quarenta e três reais. A mãe estava mais pobre que no primeiro dia da faculdade.`, "rua", MM(150), "faculdade", "neg"],
  ["Naquela noite, a mãe não dormiu. Ficou na sala, olhando o quadro da vó Dora. De madrugada, ela escreveu um bilhete no espelho do banheiro. Tentar, de novo.", "sala", "mae:pensa", "bilhete", "shine"],
  ["O bilhete dizia: hoje, nada de compra por impulso. Hoje, cinco reais no pote. Só cinco. Se der, amanhã mais cinco.", "sala", "placa:HOJE|R$ 5 NO POTE|ouro|64", "cinco reais", "coin"],
  ["Foi o dia mais difícil da vida dela. Ela guardou os cinco reais. Aqueles cinco reais pareciam pesar dez quilos.", "sala", "mae:feliz", "pesar", "pop3"],
  [`Dia cento e oitenta. Pai, ${rs(pai(180))}. Mãe, ${rs(mae(180))}. A mãe guardava um dia, escorregava no outro. O painel ainda caía. Faltava firmeza.`, "banco", PP(180), "chave", "shine"],
  ["Esse é o ponto que quase ninguém conta. Mudar de direção exige repetição. Tentar um dia não basta: tem que ser todo dia.", "rua", "nico:pensa", "parar de cair", "pop3"],
  [`Dia duzentos. Pai, ${rs(pai(200))}. Mãe, ${rs(mae(200))}. A diferença: quatorze mil trezentos e sessenta e quatro reais.`, "banco", PP(200), "duzentos", "cash"],
  ["Mas naquele dia, a mãe cravou a decisão de vez. E o painel mostrou algo novo. A barra dela, que só descia, finalmente virou. Pra cima. Devagar. Um por cento.", "rua", "placa:MÃE|VIROU PRA CIMA|ouro|64", "virou", "shine"],
  ["O Nico gritou na praça: ela virou, ela virou! O Lucas jogou o boné pro alto. E o boné ficou preso na árvore, mas ninguém ligou.", "rua", "nico:comemora+lucas:comemora", "virou", "pop"],
  ["Daí em diante, a mãe virou a pessoa mais disciplinada da casa. Marcava cada centavo, trocava marca de feijão, pesquisava preço de tudo.", "cozinha", "mae:feliz", "disciplinada", "pop3"],
  ["Só que aqui está o duro. Subir um por cento por dia, a partir de duzentos e sessenta e oito reais, leva meses pra mostrar resultado.", "sala", "mae:pensa", "meses", "neg"],
  [`Dia duzentos e cinquenta. Pai, ${rs(pai(250))}. Mãe, ${rs(mae2(250))}. A mãe estava em pé de novo. Mas o pai já estava no décimo andar.`, "banco", PP(250), "décimo andar", "cash"],
  ["E aqui acontece algo lindo. Em vez de ter inveja, o pai ensinou. Ele sentou com ela e mostrou o caderno dele, página por página.", "sala", "pai:feliz+mae:feliz", "ensinou", "pop"],
  ["A lição do pai foi só uma: não precisa ser grande. Precisa ser todo dia. Mesmo cinco reais. Mesmo quando você está cansado.", "sala", "pai:aponta", "todo dia", "shine"],
  [`Dia duzentos e setenta. O salário do pai passou de vinte e nove mil. Ele comprou um forno novo pra mãe fazer pão. E ela chorou de alegria.`, "cozinha", "pai:comemora+mae:feliz", "forno", "pop3"],
  [`Dia trezentos. Pai, ${rs(pai(300))}. Mãe, ${rs(mae2(300))}. O pai ficou olhando o painel e falou: eu comecei com cinco reais e uma preguiça enorme.`, "banco", PP(300), "preguiça", "cash"],
  ["O Clube do Um por Cento chegou a cento e doze alunos. A diretora deu uma sala pra eles. A sala ganhou um cofre de papelão gigante.", "escola", "nico:comemora", "cofre", "pop"],
  ["O Lucas virou tesoureiro. E o Nico virou presidente. Na primeira reunião, eles aprovaram uma regra: todo mundo guarda, ninguém julga.", "escola", "lucas:feliz+nico:feliz", "regra", "pop3"],
  ["Os alunos criaram uma tabelinha. Cada um colava uma estrelinha por dia guardado. Quem completava trinta estrelinhas, ganhava um pão de queijo.", "escola", "nico:aponta", "estrelinha", "pop"],
  [`Dia trezentos e trinta. O pai chegou a ${rs(pai(330))}. A mãe, ${rs(mae2(330))}. Um salário que pagava a casa inteira, o curso da vó e ainda sobrava.`, "banco", PP(330), "casa inteira", "cash"],
  ["No ano passado, a casa do Nico vivia apertada. Hoje, sobra. E o que sobra não vira festa: vira ainda mais um por cento no dia seguinte.", "sala", "nico:pensa", "sobra", "shine"],
  [`E chegamos ao dia trezentos e sessenta e cinco. Um ano. Pai, ${rs(pai(365))}. Mãe, ${rs(mae2(365))}. Na mesma casa, na mesma mesa, com o mesmo cardápio.`, "sala", `placa:DIA 365|${br(pai(365))}|ouro|60`, "um ano", "cash"],
  ["Se a mãe tivesse mantido o ritmo de gastar, hoje ela teria cinquenta e um reais. Cinquenta e um. Esse é o número que o painel guardou como alerta.", "banco", `placa:SE NÃO MUDASSE|R$ ${mae(365)}|verm|80`, "cinquenta e um", "neg"],
  ["Mas ela mudou. E isso é o que mais importa nessa história. Você não precisa começar no dia um. Pode começar no dia duzentos.", "sala", "mae:feliz", "dia duzentos", "shine"],
  ["O ponto é que cada dia que você espera, o um por cento vira outro número. Um dia a menos de subida. Um dia a mais de queda.", "rua", "nico:pensa", "um dia a menos", "pop3"],
  ["Nenhum desses salários foi mágica. Foi uma regra simples, repetida mais de trezentas vezes. Um pouquinho por dia, sem pressa e sem drama.", "rua", "nico:aponta", "regra simples", "shine"],
  ["O que muda uma vida não é a decisão grande, que acontece uma vez. É a decisão pequena, que acontece todo santo dia.", "rua", "nico:aponta", "pequena", "pop"],
  ["Essa é a ideia por trás dos juros compostos. Eles funcionam pra cima e pra baixo. E o tempo é o ingrediente que decide o lado.", "banco", "placa:JUROS COMPOSTOS|PRA CIMA OU PRA BAIXO|ouro|48", "juros compostos", "shine"],
  ["Lição um: comece pequeno. Cinco reais já é um começo de verdade. Lição dois: faça todo dia, mesmo sem vontade.", "rua", "nico:aponta", "comece pequeno", "pop3"],
  ["Lição três: se escorregou, não se castigue. Vire a chave hoje. Quem vira a chave cedo sofre menos do que quem vira tarde.", "rua", "nico:aponta", "vire a chave", "pop3"],
  ["Lição quatro: ensine alguém. O pai ensinou a mãe, o Nico ensinou a turma, e a turma já ensinou os pais. Dinheiro bom se espalha.", "escola", "nico:comemora", "ensine", "shine"],
  ["O Nico guardou o caderno na gaveta, junto com o primeiro cartaz que a Dona Cida deu pra ele. Às vezes ele relê. E sempre aprende algo novo.", "quarto", "nico:feliz", "caderno", "pop"],
  ["Agora me conta: se o seu salário subisse um por cento por dia, você guardaria cinco reais por dia ou gastaria tudo igual a mãe do Nico?", "sala", "nico:aponta", "cinco reais", "pop3"],
  ["Comenta aqui embaixo a sua resposta. E manda esse vídeo pra quem gasta tudo no mesmo dia que recebe. A gente também já foi essa pessoa.", "rua", "nico:feliz", "comenta", "pop"],
  ["Valores ilustrativos: nenhum salário sobe um por cento por dia, e isso não é recomendação financeira. Mas a lição do hábito pequeno vale ouro. Até o próximo Grana com Nico!", "rua", "nico:comemora", "hábito", "shine"],
];

const A = [
  [`Eu tinha dois mil reais de salário. No dia trezentos e sessenta e cinco, ${rs(pai(365))}. Só com um por cento por dia.`, "banco", `placa:DIA 365|${br(pai(365))}|ouro|60`, "um por cento", "shine", { pre: "E se…" }],
  ["Na minha cidade, quem guarda um pouco hoje ganha um por cento a mais amanhã. Quem gasta tudo, perde um por cento.", "banco", "placa:GUARDOU +1%|GASTOU TUDO -1%|ouro|50", "um por cento", "pop"],
  ["Meu pai guardava cinco reais por dia. Minha mãe dizia: isso é migalha. Vida curta.", "sala", "pai:pensa+mae:feliz", "migalha"],
  [`Dia dez. Pai, ${ext(pai(10))}. Mãe, ${ext(mae(10))}. Ninguém ligou. Quatrocentos reais de diferença.`, "sala", PP(10), "diferença", "coin"],
  [`Dia cem. Pai, ${ext(pai(100))}. Mãe, ${ext(mae(100))}. A cidade parou pra olhar o painel.`, "rua", PP(100), "cidade", "cash"],
  [`Dia duzentos. Meu pai, ${ext(pai(200))}. Minha mãe, ${ext(mae(200))}. Foi aí que ela virou a chave.`, "banco", PP(200), "chave", "shine"],
  ["Se ela não virasse, no fim do ano teria cinquenta e um reais. Cinquenta e um.", "banco", `placa:SE NÃO MUDASSE|R$ ${mae(365)}|verm|80`, "cinquenta e um", "neg"],
  ["O vídeo completo está no canal. E você, guardaria cinco reais por dia?", "rua", "nico:aponta", "cinco reais", "pop3"],
];
const B = [
  [`Minha mãe ganhava dois mil reais. No dia setenta, ${ext(mae(70))}. E ela só gastava um pouquinho a mais por dia.`, "sala", MM(70), "setenta", "neg", { pre: "E se…" }],
  ["Na minha cidade, o salário muda um por cento por dia. Pra cima, se você guarda. Pra baixo, se você gasta tudo.", "banco", "tia:aponta", "um por cento", "pop"],
  ["Minha mãe comprou um tapete, um liquidificador e um peixe chamado Seu Moreira. O peixe morreu em dois dias.", "loja", "mae:surpreso", "peixe", "pop3"],
  [`Dia trinta. Ela tinha ${ext(mae(30))}. Meu pai, ${ext(pai(30))}. Dois mil ficou pra trás.`, "sala", MM(30), "trinta", "coin"],
  [`Dia cento e cinquenta. Ela chegou a ${ext(mae(150))}. Mais pobre que no primeiro dia da faculdade.`, "rua", MM(150), "faculdade", "neg"],
  ["Naquela noite, ela escreveu no espelho: hoje, cinco reais no pote. Só cinco.", "sala", "placa:HOJE|R$ 5 NO POTE|ouro|64", "cinco", "shine"],
  ["Ela escorregou, tentou de novo, e no dia duzentos o salário virou pra cima. Quem vira a chave cedo sofre menos.", "banco", "mae:pensa", "meses", "pop3"],
  ["O vídeo completo está no canal. Comenta: qual compra você faria menos hoje?", "rua", "nico:feliz", "comenta", "pop"],
];
const T2 = (a) => a.map(T);
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const LINK = "O vídeo completo está no canal: E se seu salário subisse 1% por DIA?";
const tx = (titulo, desc) => ({ shorts_titulo: titulo + " 💸 #shorts", youtube_titulo: titulo, tiktok: titulo + " 💸 #ese #dinheiro #educacaofinanceira #juroscompostos #salario", descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\n" + LINK, tags: ["e se", "e se você", "salário", "juros compostos", "educação financeira", "grana com nico", "dinheiro", "hábito"] });
const items = [
  ["nico/2026-12-05-salario-1-por-cento-longo", { ...base, titulo: "E se seu salário subisse 1% por DIA?", gancho: "1% POR DIA = R$ 75 MIL", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, trechos: longo.map(T),
    variante: { gancho: "e-se", premissa: "dinheiro", cta: "pergunta", tom: "engracado" },
    thumb: { curta: "+1% POR DIA?", selo: "GRANA COM NICO", linhas: ["R$ 2.000 SOBE", "*1% POR DIA*", "= R$ 75 MIL"], palco: [P("nico", 420, { pose: "surpreso", luz: true }), P("placa", 840, { y: 360, rotulo: "DIA 365", valor: br(pai(365)), cor: "ouro", w: 520, h: 170, tam: 70 })] },
    textos: { youtube_titulo: "E se seu salário subisse 1% por DIA?", descricao: "Na cidade do Nico, quem guarda um pouquinho hoje ganha um por cento a mais amanhã, e quem gasta tudo perde um por cento. O pai começou com dois mil reais e guardou cinco reais por dia. A mãe gastou tudo. Dia a dia, os números mostram o poder dos juros compostos e dos hábitos pequenos, pra cima e pra baixo, até o dia em que a mãe vira a chave.\n\nValores ilustrativos, não é recomendação financeira. Nenhum salário muda um por cento por dia: a lição é sobre hábito, tempo e juros compostos.\n\nComenta: você guardaria cinco reais por dia?", tags: ["e se", "e se você", "salário", "juros compostos", "educação financeira", "grana com nico", "hábito financeiro", "guardar dinheiro", "dinheiro"] } }, { longo: "2026-12-05T21:00:00-03:00" }],
  ["nico/2026-12-05-salario-1-por-cento-curto1", { ...base, titulo: "R$ 2.000 viraram R$ 75 mil só com 1% por dia", gancho: "R$ 2 MIL VIRAM R$ 75 MIL", velocidade: 1.18, formatos: ["9x16"], trechos: T2(A), variante: { gancho: "e-se", premissa: "dinheiro", cta: "pergunta", tom: "engracado" }, textos: tx("R$ 2.000 viraram R$ 75 mil só com 1% por dia", "Dia 100: R$ 5.410. Dia 365: R$ 75.567. O segredo: guardar R$ 5 por dia.") }, { shorts: "2026-12-05T07:30:00-03:00" }],
  ["nico/2026-12-05-salario-1-por-cento-curto2", { ...base, titulo: "O salário da minha mãe caiu pra R$ 51", gancho: "SALÁRIO CAIU PRA R$ 51", velocidade: 1.18, formatos: ["9x16"], trechos: T2(B), variante: { gancho: "na-minha-cidade", premissa: "dinheiro", cta: "comenta", tom: "engracado" }, textos: tx("O salário da minha mãe caiu pra R$ 51", "Na minha cidade, o salário cai 1% por dia pra quem gasta tudo. Dia 150: R$ 443.") }, { shorts: "2026-12-05T10:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
