// Lendas do Brasil (04/12/2026): "E se a gravidade mudasse a cada dia da semana?" — NOVELA "gravidade-da-semana".
// 1 longo 16:9 (ep. 3) + 2 shorts 9x16 (ep. 1 segunda-feira, ep. 2 terça-feira). Humor e carinho; mistério leve só no gancho final.
// Regra do mundo: "Na minha cidade, cada dia da semana tem a sua gravidade." Texto 100% nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sw = [{ arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.28 }];
const boom = (em = 0.3) => [{ arq: "Hits - impacts/Boom 2.mp3", em, vol: 0.3 }];
const SOM = { sw, b: boom(), b5: boom(0.5), b4: boom(0.4) };
// [fala, "tipo" | "tipo:pose" | "tipo:z", destaque, som]
const T = ([fala, tp, dest, som]) => {
  const [tipo, o] = tp.split(":");
  const cena = { tipo };
  if (o === "z") cena.o = { de: 1, ate: 1.15 };
  else if (o) cena.o = { pose: o };
  return { fala, cena, ...(dest ? { destaques: [dest] } : {}), ...(som ? { sons: SOM[som] } : {}) };
};
const L = [
  ["Numa terça-feira, o pai do Tião caiu da cama e ficou grudado no chão. Não conseguia levantar nem o dedo mindinho.", "camaLado", "grudado", "sw"],
  ["E olha que o chinelo dele pesava quarenta quilos. O chinelo!", "pes", "chinelo"],
  ["E se a gravidade mudasse a cada dia da semana?", "tiaoRosto:assustado", "gravidade", "b"],
  ["Parece bobagem de criança. Mas na cidade do Tião, isso é só uma terça-feira normal.", "casa", "terça-feira"],
  ["Na minha cidade, cada dia da semana tem a sua gravidade.", "estrada", "cada dia", "sw"],
  ["Segunda é leve. Terça é pesada. Quarta é de lado. Quinta é pro contrário. E sexta... sexta ninguém sabe.", "casa", "sexta", "b4"],
  ["Sábado e domingo são normais. Os dois únicos dias em que a gente pisa no chão com a maior confiança.", "porteira", "normais"],
  ["Ninguém sabe quem inventou isso. A cidade inteira nasceu assim, e todo mundo se acostuma desde pequeno.", "igreja", "acostuma"],
  ["Quem é de fora estranha, claro. Já teve turista que chegou numa quarta-feira e saiu andando pela parede da rodoviária.", "estrada", "turista", "b4"],
  ["Mas a família do Tião tira de letra. Tem a mãe, que faz uma lista de tarefas pra cada gravidade. O pai, que é sempre o primeiro a levar tombo.", "mesa", "lista"],
  ["Tem o Dudu, irmão do Tião, de seis anos, que ama a segunda-feira mais que sorvete. E tem a avó Zefa, que nunca perde a calma.", "avo", "avó Zefa"],
  ["E o cachorro, o Pipoca, que na segunda vira balão e na terça vira tapete. Coitado, mas ele não reclama.", "tiaoQuarto:sorrindo", "Pipoca"],
  ["Pra entender tudo, vamos começar pelo começo da semana. Segunda-feira, seis da manhã.", "camaCima", "segunda-feira", "sw"],
  ["O Tião acordou com uma sensação esquisita. A cama estava longe. Muito longe. Ele estava boiando.", "forro", "boiando"],
  ["Segunda é o dia da gravidade leve. A gente pesa quase nada. Um espirro empurra a pessoa até a outra ponta da casa.", "tiaoQuarto:assustado", "espirro", "sw"],
  ["O primeiro erro do dia foi levantar rápido demais. O Tião bateu a cabeça no teto e voltou girando como uma bolinha de gude.", "forro:z", "teto", "b4"],
  ["Na cozinha, o café não ficou na xícara. Subiu em bolinhas quentes e a mãe tentou pegar uma por uma, de colher.", "mesa", "café"],
  ["O pai tentou ler o jornal. Mas o jornal foi embora. E o pai foi atrás do jornal. E os dois ficaram flutuando perto do lustre.", "forro", "jornal", "b4"],
  ["Na segunda, todo mundo amarra o gato pelo rabo. Num barbante. Que nem balão de festa, só que de gato.", "tiaoQuarto:sorrindo", "gato"],
  ["O Dudu pulou da janela do segundo andar e foi caindo devagarinho, como uma folha. Pro Dudu, aquilo era a maior diversão do mundo.", "telhado", "Dudu", "sw"],
  ["Já a avó Zefa tomou o café no teto. Sentada de cabeça pra baixo, de chinelo, fazendo crochê. Ela dizia que no teto o ar era melhor.", "avo:z", "teto"],
  ["A segunda é divertida, mas tem um perigo. Quem sai de casa sem prender o pé no chão pode ser levado pelo vento. E pro alto, bem alto.", "estrada", "perigo", "b4"],
  ["O padeiro, seu Tonico, perdeu a padaria numa segunda-feira. Ela subiu uns dois metros, com as broas dentro, e ainda nem desceu.", "casa:z", "padaria"],
  ["O Tião foi pra escola amarrado num cordão, que nem pipa. A professora puxava um por um, de volta pra carteira.", "tiaoCampo:sorrindo", "pipa"],
  ["Na hora do recreio, as crianças jogavam futebol sem goleiro. A bola ia tão alto que só descia na quarta-feira.", "porteira", "bola"],
  ["Foi uma segunda-feira boa. Cansativa, mas boa. E no fim do dia, a avó juntou todo mundo e deu um aviso.", "mesa", "aviso", "sw"],
  ["Amanhã é terça, ela disse. Não se levantem rápido, não carreguem nada e, pelo amor de Deus, não derrubem a panela.", "avo", "terça", "b4"],
  ["E de fato, na terça-feira, o mundo acordou pesado. Pesado do jeito que a gente acorda depois de uma festa de casamento.", "camaCima", "pesado"],
  ["Terça é o dia da gravidade dobrada. Tudo pesa duas vezes mais. Quem tenta levantar o braço parece que ergue um saco de cimento.", "olhoFechado", "gravidade dobrada", "sw"],
  ["O Tião passou quinze minutos tentando sentar na cama. Chegou na metade e desistiu. Ficou ali, de lado, como uma panqueca.", "camaLado", "panqueca"],
  ["O pai caiu da cama e ficou no chão. Fez um discurso lindo, deitado, sobre o sentido da vida. Ninguém conseguiu ajudar ele a levantar.", "pes", "discurso", "b4"],
  ["A mãe tentou mexer o feijão. A colher pesava tanto que ela precisou usar os dois braços e uma música de incentivo.", "mae", "colher"],
  ["O cabelo pesava. A roupa pesava. Até a vontade de falar pesava. Aquela terça foi o dia mais silencioso do ano.", "tiaoRosto:normal", "cabelo", "b4"],
  ["Só a avó Zefa andava normal, pela casa. De chinelo, cantarolando, como se nada tivesse acontecido.", "avo", "normal"],
  ["O Tião reparou nisso e perguntou: vó, como a senhora faz pra não sentir? A avó deu uma piscadinha e disse: segredo de quem carrega muita coisa por muito tempo.", "avo:z", "segredo", "sw"],
  ["Ele achou que era brincadeira. Só vários dias depois ia descobrir que não era.", "tiaoQuarto:normal", "brincadeira", "b4"],
  ["O Dudu, coitado, chorava porque o brinquedo favorito dele, um carrinho de plástico, agora pesava quarenta quilos.", "tiaoQuarto:assustado", "brinquedo"],
  ["O carteiro entregou as cartas rolando, que nem tonel. O padeiro entregou o pão de caminhão. E o prefeito deu uma entrevista deitado.", "estrada", "carteiro"],
  ["A única pessoa que ficou feliz foi a vizinha, dona Nena, que ama dormir. Pra ela, terça era o paraíso. Dormia o dia inteiro e ainda tinha desculpa.", "casa", "dona Nena", "sw"],
  ["Quarta-feira chegou de lado. Literalmente. O Tião acordou deitado na parede, olhando a porta do quarto no chão.", "camaLado:z", "quarta-feira", "b"],
  ["Na quarta, a gravidade vai pro lado. A parede vira chão. O chão vira parede. A casa vira um labirinto de cabeça pra lado.", "casa:z", "parede", "sw"],
  ["O Tião deu um passo e já estava andando na parede como se fosse a coisa mais normal do mundo. E em termos de quarta, era.", "tiaoCampo:sorrindo", "andando", "sw"],
  ["A mãe pendurou a roupa no que antes era o teto. Que agora, na quarta, é a parede do canto. Faz sentido? Na quarta, sempre faz.", "mae", "roupa"],
  ["Na hora do almoço, a sopa escorreu pela mesa e foi parar na parede. Todo mundo ficou comendo de pé, de lado, como se estivesse numa sacada.", "mesa:z", "sopa", "b4"],
  ["O Pipoca tentou fazer xixi no poste. O poste virou chão. E o xixi virou piada na vizinhança inteira.", "tiaoQuarto:sorrindo", "xixi"],
  ["Na rua, as pessoas andavam em todas as direções. Uns de cima pra baixo, outros de baixo pra cima, e todo mundo se cumprimentando.", "estrada", "direções", "sw"],
  ["Quem precisava de pão ia pelo caminho mais curto, pela parede da casa dos outros. E ninguém reclamava. Era a educação da quarta.", "porteira", "educação"],
  ["Foi na quarta que o Tião viu pela primeira vez a torre da igreja do jeito que ela é de verdade. Torta. Bem torta.", "igreja", "torre", "b4"],
  ["Ela não ficava reta em nenhum dia da semana. Só no domingo, quando a gravidade volta ao normal. Mas ninguém dava importância a isso.", "igreja:z", "torta"],
  ["Menos a avó Zefa. Toda quarta, ela saía de casa de lado, com uma sacolinha, e ia em direção à torre. Sozinha. Sem dizer pra onde.", "avo", "sacolinha", "sw"],
  ["O Tião perguntou. A avó respondeu que ia rezar. Mas rezar com uma chave de fenda na sacola, ele nunca tinha visto.", "tiaoRosto:normal", "chave de fenda", "b4"],
  ["Quinta-feira foi o dia mais bonito. E o mais perigoso. Porque na quinta, a gravidade vai pro contrário.", "camaCima", "quinta-feira", "b"],
  ["O Tião acordou no teto. Colado. Olhando o chão lá embaixo, como se estivesse numa piscina de ponta-cabeça.", "forro:z", "contrário", "sw"],
  ["Na quinta, tudo cai pra cima. A chuva sobe. As folhas voam pro céu. Quem solta a bola nunca mais vê a bola.", "arvore", "cai pra cima", "b4"],
  ["A cidade inteira se amarra. Cada casa tem uma corda no tornozelo, presa na cama. Tipo pulseira de parque de diversão, só que pro pé.", "tiaoQuarto:determinado", "corda"],
  ["O pai esqueceu de se amarrar numa quinta e foi parar nas nuvens. A mãe teve que soltar uma pipa pra buscar ele.", "telhado", "nuvens", "b4"],
  ["E as galinhas? As galinhas amam a quinta. Voam como se fossem águias. Pena que na sexta caem tudo de bico.", "porteira", "galinhas"],
  ["O Tião passou a tarde inteira boiando, olhando o céu pelo avesso. E foi aí que ele viu algo no alto da torre da igreja.", "igreja", "alto da torre", "sw"],
  ["Uma luzinha dourada, piscando. Como um farol minúsculo, girando devagarinho. Parecia que a torre respirava.", "igreja:z", "luzinha", "b4"],
  ["E então, sexta-feira. O dia que ninguém controla. A gravidade sorteia uma regra nova a cada hora.", "camaCima", "sexta-feira", "b"],
  ["Às sete da manhã, era leve. Às oito, pesada. Às nove, de lado. Às dez, ao contrário. E assim ia, sem aviso, sem pena, sem lógica.", "tiaoRosto:assustado", "sorteia", "sw"],
  ["O Dudu foi parar no forro três vezes só no café da manhã. A mãe desistiu de contar tombo do pai quando passou de doze.", "forro", "tombo", "b4"],
  ["O pessoal da cidade chama a sexta de dia do susto. O comércio fecha cedo. O padre só faz missa de cadeira presa no chão.", "igreja", "susto"],
  ["Ninguém nunca soube por que a sexta era assim. Até aquela sexta, a sexta em que o relógio do mundo quebrou.", "casa", "quebrou", "b"],
  ["Era meio-dia. A avó Zefa estava na cozinha, cortando cebola, quando derrubou a faca. A faca não caiu. Ficou parada no ar.", "avo", "faca parada", "b5"],
  ["Depois subiu. Depois desceu. Depois foi pro lado. A faca dançou na frente dela, e a avó deu um suspiro bem longo.", "mesa:z", "dançou", "sw"],
  ["Chegou a hora, ela disse. O Tião, venha comigo. E me traga a sacolinha que está atrás da porta.", "avo:z", "sacolinha", "b4"],
  ["Eles saíram pela rua. Em cada passo, o mundo mudava de lado. Mas a avó Zefa caminhava firme, no meio do caos, de bengala.", "estrada", "bengala", "sw"],
  ["Na porta da igreja, ela parou. Olhou pra torre. E contou, com a voz mais baixa que o Tião já tinha escutado.", "igreja", "torre", "b4"],
  ["Lá em cima tem um relógio, ela disse. Não é de marcar hora. É o Relógio do Peso. Ele guarda a gravidade desta cidade.", "igreja:z", "Relógio do Peso", "b"],
  ["Toda sexta-feira à noite, alguém precisa subir e dar corda. Se ninguém der, o relógio esquece o calendário, e a gravidade fica sem rumo.", "tiaoRosto:assustado", "dar corda", "sw"],
  ["Quem dá corda sou eu, desde que a minha avó se foi. Mas as minhas mãos já não têm mais força pra girar a manivela.", "avo", "manivela", "b4"],
  ["O Tião engoliu seco. Então por isso a senhora vive subindo na torre? E por isso é a única que não sente a terça pesada?", "tiaoRosto:normal", "terça pesada"],
  ["É o presente de quem cuida do relógio. A gente nunca sente o peso. E nunca se solta do chão. Só que, quando a gente envelhece, perde isso.", "avo:z", "presente", "b4"],
  ["Foi por isso que, nas últimas semanas, a gravidade da cidade vinha mudando mais rápido. O relógio estava ficando sem corda.", "casa", "sem corda", "b5"],
  ["E se hoje à noite ninguém subir, a gravidade vai ficar solta por tempo indeterminado. Pior que a sexta. Pior que tudo.", "porteira", "solta", "sw"],
  ["O Tião olhou pra torre. Lá em cima, a luzinha dourada piscava devagar, como quem pede socorro. Eu vou, ele disse.", "tiaoRosto:determinado", "Eu vou", "b"],
  ["Mas a avó segurou o braço dele. Subir a torre não é difícil. Difícil é girar a manivela. Ela pesa uma tonelada.", "avo:z", "tonelada", "b4"],
  ["O Tião pensou. Pensou. E teve a ideia mais maluca da vida dele. E se eu esperar a quinta-feira?", "tiaoRosto:normal", "quinta-feira", "sw"],
  ["Na quinta, tudo cai pra cima. Eu posso subir a torre sem escada, só flutuando. E lá em cima, o meu próprio peso vai empurrar a manivela.", "tiaoCampo:determinado", "flutuando", "b4"],
  ["Mas hoje é sexta. Falta uma semana. A cidade não aguenta. Ele olhou pro relógio do punho. Eram sete e meia da noite.", "porteira", "sete e meia"],
  ["A avó sorriu. A gente só precisa de um empurrãozinho. E sabe quem vai nos dar? A própria sexta.", "avo", "empurrãozinho", "b4"],
  ["Se o sorteio cair em contrário, você sobe. Se cair em pesado, a manivela gira sozinha, só com o peso. É só esperar a hora certa.", "mesa:z", "sorteio", "sw"],
  ["Os dois sentaram nos degraus da igreja. E esperaram. A cidade mudava de lado, de peso, de rumo. E eles ali, de mãos dadas, esperando.", "igreja", "esperando", "b4"],
  ["Às oito da noite, leve. Às nove, de lado. Às dez, pesado. Cada hora que passava, o Tião segurava o ar com mais força.", "olhoFechado", "cada hora", "sw"],
  ["Às onze, a gravidade foi pra cima. Contrário. Era a hora. O Tião soltou o chão e começou a flutuar pro alto da torre.", "tiaoCampo:determinado", "contrário", "b"],
  ["Subiu pelo lado de fora, passando pelos sinos, pela parede, pelas rachaduras. Até chegar na janelinha do relógio.", "igreja:z", "janelinha", "sw"],
  ["O relógio era enorme. Mais alto que uma casa. Cheio de engrenagens douradas, girando devagar, quase parando.", "forro:z", "engrenagens", "b4"],
  ["No meio, a manivela. De ferro velho, do tamanho do braço do Tião. Com um nome gravado no cabo.", "tesoura", "manivela", "b"],
  ["Ele pegou com as duas mãos. Fez força. Fez mais força. Nada. A manivela parecia soldada no mundo.", "tiaoRosto:determinado", "força", "b4"],
  ["Foi quando a gravidade mudou de novo. Meia-noite. De contrário, pra pesado. O Tião despencou com tudo em cima da manivela.", "camaLado", "meia-noite", "b5"],
  ["O ferro rangeu. Os dentes das engrenagens estalaram. E a manivela girou. Uma volta. Duas. Três.", "olhoFechado", "girou", "sw"],
  ["Cada volta fazia um tum lá dentro. Um tum grave, profundo, que sacudia a cidade inteira. Era o coração do mundo batendo de novo.", "igreja:z", "tum", "b5"],
  ["Lá embaixo, a avó viu a gravidade se acalmar. As coisas pararam de subir. As panelas pararam de dançar. O pai pousou no sofá, de pijama.", "avo", "acalmar", "b4"],
  ["O Dudu acordou com o silêncio e perguntou: mãe, o mundo parou de brincar? E a mãe respondeu com um sorriso: parou, filho. Mas só por hoje.", "mae", "brincar", "sw"],
  ["Lá em cima, o Tião olhou de novo pro cabo da manivela. Tinha um nome gravado com letras muito antigas.", "tiaoRosto:assustado", "nome gravado", "b4"],
  ["Era o nome dele. Tião. Escrito antes de ele nascer, como se alguém soubesse que ele ia subir ali.", "tesoura", "Tião", "b5"],
  ["E logo abaixo, bem pequenininho, outro nome. Um nome que ele conhecia: Zefa. E mais abaixo, outro. E outro. E outro.", "tiaoRosto:normal", "outro", "sw"],
  ["Uma lista inteira de nomes, de gente que cuidou do relógio. Todos com a mesma data no final: a data de hoje.", "olhoFechado", "lista", "b4"],
  ["O Tião desceu devagarinho, de pé no chão, que naquela noite estava firme como nunca. A avó esperava na porta da igreja.", "igreja", "firme", "sw"],
  ["Ele contou tudo. Do nome gravado. Da lista. Da data. A avó sorriu e disse só uma frase: eu sabia que ia ser você.", "avo:z", "ia ser você", "b"],
  ["Na manhã de sábado, a cidade acordou com a gravidade perfeita. Sem susto, sem tombo, sem sopa pela parede. Todo mundo estranhou.", "casa", "sábado", "sw"],
  ["O pai tomou café sentado, sem levar tombo. A mãe riu à toa. O Dudu pulou da janela, caiu de bumbum, e achou aquilo uma tristeza.", "mesa", "bumbum", "b4"],
  ["Mas no domingo, o Tião entendeu o que a avó quis dizer. Gravidade é só o jeito do mundo dizer: fica aqui, junto de quem você ama.", "tiaoRosto:sorrindo", "fica aqui", "sw"],
  ["Na semana seguinte, o Tião ficou responsável pelo relógio. E aprendeu a escolher o peso do mundo, como quem escolhe o sabor do bolo.", "tiaoCampo:determinado", "escolher", "b4"],
  ["Ele ainda não entendeu por que o nome dele estava lá antes de nascer. Nem quem era a Zefa antes da avó. Mas isso é uma história pra próxima semana.", "avo:z", "próxima semana", "b5"],
  ["Na minha cidade, a gravidade tem calendário. E ela só me deixou ficar, porque eu aprendi a subir.", "porteira", "calendário", "sw"],
  ["Agora me diz nos comentários: qual dia da semana você escolheria pra gravidade? Segunda, de balão? Ou domingo, de pé no chão?", "tiaoRosto:normal", "comentários"],
];
const A = [
  ["Na minha cidade, cada dia da semana tem a sua gravidade. E segunda-feira é a mais leve.", "estrada", "gravidade", "sw"],
  ["Acordei boiando. Bati a cabeça no teto e voltei girando que nem bolinha de gude.", "forro:z", "boiando", "b4"],
  ["O café subiu da xícara em bolinhas. Minha mãe tentou pegar tudo de colher.", "mesa", "café"],
  ["Meu pai foi ler o jornal. O jornal foi embora, ele foi atrás, e os dois ficaram perto do lustre.", "forro", "jornal", "b4"],
  ["Na segunda, todo mundo amarra o gato num barbante. Igual balão de festa.", "tiaoQuarto:sorrindo", "gato"],
  ["O meu irmão Dudu pulou da janela e foi descendo devagarinho, feito folha. Ele acha a melhor coisa do mundo.", "telhado", "Dudu", "sw"],
  ["Minha avó Zefa tomou o café no teto, de cabeça pra baixo, fazendo crochê.", "avo:z", "teto"],
  ["Foi uma segunda-feira boa. Mas minha avó avisou: amanhã é terça, e terça é o dia em que ninguém consegue levantar.", "avo", "terça", "b4"],
];
const B = [
  ["Terça-feira, a gravidade dobra. Meu pai caiu da cama e não conseguiu mais levantar.", "camaLado", "dobra", "sw"],
  ["Ele fez um discurso lindo, deitado no chão, sobre o sentido da vida. Ninguém conseguiu ajudar.", "pes", "discurso", "b4"],
  ["Minha mãe mexia o feijão com as duas mãos. A colher pesava quarenta quilos.", "mae", "colher"],
  ["O meu cabelo pesava. A roupa pesava. Até a vontade de falar pesava.", "tiaoRosto:normal", "pesava", "b4"],
  ["O carteiro entregou as cartas rolando, igual tonel. O prefeito deu entrevista deitado.", "estrada", "carteiro"],
  ["Só a minha avó andava normal, de chinelo, cantarolando. Eu perguntei como. Ela só deu uma piscadinha.", "avo:z", "piscadinha", "sw"],
  ["O segredo dela está no vídeo completo, hoje às oito e quarenta da noite. Lá tem terça, quarta, quinta e a sexta que quebrou a cidade.", "igreja", "segredo", "b5"],
  ["Segue pra não perder a próxima semana. Qual dia você escolhia?", "tiaoRosto:normal", "Segue"],
];
const mk = (extra) => ({ canal: "lendas", voz: "pm_alex", ...extra });
const LINK = "O vídeo completo está no canal: E se a gravidade mudasse a cada dia da semana?";
const textosCurtos = (titulo, desc) => ({ shorts_titulo: titulo + " 😂 #shorts", youtube_titulo: titulo, tiktok: titulo + " 😂 #naminhacidade #novela #gravidade #lendas", descricao: desc + "\n\n" + LINK, tags: ["na minha cidade", "novela", "gravidade", "e se", "lendas do brasil", "humor"] });
const items = [
  ["lendas/2026-12-04-gravidade-da-semana-longo", mk({ titulo: "E se a gravidade mudasse a cada dia da semana?", gancho: "GRAVIDADE MUDA TODO DIA", serie: "gravidade-da-semana", episodio: 3, velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, sem_elevenlabs: false, coracao: [380, 560], trechos: L.map(T), fim: { titulo: "SEU DIA?", sub: "comenta qual gravidade" },
    variante: { gancho: "e-se", premissa: "outra", cta: "comenta", tom: "engracado" },
    thumb: { cena: "tiaoThumb", o: {}, curta: "GRAVIDADE DA SEMANA", linhas: ["GRAVIDADE", "*MUDA TODO*", "DIA"], selo: "LENDAS DO BRASIL" },
    textos: { youtube_titulo: "E se a gravidade mudasse a cada dia da semana?", descricao: "Na cidade do Tião, cada dia da semana tem a sua gravidade: segunda é leve, terça é pesada, quarta vai pro lado, quinta vai pro contrário e sexta é sorteio. O Tião, o pai, a mãe, o Dudu e a avó Zefa tiram de letra, até o dia em que o Relógio do Peso, na torre da igreja, fica sem corda. Episódio 3 da novela da gravidade da semana, com os shorts de segunda e terça.\n\nComenta: qual dia da semana você escolheria pra gravidade?", tags: ["e se", "e se você", "gravidade", "novela", "humor", "lendas do brasil", "na minha cidade", "aventura"] } }), { longo: "2026-12-04T20:40:00-03:00" }],
  ["lendas/2026-12-04-gravidade-da-semana-curto1", mk({ titulo: "Na minha cidade, segunda-feira tem gravidade de balão", gancho: "SEGUNDA TEM GRAVIDADE LEVE", serie: "gravidade-da-semana", episodio: 1, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: A.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, variante: { gancho: "na-minha-cidade", premissa: "outra", cta: "segue", tom: "engracado" }, textos: textosCurtos("Na minha cidade, segunda-feira tem gravidade de balão", "Episódio 1: segunda é o dia da gravidade leve. Meu pai foi parar no teto atrás do jornal.") }), { shorts: "2026-12-04T14:00:00-03:00" }],
  ["lendas/2026-12-04-gravidade-da-semana-curto2", mk({ titulo: "Imagina a gravidade dobrando toda terça-feira", gancho: "TERÇA: GRAVIDADE DOBRA", serie: "gravidade-da-semana", episodio: 2, velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: B.map(T), fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, variante: { gancho: "imagina-se", premissa: "outra", cta: "parte-2", tom: "engracado" }, textos: textosCurtos("Imagina a gravidade dobrando toda terça-feira", "Episódio 2: na terça, tudo pesa o dobro. Só a minha avó anda normal. Por quê?") }), { shorts: "2026-12-04T17:00:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  const ch = rot.trechos.map((t) => t.fala).join(" ").length;
  console.log(rel, rot.trechos.length, "trechos", ch, "caracteres");
}
