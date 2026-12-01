// Lendas (modo aprovação): "Nessa cidade, cada pessoa tem uma vela acesa na igreja." Texto nosso.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const c = (tipo, o) => ({ tipo, ...(o ? { o } : {}) });
const sw = { arq: "Wooshes/Deep Sub Whoosh.wav", em: 0, vol: 0.3 }, boom = (em = 0.3) => ({ arq: "Hits - impacts/Boom 2.mp3", em, vol: 0.32 });
const T = (fala, cena, o = {}) => ({ fala, cena, ...(o.d ? { destaques: o.d } : {}), ...(o.s ? { sons: o.s } : {}) });
const trechos = [
  T("Nessa cidade, cada pessoa tem uma vela acesa na igreja.", c("igreja"), { d: ["vela"], s: [sw] }),
  T("Quando a vela apaga, a pessoa dorme e nunca mais acorda.", c("camaCima"), { d: ["apaga"] }),
  T("Lá em casa, a vela do meu irmão pequeno nasceu fininha.", c("mae"), { d: ["fininha"] }),
  T("Meu pai sumia toda madrugada. Uma noite, eu o segui.", c("porteira"), { d: ["sumia"] }),
  T("Ele estava lá, de joelhos, na frente de duas velas.", c("igreja"), { s: [boom(0.4)] }),
  T("A do meu irmão tava quase no fim. A dele, enorme.", c("igreja"), { d: ["enorme"] }),
  T("Meu pai encostou a vela dele na do menino, e a cera escorreu.", c("mesa"), { d: ["cera"] }),
  T("A chama do meu irmão cresceu. A dele encolheu.", c("igreja"), { s: [boom(0.5)] }),
  T("Eu gritei: pai, para! Você vai apagar!", c("tiaoPorta", { pose: "assustado" }), { d: ["apagar"] }),
  T("Eu me ajoelhei do lado dele e encostei a minha também.", c("tiaoRosto", { pose: "determinado" })),
  T("Nessa cidade, a vela mais comprida é a de quem aprendeu a dividir. E a sua, de quem é?", c("igreja"), { d: ["dividir"], s: [boom(0.4)] }),
];
const slug = "vela-na-igreja", data = "2026-12-01", titulo = "Nessa cidade, cada pessoa tem uma vela acesa na igreja";
const out = { canal: "lendas", titulo, voz: "pm_alex", velocidade: 1.05, formatos: ["9x16"], coracao: [40, 62], trechos,
  fim: { titulo: "SUA CIDADE?", sub: "comenta a regra" },
  textos: { shorts_titulo: titulo + " 🕯️ #shorts", youtube_titulo: titulo,
    tiktok: titulo + "... 🕯️ #nessacidade #misterio #historiasdeterror",
    descricao: "Nessa cidade, cada pessoa tem uma vela acesa na igreja. Quando a vela apaga, a pessoa dorme e nunca mais acorda.\n\nSegue o canal: regras estranhas de cidades que não existem, contadas do jeito que dá arrepio.",
    tags: ["nessa cidade", "mistério", "histórias de terror", "suspense", "lendas do brasil", "regra absurda"] } };
const d = path.join(R, "fila/lendas", `${data}-${slug}`); fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(d, "roteiro.json"), JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(d, "agendar.json"), JSON.stringify({ revisao: true }));
console.log("ok", trechos.length, trechos.map(t => t.fala).join(" ").length);
