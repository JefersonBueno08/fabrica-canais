// Lendas do Brasil (02/12/2026): "E se o atraso da sua SOMBRA dobrasse todo dia?" — 1 longo 16:9 + 2 shorts 9x16.
// Regra do mundo: "Na minha cidade, a sombra de quem mente chega atrasada." Texto 100% nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sw = [{ arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.28 }];
const boom = (em = 0.3) => [{ arq: "Hits - impacts/Boom 2.mp3", em, vol: 0.3 }];
const T = (fala, cena, d, sons) => ({ fala, cena, ...(d ? { destaques: d } : {}), ...(sons ? { sons } : {}) });
const longo = [
  T("No décimo dia, o Tião acordou e a sombra dele ainda estava dormindo.", c("camaLado"), ["sombra"], sw),
  T("Ela ficou deitada na cama, enquanto ele já estava de pé.", c("camaCima"), ["deitada"]),
  T("E se o atraso da sua sombra dobrasse todo dia?", c("tiaoRosto", { pose: "assustado" }), ["dobrasse"]),
  T("O Tião vai descobrir. E você vai entender por que ninguém ali mente.", c("rostoDela"), ["mente"]),
  T("Na cidade do Tião existe uma regra que ninguém explica direito.", c("estrada", { de: 1, ate: 1.12 }), ["regra"]),
  T("Quem mente passa a ter a sombra atrasada. Um minuto.", c("casa"), ["atrasada"], sw),
  T("Você sai de casa, e a sua sombra vem andando um minuto depois.", c("tiaoPorta", { pose: "normal" }), ["minuto"]),
  T("Lá, a gente aprende a olhar o chão antes de olhar a cara da pessoa.", c("porteira"), ["chão"]),
  T("Se a sombra de alguém atrasa, a cidade inteira fica sabendo que ele mentiu.", c("igreja"), ["cidade"]),
  T("Mas tem um detalhe. Se você não conta a verdade, o atraso dobra todo dia.", c("avo"), ["dobra"], boom()),
  T("Um minuto. Dois. Quatro. Oito. Dezesseis.", c("tiaoRosto", { pose: "normal" }), ["Quatro"]),
  T("Ninguém nunca passou do décimo dia. Ou melhor, ninguém voltou pra contar.", c("porteira", { de: 1, ate: 1.15 }), ["décimo"]),
  T("Tudo começou numa terça-feira, no sítio do avô.", c("casa", { de: 1, ate: 1.1 }), null),
  T("O Tião derrubou o relógio de bolso da vovó. O vidro rachou e a engrenagem se soltou.", c("mesa"), ["relógio"], boom(0.5)),
  T("Ele juntou os pedaços, escondeu embaixo da cama e fingiu que nada tinha acontecido.", c("tiaoQuarto", { pose: "assustado" }), ["escondeu"]),
  T("À noite, o avô perguntou: você viu o meu relógio?", c("avo"), ["relógio"]),
  T("O Tião olhou nos olhos dele e respondeu: não fui eu.", c("tiaoRosto", { pose: "normal" }), ["eu"]),
  T("Uma mentirinha. Pequena. Mas aquela cidade não perdoa nem as pequenas.", c("casa", { de: 1.05, ate: 1.15 }), ["pequenas"], sw),
  T("Dia um. De manhã, ele foi buscar água no poço.", c("tiaoCampo", { pose: "normal" }), ["Dia"]),
  T("O sol subiu. E a sombra ficou parada lá atrás, no portão.", c("porteira"), ["portão"]),
  T("Um minuto depois, ela veio andando. Meio sem jeito, como quem pede desculpa.", c("tiaoRosto", { pose: "assustado" }), ["desculpa"]),
  T("Ninguém viu. O Tião achou que era coisa da cabeça dele.", c("estrada"), null),
  T("Dia dois. Dois minutos de atraso. Agora já dava pra notar.", c("estrada", { de: 1, ate: 1.12 }), ["dois"]),
  T("A vizinha olhou pro chão, depois olhou pra ele. E não disse nada.", c("porteira", { de: 1.05, ate: 1.2 }), ["vizinha"]),
  T("Em cidade pequena, o silêncio fala mais alto que a fofoca.", c("mae"), ["silêncio"]),
  T("Dia três. Quatro minutos. O Tião ia na frente e parava pra esperar a sombra, igual a gente espera uma pessoa.", c("tiaoCampo", { pose: "normal" }), ["Quatro"]),
  T("Na missa, o padre parou o sermão pra olhar o chão.", c("igreja"), ["padre"], boom(0.4)),
  T("Todo mundo olhou pra baixo. E depois todo mundo olhou pra ele.", c("igreja", { de: 1, ate: 1.15 }), ["todo"]),
  T("Dia quatro. Oito minutos. A sombra já não vinha andando. Vinha arrastando os pés.", c("estrada"), ["arrastando"]),
  T("Era um barulho de chinelo no chão que só o Tião escutava.", c("ouvido"), ["escutava"]),
  T("O avô percebeu tudo. Mas não falou nada. Só ficou esperando.", c("avo"), ["esperando"]),
  T("Dia cinco. Dezesseis minutos. O Tião tentou correr pra sombra alcançar.", c("estrada", { de: 1.05, ate: 1.2 }), ["correr"]),
  T("Quanto mais ele corria, mais a sombra ficava pra trás.", c("tiaoCampo", { pose: "assustado" }), ["pra trás"]),
  T("Ele tentou se esconder debaixo de uma árvore. Mas as sombras da árvore se afastaram dele.", c("arvore"), ["árvore"], sw),
  T("Dia seis. Trinta e dois minutos. A sombra chegava quando o sol já estava alto.", c("casa", { de: 1, ate: 1.12 }), ["alto"]),
  T("E foi aí que ela começou a fazer coisas.", c("tiaoRosto", { pose: "assustado" }), ["coisas"]),
  T("Quando o Tião levantava o braço, ela levantava depois. E um pouco diferente.", c("tiaoPorta", { pose: "normal" }), ["diferente"]),
  T("Uma vez, ela levantou o braço sozinha, com ele de mãos no bolso.", c("porteira", { de: 1, ate: 1.15 }), ["sozinha"], boom(0.5)),
  T("Dia sete. Uma hora e quatro minutos de atraso.", c("estrada"), ["sete"]),
  T("A sombra já não saía de onde ele a deixava. Ficava na cama, no portão, na cozinha.", c("mesa"), ["cozinha"]),
  T("Esperando o Tião voltar, como se o atrasado fosse ele.", c("tiaoRosto", { pose: "normal" }), ["atrasado"]),
  T("De noite, ele acordou e viu a sombra sentada no pé da cama, olhando pra ele.", c("camaLado"), ["olhando"], boom(0.5)),
  T("Dia oito. Duas horas e oito minutos.", c("casa"), ["oito"]),
  T("Ninguém mais olhava pro Tião. Quem passava na rua atravessava pro outro lado.", c("estrada", { de: 1, ate: 1.1 }), ["atravessava"]),
  T("Os cachorros latiam. Não pra ele. Pro chão onde ele pisava.", c("porteira"), ["chão"]),
  T("Dia nove. Quatro horas e dezesseis minutos.", c("tiaoCampo", { pose: "assustado" }), ["nove"]),
  T("Agora a sombra só aparecia à tarde. Mais magra, mais comprida, mais parecida com ele do que ele mesmo.", c("rostoDela"), ["tarde"]),
  T("Naquela noite, o avô perguntou do relógio de novo, no jantar.", c("avo"), ["relógio"]),
  T("E o Tião escutou a própria voz dizer: não fui eu. Mas a boca dele estava fechada.", c("mesa"), ["fechada"], boom(0.6)),
  T("Era a sombra, falando da janela de fora. Repetindo a mentira.", c("casa", { de: 1.05, ate: 1.2 }), ["janela"]),
  T("Dia dez. Oito horas e trinta e dois minutos.", c("camaCima"), ["dez"]),
  T("Faltava pouco pra sombra chegar só no outro dia. E aí, segundo o povo, ela nunca mais chegava.", c("estrada"), ["nunca"]),
  T("Quem fica sem sombra, ali, deixa de ser contado. Some do retrato e da lembrança dos outros.", c("porteira", { de: 1, ate: 1.15 }), ["Some"], sw),
  T("Naquela noite, o Tião bateu na porta do avô, tremendo.", c("tiaoPorta", { pose: "assustado" }), ["bateu"]),
  T("O avô estava na mesa, com a lamparina acesa. E tinha um relógio nas mãos.", c("mesa"), ["lamparina"]),
  T("Os pedaços colados, um por um, com cera de vela.", c("avo"), ["colados"]),
  T("Ele disse: eu encontrei debaixo da cama faz nove dias. Esperei você me contar.", c("avo"), ["esperei"]),
  T("Não é a mentira que atrasa a sombra, meu filho. É o medo de contar.", c("avo"), ["medo"], boom(0.4)),
  T("A sombra é feita daquilo que a gente não tem coragem de falar. Ela só carrega o peso.", c("tiaoRosto", { pose: "normal" }), ["peso"]),
  T("Mas o avô ainda tinha uma coisa pra dizer. E era a pior.", c("avo"), ["pior"]),
  T("Passou das oito horas, a sombra só volta se alguém dividir o peso com ela.", c("mesa"), ["dividir"]),
  T("Alguém que carregue metade do medo. Metade da vergonha.", c("avo"), ["metade"]),
  T("E o avô mostrou o quintal pela janela. Lá no fundo, uma sombra parada, sozinha, esperando.", c("casa", { de: 1.1, ate: 1.2 }), ["quintal"], sw),
  T("Era a dele. Quarenta anos de atraso.", c("avo"), ["Quarenta"], boom(0.4)),
  T("Ele contou que mentiu pra vovó, no último dia dela. Disse que ia ficar tudo bem. Não ficou.", c("mae"), ["mentiu"]),
  T("Nunca mais teve coragem de falar a verdade. E a sombra dele nunca mais voltou.", c("arvore"), ["nunca"]),
  T("O Tião respirou fundo. E olhou o avô nos olhos, como da primeira vez.", c("tiaoRosto", { pose: "determinado" }), ["olhou"]),
  T("Vô, fui eu que quebrei o relógio. Eu menti. Desculpa.", c("tiaoPorta", { pose: "determinado" }), ["menti"], boom(0.4)),
  T("Na mesma hora, o atraso parou de dobrar. A sombra do Tião ergueu a cabeça.", c("rostoDela"), ["parou"]),
  T("Ainda faltava ela voltar de vez. E o avô sabia como.", c("avo"), ["voltar"]),
  T("Ele pegou o relógio colado, segurou a mão do neto e foi pro quintal.", c("estrada", { de: 1, ate: 1.15 }), ["quintal"]),
  T("Parou na frente do retrato da vovó, pendurado na parede da varanda.", c("casa"), ["retrato"]),
  T("E disse, bem baixinho: Maria, eu menti pra você. Me perdoa.", c("avo"), ["perdoa"]),
  T("A sombra do avô levantou do chão. Devagar. Quarenta anos depois.", c("arvore", { de: 1, ate: 1.15 }), ["levantou"], boom(0.5)),
  T("As duas sombras vieram juntas, uma de cada lado, e se encaixaram nos pés deles.", c("tiaoCampo", { pose: "feliz" }), ["juntas"]),
  T("De manhã, a sombra do Tião acordou na hora certa. Nem um minuto de atraso.", c("camaLado"), ["certa"]),
  T("Na cidade dele, a sombra nunca mente. Ela só espera a gente ter coragem.", c("estrada"), ["espera"]),
  T("E você? Qual verdade a sua sombra está carregando por aí?", c("tiaoRosto", { pose: "normal" }), ["verdade"]),
  T("Comenta aqui embaixo. E segue o canal pra ver o próximo E se do Tião.", c("tiaoCampo", { pose: "determinado" }), ["Comenta"]),
];

const ins = (a, k, xs) => { const i = a.findIndex((x) => x.fala.startsWith(k)); if (i < 0) throw new Error("âncora " + k); a.splice(i + 1, 0, ...xs); };
const tn = (f, tp, d, sons) => T(f, c(tp.t || tp, tp.o), d, sons);
ins(longo, "Ninguém nunca passou", [
  tn("Dizem que a regra nasceu há mais de cem anos, quando um fazendeiro mentiu sobre a divisa das terras.", "estrada", ["fazendeiro"]),
  tn("Naquele dia, a sombra dele ficou pra trás e nunca mais alcançou o dono.", "arvore", ["nunca"], sw),
  tn("Na divisa, hoje, tem uma pedra. E quem passa ali de tarde jura que vê uma sombra sentada em cima dela, esperando.", "porteira", ["pedra"]),
  tn("As crianças da cidade crescem ouvindo isso antes de aprender a ler.", "mae", ["crianças"]),
  tn("No primeiro dia de aula, a professora manda todo mundo sentar no sol e olhar o próprio chão.", "casa", ["professora"]),
  tn("É como uma chamada. Só que quem responde é a sombra.", "tiaoRosto", ["responde"]),
  tn("Quem chega com a sombra atrasada ganha um recado do padre e uma bronca da mãe.", "igreja", ["recado"]),
  tn("Mas ninguém é castigado de verdade. A cidade só quer que a pessoa conte logo.", "avo", ["conte"]),
  tn("Porque o atraso dobra. E o que dobra todo dia, ninguém aguenta por muito tempo.", "estrada", ["dobra"]),
  tn("Um minuto parece pouco. Mas é só fazer a conta.", "tiaoRosto", ["conta"]),
  tn("No sétimo dia, passa de uma hora. No décimo, passa de oito horas.", "casa", ["décimo"], boom(0.4)),
  tn("E no décimo quarto, a sombra já está mais de cinco dias atrasada. Aí ninguém sabe o que acontece, porque ninguém chegou lá.", "porteira", ["cinco"]),
  tn("Por isso, ali, mentira é como brasa: se você segura, queima a mão.", "mesa", ["brasa"]),
  tn("O Tião sabia disso desde pequeno. Mas na hora do susto, esqueceu tudo.", "tiaoRosto", ["susto"]),
]);
ins(longo, "Ninguém viu. O Tião", [
  tn("À noite, ele ficou olhando a parede do quarto, com a lamparina acesa.", "tiaoQuarto", ["lamparina"]),
  tn("A sombra dele, desenhada no reboco, demorou pra chegar. Ficou um instante só com a luz.", "camaLado", ["demorou"]),
  tn("Depois apareceu, devagar, e se encaixou no lugar. Como um cachorro que volta de cabeça baixa.", "camaCima", ["cachorro"]),
  tn("O Tião virou pro canto e fingiu que estava dormindo.", "olhoFechado", ["fingiu"]),
]);
ins(longo, "Em cidade pequena", [
  tn("Ele tentou compensar sendo bonzinho. Varreu o terreiro e tirou leite da vaca sem ninguém pedir.", "tiaoCampo", ["compensar"]),
  tn("O avô agradeceu. Mas a sombra continuou atrasada, do mesmo jeito.", "avo", ["continuou"]),
  tn("Porque sombra não quer presente. Ela quer a verdade.", "tiaoRosto", ["verdade"]),
  tn("Mas o Tião só ia entender isso muitos dias depois.", "estrada", ["depois"]),
]);
ins(longo, "Ele tentou se esconder debaixo", [
  tn("No quinto dia, ele foi falar com o padre. Mas em vez de confessar, perguntou se existia reza pra consertar sombra.", "igreja", ["reza"]),
  tn("O padre olhou o chão. Depois olhou o Tião. E respondeu: reza não conserta o que a boca estragou.", "igreja", ["boca"], boom(0.4)),
  tn("O Tião agradeceu e saiu sem falar a verdade. Foi o pior erro daquela semana.", "estrada", ["erro"]),
  tn("Naquela noite, ele sonhou que a sombra tinha ficado em casa, e ele andava sozinho por uma estrada sem fim.", "camaLado", ["sonhou"]),
]);
ins(longo, "Os cachorros latiam", [
  tn("Ele quis se esconder da cidade. Fechou as janelas e passou a tarde no escuro, só com a lamparina.", "tiaoQuarto", ["escuro"]),
  tn("Na penumbra, ele não tinha sombra nenhuma. Só um desenho tremido na parede, que não mexia quando ele mexia.", "forro", ["tremido"]),
  tn("Aquilo era pior do que ser visto. O Tião abriu a janela de novo.", "tiaoPorta", ["janela"]),
  tn("Do outro lado da rua, a vizinha estava apontando o chão e chorando. Ela também tinha mentido, anos atrás.", "porteira", ["vizinha"]),
  tn("Ela contou depois que a dela demorou onze anos pra voltar. E só voltou quando ela pediu perdão a quem enganou.", "mae", ["onze"]),
]);
ins(longo, "Era a dele.", [
  tn("O avô olhou o quintal um tempão. Depois disse: eu podia ter falado a verdade no velório. Mas achei que ela já sabia.", "avo", ["velório"]),
  tn("Ninguém sabe nada pra sempre, meu filho. Quem ama quer ouvir.", "avo", ["ouvir"]),
  tn("E ele começou a chorar, sentado, com o relógio nas mãos. O Tião nunca tinha visto o avô chorar.", "mesa", ["chorar"]),
  tn("Naquele instante, o Tião entendeu que a mentira dele era só mais um silêncio numa família cheia de silêncios.", "tiaoRosto", ["silêncios"]),
]);
ins(longo, "As duas sombras", [
  tn("No domingo, a cidade inteira soube. Mas ninguém comentou. Só deram um bom dia mais comprido.", "igreja", ["domingo"]),
  tn("A vizinha apareceu com um bolo de fubá e uma sombra que já tinha voltado inteira.", "porteira", ["bolo"]),
  tn("O padre começou a missa dizendo: hoje todo mundo pode olhar pro chão, que não tem do que ter medo.", "igreja", ["padre"]),
  tn("O Tião passou o resto da semana ajudando o avô a consertar o relógio de vez.", "mesa", ["relógio"]),
  tn("Quando o ponteiro andou de novo, o avô deu um sorriso que o Tião nunca tinha visto.", "avo", ["sorriso"]),
  tn("Na hora de ir embora, o Tião olhou a própria sombra. Ela estava um passo à frente, como quem tem pressa de chegar.", "estrada", ["pressa"]),
]);
ins(longo, "Dia dez. Oito horas", [
  tn("Naquela madrugada, o Tião lembrou da vovó. Ela fazia pão de queijo aos domingos e deixava ele roubar o primeiro da bandeja.", "mesa", ["vovó"]),
  tn("Ela nunca brigou com ele por nada. Só pedia uma coisa: conta a verdade, que eu aguento.", "mae", ["aguento"]),
  tn("E ele tinha mentido justamente pra uma pessoa que só queria ouvir a verdade.", "tiaoRosto", ["mentido"]),
  tn("A sombra dele, sentada no pé da cama, parecia estar pensando a mesma coisa.", "camaLado", ["pensando"], boom(0.4)),
]);
const corpo = (n) => n.map((t) => t.fala).join(" ");
const short1 = [
  T("Na minha cidade, a sombra de quem mente chega atrasada.", c("estrada"), ["sombra"], sw),
  T("Um minuto. Só um. Mas a cidade inteira percebe.", c("porteira"), ["percebe"]),
  T("Tem gente que anda sempre olhando o chão.", c("tiaoRosto", { pose: "normal" }), ["chão"]),
  T("Lá em casa, quem mais tinha medo disso era o meu avô.", c("avo"), ["avô"]),
  T("Eu quebrei o relógio da minha avó e escondi debaixo da cama.", c("tiaoQuarto", { pose: "assustado" }), ["quebrei"]),
  T("Quando ele perguntou, eu disse: não fui eu.", c("mesa"), ["não"]),
  T("No outro dia, minha sombra chegou um minuto depois de mim.", c("tiaoCampo", { pose: "assustado" }), ["depois"], boom(0.4)),
  T("No segundo dia, dois. No terceiro, quatro.", c("estrada", { de: 1, ate: 1.15 }), ["quatro"]),
  T("Dobrando todo dia. Oito. Dezesseis. Trinta e dois.", c("casa"), ["Dobrando"]),
  T("Meu avô nunca falou nada. Só ficava me olhando e esperando.", c("avo"), ["esperando"]),
  T("No décimo dia, a minha sombra nem acordou.", c("camaLado"), ["décimo"], boom(0.4)),
  T("O vídeo completo está no canal: e se o atraso da sua sombra dobrasse todo dia?", c("tiaoRosto", { pose: "normal" }), ["canal"]),
];
const short2 = [
  T("Na minha cidade, a sua sombra não mente. Mas ela pode falar por você.", c("casa"), ["falar"], sw),
  T("No nono dia de atraso, meu avô perguntou do relógio no jantar.", c("avo"), ["nono"]),
  T("E eu escutei a minha voz dizer: não fui eu.", c("mesa"), ["voz"], boom(0.4)),
  T("Só que a minha boca estava fechada.", c("tiaoRosto", { pose: "assustado" }), ["fechada"]),
  T("Era a minha sombra, falando da janela. Repetindo a minha mentira.", c("casa", { de: 1.05, ate: 1.2 }), ["janela"]),
  T("Ela já estava oito horas atrasada. Mais comprida, mais magra, mais parecida comigo.", c("rostoDela"), ["oito"]),
  T("Quem fica sem sombra ali some do retrato e da cabeça dos outros.", c("porteira"), ["some"], sw),
  T("Eu bati na porta do avô, tremendo. E ele estava com o relógio colado nas mãos.", c("tiaoPorta", { pose: "assustado" }), ["relógio"]),
  T("Ele disse: não é a mentira que atrasa a sombra. É o medo de contar.", c("avo"), ["medo"], boom(0.4)),
  T("Eu falei a verdade. E a minha sombra levantou a cabeça.", c("tiaoRosto", { pose: "determinado" }), ["verdade"]),
  T("O que o meu avô fez depois eu só conto no vídeo completo, que está no canal.", c("avo"), ["canal"]),
];
const mk = (extra) => ({ canal: "lendas", voz: "pm_alex", ...extra });
const textosCurtos = (titulo, desc) => ({ shorts_titulo: titulo + " 😨 #shorts", youtube_titulo: titulo, tiktok: titulo + "... 😨 #naminhacidade #lendas #sombra #misterio", descricao: desc + "\n\nO vídeo completo está no canal: E se o atraso da sua SOMBRA DOBRASSE todo dia?", tags: ["na minha cidade", "sombra", "histórias de terror", "mistério", "lendas do brasil", "e se"] });
const items = [
  ["lendas/2026-12-05-sombra-atrasada-longo", mk({ titulo: "E se o atraso da sua SOMBRA dobrasse todo dia?", velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, sem_elevenlabs: false, coracao: [380, 560], trechos: longo, fim: { titulo: "SUA SOMBRA?", sub: "comenta a verdade" },
    thumb: { cena: "tiaoThumb", o: {}, linhas: ["SOMBRA", "*DOBRANDO*", "TODO DIA"], selo: "LENDAS DO BRASIL" },
    textos: { youtube_titulo: "E se o atraso da sua SOMBRA dobrasse todo dia?", descricao: "Na cidade do Tião, a sombra de quem mente chega atrasada. Um minuto no primeiro dia, dois no segundo, quatro no terceiro. E se o atraso da sua sombra dobrasse todo dia? O Tião quebrou um relógio, mentiu pro avô e vai descobrir até onde essa regra pode ir.\n\nComenta: qual verdade a sua sombra está carregando?", tags: ["e se", "e se você", "sombra", "histórias de terror", "mistério", "lendas do brasil", "na minha cidade", "suspense"] } }), { longo: "2026-12-05T20:00:00-03:00" }],
  ["lendas/2026-12-02-sombra-atrasada-curto1", mk({ titulo: "Na minha cidade, a sombra de quem mente chega atrasada", velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: short1, fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, textos: textosCurtos("Na minha cidade, a sombra de quem mente chega atrasada", "Na minha cidade, a sombra de quem mente chega atrasada. Um minuto no primeiro dia. Dobrando todo dia.") }), { shorts: "2026-12-02T08:00:00-03:00" }],
  ["lendas/2026-12-02-sombra-atrasada-curto2", mk({ titulo: "Na minha cidade, a sua sombra fala por você", velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: short2, fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, textos: textosCurtos("Na minha cidade, a sua sombra fala por você", "Quando a sombra atrasa demais, ela passa a repetir a mentira por você.") }), { shorts: "2026-12-02T14:00:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  const ch = rot.trechos.map((t) => t.fala).join(" ").length;
  console.log(rel, rot.trechos.length, "trechos", ch, "caracteres");
}
