// Lendas do Brasil (04/12/2026): NOVELA "palavra-do-dia" — "Na minha cidade, a primeira palavra que você fala ao acordar é o que você vira o dia inteiro."
// Ep. 1 e 2 em shorts 9x16 + ep. 3 longo 16:9 "E se você virasse a primeira PALAVRA que disser?". Humor e carinho; um toque de mistério no fim. Texto 100% nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sw = [{ arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.28 }];
const boom = (em = 0.3) => [{ arq: "Hits - impacts/Boom 2.mp3", em, vol: 0.3 }];
const SOM = { sw, b: boom(), b5: boom(0.5), b4: boom(0.4) };
const T = ([fala, tp, dest, som]) => {
  const [tipo, o] = tp.split(":");
  const cena = { tipo };
  if (o === "z") cena.o = { de: 1, ate: 1.15 };
  else if (o) cena.o = { pose: o };
  return { fala, cena, ...(dest ? { destaques: [dest] } : {}), ...(som ? { sons: SOM[som] } : {}) };
};
const L = [
  ["Numa manhã de quarta, meu irmão Dudu acordou, falou foguete, e saiu pelo telhado em chamas de mentirinha, gritando uiiii.", "telhado", "foguete", "sw"],
  ["Ele ficou foguete o dia inteiro. Passou três vezes por cima da igreja e uma por dentro da casa do padeiro.", "igreja:z", "igreja", "b4"],
  ["E se você virasse a primeira palavra que disser ao acordar?", "tiaoRosto:assustado", "palavra", "b"],
  ["Parece invenção de criança. Mas na cidade do Tião, isso é uma quarta-feira qualquer.", "casa", "quarta-feira"],
  ["Na minha cidade, a primeira palavra que você fala ao acordar é o que você vira o dia inteiro.", "estrada", "primeira palavra", "sw"],
  ["Não importa se foi bocejo, se foi susto, ou se foi sem querer. Falou, virou. Até meia-noite.", "casa", "falou, virou", "b4"],
  ["Por isso todo mundo aqui acorda com a boca fechada. Primeiro a gente pensa. Depois, bem devagarinho, a gente fala.", "camaCima", "boca fechada"],
  ["Quem é de fora não sabe. Já teve turista que acordou na pensão, falou ai, e virou um ai gigante que ecoou o dia todo.", "porteira", "turista", "b4"],
  ["A minha família tira de letra. Ou quase. Tem o meu pai, que acorda sempre bravo e fala a primeira coisa que vê.", "mesa", "meu pai"],
  ["Tem a minha mãe, que acorda calada e só fala depois do café. E tem o Dudu, que não pensa nunca, e fala tudo de uma vez.", "mae", "minha mãe"],
  ["Tem o cachorro, o Pipoca, que só late. E como latido não é palavra, ele nunca vira nada. É o único livre da casa.", "tiaoQuarto:sorrindo", "Pipoca"],
  ["E tem a vó Zefa, que nunca fala nada de manhã. Ela acorda, escreve um bilhetinho e só depois conversa. Ninguém sabe por quê.", "avo", "vó Zefa"],
  ["Pra entender direitinho, vamos começar pelo dia mais engraçado da semana. Aquela quarta, às seis em ponto.", "camaCima", "seis em ponto", "sw"],
  ["O Dudu foi o primeiro. Acordou com o sol na cara e soltou: foguete! Nem deu tempo de fechar a boca.", "tiaoQuarto:assustado", "Dudu", "b4"],
  ["Em dois segundos, ele estava no teto, com fogo de mentirinha no pé, soltando fumaça de chiclete. Era pura alegria.", "forro", "teto", "sw"],
  ["O pai acordou com o barulho e gritou: que barulheira é essa! Mas a primeira palavra dele foi café. E ele virou um bule.", "mesa", "bule", "b4"],
  ["Um bule de louça, branco, bem gordinho, com a alça pro lado e a tampa balançando. Fervendo de raiva, coitado.", "mesa:z", "fervendo", "b"],
  ["A mãe olhou pro bule e falou, com a maior calma do mundo: marido, hoje você serve a família inteira.", "mae", "serve", "b4"],
  ["E serviu. Nove xícaras de café, direto da boca do bule. A casa inteira cheirava a pão de queijo e coragem.", "mesa", "xícaras"],
  ["Já eu, o Tião, tentei bocejar devagar. Mas o bocejo escapou: pão! Foi a primeira palavra. E o pão virou eu.", "tiaoRosto:assustado", "pão", "b"],
  ["Eu era um pãozinho francês, quentinho, crocante, com um olho de cada lado. E com muita fome. Fome de mim mesmo.", "pes", "pãozinho", "b4"],
  ["O Pipoca me olhou. Eu olhei o Pipoca. E eu corri. Corri no meio da casa, escorregando na manteiga.", "casa:z", "corri", "sw"],
  ["A vó Zefa me pegou no ar, colocou num prato e disse: calma, menino. Hoje você vai ser pão. Mas ninguém come pão de família.", "avo", "pão de família", "b4"],
  ["A gente foi pra feira assim mesmo. Um bule, um foguete, um pão e uma vó de óculos, empurrando a mãe de carrinho.", "estrada", "feira"],
  ["E todo mundo na rua olhou e achou normal. Na minha cidade, ver um pãozinho de olho aberto é só mais um bom dia.", "porteira", "bom dia"],
  ["Só que nessa mesma tarde, a minha avó segurou o meu pulso, com os dedos tremendo, e me chamou pro quarto dela.", "avo:z", "meu pulso", "b5"],
  ["Ela abriu a gaveta da cômoda. Lá dentro, centenas de bilhetinhos, todos dobrados, todos escritos de manhã bem cedo.", "mao", "bilhetinhos", "b4"],
  ["Tião, ela falou. A palavra que você fala de manhã não se escolhe. Ela escolhe você. E às vezes escolhe errado.", "avo", "escolhe você", "b4"],
  ["Mas hoje não é dia de contar o resto. Amanhã é quinta. E na quinta, meu filho, eu vou precisar de você acordado.", "camaCima", "quinta", "b5"],
  ["Naquela noite, eu não consegui dormir direito. Treinei a minha primeira palavra de amanhã. Mas qual?", "tiaoQuarto:determinado", "primeira palavra", "sw"],
  ["Quinta de manhã, eu abri o olho bem devagarinho. E o primeiro ruído foi o do meu próprio ronco, lá fora.", "olhoFechado", "ronco", "b4"],
  ["Segurei a respiração. Segurei a língua. Segurei até o espirro, que subiu quase me sufocando. E então eu soltei: nada!", "tiaoRosto:assustado", "nada", "b"],
  ["Nada, eu pensei, é a palavra mais segura do mundo. Ninguém vira nada. Ledo engano.", "tiaoQuarto:feliz", "ledo engano", "sw"],
  ["Quando eu olhei no espelho, não vi nada. Nem rosto, nem camisa, nem chinelo. Eu tinha virado um grande nada. Invisível.", "tiaoRosto:assustado:z", "invisível", "b"],
  ["A minha mãe passou por mim. Não me viu. Falou pra mesa vazia: onde está o Tião? E a mesa, claro, não respondeu.", "mae", "mesa vazia", "b4"],
  ["O Dudu me achou pelo cheiro. Eu fedia a pão de ontem. Ele me abraçou no vazio e gritou: achei! Achei o Tião!", "tiaoQuarto:sorrindo", "achei", "sw"],
  ["O pai tentou ser inteligente e pensou: preciso de uma palavra pesada. Falou: pedra. E virou uma pedra, no meio da sala.", "pes", "pedra", "b5"],
  ["Uma pedra de quarenta quilos, que ninguém conseguia mover. E a mãe teve que fazer o almoço em volta dela.", "mesa", "quarenta quilos", "b4"],
  ["Foi um dia esquisito. Um nada, uma pedra, um foguete que descansava e um bule que ainda esfriava, no armário.", "casa", "esquisito"],
  ["E de noite, eu fui no quarto da vó. Ela estava de camisola, sentada na cama, com um bilhete novo na mão.", "avo", "bilhete novo", "b4"],
  ["Ela me deu o bilhete e fechou a porta. Eu li, com a luz da vela, devagarinho. E meu coração parou.", "tiaoQuarto:assustado", "coração parou", "b5"],
  ["Tinha só uma frase, em letra miúda, de vó. Dizia: no dia em que eu falei saudade, a cidade inteira chorou.", "mao", "saudade", "b"],
  ["Foi aí que eu entendi. A vó Zefa não acorda calada por mania. Ela acorda calada por medo. Medo de uma palavra só.", "avo:z", "medo", "b5"],
  ["Ela me contou tudo naquela noite. Tinha acontecido há quarenta anos, num dia em que ela acordou chorando de saudade do meu avô.", "avo", "meu avô", "b4"],
  ["Meu avô, o Zé, tinha ido embora na véspera, sem avisar. Ela abriu o olho, e a primeira coisa que saiu da boca foi saudade.", "mao", "saudade", "b"],
  ["Na hora, ela virou a saudade. E saudade não é uma coisa que cabe numa pessoa só. Ela se espalhou pela cidade inteira.", "igreja", "espalhou", "sw"],
  ["Todo mundo acordou chorando. O padeiro chorou na massa, o padre chorou no sino, até o delegado chorou no cassetete.", "igreja:z", "chorou", "b4"],
  ["A cidade inteira sentiu falta de alguém, sem saber de quem. Foi o dia mais bonito e mais triste que já existiu aqui.", "porteira", "mais triste", "b4"],
  ["Desde então, a vó Zefa nunca mais falou primeiro. Escreve um bilhetinho, lê, respira, e só depois dá bom dia.", "avo", "bilhetinho"],
  ["Eu fiquei calado um tempão. Aí perguntei a coisa mais boba: vó, e o vô Zé? Ela sorriu e apontou pra janela.", "tiaoQuarto:normal", "vô Zé", "b4"],
  ["Lá fora, na árvore do quintal, tinha um sabiá cantando todo dia na mesma hora. Ela olhou e disse: ele nunca foi embora.", "arvore", "sabiá", "sw"],
  ["Eu quis perguntar mais. Mas a vó pôs o dedo na minha boca e falou: amanhã é sexta. E sexta é o dia em que a gente escolhe.", "avo", "sexta", "b5"],
  ["Na sexta de manhã, fui acordado pelo barulho de panelas. Na cozinha, minha mãe ria de uma forma que eu nunca tinha visto.", "mae", "panelas"],
  ["O pai, que tinha virado pedra, ainda estava no mesmo lugar, mas agora, a mãe tinha enfeitado ele com um vaso de flores.", "pes", "flores", "b4"],
  ["Eu quis acordar bem. Sentei na cama, respirei fundo, contei até dez, e fechei os olhos pra pensar numa palavra boa.", "camaCima", "palavra boa"],
  ["Pensei em amor. Mas amor é grande demais pra um menino de dez anos. Pensei em coragem. Mas coragem pesa. Pensei em sorvete.", "tiaoQuarto:feliz", "sorvete", "sw"],
  ["Sorvete era perigoso. Eu ia virar sorvete, e o Pipoca era um bicho muito, muito guloso. Descartado.", "tiaoQuarto:assustado", "descartado", "b4"],
  ["E aí eu me lembrei do abraço da vó. Do cheiro de café com broa. E decidi que ia falar a palavra mais simples de todas.", "avo", "abraço", "b4"],
  ["Abri a boca, bem devagar, e sussurrei: casa. A primeira palavra da minha sexta-feira foi casa.", "tiaoRosto:determinado", "casa", "b"],
  ["E eu virei a casa. Senti o telhado nos ombros, as janelas nos olhos, a porta no peito. Eu era a nossa casa inteirinha.", "casa:z", "casa inteirinha", "sw"],
  ["Foi a sensação mais bonita do mundo. Eu sentia cada pessoa dentro de mim. O pai-pedra no meio, a mãe cantando na cozinha.", "casa", "cada pessoa", "b4"],
  ["O Dudu dormindo no tapete. O Pipoca roncando no sofá. A vó Zefa de pé na porta, sorrindo com os olhos fechados.", "avo", "olhos fechados"],
  ["Aquela sexta foi o dia em que eu abracei a minha família sem usar os braços. E ninguém precisou falar nada.", "tiaoRosto:feliz", "sem usar os braços", "sw"],
  ["Só que, bem de noite, quando o sol já tinha ido embora, a casa começou a tremer. Eu senti uma batida na porta. Três batidas.", "porteira", "batida", "b5"],
  ["A vó Zefa abriu. Do outro lado, uma mulher de vestido branco, com um lenço na cabeça. Ela estava com a cara toda molhada.", "tiaoPorta:assustado", "vestido branco", "b5"],
  ["Era a dona Aurora, a vizinha de duas casas. Ela tinha acordado dizendo uma palavra que não sabia dizer. Chorando, ela perguntou: Zefa, o que é saudade?", "avo:z", "saudade", "b"],
  ["Minha avó segurou a mão dela, olhou pra mim, dentro da casa, e falou baixinho: Tião, hoje a gente vai ter visita.", "avo", "visita", "b4"],
  ["Hoje a cidade inteira vai querer saber por que a vó Zefa nunca mais falou primeiro. E eu vou ter que contar tudo.", "estrada", "contar tudo", "b5"],
  ["Sábado, seis da manhã. A casa estava cheia. Tinha gente na sala, na cozinha, no quintal, e até no telhado, de guarda-chuva.", "casa", "casa cheia", "sw"],
  ["A cidade inteira tinha vindo. O padeiro, a costureira, o delegado, o padre, a dona Aurora, e até o prefeito, de chinelo.", "igreja", "cidade inteira", "b4"],
  ["Todo mundo queria a mesma coisa. Saber por que a vó Zefa nunca mais falou primeiro. E por que, naquela sexta, ninguém chorou à toa.", "porteira", "mesma coisa"],
  ["A vó sentou na poltrona de crochê, ajeitou o lenço, e respirou fundo. Foi a primeira vez que eu vi minha avó com medo.", "avo", "medo", "b4"],
  ["Ela contou a história inteira, de cabo a rabo. Da saudade que escapou, do dia mais triste, do dia mais bonito, e do vô Zé.", "avo:z", "vô Zé", "b4"],
  ["Quando terminou, ninguém falou nada. A sala ficou tão quieta que dava pra ouvir o relógio da parede pensando.", "casa", "quieta", "sw"],
  ["Foi a dona Aurora quem quebrou o silêncio. Ela se levantou, secou o rosto e falou: Zefa, naquele dia, eu senti saudade pela primeira vez.", "mae", "dona Aurora", "b4"],
  ["Eu nem sabia de quem. Mas desde aquele dia eu me lembro do meu pai. Foi a coisa mais bonita que já aconteceu na minha vida.", "mae", "meu pai", "b"],
  ["Minha avó chorou. Mas chorou rindo. Porque durante quarenta anos ela achou que tinha feito mal à cidade inteira.", "avo", "chorou rindo", "b4"],
  ["E, na verdade, tinha feito um presente. A saudade não machuca quando todo mundo sente junto. Ela vira abraço.", "avo", "abraço", "sw"],
  ["O padre pediu a palavra. Aliás, o padre sempre pede. Ele falou que a cidade devia ter um dia só pra isso: o Dia da Palavra Boa.", "igreja", "Palavra Boa", "b4"],
  ["Uma vez por ano, todo mundo acordaria falando uma palavra boa, de propósito. Pra ver no que a cidade ia virar.", "igreja:z", "uma vez por ano", "sw"],
  ["A ideia foi aprovada na hora. Teve aplauso, teve foto, e teve até um bolo de fubá que apareceu de ninguém sabe onde.", "mesa", "bolo de fubá"],
  ["Só que na hora do bolo, o meu pai, a pedra, deu um estalo no meio da sala. Uma rachadura enorme, bem do lado do vaso de flores.", "pes", "rachadura", "b5"],
  ["Todo mundo gritou. A mãe correu, o Dudu se agarrou no foguete, e a vó deu um passo pra trás e apertou o terço.", "mae", "estalo", "b5"],
  ["E então, do meio da rachadura, saiu uma voz grossa e bem cansada: eu só queria um pedaço de bolo. Era o meu pai.", "pes:z", "pedaço de bolo", "b4"],
  ["A pedra rachou e o pai saiu, todo empoeirado, com a cara de quem acabou de acordar de uma soneca de dezesseis horas.", "tiaoPorta:normal", "empoeirado", "b4"],
  ["A pedra durava até a meia-noite. Mas a risada da cidade inteira, aparentemente, quebrava mais rápido que o relógio.", "casa", "risada", "sw"],
  ["Foi a maior festa que eu já vi. O Dudu foguete deu três voltas na igreja. A mãe e o pai dançaram, ele ainda cheio de pó.", "igreja", "festa", "b4"],
  ["Eu, que já tinha sido pão, nada e casa, fiquei sentado na escada, comendo o meu pedaço de bolo, olhando pra tudo aquilo.", "tiaoQuarto:feliz", "escada"],
  ["E a vó sentou do meu lado, com um bilhetinho dobrado na mão. Ela me entregou, e falou bem baixinho: esse é pra amanhã.", "avo", "pra amanhã", "b4"],
  ["Eu abri o bilhete. Na letra miúda dela estava escrito: amanhã, não escreva bilhete nenhum. Fale a primeira palavra que vier do coração.", "mao", "coração", "b5"],
  ["Domingo, meu último dia da semana das palavras. Eu fui dormir com o coração batendo na garganta, de tanta vontade de acordar.", "camaCima", "domingo", "sw"],
  ["Se eu falasse errado, eu virava uma coisa boba. Se eu falasse certo, eu virava uma coisa grande. E eu não sabia a diferença.", "tiaoQuarto:determinado", "grande", "b4"],
  ["Mas aí eu me lembrei da vó, sentada no quintal, olhando o sabiá. E percebi que só existia uma palavra pra mim.", "arvore", "sabiá", "sw"],
  ["Acordei no domingo com o sol pulando na cortina. Abri a boca devagar, olhei pro teto, e deixei sair a palavra. Vó.", "tiaoRosto:feliz", "vó", "b"],
  ["Eu não sei o que eu virei. Porque a luz do quarto ficou branca, o chão virou música, e a cama começou a cantar baixinho.", "olhoFechado", "luz branca", "b5"],
  ["E uma voz que eu conhecia muito bem disse no meu ouvido: bom dia, Tião. Mas aquela voz não era da minha avó.", "ouvido", "voz", "b5"],
  ["Era a voz do vô Zé. E ele estava rindo.", "tiaoRosto:assustado", "vô Zé", "b5"],
  ["O que aconteceu no domingo você só vai saber no próximo episódio da novela da palavra do dia. Segue o canal pra não perder.", "tiaoRosto:determinado", "próximo episódio", "b4"],
  ["E você, qual palavra falaria primeiro amanhã? Escreve aqui embaixo. A melhor vira o episódio quatro.", "tiaoRosto:normal", "comenta", "b4"],
];
// ---- Lendas: trechos mais longos já cobrem ~11 min; acrescentamos a "semana das palavras" como escalada ----
const ESC = [
  ["Pra quem chegou agora: esse é o episódio três da novela da palavra do dia. Os dois primeiros estão aqui no canal, em Shorts.", "tiaoRosto:normal", "episódio três"],
];
const A = [
  ["Na minha cidade, a primeira palavra que você fala ao acordar é o que você vira o dia inteiro.", "estrada", "primeira palavra", "sw"],
  ["Meu irmão Dudu acordou e falou foguete. Saiu pelo telhado soltando fumaça de chiclete.", "telhado", "foguete", "b4"],
  ["Meu pai acordou bravo e falou café. Virou um bule gordinho, fervendo de raiva.", "mesa:z", "bule", "b4"],
  ["Minha mãe olhou pro bule e disse: hoje você serve a família inteira. Nove xícaras de café.", "mae", "serve", "b4"],
  ["Eu bocejei e falei pão. Virei um pãozinho francês, quentinho, com um olho de cada lado.", "pes", "pãozinho", "b"],
  ["O cachorro Pipoca me olhou. Eu olhei o Pipoca. E eu corri pela casa, escorregando na manteiga.", "casa:z", "corri", "sw"],
  ["Só a minha vó Zefa acorda calada. Escreve um bilhete, e só depois fala. Ninguém sabe por quê.", "avo", "bilhete", "b4"],
  ["Hoje ela me olhou e escreveu: amanhã eu preciso de você acordado. O que ela esconde?", "mao", "esconde", "b5"],
];
const B = [
  ["Na minha cidade, a primeira palavra que você fala é o que você vira. Eu falei nada.", "tiaoRosto:assustado", "nada", "b"],
  ["Achei esperto. Ninguém vira nada. Só que eu virei nada. Invisível.", "tiaoRosto:assustado:z", "invisível", "b4"],
  ["Minha mãe passou por mim e perguntou pra mesa: cadê o Tião? A mesa não respondeu.", "mae", "mesa", "b4"],
  ["Meu pai quis ser esperto também. Falou pedra. E virou uma pedra de quarenta quilos no meio da sala.", "pes", "pedra", "b5"],
  ["Minha mãe fez o almoço em volta dele. Depois colocou um vaso de flor em cima.", "mesa", "vaso", "b4"],
  ["De noite, minha vó me deu um bilhete. Tinha uma frase só: no dia em que eu falei saudade, a cidade inteira chorou.", "avo", "saudade", "b"],
  ["Foi aí que eu entendi por que ela nunca fala primeiro. O que será que ela virou?", "avo:z", "virou", "b5"],
  ["A resposta está no vídeo completo, aqui no canal. E você, qual palavra falaria primeiro?", "tiaoRosto:determinado", "palavra", "b4"],
];
const mk = (extra) => ({ canal: "lendas", voz: "pm_alex", ...extra });
const LINK = "O vídeo completo está no canal: E se você virasse a primeira PALAVRA que disser?";
const textosCurtos = (titulo, desc) => ({ shorts_titulo: titulo + " 😂 #shorts", youtube_titulo: titulo, tiktok: titulo + " 😂 #naminhacidade #novela #palavra #lendas", descricao: desc + "\n\n" + LINK, tags: ["na minha cidade", "novela", "palavra do dia", "e se", "lendas do brasil", "humor"] });
const longo = L;
const items = [
  ["lendas/2026-12-05-palavra-do-dia-longo", mk({ titulo: "E se você virasse a primeira PALAVRA que disser?", gancho: "VIROU A PALAVRA", serie: "palavra-do-dia", episodio: 3, velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, sem_elevenlabs: false, coracao: [380, 560], trechos: longo.map(T), fim: { titulo: "SUA PALAVRA?", sub: "comenta qual você falaria" },
    variante: { gancho: "e-se", premissa: "outra", cta: "comenta", tom: "engracado" },
    thumb: { cena: "tiaoThumb", o: {}, curta: "VIROU A PALAVRA", linhas: ["VIROU A", "*PRIMEIRA*", "PALAVRA"], selo: "LENDAS DO BRASIL" },
    textos: { youtube_titulo: "E se você virasse a primeira PALAVRA que disser?", descricao: "Na cidade do Tião, a primeira palavra que você fala ao acordar é o que você vira o dia inteiro. O Dudu virou foguete, o pai virou bule e depois pedra, o Tião virou pão, depois nada, depois a própria casa. E a vó Zefa guarda um segredo de quarenta anos sobre a palavra que ela nunca mais disse. Episódio 3 da novela da palavra do dia, com os shorts dos episódios 1 e 2.\n\nComenta: qual palavra você falaria primeiro amanhã?", tags: ["e se", "e se você", "palavra do dia", "novela", "humor", "lendas do brasil", "na minha cidade", "família", "saudade"] } }), { longo: "2026-12-05T21:00:00-03:00" }],
  ["lendas/2026-12-05-palavra-do-dia-curto1", mk({ titulo: "Na minha cidade, a primeira palavra que você fala vira você", gancho: "FALOU, VIROU", serie: "palavra-do-dia", episodio: 1, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: A.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, variante: { gancho: "na-minha-cidade", premissa: "outra", cta: "parte-2", tom: "engracado" }, textos: textosCurtos("Na minha cidade, a primeira palavra que você fala vira você", "Episódio 1: meu irmão falou foguete, meu pai falou café e eu falei pão. E a vó Zefa nunca fala primeiro.") }), { shorts: "2026-12-04T22:00:00-03:00" }],
  ["lendas/2026-12-05-palavra-do-dia-curto2", mk({ titulo: "Eu falei NADA e virei invisível", gancho: "FALEI NADA, SUMI", serie: "palavra-do-dia", episodio: 2, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: B.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, variante: { gancho: "na-minha-cidade", premissa: "outra", cta: "pergunta", tom: "engracado" }, textos: textosCurtos("Eu falei NADA e virei invisível", "Episódio 2: o Tião falou nada e sumiu, o pai falou pedra e virou pedra. E a vó Zefa guarda um bilhete misterioso.") }), { shorts: "2026-12-05T08:00:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((t) => t.fala).join(" ").length, "caracteres");
}
