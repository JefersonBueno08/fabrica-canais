// Lendas do Brasil (02/12/2026): "E se sua casa GANHASSE um cômodo novo toda noite?" — 1 longo 16:9 + 2 shorts 9x16.
// Regra do mundo: "Na minha cidade, quem deseja mais espaço em voz alta ganha um cômodo novo por noite." Texto 100% nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sw = [{ arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.28 }];
const boom = (em = 0.3) => [{ arq: "Hits - impacts/Boom 2.mp3", em, vol: 0.3 }];
// A(fala, cena, destaques, som): cena = "tipo" | ["tipo", {opções}]
const A = (fala, tp, d, sons) => { const [t, o] = Array.isArray(tp) ? tp : [tp]; return { fala, cena: c(t, o), ...(d ? { destaques: d } : {}), ...(sons ? { sons } : {}) }; };
const P = (pose) => ["tiaoRosto", { pose }];
const Z = (de, ate) => ({ de, ate });

const longo = [
  A("Na quinta noite, o Tião abriu uma porta que não existia e ouviu a própria voz chamando lá de dentro.", "porteira", ["porta"], sw),
  A("E se a sua casa ganhasse um cômodo novo toda noite?", P("assustado"), ["cômodo"]),
  A("Parece sonho de quem mora apertado. Mas na cidade do Tião, esse sonho tem dono.", "casa", ["dono"]),
  A("Fique até o fim. Porque no décimo dia, a casa já era maior que a cidade inteira.", "estrada", ["décimo"], boom()),
  A("Na cidade do Tião existe uma regra que as crianças aprendem antes de aprender a rezar.", ["estrada", Z(1, 1.12)], ["regra"]),
  A("Nunca diga em voz alta que a sua casa é pequena.", "casa", ["pequena"], sw),
  A("Porque a casa escuta. E a casa gosta de agradar.", "mae", ["escuta"]),
  A("Quem reclama do espaço na hora errada acorda com um cômodo a mais.", ["tiaoPorta", { pose: "normal" }], ["cômodo"]),
  A("Um por noite. Sempre uma porta nova, onde antes só tinha parede.", "forro", ["porta"]),
  A("E ninguém nunca conseguiu devolver nenhum.", "porteira", ["devolver"], boom(0.4)),
  A("O Tião morava com a mãe, o avô e o irmão pequeno, o Zeca, numa casa de dois cômodos.", ["casa", Z(1, 1.1)], ["dois"]),
  A("Um quarto pra todo mundo dormir, e uma cozinha com o fogão a lenha.", "mesa", ["quarto"]),
  A("De noite, os quatro dormiam grudados, cada um com o pé do outro na cara.", "camaCima", ["grudados"]),
  A("O avô roncava como um motor velho. O Zeca chutava dormindo. A mãe falava sozinha.", "camaLado", ["roncava"]),
  A("O Tião tinha doze anos. E já estava cansado de nunca ficar sozinho.", P("normal"), ["sozinho"]),
  A("Numa terça-feira, depois de levar um chute no olho, ele não aguentou.", "olhoFechado", ["chute"], boom(0.4)),
  A("Ficou olhando o teto e falou baixinho, só pra si mesmo: queria um quarto só meu.", "forro", ["quarto"]),
  A("Falou baixinho. Mas a casa tem ouvido de gente grande.", "ouvido", ["ouvido"], sw),
  A("Dia um. De manhã, o Tião foi buscar água e a mãe chamou ele no corredor.", ["casa", Z(1, 1.1)], ["Dia"]),
  A("Ele parou. Corredor? Naquela casa nunca teve corredor.", P("assustado"), ["Corredor"]),
  A("Entre o quarto e a cozinha, onde antes tinha uma parede de pau a pique, agora tinha uma porta de madeira escura.", "porteira", ["porta"], boom(0.5)),
  A("Ele abriu devagar. Dentro, uma cama de solteiro, uma janela e um cheiro de capim cortado.", "tiaoQuarto", ["cama"]),
  A("Era exatamente o quarto que ele tinha imaginado. Até o lençol azul.", "camaLado", ["lençol"]),
  A("O avô espiou da porta, coçou a barba e não disse nada. Só ficou pálido.", "avo", ["pálido"]),
  A("A mãe achou bênção. Disse que Deus tinha ouvido a reza dela.", "mae", ["bênção"]),
  A("O Tião dormiu sozinho pela primeira vez na vida. E foi a melhor noite dele.", "camaCima", ["sozinho"]),
  A("Dia dois. Quando acordou, tinha outra porta no corredor.", ["casa", Z(1.05, 1.15)], ["outra"]),
  A("Dessa vez, uma salinha com sofá, tapete e um relógio de parede que marcava a hora certa.", "mesa", ["salinha"]),
  A("O Zeca correu pra lá e pulou no sofá. A mãe sorriu pela primeira vez em meses.", "mae", ["Zeca"]),
  A("Ninguém na rua comentou. Mas o Tião percebeu os vizinhos olhando pro telhado.", "telhado", ["telhado"]),
  A("Era só um telhado maior que o de ontem. Ou ele estava enxergando coisa.", ["telhado", Z(1, 1.12)], ["maior"]),
  A("Naquela noite, ele deitou no quarto novo e escutou a casa respirar.", "olhoFechado", ["respirar"], sw),
  A("Um estalo no madeiramento, como quem se espreguiça.", "forro", ["estalo"]),
  A("Dia três. Um banheiro de verdade, com bacia, pia e água quente.", ["tiaoPorta", { pose: "normal" }], ["banheiro"]),
  A("O avô entrou, olhou a pia e voltou calado. Falou só uma coisa: não peçam mais nada.", "avo", ["peçam"], boom(0.4)),
  A("O Tião não entendeu. Como alguém reclama de ganhar um banheiro?", P("normal"), ["reclama"]),
  A("Porque o avô conhecia a regra melhor que ninguém. Só ainda não tinha contado por quê.", "mesa", ["regra"]),
  A("Dia quatro. Um escritório, com mesa de cedro, estante e livros que ninguém ali sabia ler.", "forro", ["escritório"]),
  A("Os livros tinham nomes de gente da cidade na capa. Ele pegou um e viu o próprio nome.", P("assustado"), ["nome"], boom(0.5)),
  A("Dentro, só páginas em branco. Menos a última, que dizia: ainda cabe mais.", "tesoura", ["última"]),
  A("O Tião fechou o livro rápido e foi pro quintal respirar.", "arvore", ["quintal"]),
  A("Foi quando ele viu os vizinhos parados na cerca, olhando pra casa sem piscar.", "porteira", ["cerca"]),
  A("A dona Cida, do outro lado, cochichou: cuidado, menino. A minha casa também cresceu uma vez.", "estrada", ["cresceu"]),
  A("Ela só contou isso. E entrou chorando.", ["estrada", Z(1.05, 1.2)], ["chorando"]),
  A("Dia cinco. Uma cozinha nova, só de azulejo branco. E uma despensa cheia de pote vazio.", "mesa", ["despensa"]),
  A("O Tião achou que era generosidade da casa. Mas os potes tinham etiqueta: um pra cada morador.", "tiaoQuarto", ["etiqueta"]),
  A("A etiqueta do Zeca estava rabiscada. A dele, quase apagada.", "olhoFechado", ["apagada"], boom(0.4)),
  A("Naquela noite, a casa estava mais comprida. Pra ir do quarto da mãe até o dele, eram trinta passos.", "casa", ["trinta"]),
  A("Quem dormia no quarto velho só escutava os outros por um fio de voz.", "ouvido", ["fio"]),
  A("O avô começou a dormir sentado, na cadeira da cozinha, olhando pra porta.", "avo", ["cadeira"]),
  A("Dia seis. Um quarto idêntico ao primeiro. Mesma cama, mesmo lençol azul. Mas com alguém deitado.", "camaLado", ["idêntico"], boom(0.5)),
  A("Um menino de costas, com o cobertor até a cabeça. Respirando devagar.", "camaCima", ["costas"]),
  A("O Tião não teve coragem de chegar perto. Fechou a porta e passou a chave.", P("assustado"), ["chave"]),
  A("No outro dia, a chave estava do lado de dentro. E a porta, entreaberta.", "porteira", ["entreaberta"], sw),
  A("Dia sete. A casa já tinha vinte e um cômodos. E não cabia mais no terreno.", ["estrada", Z(1, 1.15)], ["vinte"]),
  A("O telhado passou da cerca, da vala e do pé de goiaba. Vinha engolindo o quintal inteiro.", "telhado", ["engolindo"]),
  A("O vizinho do lado acordou com uma parede nova no quarto dele. Era parede da casa do Tião.", "casa", ["parede"]),
  A("O povo da cidade se juntou na frente do portão. Ninguém falava. Só olhavam.", "porteira", ["portão"], boom(0.4)),
  A("O padre apareceu com a água benta, tremendo, e jogou na porta. A porta bebeu a água.", "igreja", ["padre"]),
  A("Ele benzeu três vezes e foi embora dizendo que aquilo não era coisa do mal. Era coisa de vontade.", "igreja", ["vontade"]),
  A("Vontade de quem? O Tião ainda não sabia.", P("normal"), ["quem"]),
  A("Dia oito. Um corredor sem fim. Quarenta portas de cada lado, todas iguais.", "estrada", ["Quarenta"], sw),
  A("O Zeca se perdeu logo de manhã. A mãe passou duas horas chamando, e a voz dela voltava de todas as portas.", "mae", ["perdeu"]),
  A("Quando acharam o menino, ele estava rindo, escondido atrás de um armário de fraldas.", "camaLado", ["armário"]),
  A("Mas disse uma coisa estranha: tem um moço me chamando pelo nome do papai.", "olhoFechado", ["moço"], boom(0.5)),
  A("O pai deles tinha ido embora antes do Zeca nascer. Ninguém falava dele naquela casa.", "mae", ["pai"]),
  A("O Tião percebeu que a casa não estava só aumentando. Estava procurando.", P("assustado"), ["procurando"]),
  A("Procurando o quê? Ele fez essa pergunta pro avô naquela madrugada.", "avo", ["pergunta"]),
  A("E o avô, de olho fundo, respondeu: a casa procura quem foi embora, filho.", "mesa", ["embora"], boom(0.4)),
  A("Cada cômodo é uma cadeira vazia. Ela tenta encher o lugar de quem falta.", "avo", ["cadeira"]),
  A("Dia nove. O número de portas já passava de cem.", "forro", ["cem"]),
  A("Dentro de cada uma, um cômodo diferente. Uma sala de costura, uma capela, um estábulo, uma sala de aula.", "tiaoPorta", ["capela"]),
  A("E em cada cômodo, um objeto que alguém da família tinha perdido ao longo da vida.", "mesa", ["perdido"]),
  A("Uma aliança. Uma carta sem selo. Um pé de sapato. Uma viola quebrada.", "tesoura", ["aliança"]),
  A("A mãe achou a foto do casamento dela, que tinha sumido havia treze anos.", "mae", ["foto"]),
  A("Ela abraçou o retrato e só falou: obrigada. E ficou olhando a casa com um ar de quem quer mais.", "mae", ["obrigada"], boom(0.4)),
  A("Quando a gente ganha o que perdeu, a gente quer o resto. Foi aí que o Tião teve medo de verdade.", P("assustado"), ["resto"]),
  A("Porque a mãe, naquela noite, falou sozinha, em voz alta: ah, se tivesse um quarto pro pai deles.", "camaCima", ["pai"], boom(0.5)),
  A("Dia dez. Acordaram sem parede. A casa era uma cidade de portas, e a cidade de verdade tinha sumido.", ["estrada", Z(1.05, 1.2)], ["sumido"], boom()),
  A("Lá fora, só uma noite sem fim. E a casa, enorme, acesa por dentro.", "telhado", ["noite"]),
  A("O Zeca sumiu de novo. Dessa vez, ninguém conseguiu chamar. A voz não ia pra lugar nenhum.", "ouvido", ["sumiu"]),
  A("A mãe correu por trás de uma porta. E o Tião nunca mais viu o fim do corredor onde ela entrou.", "porteira", ["correu"], sw),
  A("Naquela hora, ele estava sozinho no corredor das cem portas. Exatamente como queria no primeiro dia.", P("assustado"), ["sozinho"]),
  A("Era isso. A casa tinha atendido o pedido dele ao pé da letra.", "casa", ["pedido"]),
  A("Sozinho, com todo o espaço do mundo, e ninguém pra dividir.", "olhoFechado", ["ninguém"]),
  A("O Tião sentou no chão e chorou. Chorou alto, sem vergonha.", P("assustado"), ["chorou"]),
  A("E então ouviu, bem longe, a roncada do avô.", "ouvido", ["roncada"]),
  A("O avô roncava como um motor velho, e era o único som da casa que vinha de gente de verdade.", "avo", ["motor"]),
  A("O Tião seguiu o barulho. Porta por porta, de olho fechado, só ouvindo.", "tiaoPorta", ["barulho"]),
  A("Chegou numa porta no fim do corredor. Maior que as outras, com uma maçaneta de latão.", "porteira", ["latão"], boom(0.4)),
  A("O avô estava na frente dela, sentado na cadeira da cozinha, com uma vela na mão.", "avo", ["vela"]),
  A("Ele disse: eu sabia que você ia chegar. Pega um banco, filho. Eu preciso te contar o que tem aí dentro.", "mesa", ["banco"]),
  A("Quando eu tinha a sua idade, eu falei a mesma coisa. Que a casa era pequena. Que eu queria espaço.", "avo", ["idade"]),
  A("Ganhei um quarto só meu. Depois outro. Depois, a sala de costura da minha mãe.", "casa", ["costura"]),
  A("Sua avó entrou na minha vida numa dessas portas. Ela era moça da casa vizinha, que também cresceu.", "mae", ["avó"]),
  A("A gente casou, e a casa parou de crescer. Porque a gente já cabia um no outro.", "avo", ["cabia"], boom(0.4)),
  A("Mas quando ela morreu, eu voltei a falar. Baixinho. Que sentia falta dela, que precisava de um canto pra guardar as coisas dela.", "mesa", ["morreu"]),
  A("E a casa me deu esse canto. Essa porta aqui. E eu nunca tive coragem de abrir.", "porteira", ["canto"], boom(0.5)),
  A("O Tião olhou a maçaneta. Estava quente, como uma mão.", ["porteira", Z(1, 1.15)], ["quente"]),
  A("Foi essa porta que ficou aberta a vida toda. Cada cômodo novo que apareceu na nossa casa saiu de dentro dela.", "avo", ["aberta"]),
  A("Porque a casa não cresce sozinha. Ela cresce a partir do que a gente não consegue largar.", "avo", ["largar"], sw),
  A("Cada cômodo é uma saudade que a gente não deixou ir embora.", "tiaoRosto", ["saudade"]),
  A("O Tião ficou olhando pro avô. Ele nunca tinha parecido tão velho nem tão pequeno.", "avo", ["pequeno"]),
  A("Ele perguntou: então pra casa parar, alguém tem que largar o que não larga?", P("normal"), ["largar"]),
  A("O avô fez que sim. E mostrou uma chave dourada, pendurada no pescoço.", "tesoura", ["chave"]),
  A("Mas tem um preço. Quem abre a última porta fica pra trás, no cômodo que ele mesmo criou.", "avo", ["preço"], boom(0.5)),
  A("Ele não queria deixar o neto escolher. Mas o Tião já tinha esticado a mão.", "tiaoPorta", ["mão"]),
  A("O avô segurou a mão dele com força e disse: eu criei essa casa. Quem fecha sou eu.", "avo", ["fecha"], boom(0.4)),
  A("Então o Tião fez uma coisa que nunca tinha feito. Se agarrou no velho e não soltou.", "mesa", ["agarrou"]),
  A("Quarenta anos de saudade guardada naquela chave. E o neto, pendurado no pescoço do avô.", "avo", ["Quarenta"]),
  A("O avô riu e chorou ao mesmo tempo. Disse: tá bom. A gente abre junto.", "avo", ["junto"], sw),
  A("Os dois giraram a chave. A porta abriu devagar, com um rangido de dobradiça seca.", "porteira", ["giraram"], boom(0.4)),
  A("Lá dentro, uma sala pequena. Uma cadeira de balanço, um novelo de lã, óculos em cima do braço da cadeira.", "mesa", ["cadeira"]),
  A("E uma luz de fim de tarde, que não vinha de janela nenhuma.", "forro", ["luz"]),
  A("O avô entrou de joelhos e pegou o novelo. Cheirava a sabão de coco.", "avo", ["novelo"]),
  A("Ele falou com a sala, bem baixinho, como quem conversa com gente: Maria, eu aprendi a viver sem você, mas não aprendi a te largar.", "avo", ["Maria"], boom(0.4)),
  A("Eu agradeço por tudo que você deixou. Mas a casa tá comendo os nossos filhos.", "avo", ["agradeço"]),
  A("Eu preciso devolver o que é seu. E aprender a lembrar sem guardar.", "tiaoRosto", ["lembrar"]),
  A("O Tião viu a sala ficar mais clara. Depois, mais fina. Depois, mais um desenho de sala que uma sala.", ["porteira", Z(1.05, 1.2)], ["fina"]),
  A("O avô soltou o novelo. E a cadeira de balanço ficou balançando sozinha por um instante.", "olhoFechado", ["balançando"], boom(0.5)),
  A("Foi nesse instante que a casa inteira estremeceu, de ponta a ponta.", "telhado", ["estremeceu"], boom()),
  A("As portas começaram a bater, uma depois da outra, como um aplauso seco.", "ouvido", ["bater"]),
  A("O corredor foi diminuindo. Quarenta portas, vinte, dez. O chão subindo.", ["estrada", Z(1.1, 1.25)], ["diminuindo"]),
  A("O Tião saiu correndo, puxando o avô pela mão. Atrás deles, os cômodos sumiam como se nunca tivessem existido.", "tiaoCampo", ["correndo"]),
  A("Na última porta, uma fresta de lua. E dentro da fresta, a mãe e o Zeca, chamando.", "porteira", ["fresta"]),
  A("Eles se jogaram pra fora quase juntos. A casa se fechou atrás deles com um estalo grande.", "casa", ["estalo"], boom(0.5)),
  A("E quando olharam, estavam no quintal. Na casa de sempre. Dois cômodos e um fogão a lenha.", ["casa", Z(1.1, 1)], ["sempre"]),
  A("A mãe segurava o retrato do casamento. O Zeca segurava o pé do Tião, com um riso de quem acordou do sonho.", "mae", ["retrato"]),
  A("Ninguém falou nada por um bom tempo. O silêncio era tão bom que ninguém quis quebrar.", "estrada", ["silêncio"]),
  A("Quando amanheceu, o avô pegou o violão velho, que também tinha reaparecido, e tocou uma moda.", "avo", ["violão"]),
  A("A mãe cantou. O Zeca bateu palma errada. O Tião chorou outra vez, mas rindo.", "mae", ["cantou"]),
  A("Naquela noite, os quatro dormiram juntos, no mesmo quarto. Cada um com o pé do outro na cara.", "camaCima", ["juntos"]),
  A("E foi a melhor noite da vida do Tião. Porque ele não estava sozinho.", P("sorrindo"), ["melhor"]),
  A("Hoje a casa é do mesmo tamanho. E os vizinhos sabem que a regra é uma só.", "casa", ["tamanho"]),
  A("Nunca peça espaço em voz alta sem saber quem você vai deixar pra trás.", "porteira", ["peça"], boom(0.4)),
  A("A casa da gente tem o tamanho da saudade que a gente carrega. E o conforto é caber junto.", "estrada", ["saudade"]),
  A("E você? Que cômodo a sua casa já guardou sem você perceber?", P("normal"), ["cômodo"]),
  A("Comenta aqui embaixo. E segue o canal pra ver o próximo E se do Tião.", P("determinado"), ["Comenta"]),
];

const ins = (a, k, xs) => { const i = a.findIndex((x) => x.fala.startsWith(k)); if (i < 0) throw new Error("âncora " + k); a.splice(i + 1, 0, ...xs); };
ins(longo, "Falou baixinho.", [
  A("O Tião virou de lado e dormiu com a cara no travesseiro de palha, sem imaginar o que tinha acabado de fazer.", "olhoFechado", ["palha"]),
  A("Na casa dos outros também já tinha acontecido. Só que ninguém falava disso em voz alta.", "telhado", ["voz"]),
]);
ins(longo, "A mãe achou bênção", [
  A("Ela rezou, agradeceu e fez um café mais forte. Ninguém lembrou de perguntar de onde veio a porta.", "mesa", ["café"]),
  A("O Zeca bateu na parede nova pra ver se era de verdade. A parede bateu de volta. Fraquinho, mas bateu.", "ouvido", ["bateu"], boom(0.4)),
]);
ins(longo, "O Zeca correu pra lá", [
  A("Na hora do almoço, a família comeu na salinha pela primeira vez, em pratos de louça que também não eram deles.", "mesa", ["louça"]),
  A("A mãe passou o dedo na borda do prato e tirou uma lasca de alegria de dentro do peito.", "mae", ["alegria"]),
]);
ins(longo, "O avô entrou, olhou a pia", [
  A("Ele lavou o rosto no espelho redondo e ficou muito tempo olhando a própria cara.", "avo", ["espelho"]),
  A("Dizem que, quando a casa é boa demais pra ser verdade, a gente deve estranhar. O avô estranhava.", "porteira", ["estranhar"]),
]);
ins(longo, "A etiqueta do Zeca", [
  A("O Tião passou o dedo na etiqueta apagada e percebeu que ela era feita de poeira, não de tinta.", "tesoura", ["poeira"]),
  A("A poeira vinha subindo de uma fresta no chão. Uma fresta que dava pra um porão que ninguém conhecia.", "forro", ["porão"]),
]);
ins(longo, "O avô começou a dormir sentado", [
  A("O Tião passou a levar comida pro velho de manhã. Ele recusava. Dizia que já tinha comido o bastante de memória.", "mesa", ["comida"]),
  A("Foi a primeira vez que o Tião teve medo de perder o avô de um jeito que não era morrer.", P("assustado"), ["perder"], boom(0.4)),
]);
ins(longo, "Ele benzeu três vezes", [
  A("Antes de ir, ele falou baixo com a mãe: se a casa pedir mais, não responda. Casa também tem fome.", "igreja", ["fome"]),
  A("A mãe assentiu. Mas quem tem saudade escuta o que quer.", "mae", ["saudade"]),
]);
ins(longo, "Dia nove.", [
  A("O Tião perdeu a conta das horas. Dentro da casa, o dia e a noite eram a mesma coisa.", "forro", ["horas"]),
  A("Ele tentou riscar a parede com um carvão pra marcar o caminho. O carvão sumia assim que ele soltava.", "tesoura", ["carvão"]),
]);
ins(longo, "Naquela hora, ele estava sozinho", [
  A("Ele gritou o nome da mãe. Gritou o do Zeca. Gritou até a garganta secar.", P("assustado"), ["gritou"]),
  A("Só o eco respondeu. Mas era o eco de uma voz mais velha, que repetia: eu sei, eu sei.", "ouvido", ["eco"], boom(0.4)),
]);
const corpo = (n) => n.map((t) => t.fala).join(" ");

const short1 = [
  A("Na minha cidade, se você disser que a casa é pequena, ela cresce.", "casa", ["cresce"], sw),
  A("Um cômodo novo toda noite. Uma porta onde antes era parede.", "porteira", ["porta"]),
  A("Eu dormia apertado com a minha família e reclamei baixinho.", "camaCima", ["reclamei"]),
  A("Na manhã seguinte, tinha um quarto só meu, com lençol azul.", "tiaoQuarto", ["quarto"]),
  A("No segundo dia, uma sala. No terceiro, um banheiro com água quente.", "mesa", ["terceiro"]),
  A("Meu avô ficou pálido e disse: não peçam mais nada.", "avo", ["pálido"], boom(0.4)),
  A("No quinto dia, a cozinha nova tinha potes com o nome de cada morador.", "tiaoPorta", ["potes"]),
  A("No sétimo, a casa já passava da cerca e engolia o quintal.", "telhado", ["engolia"]),
  A("No oitavo, o corredor tinha oitenta portas. E o meu irmão se perdeu.", "estrada", ["oitenta"], boom(0.4)),
  A("O vídeo completo está no canal: e se a sua casa ganhasse um cômodo novo toda noite?", P("normal"), ["canal"]),
];
const short2 = [
  A("Na minha cidade, a casa não cresce por acaso. Ela cresce com o que a gente não larga.", "casa", ["larga"], sw),
  A("No sexto dia, apareceu um quarto igual ao meu. Com alguém deitado.", "camaLado", ["igual"], boom(0.4)),
  A("Um menino de costas, com o cobertor até a cabeça, respirando.", "camaCima", ["costas"]),
  A("Fechei a porta e passei a chave. No outro dia, a chave estava por dentro.", "porteira", ["chave"]),
  A("No décimo dia, a minha mãe sumiu atrás de uma porta, procurando o meu irmão.", "mae", ["sumiu"], boom(0.4)),
  A("Eu fiquei sozinho no corredor, como tinha pedido no primeiro dia.", P("assustado"), ["sozinho"]),
  A("Foi quando eu escutei o ronco do meu avô, bem longe.", "ouvido", ["ronco"]),
  A("Ele estava na frente de uma porta de latão, com uma chave dourada no pescoço.", "avo", ["chave"]),
  A("Ele me disse o que tinha dentro daquela porta. Eu só conto no vídeo completo, no canal.", "avo", ["canal"], boom(0.4)),
];
const mk = (extra) => ({ canal: "lendas", voz: "pm_alex", ...extra });
const tc = (titulo, desc) => ({ shorts_titulo: titulo + " 😨 #shorts", youtube_titulo: titulo, tiktok: titulo + "... 😨 #naminhacidade #lendas #casa #misterio", descricao: desc + "\n\nO vídeo completo está no canal: E se a sua casa GANHASSE um cômodo novo toda noite?", tags: ["na minha cidade", "casa", "histórias de terror", "mistério", "lendas do brasil", "e se"] });
const items = [
  ["lendas/2026-12-06-casa-comodo-novo-longo", mk({ titulo: "E se a sua casa GANHASSE um cômodo novo toda noite?", velocidade: 0.9, formatos: ["16x9"], pausa: 0.55, sem_elevenlabs: false, coracao: [380, 560], trechos: longo, fim: { titulo: "SUA CASA?", sub: "comenta o que você guarda" },
    thumb: { cena: "tiaoThumb", o: {}, linhas: ["CASA", "*CRESCENDO*", "TODA NOITE"], selo: "LENDAS DO BRASIL" },
    textos: { youtube_titulo: "E se a sua casa GANHASSE um cômodo novo toda noite?", descricao: "Na cidade do Tião, quem diz em voz alta que a casa é pequena acorda com um cômodo novo. Um por noite. Primeiro um quarto, depois uma sala, depois corredores sem fim. E se a sua casa ganhasse um cômodo novo toda noite? O Tião vai descobrir quem a casa está procurando.\n\nComenta: qual saudade a sua casa guarda?", tags: ["e se", "e se você", "casa", "histórias de terror", "mistério", "lendas do brasil", "na minha cidade", "suspense"] } }), { longo: "2026-12-06T20:00:00-03:00" }],
  ["lendas/2026-12-03-casa-comodo-novo-curto1", mk({ titulo: "Na minha cidade, a casa cresce quando você reclama dela", velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: short1, fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, textos: tc("Na minha cidade, a casa cresce quando você reclama dela", "Na minha cidade, a casa ganha um cômodo novo toda noite. Mas ela nunca devolve.") }), { shorts: "2026-12-03T08:00:00-03:00" }],
  ["lendas/2026-12-03-casa-comodo-novo-curto2", mk({ titulo: "Na minha cidade, tinha alguém dormindo no meu quarto", velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos: short2, fim: { titulo: "VÍDEO COMPLETO", sub: "está no canal" }, textos: tc("Na minha cidade, tinha alguém dormindo no meu quarto", "A casa que cresce cria quartos iguais ao seu. E tem gente dentro deles.") }), { shorts: "2026-12-03T14:00:00-03:00" }],
];
for (const [rel, rot, ag] of items) {
  const d = path.join(R, "fila", rel); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(rot, null, 1));
  fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify(ag));
  console.log(rel, rot.trechos.length, "trechos", rot.trechos.map((x) => x.fala).join(" ").length, "caracteres");
}
