#!/usr/bin/env node
// Liga o Instagram das séries (uma vez só). Nunca imprime a chave.
// Uso: node autorizar-instagram.mjs <.env.local> <@usuario> <token de usuário já ESTENDIDO no depurador da Meta>
// O token da Página tirado de um token estendido não vence sozinho.
import fs from "node:fs";
const [arq, usuario, token] = process.argv.slice(2), G = "https://graph.facebook.com/v27.0";
if (!token) { console.log("Faltou o token: copie no site da Meta e rode de novo."); process.exit(1); }
const pega = async (u, t = token) => { const r = await fetch(`${G}/${u}`, { headers: { authorization: `Bearer ${t.trim()}` } }), j = await r.json(); if (!r.ok || j.error) throw new Error(j.error?.message || "HTTP " + r.status); return j; };
try {
  const p = (await pega("me/accounts?fields=name,access_token,instagram_business_account{username}&limit=100")).data.find((x) => x.instagram_business_account?.username === usuario.replace("@", ""));
  if (!p) throw new Error(`nenhuma Página ligada ao @${usuario.replace("@", "")} foi liberada: gere o token de novo marcando essa Página e esse Instagram`);
  const d = (await pega(`debug_token?input_token=${encodeURIComponent(p.access_token)}`)).data;
  if (d.expires_at) throw new Error("o token ainda vence: clique em Estender token de acesso no depurador e copie o novo");
  const falta = ["instagram_basic", "instagram_content_publish", "pages_read_engagement"].filter((s) => !d.scopes?.includes(s)); if (falta.length) throw new Error("faltou marcar: " + falta.join(", "));
  let t = fs.readFileSync(arq, "utf8");
  for (const [k, v] of [["IG_USER_ID", p.instagram_business_account.id], ["IG_TOKEN", p.access_token]]) { const re = new RegExp(`^${k}=.*$`, "m"); t = re.test(t) ? t.replace(re, `${k}=${v}`) : t.replace(/\s*$/, "") + `\n${k}=${v}\n`; }
  fs.writeFileSync(arq, t); console.log(`Instagram ligado: @${p.instagram_business_account.username} (Página ${p.name}).`);
} catch (e) { console.log("Falhou:", e.message); process.exitCode = 1; }
