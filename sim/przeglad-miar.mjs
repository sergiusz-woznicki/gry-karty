// Przegląd miar: ta sama metoda na wszystkich grach Stolika, opcje domyślne (albo podane w NAJLEPSZE).
// Dla każdej gry: losrozdania (zgodność powtórek: ile wyniku rozdania robią same karty) i mocni SOLO=1 ZAMKNIJ=1 (mocny 200 prób przeciw słabym 15);
// gry, w których mocni nie działa (solo, koop), mierzy solo-mocni (mocny i słaby na tych samych rozdaniach).
// node sim/przeglad-miar.mjs [gra ...]   (z katalogu głównego; wynik na wyjściu, linia na pomiar; MECZOW, ROZDAN, LIMIT w s)
import { execFileSync } from 'node:child_process'; import { readdirSync } from 'node:fs';
const NAJLEPSZE = { kasyno: { royal: 'tak' }, rynek: { rynek: '12' }, scoundrel: { plecak: '2' }, capture: { rzad: '6' }, trzy58: { wym: 'tak', wyr: 'tak' }, minibridge: { tryb: '4', wyr: 'tak' }, area52: { zwiad: 'tak' } }; // najkorzystniejsza opcja (zob. _todo; miary-z-najlepszej-opcji)
const MECZOW = process.env.MECZOW || 96, ROZDAN = process.env.ROZDAN || 400, LIMIT = 1000 * (+process.env.LIMIT || 900);
const gry = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('stolik/gry').filter(f => f.endsWith('.js') && f !== 'spis.js').map(f => f.slice(0, -3));
const uruchom = (plik, arg, env = {}) => { try { return execFileSync('node', [plik, ...arg], { env: { ...process.env, ...env }, timeout: LIMIT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().split('\n').at(-1); } catch (e) { return 'BŁĄD ' + ((e.stderr || e.message || '') + '').trim().split('\n').filter(x => /Error|error/.test(x))[0]?.slice(0, 120); } };
for (const g of gry) {
  const o = JSON.stringify(NAJLEPSZE[g] || {});
  console.log(`== ${g} ${o}`);
  const m = uruchom('sim/mocni.mjs', [g, MECZOW, 8, `[${o}]`], { SOLO: '1', ZAMKNIJ: '1' });
  if (/BŁĄD|NaN/.test(m)) { console.log('solo  ' + uruchom('sim/solo-mocni.mjs', [g, 200, `[${o}]`])); continue; }
  console.log('mocni ' + m);
  console.log('los   ' + uruchom('sim/losrozdania.mjs', [g, ROZDAN, o]));
}
