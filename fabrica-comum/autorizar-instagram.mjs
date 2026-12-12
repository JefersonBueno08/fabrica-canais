#!/usr/bin/env node
// Liga o Instagram das séries (uma vez só). Nunca imprime a chave.
// Uso: node autorizar-instagram.mjs <.env.local> <@usuario> <token de usuário já ESTENDIDO no depurador da Meta>
// O token da Página tirado de um token estendido não vence sozinho.
import fs from "node:fs";
const IDS = { "grana.com.nico": "17841475799084589" };
const [arq, usuario, token] = process.argv.slice(2), G = "https://graph.facebook.com/v27.0";
if (!token) { console.log("Faltou o token: copie no site da Meta e rode de novo."); process.exit(1); }
const pega = async (u, t = token) => { const r = await fetch(`${G}/${u}`, { headers: { authorization: `Bearer ${t.trim()}` } }), j = await r.json(); if (!r.ok || j.error) throw new Error(j.error?.message || "HTTP " + r.status); return j; };
try {
  const nome = usuario.replace("@", ""), agora = Date.now() / 1000;
  const p = (await pega("me/accounts?fields=name,access_token,instagram_business_account{username}&limit=100")).data.find((x) => x.instagram_business_account?.username === nome);
  // sem Página liberada, a própria chave estendida publica direto no Instagram, mas vence em uns 60 dias
  const id = p?.instagram_business_account.id || IDS[nome], chave = p?.access_token || token.trim();
  if (!id || (await pega(`${id}?fields=username`, chave)).username !== nome) throw new Error(`a chave não enxerga o @${nome}`);
  const d = (await pega(`debug_token?input_token=${encodeURIComponent(chave)}`)).data;
  if (d.expires_at && d.expires_at - agora < 30 * 86400) throw new Error("a chave vence logo: clique em Estender token de acesso e copie a nova");
  const falta = ["instagram_basic", "instagram_content_publish", "pages_read_engagement"].filter((s) => !d.scopes?.includes(s)); if (falta.length) throw new Error("faltou marcar: " + falta.join(", "));
  let t = fs.readFileSync(arq, "utf8");
  for (const [k, v] of [["IG_USER_ID", id], ["IG_TOKEN", chave]]) { const re = new RegExp(`^${k}=.*$`, "m"); t = re.test(t) ? t.replace(re, `${k}=${v}`) : t.replace(/\s*$/, "") + `\n${k}=${v}\n`; }
  fs.writeFileSync(arq, t); console.log(`Instagram ligado: @${nome}. ` + (d.expires_at ? "Vence em " + new Date(d.expires_at * 1000).toLocaleDateString("pt-BR") : "Não vence sozinho"));
} catch (e) { console.log("Falhou:", e.message); process.exitCode = 1; }
