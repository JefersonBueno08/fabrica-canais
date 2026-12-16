#!/usr/bin/env node
// Liga a conta do canal (uma vez só) e guarda o token em .env.local. Nunca imprime o token.
//   node autorizar.mjs youtube          → abre o login do Google (app "Computador"), recebe o código sozinho em 127.0.0.1
//   node autorizar.mjs tiktok           → mostra o link de login do TikTok
//   node autorizar.mjs tiktok <codigo>  → troca o código (que aparece na página de retorno) pelo token
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { exec } from "node:child_process";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ENV = path.join(process.env.FAB_CHAVES || AQUI, ".env.local"); // FAB_CHAVES: pasta das chaves de outro canal (fabrica-juca)
const env = {};
if (fs.existsSync(ENV)) for (const l of fs.readFileSync(ENV, "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2]; }
function gravar(chave, valor) {
  let t = fs.existsSync(ENV) ? fs.readFileSync(ENV, "utf8") : "";
  const re = new RegExp(`^${chave}=.*$`, "m");
  t = re.test(t) ? t.replace(re, `${chave}=${valor}`) : t.replace(/\s*$/, "") + `\n${chave}=${valor}\n`;
  fs.writeFileSync(ENV, t);
}
const [qual, codigo] = process.argv.slice(2);

if (qual === "youtube") {
  if (!env.YT_CLIENT_ID || !env.YT_CLIENT_SECRET) { console.log("Preencha YT_CLIENT_ID e YT_CLIENT_SECRET no .env.local primeiro."); process.exit(1); }
  const PORTA = 53682, redirect = `http://127.0.0.1:${PORTA}/`;
  const url = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({
    client_id: env.YT_CLIENT_ID, redirect_uri: redirect, response_type: "code", access_type: "offline", prompt: "consent",
    scope: "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/yt-analytics.readonly",
  });
  const srv = http.createServer(async (req, res) => {
    const c = new URL(req.url, redirect).searchParams.get("code");
    if (!c) { res.end("Sem código."); return; }
    const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code: c, client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, redirect_uri: redirect, grant_type: "authorization_code" }) });
    const j = await r.json();
    if (j.refresh_token) {
      const canal = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { authorization: `Bearer ${j.access_token}` } })).json();
      const nome = canal.items?.[0]?.snippet?.title || "(canal não encontrado)";
      if (process.env.YT_CANAL && canal.items?.[0]?.id !== process.env.YT_CANAL) { res.end(`Canal errado: ${nome}. Nada foi guardado. Rode de novo e escolha o outro canal.`); console.log("Canal errado:", nome); srv.close(); return; }
      gravar("YT_REFRESH_TOKEN", j.refresh_token);
      res.end(`Pronto! Canal ligado: ${nome}. Pode fechar esta aba.`);
      console.log("YouTube ligado ao canal:", nome);
    } else { res.end("Falhou: " + (j.error_description || j.error)); console.log("Falhou:", j.error, j.error_description); }
    srv.close();
  }).listen(PORTA, "127.0.0.1", () => {
    console.log("Abrindo o login do Google. Entre com a conta DONA do canal de terror e clique em Permitir.");
    console.log(url);
    if (!process.env.NAO_ABRIR) exec(`start "" "${url}"`);
  });
} else if (qual === "tiktok") {
  if (!env.TT_CLIENT_KEY || !env.TT_CLIENT_SECRET || !env.TT_REDIRECT) { console.log("Preencha TT_CLIENT_KEY, TT_CLIENT_SECRET e TT_REDIRECT no .env.local primeiro."); process.exit(1); }
  if (!codigo) {
    const url = "https://www.tiktok.com/v2/auth/authorize/?" + new URLSearchParams({ client_key: env.TT_CLIENT_KEY, scope: "user.info.basic,video.publish,video.upload", response_type: "code", redirect_uri: env.TT_REDIRECT, state: "fabrica" });
    console.log("Abra este link logado na conta de TERROR do TikTok, clique em Autorizar e copie o código da página de retorno:\n" + url);
  } else {
    const r = await fetch("https://open.tiktokapis.com/v2/oauth/token/", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_key: env.TT_CLIENT_KEY, client_secret: env.TT_CLIENT_SECRET, code: decodeURIComponent(codigo), grant_type: "authorization_code", redirect_uri: env.TT_REDIRECT }) });
    const j = await r.json();
    if (j.refresh_token) { gravar("TT_REFRESH_TOKEN", j.refresh_token); console.log("TikTok ligado (open_id guardado)."); gravar("TT_OPEN_ID", j.open_id); }
    else console.log("Falhou:", j.error, j.error_description);
  }
} else console.log("Uso: node autorizar.mjs youtube | tiktok [codigo]");
