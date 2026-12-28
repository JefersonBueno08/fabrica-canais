// Testes, chance e diário do painel: junta o que cada vídeo tentou (fila/) com o que o YouTube mediu. Nada é inventado: sem vídeos suficientes, diz que falta.
// Teste: node funil.mjs --teste
import assert from "node:assert";
import { fileURLToPath } from "node:url";
const DIA = 864e5, MIN = 5, ESTOURO = 2;   // um grupo só vale com 5 vídeos; "estourar" = 2x o vídeo do meio do canal
const mediana = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null), r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
export function formato(rot, longo) {
  if (rot.serie === "juca") return longo ? "História longa" : "Corte em pé";
  if (longo) return rot.maratona ? "Maratona" : "Deitado antigo";
  if (rot.serie === "leo") return "O Novo Léo"; if (rot.modelo === "cidade") return "Nessa cidade"; if (rot.pov) return rot.votacao ? "Terror A ou B" : "Terror em primeira pessoa"; if (rot.modelo === "suspense") return "Suspense";
  if (["pensao", "padaria"].includes(rot.serie)) return rot.avulso ? "História solta" : "Novela com votação";
  return "Formato antigo";
}
const GRUPO = { abertura: (d) => d.abertura, formato: (d) => d.formato, hora: (d) => d.hora, votacao: (d) => (["Novela com votação", "O Novo Léo", "Terror A ou B"].includes(d.formato) ? "Pede voto A ou B" : "Pergunta simples"), era: (d) => (d.formato === "Formato antigo" ? "Formato antigo" : "Série nova") };
const VALOR = { views: (v) => v.views, retencao: (v) => v.retencao_pct, comentarios: (v) => (v.views >= 100 ? 1000 * v.comentarios / v.views : null) };
const velho = (d, agora) => agora - new Date(d.quando) >= 2 * DIA;   // antes de 2 dias as views ainda estão subindo

// teste de tendência da semana: cada vídeo com "tendencia" no roteiro contra o vídeo do meio do canal, do mesmo tipo (em pé com em pé, deitado com deitado)
export function tendencias(dias, videos, semanas = [], agora = Date.now()) {
  const por = new Map(videos.map((v) => [v.id, v])), todos = dias.filter((d) => d.id && por.has(d.id) && velho(d, agora)).map((d) => ({ ...d, v: por.get(d.id) }));
  const normal = { true: mediana(todos.filter((d) => d.longo && !d.tendencia).map((d) => d.v.views)), false: mediana(todos.filter((d) => !d.longo && !d.tendencia).map((d) => d.v.views)) };
  return semanas.map((s) => ({ ...s, nichos: s.nichos.map((t) => {
    const deste = dias.filter((d) => d.tendencia === t.id && new Date(d.quando) >= new Date(s.inicio + "T00:00-03:00")), m = todos.filter((d) => deste.some((x) => x.id === d.id)), x = m.map((d) => d.v.views / Math.max(20, normal[!!d.longo] || 0)), vezes = r1(mediana(x));
    return { ...t, criados: deste.length, medidos: m.length, views: m.reduce((a, d) => a + d.v.views, 0), vezes, veredito: m.length < 2 ? "medindo" : vezes >= 1.3 ? "manter" : vezes < .8 ? "trocar" : "mais uma semana", videos: deste.map((d) => ({ titulo: d.titulo, quando: d.quando, id: d.id, views: por.get(d.id)?.views ?? null, longo: !!d.longo })) };
  }) }));
}
// dias: vídeos da fila { quando, hora, longo, formato, abertura, id }; videos: os públicos do YouTube
export function funil(dias, videos, testes = [], mudancas = [], agora = Date.now()) {
  const por = new Map(videos.map((v) => [v.id, v])), todos = dias.filter((d) => d.id && por.has(d.id)).map((d) => ({ ...d, v: por.get(d.id) }));
  const curtos = todos.filter((d) => !d.longo), maduros = curtos.filter((d) => velho(d, agora)), normal = mediana(maduros.map((d) => d.v.views));
  const bateu = (d) => d.v.views >= ESTOURO * Math.max(1, normal), base = (maduros.filter(bateu).length + 1) / (maduros.length + 10);
  // chance de um vídeo novo passar do dobro do normal: quantas vezes isso já aconteceu com a mesma abertura, formato e hora, puxado para a média do canal quando há poucos casos
  const chance = (d) => {
    if (d.longo || maduros.length < 10) return null;
    const p = ["abertura", "formato", "hora"].filter((k) => GRUPO[k](d)).map((k) => { const g = maduros.filter((m) => GRUPO[k](m) === GRUPO[k](d)), b = g.filter(bateu).length; return { k, nome: GRUPO[k](d), videos: g.length, bateram: b, p: (b + 5 * base) / (g.length + 5) }; });
    return p.length ? { pct: Math.round(100 * media(p.map((x) => x.p))), base: Math.round(100 * base), motivos: p.map(({ p: _, ...x }) => x) } : null;
  };
  const saida = testes.map((t) => {
    const noTeste = (d) => new Date(d.quando) >= new Date(t.inicio + "T00:00-03:00") && !d.longo && GRUPO[t.por](d) && !(t.fora || []).includes(GRUPO[t.por](d));
    const nomes = new Set(dias.filter(noTeste).map(GRUPO[t.por])), grupos = [...nomes].map((nome) => {
      const g = todos.filter((d) => noTeste(d) && GRUPO[t.por](d) === nome && velho(d, agora)).map((d) => VALOR[t.medida](d.v)).filter((x) => x != null);
      return { nome, medidos: g.length, criados: dias.filter((d) => noTeste(d) && GRUPO[t.por](d) === nome).length, valor: r1(mediana(g)) };
    }).sort((a, b) => (b.valor ?? -1) - (a.valor ?? -1) || b.criados - a.criados);
    const prontos = grupos.filter((g) => g.medidos >= MIN), [a, b] = prontos, falta = grupos.map((g) => Math.max(0, MIN - g.medidos)).concat(MIN, MIN).sort((x, y) => x - y).slice(0, 2).reduce((x, y) => x + y);   // o que falta para os 2 grupos mais adiantados
    const situacao = prontos.length < 2 ? "coletando" : a.valor >= 1.2 * b.valor ? "tem vencedor" : "empate";
    return { id: t.id, nome: t.nome, pergunta: t.pergunta, inicio: t.inicio, medida: t.medida, grupos, situacao, ...(situacao === "tem vencedor" ? { vencedor: a.nome } : {}), falta, minimo: MIN };
  });
  // diário: o que saiu em cada dia e como foi
  const brt = (q) => new Date(q).toLocaleDateString("sv", { timeZone: "America/Sao_Paulo" }), diario = {};
  for (const d of todos) { const x = diario[brt(d.quando)] ??= { videos: 0, aberturas: new Set(), formatos: new Set(), l: [] }; x.videos++; x.formatos.add(d.formato); if (d.abertura) x.aberturas.add(d.abertura); if (!d.longo) x.l.push(d); }
  const lista = Object.entries(diario).sort(([a], [b]) => b.localeCompare(a)).slice(0, 30).map(([dia, x]) => { const top = x.l.sort((a, b) => b.v.views - a.v.views)[0]; return { dia, videos: x.videos, formatos: [...x.formatos], aberturas: [...x.aberturas], views: x.l.reduce((s, d) => s + d.v.views, 0), meio: mediana(x.l.map((d) => d.v.views)), melhor: top ? { titulo: top.v.titulo, id: top.id, views: top.v.views } : null, fechado: x.l.every((d) => velho(d, agora)) }; });
  // antes e depois de cada mudança: vídeo do meio dos 7 dias de cada lado (precisa de 4 vídeos maduros em cada um)
  const mud = mudancas.map((m) => { const t = +new Date(m.data + "T00:00-03:00"), lado = (a, b) => maduros.filter((d) => +new Date(d.quando) >= a && +new Date(d.quando) < b).map((d) => d.v.views), x = lado(t - 7 * DIA, t), y = lado(t, t + 7 * DIA); return { ...m, ...(x.length >= 4 && y.length >= 4 ? { antes: Math.round(mediana(x)), depois: Math.round(mediana(y)) } : {}) }; });
  const rec = [...todos].sort((a, b) => b.v.views - a.v.views)[0];
  return { normal: normal == null ? null : Math.round(normal), maduros: maduros.length, bateram: maduros.filter(bateu).length, estouro: ESTOURO, recorde: rec ? { titulo: rec.v.titulo, views: rec.v.views, id: rec.id } : null, testes: saida, diario: lista, mudancas: mud, chance };
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--teste")) {
  const agora = Date.parse("2026-12-20T12:00:00-03:00"), d = (i, views, abertura, hora = "08:00") => [{ id: "v" + i, quando: new Date(agora - (3 + i % 3) * DIA).toISOString(), hora, longo: false, formato: "História solta", abertura }, { id: "v" + i, titulo: "t" + i, views, comentarios: 1, retencao_pct: 50 }];
  const l = [...Array(6)].map((_, i) => d(i, 3000, "grito")).concat([...Array(8)].map((_, i) => d(10 + i, 1000, "numero"))), T = [{ id: "a", nome: "A", por: "abertura", medida: "views", inicio: "2026-12-01" }];
  const f = funil(l.map((x) => x[0]), l.map((x) => x[1]), T, [{ data: "2026-12-16", o_que: "x" }], agora);
  assert.equal(f.normal, 1000); assert.equal(f.bateram, 6); assert.equal(f.testes[0].situacao, "tem vencedor"); assert.equal(f.testes[0].vencedor, "grito");
  const c = (a) => f.chance({ abertura: a, formato: "História solta", hora: "08:00" }).pct; assert.ok(c("grito") > c("numero")); assert.equal(f.chance({ longo: true }), null);
  assert.ok(f.mudancas[0].antes && f.mudancas[0].depois); assert.equal(f.diario.length, 3);
  const g = funil([l[0][0]], [l[0][1]], T, [], agora); assert.equal(g.testes[0].situacao, "coletando"); assert.equal(g.testes[0].falta, 9); assert.equal(g.chance({ hora: "08:00" }), null);
  const q = (id, views, tendencia, dias = 3) => [{ id, quando: new Date(agora - dias * DIA).toISOString(), longo: false, tendencia }, { id, views }], w = [q("n1", 100), q("n2", 100), q("n3", 100), q("t1", 300, "a"), q("t2", 500, "a"), q("u1", 10, "b"), q("u2", 20, "b"), q("c1", 9e3, "c", 0)];
  const te = tendencias(w.map((x) => x[0]), w.map((x) => x[1]), [{ inicio: "2026-12-10", nichos: [{ id: "a" }, { id: "b" }, { id: "c" }] }], agora)[0].nichos; assert.deepEqual(te.map((t) => t.veredito), ["manter", "trocar", "medindo"]); assert.equal(te[0].vezes, 4); assert.equal(te[2].criados, 1);
  assert.equal(funil([], [], T, [], agora).normal, null); console.log("funil ok");
}
