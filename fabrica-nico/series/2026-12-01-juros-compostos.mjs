// Série do dia 01/12/2026: "Juros compostos" (5 curtos com ângulos diferentes + vídeo completo 16:9).
// Gera motions/NN-nico-2026-12-01-cX/roteiro.json. Contas conferidas com node (valores ilustrativos):
//  c1: R$100/mês a 0,8% a.m. → 10a 20.022 | 20a 72.113 | 30a 207.641 (depositado 36.000); juros do mês 360 ≈ 1.647
//  c2: R$200/mês a 0,8% → Nico 25→60 (420m) 685.172 (dep 84.000) | Lucas 35→60 (300m) 247.960 (dep 60.000); Lucas precisaria R$553/mês
//  c3: R$1.000 a 1% a.m. → juros 10,00 / 10,10 / 10,20; 10 anos: 3.300 composto x 2.200 simples
//  c4: rotativo 14% a.m. em R$1.000 → 3m 1.482 | 6m 2.195 | 12m 4.818
//  c5: 0,8% a.m. dobra em ~87 meses (~7 anos); R$50/mês 20a 36.057 (dep 12.000) | 30a 103.821
//  longo extra: 0,5% x 0,8% em 30a (100.452 x 207.641); Nico guarda só 10 anos (24.000) e deixa render até 60: 437.212
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../motions");
const N = (x, o = {}) => ({ el: "nico", x, luz: true, ...o });
const L = (x, o = {}) => ({ el: "lucas", x, luz: true, ...o });
const sfx = { cash: "Diversos/Cash.wav", coin: "Diversos/Coins/Coins_3.mp3", neg: "Ui/Negative (2).wav", neg2: "Ui/Negative (4).wav", pop: "Ui/Pop-up (1).wav", pop3: "Ui/Pop-up (3).wav", sw: "Wooshes/Fast Swoosh 3.wav", sw7: "Wooshes/Fast Swoosh 7.wav", shine: "Ui/Magic Shine.wav", count: "Ui/Counting.wav" };
const s = (k, em = 0.1, vol) => ({ arq: sfx[k], em, ...(vol ? { vol } : {}) });
const tags = ["educação financeira", "juros compostos", "como fazer o dinheiro render", "investir pouco", "dinheiro", "grana com nico"];
const desc = (t) => `${t}\n\nSérie "Juros compostos com o Nico": 5 vídeos hoje + o vídeo completo às 21h.\nValores ilustrativos. Não é recomendação de investimento.\n\nSegue o canal: todo dia uma dica de dinheiro sem enrolação.`;

const eps = {
  c1: { titulo: "Ep. 1: Cem reais que viram duzentos mil", trechos: [
    { fala: "Cem reais por mês. Em trinta anos, mais de duzentos mil.", cena: { texto: { pre: "R$ 100 por mês", grande: "R$ 207 MIL", cor: "ouro", it: "em 30 anos" }, palco: [N(540, { pose: "surpreso" })] }, sons: [s("cash", 0.5)] },
    { fala: "Parece mentira. Então o Nico fez a conta.", cena: { texto: { pre: "Parece mentira.", grande: "FEZ A CONTA" }, palco: [N(540, { pose: "pensa" })] }, sons: [s("pop")] },
    { fala: "Em trinta anos, ele coloca do bolso trinta e seis mil reais.", cena: { texto: { pre: "Do bolso dele", conta: { de: 0, ate: 36000, prefixo: "R$ ", dur: 1 }, cor: "branco" }, palco: [{ el: "barra", x: 540, y: 520, rotulo: "DO BOLSO", valor: "R$ 36 mil", ate: 0.17 }] }, sons: [s("count", 0.2)] },
    { fala: "Só que esse dinheiro rende. Digamos zero vírgula oito por cento ao mês.", cena: { texto: { pre: "Rendendo", grande: "0,8%", cor: "ouro", it: "ao mês (ilustrativo)" }, palco: [N(330, { pose: "aponta" }), { el: "pote", x: 790, de: 0.1, ate: 0.3, ouro: true, rotulo: "RENDENDO" }] }, sons: [s("coin", 0.5)] },
    { fala: "Em dez anos: vinte mil. Em vinte anos: setenta e dois mil.", cena: { texto: { pre: "10 anos: 20 mil · 20 anos:", grande: "72 MIL", cor: "ouro" }, palco: [{ el: "grafico", x: 540, valores: [20, 72, 207], rotulos: ["10 ANOS", "20 ANOS", "30 ANOS"], altura: 430, largura: 150 }] }, sons: [s("pop", 0.3), s("pop3", 1.4)] },
    { fala: "E em trinta anos: duzentos e sete mil reais.", cena: { texto: { pre: "Em 30 anos", conta: { de: 72000, ate: 207641, prefixo: "R$ ", dur: 1.3 }, cor: "ouro" }, palco: [N(330, { pose: "comemora" }), { el: "pote", x: 790, de: 0.3, ate: 1, ouro: true, rotulo: "30 ANOS" }] }, sons: [s("cash", 0.4), s("shine", 1.5)] },
    { fala: "Mais de cento e setenta mil disso são só juros. Juros em cima de juros.", cena: { texto: { pre: "Só de juros:", grande: "R$ 171 MIL", cor: "ouro", it: "juros em cima de juros" }, palco: [{ el: "escada", x: 540, n: 5, destaque: 4 }] }, sons: [s("coin", 0.4)] },
    { fala: "O segredo não é o valor. É o tempo.", cena: { texto: { pre: "O segredo não é o valor.", grande: "É O TEMPO", cor: "ouro" }, palco: [{ el: "icone", forma: "relogio", x: 540, y: 560 }] }, sons: [s("sw")] },
    { fala: "No próximo vídeo: o erro que custou quatrocentos mil pro Lucas. Segue o Nico.", cena: { texto: { pre: "No próximo:", grande: "O ERRO DO LUCAS", cor: "verm" }, palco: [N(540, { pose: "aponta" })] }, sons: [s("pop3", 0.5)] },
  ], textos: { shorts_titulo: "R$ 100 por mês que viram R$ 207 mil 🤯 Juros compostos #shorts", youtube_titulo: "R$ 100 por mês em 30 anos: a conta dos juros compostos", tiktok: "R$ 100 por mês viram R$ 207 mil? Fiz a conta 🤯 #dinheiro #juroscompostos #educacaofinanceira", descricao: desc("R$ 100 por mês, 0,8% ao mês, 30 anos: R$ 207 mil, sendo R$ 171 mil só de juros.") } },

  c2: { titulo: "Ep. 2: O erro que custou 400 mil", trechos: [
    { fala: "O Nico e o Lucas guardaram o mesmo valor. Um terminou com quatrocentos mil a mais.", cena: { texto: { pre: "Mesmo valor,", grande: "+ R$ 400 MIL", cor: "ouro", it: "pra um deles" }, palco: [N(330, { pose: "feliz" }), L(750, { pose: "pensa" })] }, sons: [s("pop")] },
    { fala: "Os dois guardam duzentos reais por mês, rendendo igual.", cena: { texto: { pre: "Os dois guardam", grande: "R$ 200/MÊS", cor: "ouro" }, palco: [N(330), L(750)] }, sons: [s("coin", 0.4)] },
    { fala: "A única diferença: o Nico começou aos vinte e cinco. O Lucas, aos trinta e cinco.", cena: { texto: { pre: "A diferença:", grande: "25 x 35 ANOS", it: "quando começou" }, palco: [N(330, { pose: "aponta" }), L(750, { pose: "cruzado" })] }, sons: [s("sw")] },
    { fala: "Aos sessenta, o Lucas tem duzentos e quarenta e oito mil.", cena: { texto: { pre: "Lucas aos 60", conta: { de: 0, ate: 247960, prefixo: "R$ ", dur: 1.1 }, cor: "branco" }, palco: [L(330, { pose: "feliz" }), { el: "pote", x: 790, de: 0, ate: 0.36, rotulo: "LUCAS" }] }, sons: [s("count", 0.2)] },
    { fala: "E o Nico? Seiscentos e oitenta e cinco mil.", cena: { texto: { pre: "Nico aos 60", conta: { de: 0, ate: 685172, prefixo: "R$ ", dur: 1.3 }, cor: "ouro" }, palco: [N(330, { pose: "comemora" }), { el: "pote", x: 790, de: 0, ate: 1, ouro: true, rotulo: "NICO" }] }, sons: [s("cash", 0.5), s("shine", 1.5)] },
    { fala: "Do bolso, o Nico pôs só vinte e quatro mil a mais.", cena: { texto: { pre: "Do bolso, só", grande: "+ R$ 24 MIL", it: "84 mil x 60 mil" }, palco: [{ el: "barra", x: 540, y: 470, rotulo: "NICO", valor: "R$ 84 mil", ate: 0.6, cor: "ouro" }, { el: "barra", x: 540, y: 640, rotulo: "LUCAS", valor: "R$ 60 mil", ate: 0.43 }] } },
    { fala: "Pra empatar, o Lucas teria que guardar quinhentos e cinquenta e três por mês. Quase o triplo.", cena: { texto: { pre: "Pra empatar:", grande: "R$ 553/MÊS", cor: "verm", it: "quase o triplo" }, palco: [L(540, { pose: "triste" })] }, sons: [s("neg", 0.6)] },
    { fala: "O erro não foi guardar pouco. Foi esperar.", cena: { texto: { pre: "O erro não foi guardar pouco.", grande: "FOI ESPERAR", cor: "verm" }, palco: [{ el: "icone", forma: "relogio", x: 540, y: 560 }] }, sons: [s("neg2", 0.3)] },
    { fala: "No próximo vídeo: como os juros compostos funcionam, em três passos. Segue o Nico.", cena: { texto: { pre: "No próximo:", grande: "COMO FUNCIONA", cor: "ouro", it: "em 3 passos" }, palco: [N(540, { pose: "aponta" })] }, sons: [s("pop3", 0.5)] },
  ], textos: { shorts_titulo: "Mesmo valor, R$ 400 mil de diferença 😳 Juros compostos #shorts", youtube_titulo: "Começar aos 25 ou aos 35? A diferença de R$ 400 mil", tiktok: "Mesmo valor guardado, R$ 400 mil de diferença. O motivo? 😳 #dinheiro #juroscompostos #educacaofinanceira", descricao: desc("Nico começou aos 25, Lucas aos 35. Mesmo R$ 200 por mês. Aos 60: R$ 685 mil x R$ 248 mil.") } },

  c3: { titulo: "Ep. 3: Juros compostos em 3 passos", trechos: [
    { fala: "Juros compostos em três passos. Sem fórmula.", cena: { texto: { pre: "Juros compostos", grande: "3 PASSOS", cor: "ouro", it: "sem fórmula" }, palco: [N(540, { pose: "aponta" })] }, sons: [s("pop")] },
    { fala: "Passo um. O Nico tem mil reais rendendo um por cento ao mês. No primeiro mês, ganha dez reais.", cena: { texto: { pre: "Passo 1 · mês 1", grande: "+ R$ 10", cor: "ouro", it: "1% de R$ 1.000" }, palco: [N(330), { el: "pote", x: 790, de: 0.3, ate: 0.32, ouro: true, rotulo: "R$ 1.010" }] }, sons: [s("coin", 0.8)] },
    { fala: "Passo dois. No segundo mês, o um por cento é sobre mil e dez. Ganha dez e dez.", cena: { texto: { pre: "Passo 2 · mês 2", grande: "+ R$ 10,10", cor: "ouro", it: "1% de R$ 1.010" }, palco: [{ el: "escada", x: 540, n: 3, destaque: 1 }] }, sons: [s("coin", 0.8)] },
    { fala: "Passo três. O juro do mês passado também rende. Cada mês, um pouquinho mais.", cena: { texto: { pre: "Passo 3:", grande: "JURO RENDE JURO", cor: "ouro" }, palco: [{ el: "escada", x: 540, n: 5, destaque: 4 }] }, sons: [s("shine", 0.6)] },
    { fala: "Num ano, quase nem dá pra ver. Mil cento e vinte e sete contra mil cento e vinte.", cena: { texto: { pre: "Em 1 ano", grande: "QUASE IGUAL", it: "R$ 1.127 x R$ 1.120" }, palco: [N(540, { pose: "pensa" })] } },
    { fala: "Mas em dez anos: três mil e trezentos com juros compostos. Dois mil e duzentos com juros simples.", cena: { texto: { pre: "Em 10 anos", conta: { de: 1000, ate: 3300, prefixo: "R$ ", dur: 1.2 }, cor: "ouro", it: "contra R$ 2.200 no simples" }, palco: [{ el: "grafico", x: 540, valores: [2200, 3300], rotulos: ["SIMPLES", "COMPOSTO"], altura: 430, largura: 150 }] }, sons: [s("count", 0.2), s("cash", 1.4)] },
    { fala: "É por isso que no começo parece que não acontece nada. A mágica aparece depois.", cena: { texto: { pre: "No começo, nada.", grande: "DEPOIS, MÁGICA", cor: "ouro" }, palco: [N(540, { pose: "feliz" })] } },
    { fala: "Mas cuidado: essa mesma conta pode trabalhar contra você.", cena: { texto: { pre: "Cuidado:", grande: "CONTRA VOCÊ", cor: "verm" }, palco: [N(540, { pose: "cruzado" })] }, sons: [s("neg", 0.4)] },
    { fala: "No próximo vídeo: o lado ruim dos juros compostos. Segue o Nico.", cena: { texto: { pre: "No próximo:", grande: "O LADO RUIM", cor: "verm" }, palco: [N(540, { pose: "aponta" })] }, sons: [s("pop3", 0.5)] },
  ], textos: { shorts_titulo: "Juros compostos em 3 passos, sem fórmula 💡 #shorts", youtube_titulo: "Juros compostos explicados em 3 passos (sem fórmula)", tiktok: "Juros compostos em 3 passos, sem fórmula 💡 #dinheiro #juroscompostos #educacaofinanceira", descricao: desc("R$ 1.000 a 1% ao mês: R$ 10, depois R$ 10,10... Em 10 anos, R$ 3.300 contra R$ 2.200 no juro simples.") } },

  c4: { titulo: "Ep. 4: O lado ruim dos juros compostos", trechos: [
    { fala: "Mil reais que viram quase cinco mil. Só que desta vez é dívida.", cena: { texto: { pre: "R$ 1.000 viram", grande: "R$ 4.818", cor: "verm", it: "de dívida" }, palco: [L(540, { pose: "triste" })] }, sons: [s("neg2", 0.4)] },
    { fala: "O Lucas não pagou a fatura inteira do cartão. Ficaram mil reais pra trás.", cena: { texto: { pre: "Fatura não paga", grande: "R$ 1.000", cor: "verm", it: "ficou pra trás" }, palco: [L(330, { pose: "pensa" }), { el: "cartao", x: 790, y: 380, w: 340, h: 160, rotulo: "FATURA", valor: "R$ 1.000", cor: "verm", tam: 54, giro: -4, entra: 0.6 }] }, sons: [s("pop", 0.6)] },
    { fala: "No rotativo, os juros podem passar de catorze por cento ao mês.", cena: { texto: { pre: "No rotativo", grande: "14% AO MÊS", cor: "verm", it: "valor ilustrativo" }, palco: [{ el: "icone", forma: "cartao", x: 540, y: 560, cor: "verm" }] }, sons: [s("neg", 0.5)] },
    { fala: "Em três meses, a dívida já é de mil quatrocentos e oitenta e dois.", cena: { texto: { pre: "Em 3 meses", conta: { de: 1000, ate: 1482, prefixo: "R$ ", dur: 1 }, cor: "verm" }, palco: [{ el: "barra", x: 540, y: 520, rotulo: "DÍVIDA", valor: "R$ 1.482", ate: 0.3, cor: "verm" }] }, sons: [s("count", 0.2)] },
    { fala: "Em seis meses, dois mil cento e noventa e cinco.", cena: { texto: { pre: "Em 6 meses", conta: { de: 1482, ate: 2195, prefixo: "R$ ", dur: 1 }, cor: "verm" }, palco: [{ el: "barra", x: 540, y: 520, rotulo: "DÍVIDA", valor: "R$ 2.195", ate: 0.46, cor: "verm" }] }, sons: [s("count", 0.2)] },
    { fala: "Em um ano: quatro mil oitocentos e dezoito. Quase cinco vezes.", cena: { texto: { pre: "Em 1 ano", conta: { de: 2195, ate: 4818, prefixo: "R$ ", dur: 1.2 }, cor: "verm", it: "quase 5 vezes" }, palco: [L(330, { pose: "triste" }), { el: "grafico", x: 760, valores: [1000, 1482, 2195, 4818], rotulos: ["HOJE", "3M", "6M", "12M"], altura: 400 }] }, sons: [s("neg2", 1.3)] },
    { fala: "Juros compostos são a mesma força. Ou trabalham pra você, ou contra você.", cena: { texto: { pre: "A mesma força:", grande: "PRA OU CONTRA", it: "você escolhe o lado" }, palco: [N(330, { pose: "aponta" }), L(750, { pose: "triste" })] }, sons: [s("sw")] },
    { fala: "Por isso a primeira regra é: pagar a fatura inteira, sempre que der.", cena: { texto: { pre: "Primeira regra:", grande: "FATURA INTEIRA", cor: "ouro" }, palco: [N(540, { pose: "cruzado" })] }, sons: [s("shine", 0.4)] },
    { fala: "No próximo vídeo: o mito que impede você de começar. Segue o Nico.", cena: { texto: { pre: "No próximo:", grande: "O MITO", cor: "ouro", it: "que te impede de começar" }, palco: [N(540, { pose: "aponta" })] }, sons: [s("pop3", 0.5)] },
  ], textos: { shorts_titulo: "R$ 1.000 que viram R$ 4.818 de dívida 😱 #shorts", youtube_titulo: "O lado ruim dos juros compostos: o rotativo do cartão", tiktok: "R$ 1.000 no rotativo viram quase R$ 5 mil em 1 ano 😱 #dinheiro #cartaodecredito #educacaofinanceira", descricao: desc("Rotativo a 14% ao mês (ilustrativo): R$ 1.000 viram R$ 4.818 em 12 meses.") } },

  c5: { titulo: "Ep. 5: O mito do muito dinheiro", trechos: [
    { fala: "Precisa de muito dinheiro pra começar? Esse é o maior mito.", cena: { texto: { pre: "Precisa de muito?", grande: "MITO", cor: "verm" }, palco: [N(330, { pose: "cruzado" }), { el: "xis", x: 790, y: 520 }] }, sons: [s("neg", 0.6)] },
    { fala: "O Lucas dizia: quando eu ganhar mais, eu começo.", cena: { texto: { pre: "O Lucas dizia:", grande: "DEPOIS EU VEJO" }, palco: [L(540, { pose: "pensa" })] } },
    { fala: "O Nico começou com cinquenta reais por mês.", cena: { texto: { pre: "O Nico começou com", grande: "R$ 50/MÊS", cor: "ouro" }, palco: [N(330, { pose: "aponta" }), { el: "pote", x: 790, de: 0, ate: 0.1, ouro: true, rotulo: "R$ 50" }] }, sons: [s("coin", 0.4)] },
    { fala: "Em vinte anos, rendendo zero vírgula oito ao mês: trinta e seis mil. Ele pôs doze.", cena: { texto: { pre: "Em 20 anos", conta: { de: 0, ate: 36057, prefixo: "R$ ", dur: 1.2 }, cor: "ouro", it: "do bolso: R$ 12 mil" }, palco: [{ el: "grafico", x: 540, valores: [12, 36], rotulos: ["DO BOLSO", "NO FIM"], altura: 430, largura: 150 }] }, sons: [s("count", 0.2), s("cash", 1.4)] },
    { fala: "Em trinta anos: mais de cem mil. Com cinquenta reais por mês.", cena: { texto: { pre: "Em 30 anos", conta: { de: 36057, ate: 103821, prefixo: "R$ ", dur: 1.2 }, cor: "ouro" }, palco: [N(330, { pose: "comemora" }), { el: "pote", x: 790, de: 0.3, ate: 1, ouro: true, rotulo: "30 ANOS" }] }, sons: [s("shine", 1.2)] },
    { fala: "Nessa taxa, o dinheiro dobra mais ou menos a cada sete anos.", cena: { texto: { pre: "Nessa taxa, dobra em", grande: "~7 ANOS", cor: "ouro" }, palco: [{ el: "escada", x: 540, n: 4, destaque: 3 }] }, sons: [s("pop", 0.4)] },
    { fala: "O valor pequeno você aumenta depois. O tempo perdido não volta.", cena: { texto: { pre: "O valor você aumenta.", grande: "O TEMPO NÃO", cor: "verm", it: "volta" }, palco: [{ el: "icone", forma: "relogio", x: 540, y: 560 }] }, sons: [s("sw")] },
    { fala: "O vídeo completo sobre juros compostos sai hoje às nove da noite. Segue o Nico pra não perder.", cena: { texto: { pre: "Vídeo completo", grande: "HOJE, 21H", cor: "ouro", it: "segue o Nico" }, palco: [N(540, { pose: "aponta" })] }, sons: [s("pop3", 0.5)] },
  ], textos: { shorts_titulo: "R$ 50 por mês: o mito do 'precisa de muito' 💸 #shorts", youtube_titulo: "Dá pra começar com R$ 50? O mito dos juros compostos", tiktok: "Começar com R$ 50 por mês vale a pena? Fiz a conta 💸 #dinheiro #juroscompostos #educacaofinanceira", descricao: desc("R$ 50 por mês a 0,8% ao mês: R$ 36 mil em 20 anos e mais de R$ 100 mil em 30.") } },
};

// vídeo completo 16:9: gancho → 5 capítulos (episódios + explicações extras) → resumo
const extra = {
  c1: [
    { fala: "Repara numa coisa: no último mês desses trinta anos, só os juros rendem mil seiscentos e quarenta e sete reais.", cena: { texto: { pre: "No último mês", grande: "R$ 1.647", cor: "ouro", it: "só de juros" }, palco: [N(540, { pose: "surpreso" })] }, sons: [s("cash", 0.8)] },
    { fala: "É dezesseis vezes o que o Nico coloca por mês. O dinheiro passa a trabalhar mais que ele.", cena: { texto: { pre: "16 vezes os R$ 100", grande: "TRABALHA SOZINHO", cor: "ouro" }, palco: [{ el: "escada", x: 540, n: 5, destaque: 4 }] } },
  ],
  c2: [
    { fala: "E tem uma conta ainda mais curiosa. Se o Nico guardar só dos vinte e cinco aos trinta e cinco, e depois parar de depositar…", cena: { texto: { pre: "E se o Nico", grande: "PARAR AOS 35?", cor: "ouro" }, palco: [N(540, { pose: "pensa" })] }, sons: [s("sw")] },
    { fala: "Só vinte e quatro mil do bolso, deixando render até os sessenta, viram quatrocentos e trinta e sete mil.", cena: { texto: { pre: "R$ 24 mil do bolso viram", conta: { de: 24000, ate: 437212, prefixo: "R$ ", dur: 1.4 }, cor: "ouro" }, palco: [N(330, { pose: "comemora" }), { el: "pote", x: 790, de: 0.1, ate: 0.9, ouro: true, rotulo: "SÓ RENDENDO" }] }, sons: [s("count", 0.3), s("shine", 1.8)] },
    { fala: "Mais que o Lucas, que depositou por vinte e cinco anos. Valores ilustrativos, mas a lógica é essa: começar cedo pesa muito.", cena: { texto: { pre: "Mais que o Lucas", grande: "COMEÇAR CEDO", cor: "ouro", it: "pesa muito" }, palco: [N(330), L(750, { pose: "surpreso" })] } },
  ],
  c3: [
    { fala: "Três coisas mexem nessa conta: quanto você coloca, a taxa, e o tempo.", cena: { texto: { pre: "3 coisas mexem:", grande: "VALOR, TAXA, TEMPO", cor: "ouro" }, palco: [{ el: "icone", forma: "moeda", x: 300, y: 560 }, { el: "icone", forma: "seta", x: 540, y: 560, entra: 0.4 }, { el: "icone", forma: "relogio", x: 780, y: 560, entra: 0.8 }] }, sons: [s("pop", 0.3), s("pop3", 0.9)] },
    { fala: "A taxa também pesa. Cem por mês, em trinta anos: a zero vírgula cinco, dá cem mil. A zero vírgula oito, duzentos e sete mil.", cena: { texto: { pre: "Mesma coisa, taxas diferentes", grande: "100 MIL x 207 MIL", cor: "ouro", it: "0,5% x 0,8% ao mês" }, palco: [{ el: "grafico", x: 540, valores: [100, 207], rotulos: ["0,5%", "0,8%"], altura: 430, largura: 150 }] }, sons: [s("count", 0.3)] },
    { fala: "Mas lembra: taxa maior costuma vir com mais risco. E a inflação come uma parte do que aparece na tela.", cena: { texto: { pre: "Lembra:", grande: "TAXA x RISCO", cor: "verm", it: "e a inflação come uma parte" }, palco: [N(540, { pose: "cruzado" })] }, sons: [s("neg", 0.5)] },
  ],
  c4: [
    { fala: "Em um ano, isso dá mais de trezentos e oitenta por cento. Nenhum rendimento normal chega perto disso.", cena: { texto: { pre: "Em 1 ano,", grande: "+ 382%", cor: "verm", it: "nenhum rendimento chega perto" }, palco: [L(540, { pose: "triste" })] }, sons: [s("neg2", 0.5)] },
    { fala: "Então, antes de guardar pra render, a ordem é: sair do rotativo e das dívidas caras primeiro.", cena: { texto: { pre: "A ordem certa:", grande: "DÍVIDA CARA 1º", cor: "ouro", it: "depois guardar pra render" }, palco: [{ el: "escada", x: 540, n: 3, destaque: 0 }] }, sons: [s("shine", 0.4)] },
  ],
  c5: [
    { fala: "O que mais ajuda: guardar no dia que o salário cai, de forma automática, e aumentar o valor quando o salário subir.", cena: { texto: { pre: "O que ajuda:", grande: "AUTOMÁTICO", cor: "ouro", it: "e aumenta quando o salário subir" }, palco: [N(330, { pose: "aponta" }), { el: "icone", forma: "carteira", x: 790, y: 520 }] }, sons: [s("pop", 0.4)] },
  ],
};
const nomesCap = ["A CONTA", "O ERRO", "COMO FUNCIONA", "O LADO RUIM", "O MITO"];
const falasCap = ["Capítulo um. A conta que assusta.", "Capítulo dois. O erro de esperar.", "Capítulo três. Como funciona, sem fórmula.", "Capítulo quatro. O lado ruim.", "Capítulo cinco. O mito do muito dinheiro."];
const longo = { titulo: "Juros compostos com o Nico (completo)", formatos: ["16x9"], pausa: 0.4, trechos: [
  { fala: "Cem reais por mês podem virar duzentos mil. E mil reais de dívida podem virar quase cinco mil. Os dois são a mesma força: juros compostos. Hoje o Nico explica tudo, do jeito simples.", cena: { texto: { pre: "O dinheiro que trabalha", grande: "JUROS COMPOSTOS", cor: "ouro", it: "enquanto você dorme" }, palco: [N(540, { pose: "feliz" })] }, sons: [s("pop")] },
  ...["c1", "c2", "c3", "c4", "c5"].flatMap((k, i) => [
    { fala: falasCap[i], cena: { texto: { pre: `Capítulo ${i + 1}`, grande: nomesCap[i], cor: "ouro" }, palco: [] }, sons: [s("sw7")] },
    ...eps[k].trechos.slice(k === "c1" ? 1 : 0, -1),
    ...extra[k],
  ]),
  { fala: "Resumindo: juros compostos são juro rendendo juro. A favor, o tempo é o seu maior aliado. Contra, no rotativo, eles crescem rápido demais.", cena: { texto: { pre: "Resumindo:", grande: "JURO RENDE JURO", cor: "ouro", it: "a favor ou contra" }, palco: [N(330, { pose: "aponta" }), L(750, { pose: "pensa" })] }, sons: [s("shine", 0.5)] },
  { fala: "Então: sai das dívidas caras, começa com o que der, e deixa o tempo trabalhar. Comenta qual conta mais te surpreendeu, e segue o Nico. Amanhã tem mais.", cena: { texto: { pre: "Começa com o que der", grande: "SEGUE O NICO", cor: "ouro", it: "amanhã tem mais" }, palco: [N(540, { pose: "comemora" })] }, sons: [s("pop3", 0.5)] },
], thumb: { selo: "JUROS COMPOSTOS", linhas: ["R$ 100/MÊS", "*VIRAM*", "*R$ 207 MIL*"], palco: [N(420, { pose: "surpreso" }), { el: "pote", x: 820, de: 1, ate: 1, ouro: true }] },
textos: { youtube_titulo: "Juros compostos explicados: o dinheiro que trabalha enquanto você dorme", descricao: "Tudo sobre juros compostos com o Nico: a conta dos R$ 100 por mês, o erro de começar tarde, como funciona sem fórmula, o lado ruim no rotativo do cartão e o mito de precisar de muito dinheiro.\n\n0:00 Começo\n\nValores ilustrativos. Não é recomendação de investimento.\nSegue o canal: todo dia uma dica de dinheiro sem enrolação.", tags } };

const pastas = { c1: "27-nico-2026-12-01-c1", c2: "28-nico-2026-12-01-c2", c3: "29-nico-2026-12-01-c3", c4: "35-nico-2026-12-01-c4", c5: "36-nico-2026-12-01-c5", longo: "37-nico-2026-12-01-longo" };
for (const [k, p] of Object.entries(pastas)) {
  const e = k === "longo" ? longo : eps[k];
  const out = { canal: "nico", voz: "pm_santa", velocidade: 1.05, formatos: e.formatos || ["9x16"], aviso: true, ...e, textos: { tags, ...e.textos } };
  fs.mkdirSync(path.join(M, p), { recursive: true });
  fs.writeFileSync(path.join(M, p, "roteiro.json"), JSON.stringify(out, null, 1));
  console.log("ok", p, out.trechos.length, "trechos", out.trechos.map((t) => t.fala).join(" ").split(/\s+/).length, "palavras");
}
