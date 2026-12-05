// Lendas do Brasil (05/12/2026): NOVELA "apelido-profissao" — "Na minha cidade, o apelido que a vizinhança te dá na segunda vira o seu trabalho a semana inteira."
// Ep. 1 e 2 em shorts 9x16 + ep. 3 longo 16:9 "E se seu APELIDO virasse sua profissão?". Humor e carinho; um toque de mistério (o apelido da vó Zefa). Texto 100% nosso.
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
  ["Meu pai virou trovão, meu irmão virou barbeiro, e o nosso cachorro virou delegado. Tudo na mesma semana.", "tiaoRosto:assustado", "delegado", "b"],
  ["E se o seu apelido virasse a sua profissão?", "casa", "apelido", "sw"],
  ["Parece invenção. Mas na cidade do Tião, essa é uma segunda-feira qualquer.", "estrada", "segunda-feira"],
  ["Na minha cidade, o apelido que a vizinhança te dá na segunda vira o seu trabalho a semana inteira.", "porteira", "apelido", "sw"],
  ["Não precisa ser maldade. Pode ser carinho, pode ser brincadeira, pode ser engano. Gritou, grudou. Até domingo à meia-noite.", "igreja", "gritou, grudou", "b4"],
  ["Por isso aqui todo mundo toma cuidado com o que fala. Principalmente na segunda, quando a cidade acorda com a língua solta.", "casa", "segunda", "b4"],
  ["Quem é de fora costuma errar. Teve um turista que chamou o padeiro de Seu Fornalha. O padeiro virou um forno ambulante.", "porteira:z", "forno", "b4"],
  ["Ele esquentou a cidade inteira. Seis graus a mais, só na rua da padaria. Foi o inverno mais suado da nossa história.", "igreja", "suado"],
  ["A minha família tira de letra. Ou quase. Tem o meu pai, que fala alto até quando sussurra. E a minha mãe, que é calma até no vendaval.", "mesa", "meu pai"],
  ["Tem o meu irmão Dudu, que vive de cabelo bagunçado. Tem o cachorro Pipoca, que late pra qualquer coisa que se mexe.", "tiaoQuarto:sorrindo", "Pipoca"],
  ["E tem a vó Zefa. A vó nunca recebeu apelido. Em sessenta anos, nem um. A cidade inteira evita. Ninguém sabe por quê.", "avo", "vó Zefa", "b4"],
  ["Pra entender direitinho, vamos começar pela segunda-feira mais barulhenta que eu já vi. Seis da manhã, na porteira de casa.", "porteira", "seis da manhã", "sw"],
  ["O primeiro a sair foi o Seu Joaquim, o vizinho de baixo. Ele me viu correr atrás do ônibus e gritou: olha o Tião Pé-de-Vento!", "tiaoCampo:assustado", "Pé-de-Vento", "b4"],
  ["Pronto. Eu senti um friozinho nos pés. Depois um vento enorme. E, de repente, eu estava com uma bolsa de cartas nas costas.", "pes", "cartas", "b"],
  ["Eu era o carteiro da cidade. E o mais rápido do mundo. Entreguei quatrocentas cartas antes do café, e ainda deu tempo de voltar pra pegar o chapéu.", "estrada:z", "quatrocentas", "sw"],
  ["Só que ventania traz problema. Cada vez que eu virava a esquina, voavam três chapéus, uma peruca e a saia da dona Nair.", "igreja:z", "peruca", "b4"],
  ["Em casa, o meu pai estava no quintal. O padeiro gritou lá de longe: bom dia, Seu Trovão! Porque a voz do meu pai ecoa até no Piauí.", "casa", "Seu Trovão", "b4"],
  ["Meu pai abriu a boca pra responder. E saiu um estrondo, e depois uma chuva fina, e depois uma tempestade completa em cima do galinheiro.", "mesa:z", "tempestade", "b5"],
  ["Ele virou o trovão oficial da cidade. Quando ele falava, chovia. Quando ele ria, chovia mais forte. A cidade inteira abriu guarda-chuva.", "porteira", "guarda-chuva"],
  ["E a minha mãe, coitada, tentou segurar o riso. Mas riu mesmo assim. Ela é calma, sim. Mas calma com pingo de chuva na cabeça, não.", "mae", "calma", "b4"],
  ["Foi aí que a vizinha de cima soltou: bom dia, Dona Paciência! E o Seu Joaquim entregou pra minha mãe uma balança e uma colher de pau.", "mae:z", "Dona Paciência", "b"],
  ["Era a juíza da cidade. Uma juíza de avental, com colher de pau na mão. Ela só precisava sentar na varanda e ouvir.", "mesa", "juíza", "b4"],
  ["O primeiro caso: dois vizinhos brigando por uma galinha. A galinha botou ovo no quintal de um, e a sombra caiu no quintal do outro.", "porteira", "galinha"],
  ["A minha mãe ouviu os dois, tomou um café, e sentenciou: a galinha fica com quem faz o melhor bolo. Os dois fizeram bolo. Ninguém brigou mais.", "mae", "bolo", "b4"],
  ["Já o Dudu, o meu irmão, estava dormindo. Acordou com cabelo de pé e uma criança na porta gritando: olha o Dudu Cabeludo!", "tiaoQuarto:assustado", "Dudu Cabeludo", "b"],
  ["Ele virou barbeiro. Com tesoura, navalha e uma cadeira que saiu do nada. Só que o Dudu não sabe cortar cabelo de gente.", "tesoura", "barbeiro", "sw"],
  ["Ele cortou o cabelo do cavalo do seu Tonico, a lã de duas ovelhas e a barba de um cacto. O cacto saiu até bem arrumado.", "arvore", "cacto", "b4"],
  ["E o Pipoca? Ele passou o dia latindo pra todo mundo. Ninguém chamou de nada. Ele ficou na dele, sentado, olhando.", "camaLado", "Pipoca"],
  ["Pra mim, foi o dia mais corrido da vida. Mas à noite, na cama, eu fiquei pensando: segunda foi só o começo. Ainda tinha terça.", "camaCima", "terça", "b4"],
  ["Terça-feira. Eu acordei com os pés doendo, mas ainda carteiro. Meu pai ainda trovão. Minha mãe ainda juíza. Dudu ainda barbeiro.", "mesa", "terça-feira"],
  ["Foi quando o Seu Joaquim passou na frente de casa. O Pipoca latiu pra ele. E o Seu Joaquim, sem pensar, resmungou: sai, Pipoca Delegado!", "porteira:z", "Pipoca Delegado", "b"],
  ["Pronto. O Pipoca endireitou as orelhas. Do nada, apareceu um quepe na cabeça dele e um distintivo de lata no pescoço.", "tiaoQuarto:assustado", "distintivo", "b4"],
  ["Ele não latia mais. Ele falava. Com a voz de um senhor de bigode: documentos, por favor! O Seu Joaquim quase engoliu o chapéu.", "casa:z", "documentos", "b4"],
  ["O Pipoca prendeu o Seu Joaquim por perturbar o sossego. A cadeia era uma caixa de papelão com um cobertor dentro.", "mesa", "caixa de papelão", "b4"],
  ["Depois prendeu o padeiro, por vender pão frio. Depois prendeu o meu pai, por falar alto demais e causar chuva sem autorização.", "mesa:z", "chuva", "sw"],
  ["A minha mãe, que era juíza, ficou com um dilema: julgar o próprio marido. Ela suspirou e disse: absolvido, mas só se prometer falar baixinho.", "mae", "absolvido", "b4"],
  ["O meu pai prometeu. E cumpriu por dezoito minutos. Choveu de novo na hora do almoço.", "mesa", "dezoito minutos"],
  ["Quarta-feira foi o dia da bagunça geral. Porque nesse dia o prefeito acordou de mau humor e o Seu Joaquim, ainda zangado, gritou pra ele.", "igreja", "quarta-feira", "sw"],
  ["Ele falou: bom dia, Seu Mandão! E o prefeito, que era um homem pacato, virou o mandão de verdade. Com bigode, cartola e megafone.", "igreja:z", "Seu Mandão", "b5"],
  ["A primeira ordem do prefeito foi: todo mundo de pé! A cidade inteira ficou de pé. Até quem estava no banheiro.", "casa:z", "de pé", "b4"],
  ["A segunda: todo mundo canta! E a cidade inteira cantou. Parecia um coral desafinado de quatro mil pessoas, às seis da tarde.", "igreja", "cantou", "sw"],
  ["A terceira: todo mundo dá um abraço. E a cidade inteira se abraçou. Até o Seu Joaquim e o padeiro, que estavam brigados desde 1998.", "porteira", "abraço", "b4"],
  ["Na verdade, o prefeito mandão só mandava coisa boa. Porque o apelido manda na pessoa, mas o coração dela manda no apelido.", "tiaoRosto:determinado", "coração", "b4"],
  ["No meio da cantoria, o Dudu subiu no coreto e gritou: eu corto o cabelo do prefeito! O prefeito mandou: negado! E o Dudu cortou assim mesmo.", "igreja:z", "coreto", "b4"],
  ["O prefeito ficou com um corte de tigela. Mas, pra ser justo, ficou lindo. A cidade aplaudiu, e ele mandou aplaudir de novo.", "porteira", "tigela"],
  ["Nessa hora, o Seu Joaquim, que gritou tudo isso sem querer, ficou pálido. Ele percebeu que a cidade inteira dependia da língua dele.", "porteira:z", "língua", "b4"],
  ["Ele prometeu: só vou falar coisa boa até domingo. E calou a boca por duas horas. A cidade respirou aliviada.", "casa", "calou", "b4"],
  ["Mas ele não aguentou. Viu a dona Nair passando e soltou: bom dia, Dona Fofoqueira! E ela virou a rádio oficial da cidade.", "igreja", "Dona Fofoqueira", "b"],
  ["Em meia hora, ela já tinha contado a notícia da galinha, do cacto, do cachorro e da chuva pra quatro mil pessoas. Com voz de locutora.", "porteira", "locutora", "sw"],
  ["Mas eu fiquei de olho. Porque a vó Zefa ficou calada a semana inteira, olhando pela janela, com uma xícara de café esfriando.", "avo", "vó Zefa", "b4"],
  ["Quinta-feira, eu cansei de ser carteiro. Meu pé estava cheio de bolha e a minha bolsa virou um peso. Eu queria um apelido melhor.", "tiaoCampo:normal", "quinta-feira"],
  ["Então fui ao Seu Joaquim e falei: me chama de Tião Astronauta, por favor. Ele olhou pra mim, coçou a cabeça e disse: Tião Pedinte!", "tiaoRosto:assustado", "Tião Pedinte", "b"],
  ["Era a regra. Se você pede o apelido, a cidade te dá o apelido do pedido. E eu virei pedinte oficial. Com a mão estendida e tudo.", "mao", "pedinte", "b4"],
  ["Eu pedi pão, e todo mundo deu pão. Pedi bolo, ganhei bolo. Pedi desculpa pro Pipoca, e o delegado me deu uma multa de dois ossos.", "mesa", "multa", "sw"],
  ["O pior é que eu fiquei com vergonha. Porque pedir dá vergonha, mesmo quando todo mundo é gentil. Aprendi isso na marra.", "tiaoQuarto:normal", "vergonha", "b4"],
  ["O Pipoca, o delegado, resolveu me prender por pedir demais. Fiquei três horas na caixa de papelão, lendo uma revista velha.", "camaLado", "revista", "b4"],
  ["Lá dentro eu pensei: tudo bem trabalhar com apelido, mas o melhor apelido é o que a gente ganha de quem gosta da gente.", "tiaoQuarto:normal", "gosta", "b4"],
  ["Meu pai, de trovão, passou lá fora, e a chuva molhou a minha cela. Ele pediu desculpa. Choveu mais um pouco, de nervoso.", "mesa", "cela", "b4"],
  ["Sexta-feira, minha mãe resolveu dar apelido na própria família. Ela olhou pra mim e disse: meu pequeno rei, tá na hora do café.", "mae", "pequeno rei", "b4"],
  ["Foi o carinho mais perigoso da semana. Porque eu virei rei. Com coroa, manto e um trono de madeira que apareceu na cozinha.", "mesa:z", "rei", "b5"],
  ["Eu só tinha uma ordem: comer o café da manhã. Só que a minha mãe, como juíza, mandou eu repetir o prato. E eu repeti. E repeti.", "mesa", "repetir", "b4"],
  ["Rei obedece à mãe, é lei. Eu aprendi mais uma coisa: autoridade de verdade não é a coroa, é a colher de pau.", "mae:z", "colher de pau", "b4"],
  ["No sábado, a cidade se reuniu na praça. Era a Festa dos Apelidos. Uma vez por ano, todo mundo tira foto de fantasia da sua profissão.", "igreja", "Festa dos Apelidos", "sw"],
  ["Tinha carteiro voando, juíza de avental, barbeiro de passarinho e trovão de chapéu. Tinha até um delegado de quatro patas.", "porteira", "delegado", "b4"],
  ["O prefeito mandão subiu no palco e mandou: todo mundo dançar! E a cidade dançou até o pé pedir arrego.", "igreja:z", "dançou", "b4"],
  ["Foi quando eu vi a vó Zefa, sentada num banquinho, no fundo da praça. Com um cartãozinho na mão, dobrado no meio.", "avo:z", "cartãozinho", "b5"],
  ["Eu cheguei devagar e perguntei: vó, que cartão é esse? Ela me olhou com aqueles olhos de quem já viu o mundo duas vezes.", "avo", "olhos", "b4"],
  ["Ela disse: meu neto, é o meu apelido. Eu mesma escrevi, sessenta anos atrás, e nunca mais abri. Ninguém na cidade ousa me chamar assim.", "avo:z", "apelido", "b5"],
  ["Eu engoli seco. Ia ser aquilo? Ia ser agora? Ela sorriu e guardou o cartão no bolso do avental. Hoje não, meu neto. Amanhã.", "mao", "amanhã", "b5"],
  ["No domingo, acordei com o cheiro de café. A cidade inteira estava calma. Os apelidos estavam quase se despedindo, e dava pra sentir.", "camaCima", "domingo", "sw"],
  ["Meu pai ainda era trovão, mas já falava mais baixinho. A minha mãe, ainda juíza, tinha a colher de pau na bancada.", "mesa", "colher de pau"],
  ["O Dudu cortou o cabelo do Pipoca, o delegado, que ficou todo estiloso. E o Pipoca, em vez de prender, deu uma lambida.", "tiaoQuarto:feliz", "lambida", "b4"],
  ["A vó chamou todo mundo pra mesa. Sentou numa cadeira, abriu o bolso e tirou o cartãozinho. A gente prendeu a respiração.", "mesa:z", "cartãozinho", "b5"],
  ["Ela abriu devagar. O papel era velho, amarelado, com a letra bonita. E tinha uma única palavra: Vó.", "mao", "Vó", "b5"],
  ["Meu pai começou a chorar, e quando um trovão chora, chove forte. Minha mãe, a juíza, não conseguiu julgar ninguém.", "mesa", "chorar", "b"],
  ["Foi a vó que explicou, com a calma de quem sabe: quando eu era menina, a minha avó me chamou assim, na segunda de manhã. Vó.", "avo", "menina", "b4"],
  ["Eu nem tinha filho ainda. Mas o apelido pegou. E até hoje, nunca mais saiu. Por isso ninguém ousa me chamar de outra coisa.", "avo:z", "nunca mais saiu", "b5"],
  ["Foi a única profissão que durou a vida inteira. Vó. A mais antiga. A mais difícil. E a que nenhum apelido consegue tirar.", "tiaoRosto:feliz", "vó", "b4"],
  ["Quando bateu meia-noite, tudo voltou ao normal. O vento parou. A chuva parou. O quepe sumiu da cabeça do Pipoca.", "casa", "meia-noite", "sw"],
  ["O Pipoca, de volta a cachorro, me olhou e latiu. Eu entendi: ele estava pedindo desculpa pela multa dos dois ossos.", "camaLado", "multa", "b4"],
  ["Fui dormir feliz. Mas antes de apagar a luz, escutei um barulhinho. Era o Seu Joaquim, lá fora, cochichando com a vizinha.", "camaCima", "cochichando", "b4"],
  ["Ele falou baixinho: amanhã é segunda. E o prefeito tá pensando em dar um apelido pra cidade inteira. Eu congelei.", "ouvido", "cidade inteira", "b5"],
  ["Se a cidade ganhar um apelido, a cidade vira o quê? O episódio quatro vai responder. Segue o canal pra não perder.", "tiaoRosto:determinado", "episódio quatro", "b4"],
  ["E você, qual apelido você viraria como profissão? Escreve aqui embaixo. O melhor vira o personagem do próximo episódio.", "tiaoRosto:normal", "comenta", "b4"],
];
const A = [
  ["Na minha cidade, o apelido que a vizinhança te dá na segunda vira o seu trabalho a semana inteira.", "porteira", "apelido", "sw"],
  ["Gritaram Tião Pé-de-Vento. Eu virei carteiro. Entreguei quatrocentas cartas antes do café.", "estrada:z", "carteiro", "b4"],
  ["Gritaram pro meu pai: Seu Trovão! Quando ele fala, chove. Quando ele ri, chove mais forte.", "mesa:z", "chove", "b4"],
  ["Gritaram pra minha mãe: Dona Paciência! Ela virou juíza, de avental e colher de pau.", "mae", "juíza", "b4"],
  ["Meu irmão virou barbeiro. Cortou o cabelo do cavalo, de duas ovelhas e de um cacto.", "tesoura", "barbeiro", "b4"],
  ["Só a minha vó Zefa nunca teve apelido. Em sessenta anos, nem um. Ninguém sabe por quê.", "avo", "vó Zefa", "b4"],
  ["Amanhã é terça. E o Pipoca latiu pro Seu Joaquim. O que será que vai acontecer?", "camaLado", "terça", "b5"],
  ["Segue pra ver o episódio dois. E comenta: que apelido você teria?", "tiaoRosto:determinado", "comenta", "b4"],
];
const B = [
  ["Na minha cidade, o apelido vira trabalho. E o Seu Joaquim gritou: sai, Pipoca Delegado!", "porteira:z", "Pipoca Delegado", "b"],
  ["Meu cachorro ganhou um quepe e um distintivo de lata. E começou a falar.", "tiaoQuarto:assustado", "distintivo", "b4"],
  ["Ele disse: documentos, por favor! O Seu Joaquim quase engoliu o chapéu.", "casa:z", "documentos", "b4"],
  ["Prendeu o Seu Joaquim, por perturbar o sossego. A cadeia era uma caixa de papelão.", "mesa", "caixa de papelão", "b4"],
  ["Prendeu o padeiro, por vender pão frio. E prendeu o meu pai, por causar chuva sem autorização.", "mesa:z", "chuva", "sw"],
  ["Minha mãe, a juíza, teve que julgar o próprio marido. Ela falou: absolvido, se falar baixinho.", "mae", "absolvido", "b4"],
  ["Ele cumpriu por dezoito minutos. Choveu de novo na hora do almoço. E a vó Zefa guardou um cartãozinho.", "avo:z", "cartãozinho", "b5"],
  ["O vídeo completo está no canal. E você, que profissão o seu cachorro teria?", "tiaoRosto:normal", "cachorro", "b4"],
];
const mk = (extra) => ({ canal: "lendas", voz: "pm_alex", ...extra });
const LINK = "O vídeo completo está no canal: E se seu APELIDO virasse sua profissão?";
const textosCurtos = (titulo, desc) => ({ shorts_titulo: titulo + " 😂 #shorts", youtube_titulo: titulo, tiktok: titulo + " 😂 #naminhacidade #novela #apelido #lendas", descricao: desc + "\n\n" + LINK, tags: ["na minha cidade", "novela", "apelido", "e se", "lendas do brasil", "humor"] });
const items = [
  ["lendas/2026-12-05-apelido-profissao-longo", mk({ titulo: "E se seu APELIDO virasse sua profissão?", gancho: "APELIDO VIROU TRABALHO", serie: "apelido-profissao", episodio: 3, velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, sem_elevenlabs: false, coracao: [380, 560], trechos: L.map(T), fim: { titulo: "SEU APELIDO?", sub: "comenta qual você viraria" },
    variante: { gancho: "e-se", premissa: "outra", cta: "parte-2", tom: "engracado" },
    thumb: { cena: "tiaoThumb", o: {}, curta: "APELIDO = TRABALHO", linhas: ["SEU APELIDO", "*VIRA*", "SUA PROFISSÃO"], selo: "LENDAS DO BRASIL" },
    textos: { youtube_titulo: "E se seu APELIDO virasse sua profissão?", descricao: "Na cidade do Tião, o apelido que a vizinhança te dá na segunda-feira vira o seu trabalho até domingo à meia-noite. O Tião virou carteiro, o pai virou trovão, a mãe virou juíza, o Dudu virou barbeiro, o cachorro Pipoca virou delegado e até o prefeito virou mandão. E a vó Zefa guarda um cartãozinho que ninguém pode ler. Episódio 3 da novela do apelido-profissão, com os shorts dos episódios 1 e 2.\n\nComenta: qual apelido você viraria como profissão?", tags: ["e se", "e se você", "apelido", "profissão", "novela", "humor", "lendas do brasil", "na minha cidade", "família"] } }), { longo: "2026-12-05T21:30:00-03:00" }],
  ["lendas/2026-12-05-apelido-profissao-curto1", mk({ titulo: "Na minha cidade, o apelido vira o seu trabalho", gancho: "APELIDO VIRA TRABALHO", serie: "apelido-profissao", episodio: 1, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: A.map(T), fim: { titulo: "EPISÓDIO 2", sub: "segue o canal" }, variante: { gancho: "na-minha-cidade", premissa: "outra", cta: "parte-2", tom: "engracado" }, textos: textosCurtos("Na minha cidade, o apelido vira o seu trabalho", "Episódio 1: o Tião virou carteiro, o pai virou trovão, a mãe virou juíza e o Dudu virou barbeiro. A vó Zefa nunca teve apelido.") }), { shorts: "2026-12-05T11:00:00-03:00" }],
  ["lendas/2026-12-05-apelido-profissao-curto2", mk({ titulo: "Meu cachorro virou delegado e prendeu meu pai", gancho: "CACHORRO DELEGADO", serie: "apelido-profissao", episodio: 2, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: B.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, variante: { gancho: "na-minha-cidade", premissa: "outra", cta: "pergunta", tom: "engracado" }, textos: textosCurtos("Meu cachorro virou delegado e prendeu meu pai", "Episódio 2: o Pipoca ganhou quepe e distintivo, prendeu o vizinho, o padeiro e o meu pai. A mãe, a juíza, teve que julgar o marido.") }), { shorts: "2026-12-05T14:00:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
