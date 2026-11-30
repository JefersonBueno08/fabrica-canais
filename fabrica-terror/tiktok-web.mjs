#!/usr/bin/env node
// Posta no TikTok pelo TikTok Studio (navegador automático com perfil próprio, logado uma vez só).
//   node tiktok-web.mjs login                         → abre o Chrome no login por QR code; espera entrar e fecha
//   node tiktok-web.mjs postar <video.mp4> <legenda>  → sobe o vídeo, escreve a legenda, marca "conteúdo de IA" e publica
//   node tiktok-web.mjs status                        → diz se o perfil está logado
// O perfil fica em fabrica-nico/.perfil-tiktok (cookies do TikTok; não apague nem compartilhe).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { CHROME } from "../ambiente.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PERFIL = path.join(AQUI, ".perfil-tiktok");
const SHOTS = path.join(AQUI, "tiktok-prints");
const [modo, video, ...resto] = process.argv.slice(2);
const legenda = resto.join(" ");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function abrir(visivel) {
  return puppeteer.launch({
    executablePath: CHROME, userDataDir: PERFIL, headless: false, defaultViewport: null,
    args: ["--window-size=1280,900", ...(visivel ? [] : ["--window-position=-2400,0", "--start-minimized"]), "--disable-blink-features=AutomationControlled", "--lang=pt-BR"],
    ignoreDefaultArgs: ["--enable-automation"],
  });
}
async function logado(p) {
  const c = await p.cookies("https://www.tiktok.com");
  return c.some((k) => k.name === "sessionid" && k.value);
}
async function print(p, nome) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, `${Date.now()}-${nome}.png`) }).catch(() => {}); }

if (modo === "login") {
  const b = await abrir(true);
  const p = (await b.pages())[0] || (await b.newPage());
  await p.goto("https://www.tiktok.com/login/qrcode", { waitUntil: "domcontentloaded" });
  console.log("Escaneie o QR code com o app do TikTok (Perfil → ☰ → Escanear). Esperando até 15 minutos...");
  // confere em todas as abas (o TikTok pode trocar de página depois do QR); aba fechada não derruba
  const entrou = async () => { for (const pg of await b.pages().catch(() => [])) { try { if (await logado(pg)) return true; } catch {} } return false; };
  let ok = false;
  for (let i = 0; i < 450 && !(ok = await entrou()); i++) {
    await espera(2000);
    if (!(await b.pages().catch(() => [])).length) { const n = await b.newPage(); await n.goto("https://www.tiktok.com/login/qrcode").catch(() => {}); }
  }
  console.log(ok ? "LOGADO: perfil do TikTok salvo." : "Não entrou a tempo. Rode de novo.");
  await espera(3000); await b.close().catch(() => {}); process.exit(ok ? 0 : 1);
}

// login mostrando o QR numa página local (http://localhost:5190) pra escanear pelo navegador do app
if (modo === "login-qr") {
  // tela do navegador automático espelhada em http://localhost:5190: o dono escaneia o QR e, se o TikTok
  // pedir verificação, ele mesmo clica e digita pela página (cliques e teclas vão pro navegador automático)
  const http = await import("node:http");
  const b = await abrir(false);
  const p = await b.newPage(); for (const x of await b.pages()) if (x !== p) await x.close().catch(() => {});
  await p.setViewport({ width: 1100, height: 820 });
  await p.goto("https://www.tiktok.com/login/qrcode", { waitUntil: "domcontentloaded" });
  let png = null, ok = false;
  const corpo = (q) => new Promise((res) => { let d = ""; q.on("data", (c) => (d += c)); q.on("end", () => res(d)); });
  const srv = http.createServer(async (q, r) => {
    const u = new URL(q.url, "http://x");
    if (u.pathname === "/ok") { r.writeHead(200); return r.end(ok ? "1" : "0"); }
    if (u.pathname === "/tela.png" && png) { r.writeHead(200, { "content-type": "image/png", "cache-control": "no-store" }); return r.end(png); }
    if (u.pathname === "/clique") { await p.mouse.click(+u.searchParams.get("x"), +u.searchParams.get("y")).catch(() => {}); r.writeHead(200); return r.end("ok"); }
    if (u.pathname === "/digita") { const t = await corpo(q); await p.keyboard.type(t, { delay: 60 }).catch(() => {}); r.writeHead(200); return r.end("ok"); }
    if (u.pathname === "/tecla") { await p.keyboard.press(u.searchParams.get("k") || "Enter").catch(() => {}); r.writeHead(200); return r.end("ok"); }
    r.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    r.end(`<!doctype html><meta charset=utf-8><title>Login TikTok do Lendas</title><body style="margin:0;background:#111;color:#eee;font:16px system-ui;text-align:center;padding:12px">
<h3 style="margin:6px">${ok ? "✅ Logado! Pode fechar." : "1) Escaneie o QR com o app (conta Lendas do Brasil) · 2) Se o TikTok pedir verificação, clique e digite aqui"}</h3>
${ok ? "" : `<img id=q src="/tela.png" style="width:1100px;max-width:100%;cursor:pointer;border:1px solid #444">
<div style="margin:10px"><input id=t placeholder="digite aqui (código etc.)" style="font-size:18px;padding:8px;width:260px"> <button onclick="enviar()" style="font-size:18px;padding:8px 14px">Enviar texto</button> <button onclick="fetch('/tecla?k=Enter')" style="font-size:18px;padding:8px 14px">Enter</button> <button onclick="fetch('/tecla?k=Backspace')" style="font-size:18px;padding:8px 14px">Apagar</button></div>`}
<script>const i=document.getElementById("q");
if(i)i.onclick=(e)=>{const r=i.getBoundingClientRect();fetch("/clique?x="+Math.round((e.clientX-r.left)*1100/r.width)+"&y="+Math.round((e.clientY-r.top)*820/r.height));};
function enviar(){const t=document.getElementById("t");fetch("/digita",{method:"POST",body:t.value});t.value="";}
setInterval(()=>{if(i)i.src="/tela.png?"+Date.now();fetch("/ok").then(r=>r.text()).then(t=>{if(t==="1")location.reload()})},1500)</script>`);
  }).listen(5190, "127.0.0.1");
  console.log("tela em http://localhost:5190 (esperando até 20 min)");
  for (let i = 0; i < 800; i++) {
    try { if (await logado(p)) { ok = true; break; } } catch {}
    try { png = await p.screenshot(); } catch {}
    await espera(1500);
  }
  console.log(ok ? "LOGADO: perfil do TikTok salvo." : "Não entrou a tempo.");
  await espera(6000); srv.close(); await b.close().catch(() => {}); process.exit(ok ? 0 : 1);
}

if (modo === "status") {
  const b = await abrir(false); const p = (await b.pages())[0] || (await b.newPage());
  await p.goto("https://www.tiktok.com/", { waitUntil: "domcontentloaded" }).catch(() => {});
  const ok = await logado(p); console.log(ok ? "logado" : "deslogado"); await b.close(); process.exit(ok ? 0 : 1);
}

if (modo === "postar") {
  if (!video || !fs.existsSync(video)) { console.log("ERRO: vídeo não encontrado"); process.exit(1); }
  const b = await abrir(false);
  const p = (await b.pages())[0] || (await b.newPage());
  try {
    await p.goto("https://www.tiktok.com/tiktokstudio/upload?from=webapp", { waitUntil: "domcontentloaded", timeout: 90000 });
    if (!(await logado(p))) throw new Error("perfil deslogado: rode `node tiktok-web.mjs login`");
    const input = await p.waitForSelector('input[type="file"]', { timeout: 60000 });
    await input.uploadFile(path.resolve(video));
    // espera o editor de legenda aparecer
    await p.waitForSelector(".public-DraftEditor-content", { timeout: 180000 });
    await espera(6000);
    // fecha avisos que aparecem por cima (verificação automática, dicas "Entendi")
    for (let i = 0; i < 3; i++) {
      await p.evaluate(() => {
        for (const d of document.querySelectorAll('[role="dialog"]')) { const bt = [...d.querySelectorAll("button")].find((x) => /^(Cancelar|Entendi|Agora não|Not now|Cancel)$/i.test(x.innerText.trim())); if (bt) bt.click(); }
        const ok = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Entendi"); if (ok) ok.click();
      });
      await espera(800);
    }
    const editor = await p.$(".public-DraftEditor-content");
    await editor.click();
    await espera(400);
    await p.keyboard.down("Control"); await p.keyboard.press("KeyA"); await p.keyboard.up("Control");
    await p.keyboard.press("Backspace");
    // digita a legenda; hashtags precisam de espaço depois pra virar tag
    for (const parte of legenda.split(/(\s+)/)) { await p.keyboard.type(parte, { delay: 15 }); if (parte.startsWith("#")) { await espera(900); await p.keyboard.press("Escape").catch(() => {}); } }
    await espera(1500);
    // espera o upload terminar (o botão Publicar fica habilitado)
    let pronto = false;
    for (let i = 0; i < 180 && !pronto; i++) {
      pronto = await p.evaluate(() => {
        const bt = document.querySelector('[data-e2e="post_video_button"]') || [...document.querySelectorAll("button")].find((x) => /^(Publicar|Postar|Post)$/i.test(x.innerText.trim()));
        return !!bt && !bt.disabled && bt.getAttribute("aria-disabled") !== "true" && !document.body.innerText.match(/Carregando|Uploading|Enviando\s+\d+%/);
      });
      if (!pronto) await espera(2000);
    }
    if (!pronto) throw new Error("o upload não terminou a tempo");
    // confere a legenda: se não entrou, aborta (nunca publica com o nome do arquivo)
    const leg = await p.evaluate(() => document.querySelector(".public-DraftEditor-content")?.innerText || "");
    if (!leg.includes(legenda.split(" ")[0])) throw new Error("a legenda não entrou: " + leg.slice(0, 60));
    // quem pode ver: Todos
    const vis = await p.evaluate(() => document.querySelector('[data-e2e="video_visibility_container"]')?.innerText || "");
    if (!/Todos|Everyone/i.test(vis)) throw new Error("privacidade não está em Todos: " + vis.slice(0, 60));
    // marca "conteúdo gerado por IA" (exigência do TikTok pra vídeo com voz de IA)
    await p.evaluate(() => {
      const box = document.querySelector('[data-e2e="aigc_container"]');
      const sw = box?.querySelector('[role="switch"], input[type="checkbox"]');
      if (sw && sw.getAttribute("aria-checked") !== "true" && !sw.checked) sw.click();
    }).catch(() => {});
    await espera(1500);
    await p.evaluate(() => { for (const d of document.querySelectorAll('[role="dialog"]')) { const bt = [...d.querySelectorAll("button")].find((x) => /^(Ativar|Turn on|Confirmar)$/i.test(x.innerText.trim())); if (bt) bt.click(); } }).catch(() => {});
    // AGENDAR (TT_AGENDAR=ISO): "Quando publicar → Programar", escolhe dia e hora (Brasília); o TikTok publica sozinho
    if (process.env.TT_AGENDAR) {
      const alvo = new Date(new Date(process.env.TT_AGENDAR).toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
      const dia = alvo.getDate(), mes = alvo.getMonth(), hh = String(alvo.getHours()).padStart(2, "0"), mm = String(alvo.getMinutes()).padStart(2, "0");
      const radio = await p.$('[data-e2e="schedule_container"] input[value="schedule"]');
      if (!radio) throw new Error("não achei a opção Programar");
      await (await radio.evaluateHandle((e) => e.closest("label") || e)).asElement().click();
      await espera(2000);
      await p.evaluate(() => { for (const d of document.querySelectorAll('[role="dialog"]')) { const bt = [...d.querySelectorAll("button")].find((x) => /^(Permitir|Allow)$/i.test(x.innerText.trim())); if (bt) bt.click(); } });
      await espera(1500);
      const gatilhos = await p.$$('[data-e2e="schedule_container"] .Picker__trigger');
      if (gatilhos.length < 2) throw new Error("não achei data/hora do agendamento");
      await gatilhos[0].click(); await espera(1200);
      const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
      for (let i = 0; i < 3; i++) {
        // mês mostrado no calendário (palavra sozinha, ex.: "Novembro")
        const titulo = await p.evaluate(() => { const t = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && e.offsetParent && /^(Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro)$/i.test((e.innerText || "").trim())); return t ? t.innerText.trim() : ""; }).catch(() => "");
        if (titulo.toLowerCase() === meses[mes]) break;
        // seta "›" do calendário (clique de verdade com o mouse; nunca no nome do mês, que abre os anos)
        const seta = await p.evaluateHandle(() => [...document.querySelectorAll("*")].filter((e) => e.offsetParent && e.children.length <= 1 && /^[›>]$/.test((e.innerText || "").trim())).pop() || null);
        const el = seta.asElement();
        if (!el) break;
        const bx = await el.boundingBox(); if (bx) await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2);
        await espera(900);
      }
      const clicouDia = await p.evaluate((dia) => {
        const cands = [...document.querySelectorAll("span, div, button, td")].filter((e) => e.children.length === 0 && e.innerText.trim() === String(dia) && e.offsetParent);
        const el = cands.find((e) => !/disabled/i.test(String(e.className) + String(e.parentElement?.className))) || cands[cands.length - 1];
        if (el) { el.click(); return true; } return false;
      }, dia);
      if (!clicouDia) throw new Error("não achei o dia " + dia + " no calendário");
      await espera(1000);
      await gatilhos[1].click(); await espera(1200);
      // a hora é uma "roda": rola o item até o meio e clica de verdade com o mouse
      const escolhe = async (rotulo) => {
        const el = await p.$(`[aria-label="${rotulo}"]`); if (!el) return false;
        await el.evaluate((e) => e.scrollIntoView({ block: "center" })); await espera(500);
        const bx = await el.boundingBox(); if (!bx) return false;
        await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await espera(700); return true;
      };
      const okH = (await escolhe(`Hours ${hh}`)) && (await escolhe(`Minutes ${mm}`));
      if (!okH) throw new Error(`não achei a hora ${hh}:${mm} (minuto tem que ser múltiplo de 5)`);
      await espera(800); await p.keyboard.press("Escape").catch(() => {}); await espera(800);
      const mostrado = await p.evaluate(() => [...document.querySelectorAll('[data-e2e="schedule_container"] .Picker__value')].map((e) => e.innerText).join(" "));
      if (!mostrado.includes(`${hh}:${mm}`) || !mostrado.includes(String(dia))) throw new Error("agendamento não ficou certo: " + mostrado);
      console.log("agendado para", mostrado);
    }
    await print(p, "antes-de-publicar");
    await p.evaluate(() => {
      const bt = document.querySelector('[data-e2e="post_video_button"]') || [...document.querySelectorAll("button")].find((x) => /^(Publicar|Postar|Post|Programar|Agendar|Schedule)$/i.test(x.innerText.trim()));
      bt.click();
    });
    // às vezes aparece um aviso "Publicar agora?" / verificação de conteúdo: confirma
    await espera(4000);
    await p.evaluate(() => { const bt = [...document.querySelectorAll("button")].find((x) => /^(Publicar agora|Post now|Publicar)$/i.test(x.innerText.trim())); if (bt) bt.click(); }).catch(() => {});
    // sucesso = vai pra lista de conteúdos ou mostra "publicado"
    let ok = false;
    for (let i = 0; i < 60 && !ok; i++) {
      ok = await p.evaluate(() => /tiktokstudio\/content/.test(location.href) || /(programad|agendad|scheduled|Seu vídeo foi publicado|Your video has been (uploaded|published)|publicado com sucesso|Gerenciar suas publicações)/i.test(document.body.innerText));
      if (!ok) await espera(2000);
    }
    await print(p, ok ? "publicado" : "sem-confirmacao");
    console.log(ok ? "PUBLICADO no TikTok" : "ERRO: não confirmou a publicação (veja tiktok-prints)");
    await b.close(); process.exit(ok ? 0 : 1);
  } catch (e) {
    await print(p, "erro");
    console.log("ERRO:", e.message);
    await b.close(); process.exit(1);
  }
}
// métricas: seguidores/curtidas do perfil + views/curtidas/comentários de cada publicação (TikTok Studio)
if (modo === "metricas") {
  const b = await abrir(false); await espera(3000); const p = await b.newPage(); for (const x of await b.pages()) if (x !== p) await x.close().catch(() => {});
  try {
    await p.goto("https://www.tiktok.com/tiktokstudio/content", { waitUntil: "domcontentloaded", timeout: 90000 });
    await espera(9000);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => window.scrollBy(0, 2000)); await espera(1500); }
    const videos = await p.evaluate(() => {
      const num = (t) => { t = (t || "").trim().replace(/\./g, "").replace(",", "."); const m = t.match(/([\d.]+)\s*(mil|k|mi|m)?/i); if (!m) return 0; let n = parseFloat(m[1]); if (/mil|k/i.test(m[2] || "")) n *= 1e3; if (/^(mi|m)$/i.test(m[2] || "")) n *= 1e6; return Math.round(n); };
      const linhas = [...document.querySelectorAll('[data-tt="components_PostTable_Container"] > div, tr, [class*="PostItem"], [class*="post-item"]')];
      const res = [];
      for (const l of linhas) {
        const t = l.innerText.split("\n").map((s) => s.trim()).filter(Boolean);
        if (t.length < 4) continue;
        const idx = t.findIndex((s) => /^(Todos|Somente|Amigos|Everyone|Only|Friends)/i.test(s));
        if (idx < 0) continue;
        const nums = t.slice(idx + 1).filter((s) => /^[\d.,]+\s*(mil|k|mi|m)?$/i.test(s)).map(num);
        const tit = t.find((s) => s.length > 12 && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(s) && !/^(Todos|Somente|Amigos|Fixar|Editar)/i.test(s)) || t[0];
        res.push({ titulo: tit, data: t.find((s) => /\d{4}|\d{1,2} de \w+/.test(s)) || "", privacidade: t[idx], views: nums[0] ?? 0, likes: nums[1] ?? 0, comentarios: nums[2] ?? 0 });
      }
      return res.filter((v, i, a) => a.findIndex((x) => x.titulo === v.titulo && x.data === v.data) === i);
    });
    await p.goto("https://www.tiktok.com/@" + (process.env.TT_ARROBA || "motiva.tudo"), { waitUntil: "domcontentloaded" }).catch(() => {});
    await espera(6000);
    const perfil = await p.evaluate(() => {
      const g = (k) => document.querySelector(`[data-e2e="${k}"]`)?.innerText || "";
      const num = (t) => { t = (t || "").replace(/\./g, "").replace(",", "."); const m = t.match(/([\d.]+)\s*(K|M|mil|mi)?/i); if (!m) return null; let n = parseFloat(m[1]); if (/k|mil/i.test(m[2] || "")) n *= 1e3; if (/m|mi/i.test(m[2] || "")) n *= 1e6; return Math.round(n); };
      return { seguidores: num(g("followers-count")), seguindo: num(g("following-count")), curtidas: num(g("likes-count")), nome: g("user-subtitle") || g("user-title") };
    });
    console.log(JSON.stringify({ ...perfil, videos, coletado: new Date().toISOString() }));
  } catch (e) { console.log(JSON.stringify({ erro: e.message })); }
  await b.close(); process.exit(0);
}

// apaga UMA publicação cujo título começa com <texto> (usado pra corrigir post de teste errado)
if (modo === "apagar") {
  const texto = [video, ...resto].join(" ");
  const b = await abrir(false); const p = (await b.pages())[0] || (await b.newPage());
  await p.goto("https://www.tiktok.com/tiktokstudio/content", { waitUntil: "domcontentloaded" });
  await espera(8000);
  const achou = await p.evaluate((t) => {
    const linha = [...document.querySelectorAll("div")].filter((d) => d.innerText?.startsWith(t) && d.innerText.length < 400).pop();
    let r = linha; for (let i = 0; i < 8 && r && !r.querySelectorAll("button").length; i++) r = r.parentElement;
    const bts = r ? [...r.querySelectorAll("button")] : []; const mais = bts[bts.length - 1];
    if (mais) { mais.click(); return true; } return false;
  }, texto);
  if (!achou) { console.log("não achei a publicação"); await b.close(); process.exit(1); }
  await espera(1500);
  // clique de mouse de verdade no item "Excluir" do menu e depois no botão de confirmar
  const clicaTexto = async (re, escopo) => {
    const h = await p.evaluateHandle((src, esc) => {
      const r = new RegExp(src, "i");
      const base = esc ? [...document.querySelectorAll(esc)] : [document];
      const els = base.flatMap((b) => [...b.querySelectorAll("*")]).filter((x) => r.test((x.innerText || "").trim()) && x.children.length <= 2);
      return els.pop() || null;
    }, re.source, escopo || null);
    const el = h.asElement(); if (!el) return false;
    const bx = await el.boundingBox(); if (!bx) return false;
    await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); return true;
  };
  await clicaTexto(/^(Excluir|Delete)$/);
  await espera(1500);
  await clicaTexto(/^(Excluir|Delete)$/, '[role="dialog"]');
  await espera(4000);
  await print(p, "apagar");
  console.log("pedido de exclusão enviado"); await b.close(); process.exit(0);
}
console.log("Uso: node tiktok-web.mjs login | status | postar <video> <legenda> | apagar <início do título>");
