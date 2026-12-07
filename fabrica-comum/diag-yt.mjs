#!/usr/bin/env node
// Diagnóstico das autorizações do YouTube dos dois canais: só diz se o token ainda renova e, se não, o motivo. Nunca imprime chaves.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const saida = { quando: new Date().toISOString(), canais: {} };
for (const [canal, fab] of [["lendas", "fabrica-terror"], ["nico", "fabrica-nico"]]) {
  const f = path.join(RAIZ, fab, ".env.local");
  if (!fs.existsSync(f)) { saida.canais[canal] = { ok: false, erro: "sem .env.local" }; continue; }
  const env = Object.fromEntries(fs.readFileSync(f, "utf8").split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, "")]));
  try {
    const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID || "", client_secret: env.YT_CLIENT_SECRET || "", refresh_token: env.YT_REFRESH_TOKEN || "", grant_type: "refresh_token" }), signal: AbortSignal.timeout(20000) });
    const j = await r.json();
    saida.canais[canal] = j.access_token ? { ok: true } : { ok: false, http: r.status, erro: j.error, descricao: j.error_description };
  } catch (e) { saida.canais[canal] = { ok: false, erro: String(e.message).slice(0, 150) }; }
}
fs.mkdirSync(path.join(RAIZ, "radar"), { recursive: true });
fs.writeFileSync(path.join(RAIZ, "radar/diag-yt.json"), JSON.stringify(saida, null, 1));
console.log(JSON.stringify(saida));
