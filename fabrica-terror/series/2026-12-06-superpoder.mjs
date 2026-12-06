// Lendas do Brasil (06/12/2026): NOVELA "superpoder-do-dia" — "Na minha cidade, a cada dia que passa você acorda com um super-poder diferente."
// Ep. 1 e 2 em shorts 9x16 + ep. 3 longo 16:9 "E se você acordasse com um SUPER-PODER diferente todo dia?". Humor e carinho; um toque de mistério no fim (a caderneta da vó Zefa). Texto 100% nosso.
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
  ["Meu pai acordou, abraçou a minha mãe de bom dia, e a gente precisou chamar o bombeiro pra desgrudar os dois.", "mesa", "bombeiro", "b4"],
  ["Ele tinha acordado com superforça. E ninguém avisou pro abraço.", "mae", "superforça", "b"],
  ["E se você acordasse todo dia com um super-poder diferente?", "tiaoRosto:assustado", "super-poder", "b"],
  ["Parece sonho de criança. Mas na cidade do Tião, isso é só uma segunda-feira.", "casa", "segunda-feira"],
  ["Na minha cidade, a cada dia que passa você acorda com um super-poder diferente.", "estrada", "cada dia", "sw"],
  ["Ninguém escolhe. Ninguém sabe qual vem. Você abre o olho, e o poder já está lá, quentinho, como pão saindo do forno.", "camaCima", "ninguém escolhe", "b4"],
  ["O poder dura até a meia-noite. Quando o relógio da igreja bate doze, ele some. E no dia seguinte vem outro, novinho.", "igreja", "meia-noite", "b4"],
  ["Por isso todo mundo na cidade dorme com a janela aberta. Dizem que o poder do dia entra pela janela, de madrugada.", "porteira", "janela", "sw"],
  ["A minha família faz o que pode. Tem o meu pai, que acorda sempre mexendo em tudo. Tem a minha mãe, que só quer paz.", "mesa", "meu pai"],
  ["Tem o Dudu, meu irmão de seis anos, que acorda com o poder e já sai experimentando em quem estiver na frente.", "tiaoQuarto:sorrindo", "Dudu"],
  ["Tem o cachorro, o Pipoca, que também ganha poder todo dia. Mas ele só usa pra roubar linguiça.", "casa", "Pipoca", "b4"],
  ["E tem a vó Zefa. A única de toda a cidade que nunca ganhou um poder. Nem um dia. Em setenta e dois anos.", "avo", "vó Zefa", "b4"],
  ["Pra entender direitinho, vamos voltar pra segunda-feira. Seis da manhã. O dia do abraço apertado.", "camaCima", "segunda-feira", "sw"],
  ["O meu pai foi o primeiro a descobrir. Levantou da cama, encostou na porta do guarda-roupa, e a porta saiu inteira na mão dele.", "tiaoQuarto:assustado", "porta", "b4"],
  ["Ele olhou pra porta, olhou pra mão, e riu como um menino. Eu tenho superforça! E saiu pela casa carregando o que via.", "mesa", "superforça", "b"],
  ["Carregou a geladeira. Carregou o sofá. Carregou o Pipoca, que latiu constrangido, de cabeça pra baixo, no alto do braço dele.", "casa:z", "geladeira", "b4"],
  ["Foi aí que ele viu a minha mãe fazendo café e deu aquele abraço de bom dia. Estalou tudo. Inclusive o café.", "mae", "abraço", "b5"],
  ["O bombeiro chegou rindo. Falou: já é a terceira vez este ano. Ele passou meia hora desgrudando os dois, com um pé de cabra e muita paciência.", "porteira", "bombeiro", "b4"],
  ["Terça-feira foi a vez do Dudu. Ele acordou flutuando a dois palmos do chão, de pijama, de braços abertos, feliz da vida.", "forro", "flutuando", "sw"],
  ["Só que ele não sabia descer. Passou a manhã inteira boiando pela casa, esbarrando no lustre e pedindo pra alguém trazer o café da manhã no ar.", "forro:z", "boiando", "b4"],
  ["A minha mãe amarrou uma linha de pipa no pé dele, e levou o Dudu pro mercado como se fosse um balão de festa.", "estrada", "balão", "b4"],
  ["Ele adorou. Ele acenava pra todo mundo e gritava: eu sou o balão do Dudu! E a cidade inteira acenava de volta.", "porteira", "balão do Dudu"],
  ["Quarta-feira, quem acordou foi a minha mãe. Ela acordou invisível. E ficou muda de alegria, porque ela sempre quis um minuto de silêncio.", "mae:z", "invisível", "b"],
  ["Pra gente não esbarrar nela, ela pendurou um sininho no pescoço. E passou o dia inteiro cozinhando sem ninguém reparar.", "mesa", "sininho", "b4"],
  ["O meu pai, que ainda estava se acostumando, pisou numa coisa mole no meio da sala. Era o pé dela. E ela soltou um grito que ninguém viu.", "casa", "pé", "b4"],
  ["Quinta-feira, o poder foi pra mim. Eu acordei ouvindo o pensamento de todo mundo. Todo mundo. Ao mesmo tempo. Foi a pior manhã da minha vida.", "tiaoRosto:assustado:z", "pensamento", "b5"],
  ["O meu pai pensava que a minha mãe roncava. A minha mãe pensava que o meu pai roncava. Os dois estavam certos, e o Dudu roncava mais.", "mesa", "roncava", "b4"],
  ["E o Pipoca pensava uma palavra só, a manhã inteira, em letras gigantes: linguiça. Linguiça. Linguiça. Linguiça.", "tiaoQuarto:feliz", "linguiça", "b4"],
  ["Fui pra escola. Na sala, a professora pensava na lista de compras. O colega do lado pensava numa menina. E eu fiquei vermelho até a orelha.", "estrada", "escola", "sw"],
  ["Mas teve uma coisa que eu ouvi e que nunca esqueci. A minha mãe, no meio da cozinha, pensando bem baixinho: eu estou cansada.", "mae", "cansada", "b5"],
  ["Eu fiquei calado. Cheguei perto e a abracei por trás, sem falar nada. Ela chorou um pouquinho. Foi o nosso segredo.", "mae:z", "segredo", "b4"],
  ["Sexta-feira, quem acordou foi o Dudu, de novo. Ele acordou com supervelocidade. E correu a cidade inteira antes de eu abrir o olho.", "estrada", "supervelocidade", "sw"],
  ["Deu a volta na praça, passou pelo posto, pela padaria, pela igreja, e voltou pra casa. Quando eu levantei, ele já estava com sono.", "casa:z", "voltou", "b4"],
  ["Ele correu tão rápido que chegou antes de sair. Eu vi o Dudu sentado na mesa antes de ele levantar da cama. Isso é bagunça de tempo.", "camaCima", "bagunça de tempo", "b"],
  ["No sábado, o meu pai acordou com um poder estranho: voltar um minuto no tempo. Só um minuto. Mas ele errou no primeiro café.", "mesa", "um minuto", "b"],
  ["Derramou o café. Voltou. Derramou o café de novo. Voltou. A xícara dele já estava nervosa. Ele derramou onze vezes, só porque estava distraído.", "mesa:z", "onze vezes", "b4"],
  ["Mas aí a minha mãe tropeçou no degrau da porta. E ele voltou o minuto. E ela não caiu. Naquele dia, ele usou o poder sem derramar nada.", "porteira", "degrau", "b4"],
  ["No domingo, ninguém acordou com nada. Tinha poder, mas ninguém sabia qual. Os poderes de domingo são de um jeito só: aparecem na hora que você precisa.", "camaLado", "domingo", "sw"],
  ["Foi quando o Pipoca engasgou com um osso. Meu pai ficou nervoso e tentou ajudar. E, de repente, sem querer, ele ficou do tamanho de uma casa.", "tiaoCampo", "tamanho de uma casa", "b5"],
  ["Com uma mão só ele tirou o osso. Com a outra, segurou a minha mãe pra ela não cair de susto. E depois voltou ao tamanho dele.", "casa", "osso", "b4"],
  ["A gente achava que era sorte. Naquela semana, quase todo poder tinha chegado na hora certa. Mas ninguém na casa tinha reparado nisso ainda.", "tiaoQuarto:determinado", "hora certa", "b4"],
  ["Só a vó Zefa reparou. Ela observava tudo de longe, na sua cadeira de balanço, com um caderninho no colo e uma caneta atrás da orelha.", "avo", "caderninho", "b4"],
  ["Toda noite, antes da meia-noite, ela anotava uma linha. Eu perguntei: vó, o que a senhora escreve? Ela respondeu: o que a vida me pede.", "avo", "o que a vida me pede", "b4"],
  ["Na segunda semana, os poderes ficaram mais fortes. Parece que eles aprenderam a gente. Ou será que a gente é que tinha aprendido a eles?", "estrada", "segunda semana", "sw"],
  ["Na segunda-feira, meu pai acordou com o poder de fazer todo mundo falar a verdade. Todo mundo que estivesse a dez metros dele.", "mesa", "verdade", "b"],
  ["O padeiro confessou que misturava farinha de ontem. A vizinha confessou que torcia pro time errado. E o prefeito disse: eu nunca li a lei.", "porteira", "confessou", "b4"],
  ["O meu pai, coitado, também ficou no raio. E ele confessou, no meio do almoço, que sempre comia o último pão de queijo escondido.", "mesa:z", "pão de queijo", "b4"],
  ["Minha mãe cruzou os braços. Eu sabia! Ela falou. O Dudu levantou a mão: e eu, que escondi um sapo no armário da vovó? Foi o maior alívio da casa.", "mae", "sapo", "b4"],
  ["Na terça, o poder do Dudu foi cuspir bolhas de sabão do tamanho de uma sala. Ele soprou, soprou, e a gente passou o dia dentro de uma bolha.", "tiaoQuarto:sorrindo", "bolhas", "sw"],
  ["Dentro da bolha, ninguém brigava. Tudo ficava mole, quietinho e brilhante. A minha mãe encostou a cabeça no meu ombro e dormiu em dez segundos.", "camaLado", "bolha", "b4"],
  ["Na quarta, a minha mãe acordou com um poder que ninguém esperava: fazer a comida que a pessoa mais sentia saudade. Só de olhar.", "mae", "saudade", "b5"],
  ["O padeiro chorou ao provar o bolo da mãe dele, que já tinha ido embora faz quinze anos. A cidade fez fila na nossa porta.", "porteira:z", "fila", "b4"],
  ["Na quinta, eu acordei com um poder que eu quis esconder. Eu virava invisível pra todo mundo, menos pra uma pessoa. A que eu mais queria ver.", "tiaoRosto:determinado", "esconder", "b4"],
  ["Passei o dia seguindo a minha vó. Ela me via, mas ninguém mais. Eu falei: vó, o que a senhora escreve? Ela me mostrou a página.", "avo:z", "me mostrou a página", "b5"],
  ["Lá estava a segunda-feira inteira. O poder do meu pai: superforça. E, ao lado, um bilhete dela: a porta emperrada da vó Dica. Ele precisa.", "mao", "bilhete", "b4"],
  ["Terça. O poder do Dudu: flutuar. Ao lado: o gato da vizinha, preso no telhado. Ele precisa subir. Eu fiquei sem ar.", "mao", "gato", "b5"],
  ["O gato! No fim da tarde, o Dudu tinha voado até o telhado da dona Nena e trazido o gatinho no colo. Ninguém ligou os pontos.", "telhado", "telhado", "b4"],
  ["Quarta. Minha mãe invisível. Ao lado: o bolo de aniversário do Dudu, que ela precisava esconder. Ela precisava sumir pra fazer surpresa.", "mao", "surpresa", "b4"],
  ["Quinta. Eu ouvindo o pensamento de todo mundo. Ao lado: minha mãe cansada. Eu precisava saber. E eu abracei, e ela chorou, e a gente se entendeu.", "mao:z", "precisava saber", "b5"],
  ["Foi aí que eu entendi. O poder do dia não é sorteado. Ele vem pra quem precisa dele. Todo dia, sempre, no lugar certo.", "tiaoRosto:assustado", "não é sorteado", "b"],
  ["Eu quase caí da cadeira. Vó, por que a senhora anota tudo isso? E ela respondeu: pra eu saber quando alguém ainda não se deu conta.", "avo", "não se deu conta", "b4"],
  ["Mas então eu fiz a pergunta mais difícil: vó, e o seu poder? A senhora nunca teve um. Nem um dia. Por quê? Ela fechou o caderno devagar.", "avo:z", "e o seu poder?", "b5"],
  ["Ela sorriu um sorriso muito antigo e falou: eu nunca precisei. Tudo o que eu precisava, vocês me davam. O poder vai pra quem tem falta.", "avo", "falta", "b4"],
  ["Eu engoli seco. Setenta e dois anos sem poder nenhum. Ela passou setenta e dois anos sem precisar de nada, porque a família era o poder dela.", "tiaoQuarto:assustado", "setenta e dois anos", "b5"],
  ["Naquela noite, o relógio da igreja bateu doze vezes, e a gente ficou ouvindo, deitado em fila, na sala. Cada badalada tirava um poder.", "igreja", "doze vezes", "b4"],
  ["Na manhã seguinte, o Pipoca não acordou. Ele estava deitado, de olho aberto, parado, sem se mexer. Um cachorro que nunca ficou quieto.", "tiaoQuarto:assustado", "Pipoca", "b5"],
  ["O meu pai tentou acordar. A minha mãe tentou acordar. O Dudu chorou. Eu pensei: tinha que ser o poder do Pipoca. Qual poder pode ser esse?", "mesa", "qual poder", "b4"],
  ["A vó Zefa abriu o caderno. A página de hoje só tinha um nome: Pipoca. E, embaixo, uma palavra grande: dormir. Ele precisava descansar.", "mao", "dormir", "b5"],
  ["O poder dele era dormir. Sem sonho, sem linguiça, sem nada. Ele estava velhinho, o nosso Pipoca. E o poder de hoje era o descanso dele.", "tiaoQuarto:feliz", "descanso", "b4"],
  ["A gente sentou em volta dele o dia inteiro. Todo mundo quieto. Sem poder nenhum, só com o olho um no outro. Foi o dia mais bonito do ano.", "camaLado", "mais bonito", "b4"],
  ["Meu pai fez um café sem derramar. Minha mãe fez um bolo de saudade. O Dudu soprou uma bolha minúscula, só pra gente ver.", "mesa:z", "bolha minúscula", "b4"],
  ["De noite, o Pipoca abriu um olho. Olhou pra mim. Abanou o rabo duas vezes. E voltou a dormir. Estava tudo bem.", "tiaoRosto:feliz", "abanou o rabo", "b4"],
  ["O relógio bateu doze. E eu fiquei acordado esperando o poder da manhã seguinte. Será que o dia ia me conhecer melhor que eu mesmo?", "camaCima", "poder da manhã", "sw"],
  ["Hoje a vó Zefa chegou perto da minha cama e sentou na beirada. Ela disse: Tião, agora você sabe. Mas tem uma coisa que eu nunca contei.", "avo:z", "uma coisa que eu nunca contei", "b5"],
  ["Ela abriu a última página. Estava em branco, só com um nome no topo, escrito a lápis, bem fraquinho: Tião. E uma data. A data de amanhã.", "mao:z", "data de amanhã", "b5"],
  ["E se o poder de amanhã for o que eu mais precisar, e não o que eu quero? Eu fiquei o resto da noite pensando no que me falta.", "olhoFechado", "me falta", "b4"],
  ["Falta a minha mãe descansar. Falta o meu pai acalmar. Falta o Dudu crescer devagar. E falta o Pipoca ficar com a gente mais um tempinho.", "tiaoRosto:assustado", "falta", "b4"],
  ["Quando eu abri o olho, na manhã seguinte, a casa estava toda quietinha. E eu senti uma coisa diferente dentro do peito, bem quentinha.", "camaCima:z", "quentinha", "b5"],
  ["Era um poder novo. Ainda não sei qual. Mas a vó Zefa me olhou pela porta, com o caderno no colo, e piscou um olho só.", "avo", "piscou", "b4"],
  ["E é por isso que, na minha cidade, ninguém reclama quando o dia acorda estranho. Todo poder chega na hora que você precisa.", "porteira", "hora que você precisa", "sw"],
  ["Se você acordasse com um super-poder diferente todo dia, qual você queria hoje? E qual você realmente precisa?", "tiaoRosto:determinado", "qual você precisa", "b4"],
  ["Comenta aqui embaixo. A resposta da vó Zefa é sempre a mesma: precisa quem sente falta. E a sua, qual é?", "avo", "comenta", "b4"],
  ["E amanhã, no próximo episódio, eu conto qual foi o meu poder. Se inscreve no canal pra não perder. Até a próxima, gente.", "tiaoRosto:feliz", "próximo episódio", "b4"],
];

const A = [
  ["Na minha cidade, a cada dia que passa você acorda com um super-poder diferente. Ninguém escolhe.", "estrada", "super-poder", "sw"],
  ["Na segunda, meu pai acordou com superforça. Abraçou minha mãe de bom dia e chamaram o bombeiro.", "mesa", "superforça", "b4"],
  ["Na terça, meu irmão Dudu acordou flutuando. Não sabia descer. Minha mãe amarrou uma linha de pipa no pé dele.", "forro", "flutuando", "sw"],
  ["Na quarta, minha mãe ficou invisível. Pendurou um sininho no pescoço pra gente não pisar nela. Meu pai pisou.", "mae", "invisível", "b4"],
  ["Na quinta, eu ouvi o pensamento de todo mundo. O do Pipoca era uma palavra só: linguiça. Linguiça. Linguiça.", "tiaoRosto:assustado", "pensamento", "b"],
  ["Só a vó Zefa nunca ganhou um poder. Em setenta e dois anos. Ela só anota num caderninho, toda noite.", "avo", "caderninho", "b4"],
  ["Quando perguntei o que ela escrevia, ela respondeu: o que a vida me pede. Eu não entendi.", "avo:z", "o que a vida me pede", "b5"],
  ["Amanhã eu conto o que ela escreveu. E se você tivesse um poder por dia, qual ia querer?", "tiaoRosto:determinado", "poder", "b4"],
];
const B = [
  ["Na minha cidade, todo dia a gente acorda com um super-poder. Ontem eu li a mente de todo mundo.", "tiaoRosto:assustado", "mente", "b"],
  ["Descobri que meu pai acha que minha mãe ronca. Minha mãe acha que meu pai ronca. Os dois estão certos.", "mesa", "ronca", "b4"],
  ["Mas ouvi uma coisa que doeu: minha mãe, bem baixinho, pensando: eu estou cansada.", "mae", "cansada", "b5"],
  ["Eu cheguei por trás e abracei ela sem falar nada. Ela chorou um pouquinho. Foi o nosso segredo.", "mae:z", "abracei", "b4"],
  ["Aí a vó Zefa me mostrou o caderninho dela. Na quinta, estava escrito: o poder do Tião. E, ao lado, uma palavra.", "mao", "caderninho", "b4"],
  ["A palavra era: precisa. O poder não é sorteado. Ele vem pra quem precisa. Eu precisava ouvir a minha mãe.", "avo", "precisa", "b5"],
  ["E então eu perguntei: vó, e o seu poder? Ela sorriu e fechou o caderno. O que ela respondeu, está no vídeo completo.", "avo:z", "e o seu poder", "b5"],
  ["O vídeo completo está no canal. E você, qual poder precisa hoje?", "tiaoRosto:feliz", "canal", "b4"],
];
const mk = (extra) => ({ canal: "lendas", voz: "pm_alex", ...extra });
const LINK = "O vídeo completo está no canal: E se você acordasse com um SUPER-PODER diferente todo dia?";
const textosCurtos = (titulo, desc) => ({ shorts_titulo: titulo + " 😂 #shorts", youtube_titulo: titulo, tiktok: titulo + " 😂 #naminhacidade #novela #superpoder #lendas", descricao: desc + "\n\n" + LINK, tags: ["na minha cidade", "novela", "super-poder", "e se", "lendas do brasil", "humor", "família"] });
const longo = L;
const items = [
  ["lendas/2026-12-06-superpoder-longo", mk({ titulo: "E se você acordasse com um SUPER-PODER diferente todo dia?", gancho: "UM PODER POR DIA", serie: "superpoder-do-dia", episodio: 3, velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, sem_elevenlabs: false, coracao: [380, 560], trechos: longo.map(T), fim: { titulo: "SEU PODER?", sub: "comenta qual você precisa" },
    variante: { gancho: "e-se", premissa: "outra", cta: "comenta", tom: "engracado" },
    thumb: { cena: "tiaoThumb", o: {}, curta: "UM PODER POR DIA", linhas: ["ACORDOU COM", "*SUPER-PODER*", "NOVO TODO DIA"], selo: "LENDAS DO BRASIL" },
    textos: { youtube_titulo: "E se você acordasse com um SUPER-PODER diferente todo dia?", descricao: "Na cidade do Tião, a cada dia que passa você acorda com um super-poder diferente. O pai ganha superforça e abraça a mãe com força demais, o Dudu flutua, a mãe fica invisível, o Tião ouve o pensamento de todo mundo e até o cachorro Pipoca ganha o dele. Só a vó Zefa nunca ganhou um poder, e guarda um caderninho com um segredo: o poder do dia não é sorteado, ele chega pra quem precisa. Episódio 3 da novela do super-poder do dia, com os shorts dos episódios 1 e 2.\n\nComenta: qual poder você precisa hoje?", tags: ["e se", "e se você", "super-poder", "novela", "humor", "lendas do brasil", "na minha cidade", "família", "vó"] } }), { longo: "2026-12-06T22:30:00-03:00" }],
  ["lendas/2026-12-06-superpoder-curto1", mk({ titulo: "Na minha cidade, todo dia você acorda com um super-poder diferente", gancho: "UM PODER POR DIA", serie: "superpoder-do-dia", episodio: 1, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: A.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, variante: { gancho: "na-minha-cidade", premissa: "outra", cta: "pergunta", tom: "engracado" }, textos: textosCurtos("Na minha cidade, todo dia você acorda com um super-poder diferente", "Episódio 1: meu pai ganhou superforça, meu irmão flutuou, minha mãe ficou invisível. E a vó Zefa nunca ganha nada.") }), { shorts: "2026-12-06T08:00:00-03:00" }],
  ["lendas/2026-12-06-superpoder-curto2", mk({ titulo: "Ouvi o pensamento da minha mãe e chorei", gancho: "OUVI O PENSAMENTO", serie: "superpoder-do-dia", episodio: 2, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: B.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, variante: { gancho: "na-minha-cidade", premissa: "outra", cta: "parte-2", tom: "engracado" }, textos: textosCurtos("Ouvi o pensamento da minha mãe e chorei", "Episódio 2: o Tião leu a mente de todo mundo e descobriu o que a mãe escondia. E o caderninho da vó Zefa explica tudo.") }), { shorts: "2026-12-06T14:00:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((t) => t.fala).join(" ").length, "caracteres");
}
