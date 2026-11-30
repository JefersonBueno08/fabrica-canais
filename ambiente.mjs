// Onde estão o Chrome e o ffmpeg: no PC (Windows) ou no GitHub Actions (Linux). Nunca imprime chave.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const RAIZ = path.dirname(fileURLToPath(import.meta.url));
export const NA_NUVEM = process.platform !== 'win32';
export const CHROME = [
  process.env.CHROME_PATH, process.env.CHROME,
  'C:\Program Files\Google\Chrome\Application\chrome.exe',
  'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean).find(existsSync);
export const CHROME_ARGS = NA_NUVEM ? ['--hide-scrollbars', '--no-sandbox', '--disable-dev-shm-usage'] : ['--hide-scrollbars'];
