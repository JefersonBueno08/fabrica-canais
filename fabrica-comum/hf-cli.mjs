// Chama o CLI do HyperFrames pelo npm (no Linux não existe a skill instalada). Uso igual ao plugin-cli.mjs.
import { spawnSync } from "node:child_process";
const r = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx", ["-y", "hyperframes@latest", ...process.argv.slice(2)], { stdio: "inherit", shell: process.platform === "win32" });
process.exit(r.status ?? 1);
