#!/usr/bin/env node
// Análise semanal: puxa do YouTube Analytics (últimos 7 dias, por vídeo) views, retenção média, minutos e inscritos ganhos,
// cruza com a "variante" do roteiro (via feito.json -> id do vídeo) e grava relatorio-semanal.json em cada fábrica + radar/relatorio-semanal.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FAB = { lendas: "fabrica-terror", nico: "fabrica-nico" };
const lerEnv = (f) => Object.fromEntries(fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
const dia = (d) => d.toISOString().slice(0, 10);
const fim = new Date(Date.now() - 86400e3), ini = new Date(Date.now() - 8 * 86400e3);
const md = [`# Análise semanal (${dia(ini)} a ${dia(fim)})`];
for (const canal of ["lendas", "nico"]) {
  const f = path.join(RAIZ, FAB[canal], ".env.local");
  if (!fs.existsSync(f)) continue;
  const env = lerEnv(f);
  const tk = (await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json()).access_token;
  const u = `https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${dia(ini)}&endDate=${dia(fim)}&metrics=views,estimatedMinutesWatched,averageViewPercentage,subscribersGained&dimensions=video&sort=-views&maxResults=100`;
  const r = await (await fetch(u, { headers: { authorization: `Bearer ${tk}` } })).json();
  if (r.error) {
    md.push(`\n## ${canal}\nErro da API: ${r.error.message}`);
    fs.writeFileSync(path.join(RAIZ, FAB[canal], "relatorio-semanal.json"), JSON.stringify({ erro: r.error.message, gerado: new Date().toISOString() }));
    continue;
  }
  // id do vídeo -> variante e título
  const mapa = {};
  const base = path.join(RAIZ, "fila", canal);
  if (fs.existsSync(base)) {
    for (const d of fs.readdirSync(base)) {
      const fj = path.join(base, d, "feito.json"), rj = path.join(base, d, "roteiro.json");
      if (!fs.existsSync(fj) || !fs.existsSync(rj)) continue;
      const feito = JSON.parse(fs.readFileSync(fj, "utf8")), rot = JSON.parse(fs.readFileSync(rj, "utf8"));
      for (const [k, v] of Object.entries(feito.publicado || {})) if (v.id) mapa[v.id] = { item: d, tipo: k, variante: rot.variante || null, titulo: rot.titulo };
    }
  }
  const col = (r.columnHeaders || []).map((c) => c.name);
  const videos = (r.rows || []).map((row) => {
    const o = Object.fromEntries(col.map((c, i) => [c, row[i]]));
    const m = mapa[o.video] || {};
    return { id: o.video, link: "https://youtu.be/" + o.video, views: o.views, minutos: o.estimatedMinutesWatched, retencao_pct: Math.round(o.averageViewPercentage * 10) / 10, inscritos: o.subscribersGained, item: m.item || null, tipo: m.tipo || null, titulo: m.titulo || null, variante: m.variante || null };
  });
  // média por valor de cada eixo da variante
  const eixos = {};
  for (const v of videos) for (const [eixo, val] of Object.entries(v.variante || {})) (eixos[`${eixo}=${val}`] ||= []).push(v);
  const resumo = Object.entries(eixos).map(([k, vs]) => ({
    variante: k, videos: vs.length,
    views_medias: Math.round(vs.reduce((s, x) => s + x.views, 0) / vs.length),
    retencao_media: Math.round(vs.reduce((s, x) => s + x.retencao_pct, 0) / vs.length * 10) / 10,
    inscritos: vs.reduce((s, x) => s + x.inscritos, 0),
  })).sort((a, b) => b.views_medias - a.views_medias);
  // placar de testes: vencedora = pelo menos 3 vídeos e média de views >= 1,5x a média geral; "testar" = ainda poucos vídeos (< 3)
  const mediaGeral = videos.length ? videos.reduce((s, x) => s + x.views, 0) / videos.length : 0;
  const vencedoras = resumo.filter((r) => r.videos >= 3 && r.views_medias >= 1.5 * mediaGeral).map((r) => r.variante);
  const para_testar = resumo.filter((r) => r.videos < 3).map((r) => r.variante);
  const rel = {
    canal, periodo: [dia(ini), dia(fim)], gerado: new Date().toISOString(),
    placar: { media_geral_views: Math.round(mediaGeral), vencedoras, para_testar, regra: "vencedora = 3+ vídeos e média de views >= 1,5x a média geral" },
    melhores_variantes: resumo.slice(0, 5), todas_variantes: resumo, videos: videos.slice(0, 40),
    leitura: resumo.length ? `Melhor até agora: ${resumo[0].variante} (${resumo[0].views_medias} views em média, retenção ${resumo[0].retencao_media}%).` : "Ainda sem vídeos com variante gravada: os próximos roteiros trazem o campo variante.",
  };
  fs.writeFileSync(path.join(RAIZ, FAB[canal], "relatorio-semanal.json"), JSON.stringify(rel, null, 1));
  md.push(`\n## ${canal}\n${rel.leitura}\n`, ...videos.slice(0, 10).map((v) => `- ${v.titulo || v.id}: ${v.views} views, retenção ${v.retencao_pct}%, +${v.inscritos} inscritos ${v.variante ? "· " + JSON.stringify(v.variante) : ""} ${v.link}`));
}
fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true });
fs.writeFileSync(path.join(RAIZ, "radar/relatorio-semanal.md"), md.join("\n"));
console.log(md.join("\n").slice(0, 1500));
