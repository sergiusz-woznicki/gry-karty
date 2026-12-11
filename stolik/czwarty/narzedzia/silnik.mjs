// Silniki z gry (licytacja, rozgrywka) dla Node: { licyt, gra } jak w src/tutor.js. Za pierwszym razem sam instaluje i buduje, co trzeba.
import { execSync } from 'node:child_process'; import { existsSync } from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
import * as B from '../src/bot.js'; import { loadDds, Dds } from '../vendor/bridge-dds/dist/api.js';
const cwd = fileURLToPath(new URL('..', import.meta.url)), plik = cwd + 'test/tmp/licytacja.mjs', sh = k => execSync(k, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
if (!existsSync(plik)) { if (!existsSync(cwd + 'node_modules/esbuild')) { console.error('Pierwsze uruchomienie: npm ci...'); sh('npm ci --no-audit --no-fund'); } sh('node build.mjs test'); }
globalThis.self ??= {};
const { SYSTEMY, licytuj } = await import(pathToFileURL(plik).href);
export const dds = new Dds(await loadDds()); export { SYSTEMY, licytuj };
const F = { podpowiedz: B.podpowiedz, tabela: B.tabela, zagraj: B.zagraj };
export const licyt = async (f, ...a) => ({ w: f === 'licytuj' ? licytuj(...a) : SYSTEMY[a[0]][f](...a.slice(1)) });
export const gra = async (f, ...a) => ({ w: F[f](dds, ...a) });
