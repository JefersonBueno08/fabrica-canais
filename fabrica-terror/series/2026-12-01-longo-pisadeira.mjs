// Longo de 01/12/2026 (21h30, YouTube 16:9): "E se a Pisadeira te visitasse 7 noites seguidas?" com o Tião.
// Segue o LONGOS.md: gancho (noite 6/7) → quem é a lenda → 7 noites que escalam → "E se fosse o Corpo-Seco? Comenta".
// Voz grátis (Kokoro pm_alex): ElevenLabs sem crédito até 27/12. Folclore, sem violência gráfica.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const PASTA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../motions/65-terror-longo-2026-12-01");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const imp = [{ arq: "Hits - impacts/Boom 2.mp3", em: 0.3, vol: 0.3 }];
const sw = [{ arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.28 }];
const noite = (n, sub, fala) => ({ fala, cena: c("cartaoNoite", { n, total: 7, sub }), sons: sw });
const T = (fala, cena, destaques, sons) => ({ fala, cena, ...(destaques ? { destaques } : {}), ...(sons ? { sons } : {}) });

const trechos = [
  // GANCHO (0:00–0:20)
  T("Na sexta noite, o Tião acordou e não conseguia mexer nem um dedo.", c("camaCima", { olhosAbertos: true, treme: true, de: 1.05, ate: 1.25 }), ["sexta"], sw),
  T("Tinha alguma coisa sentada no peito dele. E ela estava rindo.", c("sentada"), ["rindo"], imp),
  T("E se a Pisadeira te visitasse sete noites seguidas?", c("rostoDela"), ["sete"]),
  T("O Tião vai descobrir. Do pior jeito.", c("tiaoRosto", { pose: "assustado" }), ["pior"]),
  // QUEM É (0:20–1:00)
  T("A Pisadeira é uma lenda antiga do interior de Minas Gerais e de São Paulo.", c("casa", { de: 1, ate: 1.15 }), ["Minas"]),
  T("Os mais velhos contam que ela mora em cima do telhado.", c("telhado", { de: 1, ate: 1.1 }), ["telhado"]),
  T("Magra. Comprida. Com unhas enormes e uma risada fina, de criança.", c("rostoDela"), ["unhas"]),
  T("Ela espera a casa inteira dormir. E escolhe sempre a mesma pessoa.", c("telhado", { vazio: true, passos: 0.9 }), ["escolhe"]),
  T("Quem jantou demais. E deitou de barriga pra cima.", c("mesa"), ["barriga"]),
  T("Aí ela desce, senta no peito, e a pessoa acorda sem conseguir se mexer.", c("camaCima", { olhosAbertos: true }), ["mexer"]),
  T("Tem gente que diz que é só o corpo cansado, um sonho ruim depois da janta pesada.", c("olhoFechado"), ["sonho"]),
  T("Mas pergunta pra qualquer avó do interior. Ela vai baixar a voz antes de responder.", c("avo"), ["avó"]),
  T("Porque quase toda família de Minas tem uma história de alguém que sentiu o peso no peito.", c("casa", { de: 1.05, ate: 1.15 }), ["peso"]),
  T("Mas a lenda tem regras. E quem não conhece as regras, sofre.", c("avo"), ["regras"]),

  // NOITE 1 — sinais pequenos
  noite(1, "PASSOS NO TELHADO", "Noite um."),
  T("O Tião chegou na casa do avô numa sexta-feira, depois de dez horas de ônibus.", c("tiaoCampo", { pose: "normal" }), ["avô"]),
  T("A casa ficava no fim de uma estrada de terra, longe de tudo.", c("estrada", { de: 1, ate: 1.12 }), null),
  T("Sem vizinho perto. Sem sinal de celular. Só mato e lua.", c("casa", { de: 1.05, ate: 1.15 }), ["lua"]),
  T("O pai dele tinha mandado o Tião passar uma semana lá, pra fazer companhia pro velho.", c("tiaoPorta", { pose: "normal" }), ["semana"]),
  T("O avô morava sozinho desde que a avó morreu. E quase não falava.", c("avo"), ["sozinho"]),
  T("A casa era de pau a pique, com telhado de barro e um forro de tábua bem fininho.", c("casa", { de: 1, ate: 1.1 }), ["forro"]),
  T("O quarto do Tião ficava bem embaixo da parte mais alta do telhado.", c("telhado", { de: 1, ate: 1.08 }), ["quarto"]),
  T("O avô fez uma panela enorme de feijão com torresmo. E o Tião comeu três pratos.", c("mesa"), ["três"]),
  T("Já passava das onze quando ele foi deitar. Cansado. De barriga cheia.", c("tiaoQuarto", { pose: "normal" }), ["cheia"]),
  T("E deitou do jeito que sempre deitava. De barriga pra cima.", c("camaCima", { de: 1, ate: 1.1 }), ["cima"]),
  T("Lá pelas duas da manhã, ele acordou com um barulho.", c("olhoFechado"), ["barulho"]),
  T("Uma telha estalou. Depois outra. Depois outra.", c("telhado", { vazio: true, passos: 0.9 }), ["telha"], imp),
  T("Parecia alguém andando no telhado. Devagar. Sem pressa nenhuma.", c("telhado", { vazio: true, passos: 0.9, de: 1.05, ate: 1.15 }), ["devagar"]),
  T("O Tião pensou: deve ser gato. E virou pro lado.", c("tiaoQuarto", { pose: "normal" }), ["gato"]),
  T("Os passos pararam bem em cima da cama dele. E ficaram ali.", c("forro"), ["pararam"]),
  T("No café da manhã, ele comentou com o avô. O avô não respondeu.", c("avo"), null),
  T("Só perguntou, sem levantar o olho da xícara: você dormiu de que jeito?", c("avo"), ["jeito"]),

  // NOITE 2 — cheiro e rastro
  noite(2, "O CHEIRO", "Noite dois."),
  T("O Tião achou a pergunta estranha. Mas esqueceu logo.", c("tiaoCampo", { pose: "normal" }), null),
  T("Passou o dia ajudando no pasto. E de noite, comeu de novo. Bastante.", c("mesa"), ["bastante"]),
  T("Deitou de barriga pra cima. E dormiu na hora.", c("camaCima"), null),
  T("Dessa vez, acordou com um cheiro. Cheiro de terra molhada e de coisa velha.", c("olhoFechado"), ["cheiro"]),
  T("Vinha do teto. Bem no cantinho, onde o forro estava solto.", c("forro"), ["forro"]),
  T("E de novo, os passos. Mas dessa vez, mais perto da beira do telhado.", c("telhado", { vazio: true, passos: 0.9 }), ["perto"], imp),
  T("Como se alguém estivesse procurando um jeito de descer.", c("telhado", { vazio: true, passos: 0.9, de: 1.1, ate: 1.2 }), ["descer"]),
  T("De manhã, o Tião saiu pra olhar o telhado.", c("tiaoPorta", { pose: "normal" }), null),
  T("Na calha, tinha uma marca comprida. Como se uma unha tivesse arranhado o barro.", c("casa", { de: 1.1, ate: 1.2 }), ["unha"]),
  T("Gato não arranha telha daquele jeito. Gato não tem unha daquele tamanho.", c("tiaoRosto", { pose: "assustado" }), ["tamanho"]),
  T("Ele mostrou pro avô. E o avô ficou branco.", c("avo"), ["branco"]),
  T("Foi até o quarto, olhou o teto por um tempão e saiu sem dizer uma palavra.", c("forro"), ["teto"]),
  T("Naquela tarde, o Tião viu o avô rezando baixinho na varanda. Coisa que ele nunca fazia.", c("casa", { de: 1.05, ate: 1.12 }), ["rezando"]),

  // NOITE 3 — ela aparece de longe, defesa que falha
  noite(3, "OS OLHOS", "Noite três."),
  T("O Tião resolveu ficar acordado. Queria ver o gato com os próprios olhos.", c("tiaoQuarto", { pose: "determinado" }), ["acordado"]),
  T("Levou a lanterna pra cama. E jantou mais ainda, pra aguentar a madrugada.", c("mesa"), ["lanterna"]),
  T("Esse foi o primeiro erro.", c("tiaoRosto", { pose: "determinado" }), ["erro"], imp),
  T("Meia-noite. Uma hora. Duas horas. Nada.", c("olhoFechado"), null),
  T("O olho começou a pesar. Ele piscou uma vez. Duas.", c("olhoFechado"), ["pesar"]),
  T("Quando abriu de novo, tinha uma fresta aberta no forro.", c("forro"), ["fresta"]),
  T("E pela fresta, dois olhos amarelos olhavam pra ele.", c("rostoDela"), ["amarelos"], imp),
  T("Não piscavam. Não se mexiam. Só esperavam.", c("rostoDela"), ["esperavam"]),
  T("O Tião apontou a lanterna. Clique. A lanterna não acendeu.", c("tiaoQuarto", { pose: "assustado" }), ["lanterna"]),
  T("Apertou de novo. Nada. E quando olhou pro forro outra vez, a fresta estava fechada.", c("forro"), ["fechada"]),
  T("O Tião ficou de olho na fresta até o céu clarear. Não dormiu mais nem um minuto.", c("tiaoQuarto", { pose: "assustado" }), ["clarear"]),
  T("De manhã, a lanterna funcionava normal. Pilha nova. Sem defeito nenhum.", c("tiaoRosto", { pose: "assustado" }), ["normal"]),
  T("Ele subiu numa cadeira e empurrou a tábua do forro. Lá em cima, só poeira e escuro.", c("forro"), ["poeira"]),
  T("Mas na poeira, tinha marcas. Como pés descalços. Compridos e finos demais.", c("telhado", { vazio: true }), ["pés"], imp),

  // NOITE 4 — segunda defesa que falha
  noite(4, "A RISADA", "Noite quatro."),
  T("O Tião não contou nada pro avô. Ficou com vergonha.", c("tiaoCampo", { pose: "normal" }), ["vergonha"]),
  T("Mas trancou a janela, empurrou a cômoda contra a porta e deixou a luz acesa.", c("casa", { de: 1, ate: 1.1 }), ["luz"]),
  T("Ele achou que luz acesa resolvia. Não resolve.", c("tiaoRosto", { pose: "determinado" }), ["resolve"]),
  T("Às três da manhã, a lâmpada piscou. E apagou sozinha.", c("casa", { de: 1.1, ate: 1.2 }), ["apagou"], imp),
  T("No escuro, ele escutou uma coisa que nunca mais esqueceu.", c("olhoFechado"), ["escuro"]),
  T("Uma risada. Fininha. De criança. Vindo de dentro do forro.", c("ouvido"), ["risada"]),
  T("Só que não tinha criança nenhuma naquela casa. Nem perto dela.", c("casa", { de: 1.05, ate: 1.2 }), ["nenhuma"]),
  T("O Tião puxou a coberta até a cabeça e ficou assim até o galo cantar.", c("tiaoQuarto", { pose: "assustado" }), ["galo"]),
  T("E jurou que na noite seguinte ia contar tudo pro avô.", c("tiaoRosto", { pose: "assustado" }), null),
  T("Mas quando o sol saiu, tudo parecia bobagem. A casa clara, o café passando, o galo no quintal.", c("casa", { de: 1, ate: 1.08 }), ["bobagem"]),
  T("E o Tião pensou: é a cabeça. É o lugar novo. É o silêncio do mato.", c("tiaoCampo", { pose: "normal" }), ["cabeça"]),
  T("Só que o avô viajou pra cidade naquela tarde. E só voltava em dois dias.", c("estrada", { de: 1, ate: 1.1 }), ["viajou"]),

  // NOITE 5 — contato
  noite(5, "O PESO", "Noite cinco."),
  T("A casa sozinha era outra casa. Cada estalo da madeira parecia um passo.", c("casa", { de: 1.05, ate: 1.15 }), ["estalo"]),
  T("O cachorro do vizinho latiu a tarde inteira, virado pro telhado. Depois, de repente, parou.", c("telhado", { de: 1, ate: 1.1 }), ["latiu"]),
  T("Sozinho na casa, o Tião esquentou a janta e comeu na frente da televisão.", c("mesa"), ["sozinho"]),
  T("Comeu demais. De novo. E dormiu no sofá, de barriga pra cima.", c("camaCima", { de: 1, ate: 1.12 }), ["sofá"]),
  T("Acordou com unha arranhando o lençol. Bem do ladinho da mão dele.", c("maoLencol"), ["unha"], imp),
  T("Ele quis puxar a coberta. E puxou.", c("tiaoQuarto", { pose: "assustado" }), ["puxou"]),
  T("Foi aí que o peso veio. Primeiro nos pés.", c("camaCima", { treme: true, de: 1.05, ate: 1.2 }), ["peso"]),
  T("Depois nos joelhos. Depois na barriga. Depois no peito.", c("sentada"), ["peito"], imp),
  T("O ar não entrava. Ele tentou gritar. A boca abriu, mas a voz não saiu.", c("tiaoRosto", { pose: "assustado" }), ["voz"]),
  T("Pelo canto do olho, ele viu. Os dedos compridos. O cabelo caindo no rosto.", c("rostoDela"), ["dedos"]),
  T("E bem pertinho do ouvido, ela cochichou uma palavra.", c("ouvido"), ["cochichou"]),
  T("O nome dele. Tião.", c("ouvido"), ["Tião"], imp),
  T("Ele ficou ali, paralisado, ouvindo aquela respiração em cima dele. Lenta. Cheia de chiado.", c("sentada"), ["respiração"]),
  T("Cada vez que ele tentava mexer um dedo, o peso apertava mais.", c("camaCima", { treme: true, olhosAbertos: true }), ["apertava"]),
  T("Quando o galo cantou, o peso sumiu de uma vez. E ele conseguiu respirar.", c("camaLado"), ["respirar"]),
  T("Ele correu pro espelho. No peito, tinha duas marcas roxas. Do tamanho de dois joelhos.", c("tiaoRosto", { pose: "assustado" }), ["roxas"], imp),

  // NOITE 6 — alguém conta a regra verdadeira
  noite(6, "A REGRA", "Noite seis."),
  T("De manhã, o Tião correu até a casa da dona Cida, a vizinha mais perto.", c("estrada", { de: 1, ate: 1.15 }), ["Cida"]),
  T("Meia hora a pé. Ele contou tudo, tremendo.", c("tiaoCampo", { pose: "assustado" }), ["tremendo"]),
  T("A dona Cida tinha mais de noventa anos. Morava ali desde antes da estrada existir.", c("casa", { de: 1, ate: 1.1 }), ["noventa"]),
  T("Ela ouviu calada. Depois disse: menino, ela te escolheu.", c("avo"), ["escolheu"]),
  T("Contou que, quando era moça, a mesma coisa aconteceu com o irmão dela. Naquela mesma casa.", c("casa", { de: 1.05, ate: 1.15 }), ["irmão"]),
  T("O irmão não acreditou. Continuou jantando tarde e dormindo de barriga pra cima.", c("mesa"), ["acreditou"]),
  T("Na sétima noite, ele não acordou gritando. Acordou calado. E ficou assim por muitos anos.", c("olhoFechado"), ["calado"], imp),
  T("E quando ela escolhe, volta toda noite. Até a sétima.", c("rostoDela"), ["sétima"], imp),
  T("Se na sétima noite ela sentar de novo, você não acorda mais do mesmo jeito.", c("sentada"), ["sétima"]),
  T("Mas tem regra. E a dona Cida ensinou as três.", c("avo"), ["três"]),
  T("Primeira: nada de comida pesada depois que escurece. Ela escolhe quem deita de barriga cheia.", c("mesa"), ["pesada"]),
  T("Segunda: deitar de lado, com o rosto virado pra parede. Nunca de barriga pra cima.", c("camaLado"), ["lado"]),
  T("Terceira: uma tesoura velha, aberta, debaixo do travesseiro.", c("tesoura"), ["tesoura"]),
  T("Naquela noite, o Tião seguiu só duas regras. Não jantou. E deitou de lado.", c("tiaoQuarto", { pose: "determinado" }), ["duas"]),
  T("A tesoura, ele não achou. Procurou a casa inteira. Nada.", c("tiaoPorta", { pose: "assustado" }), ["achou"]),
  T("Ela não sentou. Mas ficou a noite inteira andando em volta da cama.", c("telhado", { vazio: true, passos: 0.9 }), ["volta"], imp),
  T("E de manhã, o lençol estava cheio de arranhões. Do lado de fora.", c("maoLencol"), ["arranhões"]),

  // NOITE 7 — confronto e virada
  noite(7, "A ÚLTIMA", "Noite sete."),
  T("Era a última noite. E o avô ainda não tinha voltado.", c("casa", { de: 1, ate: 1.15 }), ["última"]),
  T("O Tião revirou a casa de novo atrás de uma tesoura.", c("tiaoPorta", { pose: "determinado" }), null),
  T("Achou uma no fundo da gaveta do avô. Velha. Enferrujada.", c("tesoura"), ["enferrujada"]),
  T("Lavou a tesoura, passou um pano e testou. Ainda abria e fechava.", c("tesoura"), ["abria"]),
  T("A tarde passou devagar demais. O sol foi descendo atrás do morro.", c("estrada", { de: 1, ate: 1.1 }), ["sol"]),
  T("Quando escureceu, a fome apertou. O cheiro do feijão de ontem vinha da cozinha.", c("mesa"), ["fome"]),
  T("Não jantou. Bebeu só um copo de água.", c("mesa"), ["água"]),
  T("Trancou tudo, apagou a luz e rezou do jeito que viu o avô rezar.", c("casa", { de: 1.05, ate: 1.15 }), ["rezou"]),
  T("Abriu a tesoura, colocou debaixo do travesseiro e deitou de lado. Rosto pra parede.", c("camaLado"), ["parede"]),
  T("Meia-noite. Os passos começaram no telhado.", c("telhado", { vazio: true, passos: 0.9 }), ["passos"], imp),
  T("Mas dessa vez, eles não pararam em cima da cama. Eles desceram.", c("forro"), ["desceram"]),
  T("Pela parede. Até o chão. E foram até o pé da cama.", c("tiaoQuarto", { pose: "assustado" }), ["chão"]),
  T("O Tião sentiu o colchão afundar. Ela estava subindo.", c("sentada"), ["subindo"], imp),
  T("O Tião sentiu os dedos dela tocando o ombro. Frios. Tentando virar ele de barriga pra cima.", c("maoLencol"), ["virar"]),
  T("Ele fechou os olhos com toda a força. E não se virou.", c("olhoFechado"), ["não"]),
  T("Ela puxou de novo. Mais forte. E de novo, o Tião segurou firme na beira da cama.", c("tiaoQuarto", { pose: "determinado" }), ["firme"]),
  T("Aí ouviu um barulho de metal. A tesoura, debaixo do travesseiro, estalou sozinha.", c("tesoura"), ["estalou"], imp),
  T("E a risada de criança virou um grito. Um grito fino, que foi sumindo pelo telhado.", c("telhado", { de: 1.1, ate: 1.2 }), ["grito"]),
  T("Depois, silêncio. Só o vento. E o Tião dormiu até o sol nascer.", c("camaLado"), ["silêncio"]),
  T("De manhã, o avô chegou. Viu a tesoura aberta e não perguntou nada.", c("avo"), null),
  T("Só disse: agora você sabe por que eu durmo de lado desde menino.", c("avo"), ["menino"]),
  T("Mas tem uma coisa que o Tião nunca contou pra ninguém.", c("tiaoRosto", { pose: "assustado" }), ["nunca"]),
  T("Quando ele foi guardar a tesoura, ela estava fechada. E na lâmina, tinha um fio de cabelo comprido.", c("tesoura"), ["cabelo"], imp),
  T("Cinza. Muito mais comprido que o de qualquer pessoa daquela casa.", c("rostoDela"), ["cinza"]),

  // FINAL
  T("A Pisadeira foi embora. Pelo menos daquela casa.", c("casa", { de: 1, ate: 1.15 }), null),
  T("Se você é de Minas, conta aí: sua avó também mandava dormir de lado?", c("avo"), ["Minas"]),
  T("E se fosse o Corpo-Seco? Comenta qual lenda o Tião enfrenta nas próximas sete noites.", c("tiaoCampo", { pose: "determinado" }), ["comenta"]),
];

const out = {
  canal: "lendas", titulo: "E se a Pisadeira te visitasse 7 noites seguidas?", voz: "pm_alex", velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, coracao: [380, 560],
  trechos, fim: { titulo: "PRÓXIMA LENDA?", sub: "comenta qual" },
  thumb: { cena: "tiaoThumb", o: { criatura: "pisadeira" }, linhas: ["7 NOITES", "*COM A*", "PISADEIRA"], selo: "LENDAS DO BRASIL" },
  textos: {
    youtube_titulo: "E se a PISADEIRA te visitasse 7 noites seguidas?",
    descricao: "O Tião foi passar uma semana na casa do avô no interior de Minas. Na primeira noite, ouviu passos no telhado.\nA Pisadeira escolhe quem jantou demais e deitou de barriga pra cima. E quando ela escolhe, volta toda noite.\nE se fosse o Corpo-Seco? Comenta qual lenda o Tião enfrenta agora.",
    tags: ["pisadeira", "lendas brasileiras", "folclore brasileiro", "terror", "histórias de terror", "lendas do brasil", "minas gerais", "7 noites", "e se"],
  },
};
fs.mkdirSync(PASTA, { recursive: true });
fs.writeFileSync(path.join(PASTA, "roteiro.json"), JSON.stringify(out, null, 1));
console.log("ok", PASTA, trechos.length, "trechos,", trechos.map((t) => t.fala).join(" ").split(/\s+/).length, "palavras");
