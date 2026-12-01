// Lendas "Na minha cidade" #2 a #7: 6 histórias de ~45 s (2 por dia, 02 a 04/12/2026), formatos 9x16 e 16x9.
// Premissas e textos novos (nossos). Grava motions/ e fila/lendas/<data>-<slug>/ (roteiro.json + agendar.json).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sw = { arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.3 }, boom = (em = 0.3) => ({ arq: "Hits - impacts/Boom 2.mp3", em, vol: 0.32 });
const T = (fala, cena, o = {}) => ({ fala, cena, ...(o.d ? { destaques: o.d } : {}), ...(o.s ? { sons: o.s } : {}) });
const H = [
{ data: "2026-12-02", hora: "11:00", slug: "assobio", titulo: "Na minha cidade, ninguém assobia depois das seis da tarde", tags: ["assobio", "saci"],
  trechos: [
    T("Na minha cidade, ninguém assobia depois das seis da tarde.", c("estrada"), { d: ["assobia"], s: [sw] }),
    T("Nem criança, nem velho, nem o padeiro.", c("casa")),
    T("Quem assobia, ouve outro assobio responder, bem mais perto.", c("arvore"), { d: ["responder"] }),
    T("Lá em casa, a regra era do meu avô.", c("avo")),
    T("Eu achei besteira e assobiei no quintal, de noite.", c("tiaoCampo", { pose: "normal" })),
    T("Do mato, veio a resposta. Igualzinho ao meu.", c("arvore"), { s: [boom(0.4)], d: ["resposta"] }),
    T("Assobiei de novo. Ele respondeu de novo. Mais perto.", c("porteira"), { d: ["perto"] }),
    T("Corri pra dentro e o meu avô fechou a porta sem dizer nada.", c("tiaoPorta", { pose: "assustado" })),
    T("Só depois ele contou: quem responde nunca é o dono do assobio.", c("avo"), { d: ["nunca"] }),
    T("É quem está aprendendo a chamar a gente pelo nome.", c("telhado"), { s: [boom(0.5)] }),
    T("Comenta qual regra estranha tem na sua cidade.", c("tiaoRosto", { pose: "normal" })),
  ], gancho: "ninguém assobia depois das seis" },
{ data: "2026-12-02", hora: "20:00", slug: "copo-dagua", titulo: "Na minha cidade, todo mundo deixa um copo d'água debaixo da cama", tags: ["copo d'água", "assombração"],
  trechos: [
    T("Na minha cidade, todo mundo dorme com um copo d'água debaixo da cama.", c("camaLado"), { d: ["copo"], s: [sw] }),
    T("Se de manhã o copo estiver vazio, a casa inteira fica quieta.", c("mesa"), { d: ["vazio"] }),
    T("Ninguém comenta. Só troca a água e segue o dia.", c("casa")),
    T("Lá em casa, quem enchia os copos era a minha avó.", c("avo")),
    T("Uma noite, ela estava no hospital e ninguém encheu o copo.", c("camaCima"), { d: ["ninguém"] }),
    T("Eu acordei com sede. E ouvi alguém bebendo debaixo da cama.", c("ouvido"), { s: [boom(0.5)], d: ["bebendo"] }),
    T("Devagar. Gole por gole. Depois, um suspiro de alívio.", c("camaLado"), { d: ["alívio"] }),
    T("Fiquei duas horas sem respirar.", c("olhoFechado")),
    T("Na manhã seguinte, a minha avó ligou: tinha melhorado na madrugada.", c("tiaoQuarto", { pose: "assustado" })),
    T("Quem mora debaixo da cama cuida da gente, desde que tenha água.", c("camaLado"), { d: ["água"], s: [boom(0.4)] }),
    T("E você, enche o seu copo? Conta nos comentários.", c("tiaoRosto", { pose: "normal" })),
  ], gancho: "um copo d'água debaixo da cama" },
{ data: "2026-12-03", hora: "11:00", slug: "sino-sem-padre", titulo: "Na minha cidade, o sino toca sozinho e a gente conta as badaladas", tags: ["sino", "igreja"],
  trechos: [
    T("Na minha cidade, o sino da igreja toca sozinho, sem padre.", c("igreja"), { d: ["sozinho"], s: [sw] }),
    T("Todo mundo para o que está fazendo e conta as badaladas.", c("estrada")),
    T("Três é pra dormir tranquilo. Sete é pra trancar a casa.", c("casa"), { d: ["sete"] }),
    T("Lá em casa, o meu pai sempre contava em voz alta.", c("mesa")),
    T("Uma noite, o sino tocou, e eu contei junto.", c("tiaoCampo", { pose: "normal" })),
    T("Cinco. Seis. Sete. Oito. Nove. Dez.", c("igreja"), { s: [boom(0.4)], d: ["dez"] }),
    T("Dez. Ninguém na cidade nunca tinha ouvido dez.", c("telhado")),
    T("Meu pai ficou pálido e apagou todas as luzes.", c("tiaoPorta", { pose: "assustado" })),
    T("De manhã, uma casa da rua de cima estava vazia. Sem ninguém. Com a porta aberta.", c("porteira", { vazia: true }), { d: ["vazia"] }),
    T("O sino não avisa a hora. Ele avisa quantos vão embora.", c("igreja"), { s: [boom(0.5)] }),
    T("Comenta quantas badaladas você ouviu.", c("tiaoRosto", { pose: "normal" })),
  ], gancho: "o sino toca sozinho e a gente conta" },
{ data: "2026-12-03", hora: "20:00", slug: "retrato-virado", titulo: "Na minha cidade, o retrato de quem morreu fica virado pra parede", tags: ["retrato", "luto"],
  trechos: [
    T("Na minha cidade, o retrato de quem morreu fica virado pra parede por sete dias.", c("casa"), { d: ["parede"], s: [sw] }),
    T("Quem desvira antes da hora escuta passos na sala.", c("mesa"), { d: ["passos"] }),
    T("Lá em casa, o retrato era do meu tio.", c("avo")),
    T("Na quinta noite, eu fiquei com saudade e virei o retrato.", c("tiaoQuarto", { pose: "normal" })),
    T("Ele sorria. Mas o sorriso estava um pouco diferente.", c("rostoDela"), { d: ["diferente"] }),
    T("Foi quando ouvi a cadeira da sala arrastando.", c("ouvido"), { s: [boom(0.4)] }),
    T("Passos. Devagar. Parando atrás da minha porta.", c("tiaoPorta", { pose: "assustado" }), { d: ["atrás"] }),
    T("Virei o retrato de volta, tremendo, e pedi desculpa.", c("mesa")),
    T("Os passos foram embora. E ficou o cheiro do cigarro dele.", c("casa"), { d: ["cigarro"] }),
    T("Quem vai embora precisa de sete dias pra se despedir sem ser visto.", c("porteira", { vazia: true }), { s: [boom(0.4)] }),
    T("Na sua cidade, o que fazem com os retratos? Comenta aí.", c("tiaoRosto", { pose: "normal" })),
  ], gancho: "o retrato fica virado pra parede" },
{ data: "2026-12-04", hora: "11:00", slug: "galo-meia-noite", titulo: "Na minha cidade, se o galo cantar à meia-noite, ninguém abre a porta", tags: ["galo", "meia-noite"],
  trechos: [
    T("Na minha cidade, se o galo cantar à meia-noite, ninguém abre a porta.", c("casa"), { d: ["meia-noite"], s: [sw] }),
    T("Nem pra parente, nem pra vizinho, nem pra pedir ajuda.", c("estrada")),
    T("Porque o galo não está cantando pra gente.", c("arvore"), { d: ["gente"] }),
    T("Lá em casa, a minha mãe jurava que ele canta pra chamar quem já morreu.", c("mesa")),
    T("Uma noite, o galo cantou, e bateram na porta.", c("tiaoPorta", { pose: "assustado" }), { s: [boom(0.4)] }),
    T("Era a voz do meu primo, que morava longe, pedindo pra entrar.", c("porteira"), { d: ["primo"] }),
    T("Eu quase abri. Mas a minha mãe tapou a minha boca.", c("tiaoQuarto", { pose: "assustado" })),
    T("De manhã, a ligação: meu primo tinha falecido naquela noite, a mil quilômetros.", c("casa"), { d: ["falecido"] }),
    T("Quem bate depois do galo não vem visitar. Vem se despedir.", c("estrada"), { s: [boom(0.5)] }),
    T("Você abriria a porta? Comenta.", c("tiaoRosto", { pose: "normal" })),
  ], gancho: "o galo canta à meia-noite" },
{ data: "2026-12-04", hora: "20:00", slug: "nome-na-noite", titulo: "Na minha cidade, ninguém responde quando chamam o nome de noite", tags: ["nome", "noite"],
  trechos: [
    T("Na minha cidade, ninguém responde quando chamam o nome de noite.", c("estrada"), { d: ["responde"], s: [sw] }),
    T("Se for gente de verdade, chama de novo. E vem com lanterna.", c("casa")),
    T("Se for outra coisa, chama uma vez só.", c("arvore"), { d: ["uma vez"] }),
    T("Lá em casa, o meu avô ensinou isso desde pequeno.", c("avo")),
    T("Uma noite, eu estava na varanda e ouvi: Tião.", c("tiaoCampo", { pose: "normal" }), { d: ["Tião"], s: [boom(0.3)] }),
    T("Era a voz da minha mãe. Mas ela estava dormindo.", c("mae"), { d: ["dormindo"] }),
    T("Eu quase respondi. A boca já estava aberta.", c("tiaoRosto", { pose: "assustado" })),
    T("Então o meu avô apareceu e respondeu por mim: ele não está.", c("avo"), { d: ["não está"] }),
    T("A voz riu. E nunca mais chamou.", c("porteira"), { s: [boom(0.5)] }),
    T("Quem responde dá o endereço. Comenta se você já respondeu.", c("tiaoRosto", { pose: "normal" })),
  ], gancho: "ninguém responde quando chamam de noite" },
];
for (const h of H) {
  const fim = { titulo: "SUA CIDADE?", sub: "comenta a regra" };
  const out = { canal: "lendas", titulo: h.titulo, voz: "pm_alex", velocidade: 1.05, formatos: ["9x16", "16x9"], coracao: [40, 62], trechos: h.trechos, fim,
    textos: { shorts_titulo: `${h.titulo} 😨 #shorts`, youtube_titulo: h.titulo,
      tiktok: `${h.titulo}... 😨 #naminhacidade #lendas #folclore`,
      descricao: `${h.titulo}.\n\nSegue o canal: histórias do interior do Brasil, contadas do jeito que dá medo.`,
      tags: ["na minha cidade", "histórias de terror", "lendas brasileiras", "folclore", ...h.tags, "lendas do brasil"] } };
  const [hh, mm] = h.hora.split(":").map(Number);
  const longoHora = `${String(hh)}:${String((mm + 20) % 60).padStart(2, "0")}`;
  const ag = { shorts: `${h.data}T${h.hora}:00-03:00`, longo: `${h.data}T${longoHora}:00-03:00` };
  const nome = `${h.data}-${h.slug}`;
  for (const dir of [path.join(R, "motions", "lendas-" + nome), path.join(R, "fila", "lendas", nome)]) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "roteiro.json"), JSON.stringify(out, null, 1));
  }
  fs.writeFileSync(path.join(R, "fila", "lendas", nome, "agendar.json"), JSON.stringify(ag));
  console.log(nome, h.trechos.map((t) => t.fala).join(" ").length, "caracteres");
}
