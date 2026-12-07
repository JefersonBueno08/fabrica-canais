// Grana com Nico (07/12/2026): "E se você guardasse R$ 100 por mês por 40 ANOS?" — a Corrida do Pote (esporte, épico): Léo começa aos 18, Beto só aos 40.
// 1 longo 16:9 + 2 shorts 9x16 (sem "Parte N"; cada um completo). Números calculados no código (1% ao mês, ilustrativo). Texto 100% nosso.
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
const ext1 = (n) => { if (n === 0) return "zero"; const q = Math.floor(n / 1000), r = n % 1000; const a = q ? (q === 1 ? "mil" : ate999(q) + " mil") : ""; const b = r ? ate999(r) : ""; return a && b ? a + (r < 100 || r % 100 === 0 ? " e " : " ") + b : a || b; };
const ext = (n) => { n = Math.round(n); if (n < 1e6) return ext1(n); const m = Math.floor(n / 1e6), r = n % 1e6; return (m === 1 ? "um milhão" : ext1(m) + " milhões") + (r ? (r < 1000 || r % 1000 === 0 ? " e " : " ") + ext1(r) : ""); };
const br = (v) => "R$ " + Math.round(v).toLocaleString("pt-BR");
const V = (n) => 100 * ((1.01 ** n - 1) / 0.01); // pote depois de n meses
const ANO = (y) => V(12 * y);
const rs = (v) => ext(v) + " reais";
const idade = (y) => 18 + y;
// mês em que o rendimento mensal passa de R$ 100 (o pote rende mais que o Léo coloca) e de R$ 1.000
let m100 = 0, m1000 = 0; for (let n = 1; n <= 480; n++) { if (!m100 && V(n - 1) * 0.01 > 100) m100 = n; if (!m1000 && V(n - 1) * 0.01 > 1000) m1000 = n; }
const beto = V(216), leo = V(480), moto = 14000 * 1.01 ** 420, rend = (y) => V(12 * y - 1) * 0.01, tarde = V(336);
console.log("pote Léo", Math.round(leo), "Beto", Math.round(beto), "m100", m100, "m1000", m1000);
const pt = (y) => `placa:POTE AOS ${idade(y)} ANOS|${br(ANO(y))}|ouro|${br(ANO(y)).length > 10 ? 58 : 70}`;

const longo = [
  [`Aos cinquenta e oito anos, o Léo abriu o pote da Corrida e achou ${rs(leo)}. E ele só tinha colocado quarenta e oito mil.`, "banco", `placa:POTE AOS 58|${br(leo)}|ouro|58`, "quarenta e oito mil", "shine"],
  ["E se você guardasse cem reais por mês, durante quarenta anos? Fica comigo até o fim, porque a parte final vai te surpreender.", "banco", "placa:R$ 100 POR MÊS|40 ANOS|ouro|80", "quarenta anos", "pop", { pre: "E se…" }],
  ["Eu sou o Nico, e hoje eu sou o narrador da maior corrida da nossa cidade. Uma corrida em que ninguém corre, e todo mundo ganha ou perde.", "rua", "nico:comemora", "narrador", "pop3"],
  ["Se chama Corrida do Pote. A regra é simples: todo mês, você põe cem reais no pote da Dona Cida. E a Dona Cida faz o pote crescer um por cento ao mês.", "banco", "tia:aponta+nico:pensa", "um por cento ao mês", "pop"],
  ["Um por cento. Parece nada. É menos que a gorjeta do entregador. Mas guarda esse número, porque ele vai virar o herói e o vilão da história.", "banco", "placa:O POTE CRESCE|1% AO MÊS|ouro|70", "herói", "shine"],
  ["O pote não tem mágica. Só tem tempo. O dinheiro que você coloca hoje trabalha pra você amanhã, e o que ele ganha também começa a trabalhar.", "rua", "nico:aponta", "tempo", "pop3"],
  ["Hoje a corrida tem dois corredores. De um lado, o Léo, de dezoito anos, o menino que acabou de se formar e já pegou o primeiro emprego.", "rua", "lucas:feliz+nico:comemora", "Léo", "pop"],
  ["Do outro lado, o Beto, amigo dele, também de dezoito anos. Ele pensou: é cedo demais pra guardar. Eu ainda quero viajar, trocar de carro e viver.", "sala", "pai:cruzado+nico:pensa", "Beto", "pop3"],
  ["Os dois vão parar de correr aos cinquenta e oito anos. O Léo começa agora. O Beto prometeu começar só aos quarenta. Vamos ver quem chega mais longe.", "banco", "lucas:feliz+pai:cruzado", "cinquenta e oito", "shine"],
  ["Dona Cida apitou o apito. Largada! O Léo foi até o banco e pôs os primeiros cem reais. O Beto foi comprar um relógio novo.", "banco", "tia:comemora+lucas:feliz", "largada", "pop"],
  [`Primeiro mês. O pote do Léo tinha ${rs(V(1))}. Nada de mais. Dava pra comprar uma pizza, e mais nada.`, "banco", `placa:MÊS 1|${br(V(1))}|ouro|80`, "pizza", "coin"],
  [`Seis meses. Seiscentos reais colocados, e o pote já tinha ${rs(V(6))}. Quinze reais de bônus. O Beto riu: quinze reais? Eu perco isso no sofá.`, "sala", `placa:MÊS 6|${br(V(6))}|ouro|80`, "quinze reais", "coin"],
  [`Um ano. Dia trezentos e sessenta e cinco. O Léo tinha colocado mil e duzentos reais, e o pote mostrava ${rs(ANO(1))}. Sessenta e oito reais de lucro.`, "banco", pt(1).replace("AOS 19 ANOS", "ANO 1"), "um ano", "coin"],
  ["O Léo ficou meio decepcionado. Tanto esforço pra ganhar sessenta e oito reais. Ele pensou em desistir ali mesmo, e comprar um fone.", "rua", "lucas:triste", "desistir", "neg"],
  ["Mas a Dona Cida chamou o Léo e disse uma frase que eu anotei no meu caderno: a corrida do pote não se ganha no começo. Se ganha no fim.", "banco", "tia:aponta+lucas:pensa", "no fim", "pop3"],
  ["O Léo respirou fundo. Voltou pro banco. E no segundo ano, ele colocou mais cem. E mais cem. Sem pensar no resultado, só no hábito.", "banco", "lucas:feliz", "hábito", "shine"],
  [`Dois anos. O Léo tinha ${rs(ANO(2))}. Três anos: ${rs(ANO(3))}. O Beto passava na frente do banco com um carro novo e buzinava.`, "rua", pt(3), "buzinava", "coin"],
  [`Cinco anos. O Léo tinha vinte e três anos e ${rs(ANO(5))} no pote. Já dava pra comprar uma moto usada, e ele quase comprou.`, "banco", pt(5), "moto", "coin"],
  ["Quase. Naquela semana, o Léo ficou parado na frente da concessionária por uma hora inteira, olhando uma moto vermelha.", "loja", "lucas:pensa", "moto vermelha", "pop3"],
  ["Ele pensou: eu mereço. Eu trabalho. O pote é meu. E ligou pra mim. Nico, será que eu posso tirar só um pouquinho?", "loja", "lucas:pensa+nico:surpreso", "tirar", "neg"],
  ["Eu respondi como todo bom narrador: cada real que você tira hoje, não é um real. É o filho, o neto e o bisneto desse real, que vão embora com ele.", "loja", "nico:aponta", "bisneto", "shine"],
  ["O Léo coçou a cabeça. Olhou a moto. Olhou o celular. E voltou pra casa de ônibus. Ele deixou o pote crescer.", "rua", "lucas:feliz", "ônibus", "pop"],
  [`Quase seis anos de corrida. Mês ${m100}. E é aqui que acontece uma coisa linda. O pote do Léo passou de dez mil reais, e passou a render mais de cem reais por mês.`, "banco", `placa:MÊS ${m100}|RENDE MAIS QUE R$ 100|ouro|60`, "mais de cem", "shine"],
  ["Presta atenção. Isso quer dizer que, naquele mês, o pote ganhou mais dinheiro sozinho do que o Léo tinha colocado. O pote virou funcionário.", "banco", "tia:comemora+lucas:comemora", "funcionário", "pop"],
  ["E o Léo só estava aprendendo a ver. Daqui pra frente, o pote ia trabalhar mais do que o dono. Cada mês, um pouquinho mais.", "banco", "lucas:comemora", "pouquinho mais", "pop3"],
  [`Dez anos. O Léo, com vinte e oito, tinha colocado doze mil reais. E o pote mostrava ${rs(ANO(10))}. Quase o dobro do que ele pôs.`, "banco", pt(10), "o dobro", "coin"],
  [`Doze anos. O pote do Léo subia devagar, como quem sobe uma escada de olho fechado. Doze anos de corrida, e ${rs(ANO(12))} lá dentro.`, "banco", pt(12), "escada", "coin"],
  ["Todo mundo na cidade perguntava como ele aguentava. O segredo era chato: ele esqueceu do pote. Programou o depósito do mês e foi viver a vida dele.", "rua", "lucas:feliz+nico:pensa", "esqueceu", "pop3"],
  [`Dezoito anos de corrida. O Léo estava com trinta e seis e ${rs(ANO(18))} no pote. Ele tinha colocado vinte e um mil e seiscentos, exatamente o que o Beto ainda ia colocar no total.`, "banco", pt(18), "vinte e um mil e seiscentos", "shine"],
  ["Nessa altura, o Beto olhou pro Léo e começou a ficar curioso. Ele perguntou: Léo, você só guarda cem reais por mês e já tem tudo isso?", "rua", "pai:surpreso+lucas:feliz", "curioso", "pop3"],
  ["O Léo respondeu: não sou eu que tenho, Beto. É o tempo que tem. Eu só dei a ele um lugar pra morar. O Beto deu risada. Mas foi pra casa pensando.", "rua", "lucas:aponta+pai:pensa", "tempo", "shine"],
  ["Mesmo assim, o Beto não começou. Ele falou pra mulher: eu começo mês que vem. E mês que vem virou ano que vem. Você já falou isso?", "sala", "pai:cruzado", "ano que vem", "neg"],
  [`Quinze anos. O Léo, trinta e três anos, tinha ${rs(ANO(15))}. Agora o pote rendia ${rs(rend(15))} por mês só de rendimento, mais de cinco vezes o que ele colocava.`, "banco", pt(15), "duzentos e cinquenta", "coin"],
  ["Naquele ano, o Léo teve um filho, e precisou parar de trabalhar três meses. Ele pensou em parar de colocar cem reais. Quase parou.", "sala", "lucas:triste", "parar", "neg"],
  [`Foi quando a Dona Cida mostrou um número: no mês ${m1000}, o pote rendeu mais de mil reais sozinho. Quase um salário mínimo, sem o Léo mexer um dedo.`, "banco", `placa:MÊS ${m1000}|RENDEU MAIS DE R$ 1.000|ouro|52`, "mil reais", "shine"],
  ["O Léo olhou pro pote. Olhou pra mim. E falou baixinho: então o meu filho vai ter um pote antes de ter um dente? Eu respondi: vai, Léo.", "sala", "lucas:feliz+nico:feliz", "pote", "pop"],
  [`Vinte anos de corrida. O Léo com trinta e oito. O pote com ${rs(ANO(20))}. Ele tinha colocado vinte e quatro mil, e já tinha quase cem mil.`, "banco", pt(20), "cem mil", "shine"],
  ["O tempo é assim. Os primeiros dez anos são o aquecimento. Os próximos dez são o treino. E os últimos dez são a vitória da maratona.", "rua", "nico:comemora", "maratona", "pop3"],
  ["Aqui eu paro e te pergunto uma coisa. Quantos meses você já pensou em começar, e não começou? Comenta aí a idade em que você vai começar.", "rua", "nico:aponta", "idade", "pop3"],
  ["Voltando pra pista. O Léo continuou. Vinte e cinco anos de corrida. Ele com quarenta e três, e um pote enorme crescendo no escuro.", "banco", "lucas:comemora", "enorme", "pop"],
  [`Vinte e cinco anos: ${rs(ANO(25))}. O Léo deixou de olhar pro pote todo mês. Ele já confiava nele, igual a gente confia numa árvore.`, "banco", pt(25), "árvore", "coin"],
  ["A Dona Cida fez uma pesquisa na cidade: de cem pessoas que largaram na corrida, só quarenta ainda estavam ali. Os outros tiraram o dinheiro no meio, por susto, por festa, por moto, por desânimo.", "banco", "tia:triste", "só quarenta", "neg"],
  ["Quem sobrou não era mais esperto, nem mais rico. Era só mais teimoso. Ficou na pista quando a corrida ficou chata. E a corrida é quase sempre chata.", "rua", "nico:aponta", "teimoso", "pop3"],
  ["Mas o Beto chegou aos quarenta anos, e deu um passo de verdade. Ele sentou na cadeira da Dona Cida e falou: eu quero começar a corrida.", "banco", "pai:triste+tia:aponta", "começar", "pop3"],
  [`A Dona Cida sorriu e disse: o primeiro dia é hoje, Beto. Ele colocou cem reais. O Léo, que já tinha corrido vinte e dois anos, tinha ${rs(ANO(22))}.`, "banco", "pai:feliz+tia:feliz", "primeiro dia", "shine"],
  ["O Beto olhou o placar. De um lado, o pote do Léo. Do outro lado, o dele, com cem reais.", "banco", `placa:LÉO AOS 40|${br(ANO(22))}|ouro|70`, "placar", "neg"],
  ["O Beto engoliu seco. Mas ele não parou. Ele falou: tudo bem, ainda tenho dezoito anos de corrida pela frente. Eu vou até o fim.", "banco", "pai:comemora", "dezoito anos", "pop"],
  ["E agora vem o ponto que me fez contar essa história. O Beto também aprendeu. Ele só colocou, e deixou. E o pote dele cresceu.", "rua", "nico:aponta", "aprendeu", "pop3"],
  [`Oito anos depois. O Beto, com quarenta e oito, tinha ${rs(ANO(8))} no pote. E o Léo, também com quarenta e oito, tinha ${rs(ANO(30))}.`, "banco", pt(30), "quarenta e oito", "coin"],
  ["Trinta anos de corrida. Trezentos e sessenta meses de cem reais. O Léo tinha colocado trinta e seis mil, e o pote mostrava mais de trezentos mil.", "banco", "placa:30 ANOS|R$ 349 MIL|ouro|70", "trezentos mil", "shine"],
  ["Nessa hora o Léo já tinha cabelo branco. Ele sentou na calçada do banco e disse: Nico, eu quase comprei aquela moto vermelha.", "rua", "lucas:triste+nico:feliz", "moto vermelha", "pop3"],
  [`E eu respondi: sabe quanto aquela moto custava? Quatorze mil reais. Se esses quatorze mil ficassem no pote até hoje, eles virariam ${rs(moto)}.`, "rua", "nico:aponta", "cento e cinquenta mil", "coin"],
  ["O Léo riu até chorar. Foi a melhor escolha dele, não ter comprado nada. Mas foi a escolha mais difícil, porque o dinheiro vira vontade, e a vontade grita.", "rua", "lucas:feliz", "vontade grita", "pop"],
  [`Trinta e cinco anos. O Léo, com cinquenta e três, tinha ${rs(ANO(35))}. O Beto, com cinquenta e três, tinha ${rs(ANO(13))}.`, "banco", pt(35), "cinquenta e três", "coin"],
  ["Faltavam cinco anos pro fim. O pote do Léo estava tão grande que a Dona Cida precisou trocar a placa do banco. Não cabiam mais zeros.", "banco", "tia:surpreso", "zeros", "pop"],
  ["Quarenta anos. Quatrocentos e oitenta meses. O último mês. A Dona Cida apitou de novo. A corrida acabou. Léo tinha cinquenta e oito anos.", "banco", "tia:comemora+lucas:feliz", "quarenta anos", "shine"],
  [`E o pote do Léo mostrou ${rs(leo)}. Isso mesmo. Ele colocou quarenta e oito mil e recebeu mais de um milhão e cem mil.`, "banco", `placa:LÉO, 40 ANOS|${br(leo)}|ouro|70`, "um milhão", "shine"],
  [`E o pote do Beto, que começou aos quarenta e correu dezoito anos? Mostrou ${rs(beto)}. Ele tinha colocado vinte e um mil e seiscentos.`, "banco", `placa:BETO, 18 ANOS|${br(beto)}|verm|70`, "dezoito anos", "neg"],
  ["O Beto olhou pros dois placares. Ele não ficou bravo. Ele ficou quieto, olhando a diferença de um milhão. E aí ele me disse a frase que eu nunca esqueci.", "banco", "pai:triste", "quieto", "neg"],
  ["Ele disse: Nico, eu não perdi dinheiro. Eu perdi tempo. E o tempo é o único dinheiro que não dá pra pegar emprestado.", "banco", "pai:triste+nico:triste", "tempo", "pop3"],
  [`Eu fiquei calado. O Léo chegou e colocou a mão no ombro dele. E sabe o que o Léo falou? Beto, olha o que você ganhou: ${rs(Math.floor(beto / 1000) * 1000)} que você não teria.`, "banco", "lucas:feliz+pai:triste", "setenta e cinco mil", "shine"],
  ["Os dois se abraçaram na frente do banco. O Léo falou: o melhor dia pra plantar uma árvore foi há vinte anos. O segundo melhor é hoje.", "banco", "lucas:comemora+pai:feliz", "plantar uma árvore", "pop"],
  ["E eu aprendi que a corrida do pote não tem quem ganha e quem perde. Tem quem começa, e quem ainda vai começar.", "rua", "nico:feliz", "começa", "pop3"],
  [`Agora a conta mais curiosa. Se o Léo tivesse começado aos trinta, em vez de dezoito, ele teria só ${rs(tarde)}. Doze anos a menos custam mais de oitocentos mil reais.`, "banco", `placa:COMEÇANDO AOS 30|${br(tarde)}|verm|66`, "doze anos", "neg"],
  ["Por isso a lição de hoje não é sobre cem reais. É sobre a data. Cem reais hoje valem mais que mil reais daqui a vinte anos, se você deixar o tempo trabalhar.", "rua", "nico:aponta", "data", "pop"],
  ["Quem tem dezoito anos, tem tudo. Quem tem quarenta, também. Quem tem sessenta ainda ganha, porque ainda tem tempo. A única derrota é dizer: eu começo ano que vem.", "rua", "nico:comemora", "ano que vem", "shine"],
  ["Esses valores são ilustrativos, tá? Um por cento ao mês é só um número de exemplo. Os investimentos de verdade mudam, e podem render menos ou mais. Não é recomendação.", "sala", "nico:pensa", "ilustrativos", "pop3"],
  ["Então vai o meu desafio pra você. Hoje, não amanhã, abre o aplicativo do seu banco e começa com o valor que couber. Um real já conta.", "rua", "nico:aponta", "hoje", "pop"],
  ["Comenta aí quantos anos você tem, e o valor que você vai guardar por mês. Eu vou ler os comentários e torcer por você.", "rua", "nico:feliz", "comenta", "pop3"],
  ["Se você gostou da Corrida do Pote, se inscreve no Grana com Nico. Todo dia tem uma história nova com números que escalam. Até a próxima!", "rua", "nico:comemora", "se inscreve", "pop"],
];

const A = [
  ["Se a loja disser sem juros, NÃO compre sem perguntar o preço à vista.", "loja", "nico:aponta", "NÃO", "pop", { pre: "Se a loja disser…" }],
  ["Na loja do seu Tonico, o tênis custava trezentos reais. Ou dez vezes de quarenta, sem juros.", "loja", "placa:TÊNIS|10X R$ 40|ouro|80", "sem juros", "coin"],
  ["Mas dez vezes quarenta dá quatrocentos reais. Cem reais a mais. Sem juros, hein, Tonico?", "loja", "placa:SEM JUROS?|R$ 400|verm|80", "quatrocentos", "neg"],
  ["O seu Tonico coçou a cabeça e disse: é que o juro tá escondido no preço.", "loja", "pai:surpreso+nico:aponta", "escondido", "pop3"],
  ["Eu perguntei o preço à vista. Ele suspirou: com vinte por cento de desconto, duzentos e quarenta reais.", "loja", "placa:À VISTA|R$ 240|ouro|80", "à vista", "shine"],
  ["Economizei cento e sessenta reais só por perguntar. Deu pra comprar o tênis e as meias.", "rua", "nico:comemora", "cento e sessenta", "coin"],
  ["Sem juros quase nunca é de graça. Você prefere à vista ou parcelado? Comenta A ou B.", "rua", "nico:feliz", "A ou B", "pop3"],
];
const B = [
  ["Um real por dia comprou o mar pra minha vó. E ela nunca tinha visto o mar.", "sala", "vo:feliz", "um real por dia", "shine", { pre: "Um real por dia…" }],
  ["A vó Dora tinha uma latinha de biscoito. Todo dia, jogava uma moeda de um real lá dentro.", "cozinha", "vo:feliz+nico:pensa", "latinha", "coin"],
  ["Eu perguntava: vó, é pra quê? Ela só sorria e dizia: é segredo.", "cozinha", "nico:pensa+vo:feliz", "segredo", "pop3"],
  ["Dez anos depois, abrimos a lata no aniversário dela. Tinha três mil, seiscentos e cinquenta reais.", "sala", "placa:A LATINHA|R$ 3.650|ouro|80", "três mil", "coin"],
  ["Foi aí que ela contou: desde menina, sonhava em ver o mar. Nunca teve dinheiro pra ir.", "sala", "vo:triste", "mar", "pop3"],
  ["Compramos três passagens de ônibus. A vó pisou na areia, descalça, chorando e rindo.", "rua", "vo:comemora+nico:comemora", "descalça", "shine"],
  ["Ela disse: um real por dia. E eu achando que era pouco. Qual é o seu sonho de um real por dia?", "rua", "vo:feliz+nico:feliz", "um real por dia", "pop"],
];
const base = { canal: "nico", modo: "historia", voz: "pm_santa", aviso: false, musicaVol: 0.14 };
const LINK = "O vídeo completo está no canal: E se você guardasse R$ 100 por mês por 40 ANOS?";
const TAGS = ["e se", "e se você", "juros compostos", "investir", "educação financeira", "grana com nico", "guardar dinheiro", "investimento", "começar cedo"];
const tx = (titulo, desc, hashes, tt) => ({ shorts_titulo: titulo + " #shorts", youtube_titulo: titulo, tiktok: tt || (titulo + " #fyp #historia #animacao " + hashes), descricao: desc + "\n\nValores ilustrativos, não é recomendação financeira.\n\n" + hashes, tags: TAGS });
const items = [
  ["nico/2026-12-07-corrida-do-pote-longo", { ...base, titulo: "E se você guardasse R$ 100 por mês por 40 ANOS?", gancho: "40 ANOS, UM MILHÃO", velocidade: 1.0, formatos: ["16x9"], sem_elevenlabs: false, legenda_estilo: "pop", trechos: longo.map(T),
    variante: { gancho: "e-se", genero: "esporte", premissa: "tempo", duracao: "10-12min", legenda: "pop", cta: "desafio", tom: "epico" },
    thumb: { curta: "R$ 100 VIRA R$ 1 MI", linhas: ["R$ 100 POR MÊS", "*40 ANOS*", "= R$ 1,1 MILHÃO"], selo: "GRANA COM NICO", ilustracao: "relogio-moedas", arte: "Colorful cartoon illustration of a big golden race track made of coins with a huge glowing piggy-bank jar at the finish line, two round-headed cartoon runners (a young one far ahead, an older one far behind) racing, a giant clock and flying coins, bright blue sky, no text" },
    textos: { youtube_titulo: "E se você guardasse R$ 100 por mês por 40 ANOS?", descricao: `E se você guardasse só cem reais por mês, durante quarenta anos? Na cidade do Nico, a Dona Cida organiza a Corrida do Pote: o Léo começa aos 18 anos e o Beto só aos 40. Mês a mês, ano a ano, o pote cresce 1% ao mês, e o Léo vira de R$ 48 mil colocados para mais de R$ 1,1 milhão. O Beto, que esperou, descobre o preço do tempo. Uma história de esporte e juros compostos, com os números calculados dia a dia.\n\nQuantos anos você tem e quanto vai guardar por mês? Comenta aqui embaixo!\n\nValores ilustrativos (1% ao mês), não é recomendação financeira.\n\n#educacaofinanceira #juroscompostos #investimento #dinheiro #ese`, tags: TAGS } }, { longo: "2026-12-07T20:00:00-03:00" }],
  ["nico/2026-12-07-tenis-sem-juros-curto1", { ...base, titulo: "Se a loja disser 'sem juros', NÃO compre assim", gancho: "SEM JUROS? NÃO!", velocidade: 1.18, formatos: ["9x16"], legenda_estilo: "caixa", trechos: A.map(T),
    variante: { gancho: "se-x-nao-y", genero: "comedia", premissa: "dinheiro", duracao: "30-40s", legenda: "caixa", cta: "enquete", tom: "engracado" },
    textos: tx("Se a loja disser 'sem juros', NÃO compre assim 😱", "Tênis de R$ 300 virou R$ 400 'sem juros'. Perguntar o preço à vista economizou R$ 160.\n\nVocê prefere à vista ou parcelado? Comenta A ou B!", "#shorts #dinheiro #educacaofinanceira #parcelamento #semjuros", undefined) }, { shorts: "2026-12-07T07:30:00-03:00" }],
  ["nico/2026-12-07-um-real-por-dia-curto2", { ...base, titulo: "R$ 1 por dia levou minha vó até o MAR", gancho: "UM REAL POR DIA", velocidade: 1.18, formatos: ["9x16"], legenda_estilo: "quadrinho", trechos: B.map(T),
    variante: { gancho: "numero-absurdo", genero: "emocionante", premissa: "dinheiro", duracao: "30-40s", legenda: "quadrinho", cta: "pergunta", tom: "emocionante" },
    textos: tx("R$ 1 por dia levou minha vó até o MAR 😭", "Uma latinha, uma moeda por dia e um sonho de 10 anos: R$ 3.650 pagaram a viagem da vó Dora até o mar.\n\nQual é o seu sonho de um real por dia? Comenta!", "#shorts #dinheiro #educacaofinanceira #familia #sonhos", undefined) }, { shorts: "2026-12-07T10:30:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
