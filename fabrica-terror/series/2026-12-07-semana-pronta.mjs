// Lendas do Brasil (07/12/2026): "E se toda promessa que você fizesse se CUMPRISSE em 24 horas, por 7 dias?" — a Semana Pronta (fantasia, emocionante).
// 1 longo 16:9 + 2 shorts 9x16 de gêneros diferentes (ação "Se o trovão bater duas vezes, NÃO ande" e fofura "estrela na palma da mão"). Histórias completas, sem "Parte N". Texto 100% nosso.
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
  ["Na sexta, o meu pai prometeu levar o meu irmão na Lua. No sábado de manhã, a nossa casa inteira estava lá, flutuando no escuro, com o café esfriando na mesa.", "mesa", "na Lua", "b4"],
  ["E se toda promessa que você fizesse se cumprisse em vinte e quatro horas, durante sete dias? Calma. Não é sonho. Foi a minha semana.", "tiaoRosto:assustado", "vinte e quatro horas", "b"],
  ["Eu sou o Tião, e na minha cidade existe uma regra mais antiga que a igreja: promessa dita em voz alta é promessa que o dia cobra.", "estrada", "o dia cobra", "sw"],
  ["Ninguém sabe quem inventou. Dizem que foi o sino, que ouviu uma promessa de amor e ficou com ciúme. Mas todo mundo concorda: o dia cobra.", "igreja", "sino", "b4"],
  ["Normalmente a cobrança demora. Pode levar uma vida inteira. Mas uma vez por ano, na lua cheia de dezembro, o dia fica com pressa.", "camaCima", "pressa", "sw"],
  ["Chamam essa semana de Semana Pronta. Sete dias em que toda promessa vence em vinte e quatro horas. Todo mundo fala baixinho, e com muito cuidado.", "porteira", "Semana Pronta", "b4"],
  ["Menos o meu pai. Ele chegou do trabalho, abriu um sorriso e disse: eu falo o que eu quiser, promessa é só palavra.", "mesa", "só palavra", "b4"],
  ["A minha mãe fez o sinal da cruz. O Dudu, meu irmão de seis anos, arregalou o olho. E o Pipoca, nosso cachorro, escondeu o focinho debaixo da pata.", "casa", "Pipoca", "b4"],
  ["Lá em casa é assim: o meu pai promete tudo, a minha mãe cumpre tudo, o Dudu cobra tudo e a vó Zefa anota tudo no caderninho dela.", "avo", "vó Zefa", "b4"],
  ["Segunda-feira. O primeiro a prometer foi o Dudu. Estava com um prato de brócolis na frente e jurou: eu como tudo, só não me obriga.", "mesa", "brócolis", "b4"],
  ["Na mesma hora, o prato ficou limpo. O Dudu nem mexeu a boca. O brócolis sumiu do prato e foi direto pra barriga dele, sem passar pelo gosto.", "mesa:z", "limpo", "b"],
  ["Ele ficou verde, de enjoo e de susto. Pela primeira vez na vida, o Dudu perdeu a fome. Eu devia ter avisado: promessa tem letra miúda.", "tiaoQuarto:assustado", "letra miúda", "b4"],
  ["O meu pai riu. Disse que era coincidência. E prometeu, só pra provar: eu juro que amanhã eu arrumo a goteira da cozinha.", "casa", "goteira", "b4"],
  ["Na terça de manhã, a goteira estava consertada. Mas o teto inteiro da cozinha tinha ido embora junto, e a gente tomou café olhando as nuvens.", "forro", "teto", "b5"],
  ["A minha mãe subiu na cadeira de camisola, olhou o céu azul onde antes tinha reboco e disse só uma coisa: ninguém reclama. A gente jantou olhando as estrelas.", "mae", "ninguém reclama", "b4"],
  ["Foi o jantar mais bonito do mês. Mas o meu pai ficou quieto, olhando o que ele tinha feito. Pela primeira vez, ele começou a ter medo da própria boca.", "mesa", "medo da própria boca", "b4"],
  ["Na rua, a cidade inteira estava aprendendo do mesmo jeito. O padeiro prometeu que o pão ia sair mais cedo. Saiu na véspera, às três da manhã, ainda quente.", "porteira", "padeiro", "sw"],
  ["A dona Nena prometeu devolver a panela da vizinha hoje. A panela voltou sozinha, voando pela rua, com o feijão dentro, ainda fumegando.", "estrada", "panela", "b4"],
  ["A fila do pão virou festa. Todo mundo prometendo coisa pequena, e vendo a cidade cumprir. Era bonito de assistir. E perigoso de ouvir.", "porteira:z", "perigoso", "b4"],
  ["Foi aí que o prefeito subiu num caixote na praça e fez o discurso mais sincero da vida dele: eu prometo que ninguém, nesta cidade, vai passar fome.", "igreja", "prefeito", "b"],
  ["A praça inteira ficou em silêncio. Em dez segundos, das chaminés de todas as casas saiu cheiro de comida. Mesa posta, panela cheia, pra cidade inteira.", "casa:z", "cheiro de comida", "b5"],
  ["Foi o dia em que ninguém dormiu com fome. O prefeito chorou em cima do caixote. A promessa dele valeu mais que uma eleição.", "porteira", "chorou", "b4"],
  ["Eu aprendi a primeira lição da Semana Pronta: promessa boa vira banquete. Mas promessa solta, com raiva, vira confusão. E a confusão chegou na quarta.", "tiaoRosto:determinado", "promessa boa", "b4"],
  ["Quarta-feira. O meu pai brigou com o vizinho, o seu Tonico, por causa do muro, e soltou a frase mais perigosa da semana: eu nunca mais falo com você.", "casa", "nunca mais", "b5"],
  ["Pronto. Meu pai ficou sem voz com o seu Tonico. Só com ele. Com o resto do mundo, tudo normal. Os dois discutiam pela janela, abrindo e fechando a boca, sem som.", "porteira", "sem voz", "b"],
  ["Parecia teatro mudo. E o seu Tonico, de raiva, tinha prometido também: nunca mais olho pra você. Então virou de costas e ficou assim o dia inteiro, até na horta.", "estrada", "de costas", "b4"],
  ["Eu vi os dois brigados pelo muro, os dois morrendo de saudade do outro, e pensei: preciso fazer alguma coisa. E aí cometi o meu erro. Eu também prometi.", "tiaoQuarto:determinado", "eu também prometi", "b5"],
  ["Eu disse, olhando pro muro: amanhã esses dois vão rir juntos. Falei sem pensar. Foi a promessa mais pesada que eu já carreguei.", "tiaoRosto:assustado", "rir juntos", "b"],
  ["Quinta-feira, às oito da manhã, o meu pai e o seu Tonico se encontraram no muro. Olharam um pro outro. E começaram a rir, ao mesmo tempo, sem poder parar.", "porteira", "rir", "b4"],
  ["Riram por três horas. Caíram no chão. Choraram. O seu Tonico pediu perdão entre uma risada e outra, e o meu pai pediu perdão de volta, todo torto.", "casa", "perdão", "b4"],
  ["Quando conseguiram parar, estavam abraçados no meio da terra, de barriga doendo. A voz do meu pai tinha voltado. A primeira frase foi: bom dia, vizinho.", "estrada:z", "bom dia, vizinho", "b5"],
  ["A promessa tinha cobrado a minha risada. Mas ninguém reclamou. Descobri que o dia cobra do jeito dele, mas nem sempre cobra caro.", "tiaoRosto:feliz", "nem sempre cobra caro", "b4"],
  ["Sexta-feira. A dona Nena, a maior fofoqueira da cidade, estava na fila da padaria e prometeu, de dedo em riste: eu nunca mais falo da vida de ninguém.", "porteira", "fofoqueira", "b4"],
  ["Ficou muda. Só pra falar mal dos outros, claro. Pra comprar pão, falava normal. Mas na hora da fofoca, saía só ar, e um cuspe pequeno.", "mae", "só ar", "b"],
  ["A cidade ficou tão silenciosa que dava pra ouvir as galinhas conversando. Eu juro que ouvi uma dizer: finalmente. Foi o dia mais quieto da minha vida.", "estrada", "galinhas", "sw"],
  ["À noite, meu pai olhou pra janela e contou pro Dudu a história da Lua. O Dudu perguntou: pai, você me leva lá um dia? E o meu pai, distraído, respondeu.", "camaLado", "Lua", "b4"],
  ["Ele disse: levo, filho. Um dia eu te levo na Lua. Eu estava na porta e vi o rosto do meu pai mudar de cor. Ele percebeu o que tinha falado.", "tiaoPorta", "levo na Lua", "b5"],
  ["Na manhã de sábado, a gente acordou sem peso. A casa inteira flutuava no escuro, e pela janela, bem pertinho, tinha um chão cinza, cheio de buracos, e brilhando.", "forro", "sem peso", "b5"],
  ["A Lua tinha cheiro de queijo, igual dizem. O Dudu pulou dos pés ao teto em cinco segundos. O meu pai colocou a mão na cabeça. Eu acho que ele chorou.", "camaCima", "cheiro de queijo", "b4"],
  ["A gente pisou na Lua de pijama e de chinelo. O Dudu fez um boneco de poeira. A minha mãe fez café num fogareiro. E o Pipoca latiu pra Terra.", "tiaoCampo", "de pijama", "b4"],
  ["Foi quando o meu pai se deu conta, e ficou branco: pessoal, como é que a gente volta? Todo mundo olhou pra todo mundo, e nenhum de nós sabia.", "mesa", "como a gente volta", "b5"],
  ["A minha mãe, que cumpre tudo, tomou o último gole de café, apertou o cinto da camisola e falou com a voz mais tranquila do mundo: a gente volta pra casa pro almoço.", "mae:z", "pro almoço", "b"],
  ["Doze horas em ponto, sem tropeço, a casa desceu do escuro, passou pelas nuvens e pousou em cima do nosso terreno. Com o almoço pronto. Era macarrão.", "casa", "doze horas", "b5"],
  ["A minha mãe nunca prometeu nada pra ninguém a vida inteira, só avisou. E, por isso, a promessa dela era a única que não doía em ninguém.", "avo", "só avisou", "b4"],
  ["Do passeio, o Dudu só trouxe poeira de Lua nos chinelos. Ele quis guardar uma pedrinha, mas o meu pai fez o menino prometer que ia devolver. Ele prometeu, e a pedra voltou sozinha pra Lua.", "tiaoCampo", "pedrinha", "b4"],
  ["No almoço, ninguém falou de outra coisa. Meu pai pediu desculpa pra minha mãe por cada coisa que tinha prometido. Ela só passou o macarrão e disse: promessa boa é a que você cumpre sem avisar.", "mesa", "sem avisar", "b4"],
  ["Foi aí que eu reparei em uma coisa. A vó Zefa não tinha prometido nada em seis dias. Nem uma promessinha. Nem um eu volto já.", "avo:z", "nada em seis dias", "b4"],
  ["De noite, sentei do lado dela, na cadeira de balanço, e perguntei: vó, por que a senhora nunca promete nada? Ela parou de tricotar.", "avo", "nunca promete", "b4"],
  ["Ela falou: Tião, promessa pequena a gente faz toda hora, e esquece. Promessa grande a gente só faz uma vez. E tem que valer a pena.", "avo:z", "promessa grande", "b5"],
  ["Perguntei: e qual vai ser a sua? Ela sorriu um sorriso muito antigo, de quem esperou setenta e dois anos. E falou: amanhã você vê.", "tiaoQuarto:assustado", "amanhã você vê", "b5"],
  ["Eu passei a noite em claro. Cada vez que o relógio da igreja batia, eu me perguntava: o que uma pessoa que nunca prometeu nada vai prometer?", "igreja", "relógio", "b4"],
  ["Pela fresta da porta, eu vi a vó Zefa levantar de madrugada. Ela foi até a janela, olhou a Lua, pequenininha agora, e disse bem baixinho, só pra nós.", "camaLado", "bem baixinho", "b4"],
  ["Ela disse: eu prometo que vou ficar com vocês pra sempre. Pronto. Foi a promessa mais curta da Semana Pronta. E eu ouvi tudo.", "avo", "pra sempre", "b5"],
  ["Eu fiquei com medo. Pra sempre é muita coisa. Eu pensei: o que o dia vai cobrar de uma promessa dessas, em vinte e quatro horas?", "olhoFechado", "pra sempre", "b5"],
  ["No domingo, acordei com um cheiro conhecido. Era café, com um pouquinho de canela. O cheiro da vó Zefa. Só que ela ainda estava dormindo.", "camaCima", "cheiro de café", "sw"],
  ["Olhei meu pulso, e tinha uma pulseira de lã, vermelha, bem apertadinha, que eu nunca tinha visto. Era do tamanho exato do meu braço.", "mao", "pulseira de lã", "b5"],
  ["Fui até o quarto do meu pai. Ele também tinha uma, azul. A minha mãe, uma amarela. O Dudu, uma verde, que ele cheirava e dava risada.", "mesa", "uma pra cada um", "b4"],
  ["Até o Pipoca tinha uma coleira de lã, cor de laranja, e o rabo dele balançava como se ela tivesse acabado de fazer carinho.", "casa:z", "Pipoca", "b4"],
  ["A vó Zefa apareceu na porta de roupão, bocejando, com a agulha de tricô na mão. Ela olhou pra gente e disse: pronto. Agora eu estou com vocês.", "avo", "agora eu estou com vocês", "b4"],
  ["E a gente entendeu. A promessa dela não era sobre o tempo. Ninguém fica pra sempre. Era sobre deixar um pedaço, um calor, um cheiro de café, em cada um.", "tiaoRosto:feliz", "um pedaço", "b5"],
  ["Cada pulseira esquentava quando a gente pensava nela. A minha esquenta até hoje, na hora do café. É a vó Zefa, dando bom dia, do jeito dela.", "mao:z", "esquenta", "b4"],
  ["A semana acabou na meia-noite do domingo. O sino bateu doze vezes e a regra apagou. Na segunda, a gente podia prometer o que quisesse, sem consequência.", "igreja", "meia-noite", "b4"],
  ["Mas ninguém prometeu nada de exagero. O meu pai nunca mais disse nunca mais. E o seu Tonico, todo domingo, deixa um pedaço de bolo no muro.", "porteira", "nunca mais", "b4"],
  ["O padeiro agora avisa só o que consegue fazer. A dona Nena fala bem dos outros, e ainda fala bastante. E o prefeito, todo ano, abre a praça e dá almoço pra quem tiver fome.", "estrada", "dá almoço", "b4"],
  ["O Dudu voltou a comer brócolis, sem prometer nada. Disse que agora o gosto era dele, e não da promessa. Eu fiquei com orgulho do meu irmão.", "mesa", "gosto era dele", "b4"],
  ["Descobri uma coisa que eu não sabia. Prometer não é falar bonito. Prometer é deixar o dia inteiro com a conta pra pagar. E tem gente que paga com o sorriso.", "tiaoQuarto:feliz", "conta pra pagar", "b4"],
  ["Se você tivesse que cumprir tudo o que prometeu em vinte e quatro horas, quantas promessas você já teria quebrado só esta semana?", "tiaoRosto:determinado", "quantas promessas", "b5"],
  ["Eu te faço um desafio: faça hoje uma promessa pequena, de verdade, pra alguém que você ama. E cumpra antes de a noite chegar. Depois me conta aqui nos comentários.", "estrada", "desafio", "sw"],
  ["E qual foi a maior promessa que alguém já cumpriu pra você? Comenta aí, que eu leio todas. E se você gostou da Semana Pronta, se inscreve no canal.", "tiaoRosto:feliz", "comenta", "b4"],
  ["Amanhã tem outra história do mundo do Tião, de outro gênero e de outra cidade. Até lá, cuidado com o que você fala em voz alta. O dia escuta.", "avo", "o dia escuta", "b4"],
];

const A = [
  ["Se o trovão bater duas vezes, NÃO ande devagar. Corra até o sino.", "estrada", "NÃO ande", "b"],
  ["Na minha cidade, quem ouve dois trovões tem sessenta segundos pra tocar o sino. Senão, o terceiro vem na sua cabeça.", "igreja", "sessenta segundos", "b4"],
  ["Bateu o segundo trovão, e o Dudu, de seis anos, estava na rua com um sorvete. Joguei ele nas costas e corri duzentos degraus.", "tiaoCampo", "duzentos degraus", "b5"],
  ["Faltavam dez segundos. O Dudu subiu nos meus ombros, puxou a corda, e o sino bateu junto com o terceiro trovão.", "igreja", "o sino bateu", "b"],
  ["Mas não aconteceu nada. O trovão parou em cima do sino e ficou quietinho, ouvindo. A tempestade só queria uma música.", "casa", "ouvindo", "b4"],
  ["Você ia correr ou ficar olhando? Comenta aí.", "tiaoRosto:feliz", "correr ou olhar", "b4"],
];
const B = [
  ["Na minha cidade, todo mundo nasce com uma estrela na mão. Ela só apaga quando você faz o primeiro amigo de verdade.", "mao", "estrela", "sw"],
  ["A do meu irmão Dudu apagou aos quatro anos, quando ele achou o Pipoca debaixo da mesa. A minha, aos doze, continuava acesa.", "casa", "continuava acesa", "b4"],
  ["Na escola diziam que eu era estranho demais pra ter amigo. Eu escondia a mão no bolso.", "tiaoQuarto:assustado", "estranho demais", "b4"],
  ["Uma noite, o Dudu entrou no quarto de pijama, pegou a minha mão acesa e perguntou: Tião, a gente é amigo, ou só irmão?", "tiaoQuarto:feliz", "amigo ou irmão", "b5"],
  ["Eu respondi sem pensar: os dois, ué. A luz diminuiu devagar, até virar um pontinho e apagar. Ficou quentinha.", "mao:z", "apagar", "b5"],
  ["Meu primeiro amigo de verdade dormia no quarto do lado. Quem foi o seu? Comenta aqui.", "tiaoRosto:feliz", "primeiro amigo", "b4"],
];
const mk = (extra) => ({ canal: "lendas", voz: "pm_alex", ...extra });
const LINK = "O vídeo completo está no canal: E se toda promessa que você fizesse se CUMPRISSE em 24 horas?";
const TAGS = ["na minha cidade", "e se", "e se você", "promessa", "fantasia", "lendas do brasil", "história animada", "família", "humor", "emocionante"];
const items = [
  ["lendas/2026-12-07-semana-pronta-longo", mk({ titulo: "E se toda promessa que você fizesse se CUMPRISSE em 24 horas?", gancho: "PROMESSA EM 24 HORAS", velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, sem_elevenlabs: false, legenda_estilo: "padrao", trechos: L.map(T), fim: { titulo: "SUA PROMESSA?", sub: "faz uma hoje e cumpre" },
    variante: { gancho: "e-se", genero: "fantasia", premissa: "palavra", duracao: "10-12min", legenda: "padrao", cta: "desafio", tom: "emocionante" },
    thumb: { cena: "tiaoThumb", o: {}, ilustracao: "palavra-do-dia", curta: "PROMESSA = LEI", linhas: ["TODA PROMESSA", "*SE CUMPRE*", "EM 24 HORAS"], selo: "LENDAS DO BRASIL", arte: "Colorful cartoon illustration of a small round-headed boy standing on the moon in pajamas next to his family's wooden house floating in space, glowing red ribbons coming out of his mouth as promises, a giant clock with 24 marks behind him, warm purple and gold sky, expressive big eyes, no text" },
    textos: { youtube_titulo: "E se toda promessa que você fizesse se CUMPRISSE em 24 horas?", descricao: "E se toda promessa que você fizesse se cumprisse em 24 horas, durante 7 dias? Na cidade do Tião existe a Semana Pronta: uma vez por ano, o dia cobra rápido tudo o que a gente fala em voz alta. O Dudu promete comer brócolis e o prato limpa sozinho, o pai promete consertar a goteira e leva o teto junto, o prefeito promete que ninguém passa fome e a cidade inteira cheira a comida. Até que uma promessa leva a casa pra Lua, e só a vó Zefa, que nunca prometeu nada, guarda a promessa mais bonita da semana. Uma história de fantasia, humor e emoção.\n\nDesafio: faça hoje uma promessa pequena pra alguém que você ama e cumpra. Conta nos comentários!\n\n#historia #animacao #fantasia #promessa #ese", tags: TAGS } }), { longo: "2026-12-07T20:00:00-03:00" }],
  ["lendas/2026-12-07-trovao-duas-vezes-curto1", mk({ titulo: "Se o trovão bater duas vezes, NÃO ande devagar", gancho: "TROVÃO DUAS VEZES", velocidade: 1.1, formatos: ["9x16"], legenda_estilo: "pop", trechos: A.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" },
    variante: { gancho: "se-x-nao-y", genero: "acao", premissa: "outra", duracao: "30-40s", legenda: "pop", cta: "enquete", tom: "epico" },
    textos: { shorts_titulo: "Se o trovão bater duas vezes, NÃO ande devagar ⚡ #shorts", youtube_titulo: "Se o trovão bater duas vezes, NÃO ande devagar ⚡", tiktok: "Se o trovão bater duas vezes, NÃO ande devagar ⚡ #fyp #historia #animacao #acao #naminhacidade", descricao: "Dois trovões seguidos, sessenta segundos e duzentos degraus até o sino da igreja. O Tião corre com o irmão nas costas.\n\nVocê ia correr ou ficar olhando? Comenta aí!\n\n#shorts #historia #animacao #acao\n\n" + LINK, tags: [...TAGS.slice(0, 6), "ação", "trovão", "sino", "corrida"] } }), { shorts: "2026-12-07T08:00:00-03:00" }],
  ["lendas/2026-12-07-estrela-na-mao-curto2", mk({ titulo: "Na minha cidade, todo mundo nasce com uma estrela na mão", gancho: "ESTRELA NA MÃO", velocidade: 1.1, formatos: ["9x16"], legenda_estilo: "caixa", trechos: B.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" },
    variante: { gancho: "na-minha-cidade", genero: "fofura", premissa: "outra", duracao: "30-40s", legenda: "caixa", cta: "segue", tom: "emocionante" },
    textos: { shorts_titulo: "Na minha cidade, todo mundo nasce com uma ESTRELA na mão 🥹 #shorts", youtube_titulo: "Na minha cidade, todo mundo nasce com uma ESTRELA na mão 🥹", tiktok: "Na minha cidade, todo mundo nasce com uma estrela na mão 🥹 #fyp #historia #animacao #fofura #naminhacidade", descricao: "Na cidade do Tião, a estrela da palma da mão só apaga quando você faz o primeiro amigo de verdade. A do Tião ficou acesa até os 12 anos.\n\nQuem foi o seu primeiro amigo de verdade? Comenta aqui!\n\n#shorts #historia #animacao #fofura\n\n" + LINK, tags: [...TAGS.slice(0, 6), "fofura", "amizade", "irmãos", "estrela"] } }), { shorts: "2026-12-07T11:00:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((t) => t.fala).join(" ").length, "caracteres");
}
