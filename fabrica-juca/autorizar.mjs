#!/usr/bin/env node
// Liga o canal "Vai Que, Juca" uma vez só: o DONO roda, entra no Google e escolhe o canal. Nunca mostra nenhuma chave.
// Usa o mesmo aplicativo do Google do canal Lendas, guarda a chave em fabrica-juca/.env.local e no cofre do GitHub (secret ENV_JUCA).
// Uso: node fabrica-juca/autorizar.mjs [caminho do .env.local do Lendas]
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, ".."), ENV = path.join(AQUI, ".env.local"), sai = (m) => { console.log("\n" + m); process.exit(1); };
const origem = [process.argv[2], path.join(RAIZ, "fabrica-terror/.env.local"), path.join(os.homedir(), "Desktop/fabrica-canais/fabrica-terror/.env.local")].find((f) => f && fs.existsSync(f));
if (!origem) sai("Não achei o arquivo de chaves do canal Lendas neste computador. Avise o Claude.");
const app = fs.readFileSync(origem, "utf8").split(/\r?\n/).filter((l) => /^\s*YT_CLIENT_(ID|SECRET)\s*=\s*\S/.test(l));
if (app.length !== 2) sai("O arquivo do Lendas não tem as duas chaves do aplicativo do Google. Avise o Claude.");
fs.writeFileSync(ENV, app.join("\n") + "\n");
console.log('\nVai abrir o login do Google. Entre na sua conta e, quando ele perguntar, escolha o canal "Vai Que, Juca".\n');
spawnSync(process.execPath, [path.join(RAIZ, "fabrica-terror/autorizar.mjs"), "youtube"], { stdio: "inherit", env: { ...process.env, FAB_CHAVES: AQUI, YT_CANAL: "UCtVO9SWhUqeIQK__onzckDQ" } });
const chaves = fs.readFileSync(ENV, "utf8");
if (!/^YT_REFRESH_TOKEN=\S/m.test(chaves)) sai("O canal não foi ligado. Rode de novo e escolha o canal Vai Que, Juca.");
const g = spawnSync("gh", ["secret", "set", "ENV_JUCA", "-R", "JefersonBueno08/fabrica-canais"], { input: chaves, encoding: "utf8" });
if (g.status !== 0) sai("O canal foi ligado, mas não consegui guardar a chave no GitHub: " + (g.stderr || g.error?.message || "").slice(0, 200));
console.log("\nTudo pronto! O canal Vai Que, Juca agora publica sozinho.");
