import { execSync } from 'node:child_process';
// node build.mjs        -> dist/index.html + dist/licytacja.js (wątek licytacji z Z3) + dist/gra.js (wątek rozgrywki); stronę i oba pliki kopiuje się razem
// node build.mjs test   -> test/licytacja.mjs (systemy licytacyjne dla Node)
import { build } from 'esbuild'; import { gzipSync } from 'node:zlib'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { SPIS } from '../gry/spis.js'; import { dane, daneMenu } from '../wspolne/dane.mjs'; import { pokrewne } from '../wspolne/pokrewne.mjs';
const wspolne = { bundle: true, write: false, format: 'esm', target: 'es2022', minify: !process.env.JAWNY, external: ['node:*', 'module'], logLevel: 'error', legalComments: 'none' };
// Wątki jako zwykłe skrypty (nie moduły): moduł w wątku nie działa, gdy plik otwarto z dysku (file://). Stąd bez await na najwyższym poziomie:
// silnik dostaje Z3 gotowe z globalThis, a watek-licytacja.js ładuje go dopiero potem.
const bezAwait = { name: 'z3', setup(b) { b.onLoad({ filter: /z3b[\\/]z3\.ts$/ }, a => { const t = readFileSync(a.path, 'utf8'), w = t.replace('await loadZ3()', 'globalThis.__z3 as Awaited<ReturnType<typeof loadZ3>>'); if (w === t) throw new Error('z3.ts: brak await loadZ3()'); return { contents: w, loader: 'ts' }; }); } };
const watek = { format: 'iife', define: { 'import.meta.url': '__URL' }, banner: { js: 'var __URL=self.location.href;' }, plugins: [bezAwait] };
const txt = async (plik, o = {}) => (await build({ ...wspolne, entryPoints: [plik], ...o })).outputFiles[0].text;
if (process.argv[2] === 'test') {
  mkdirSync('test/tmp', { recursive: true }); writeFileSync('test/tmp/licytacja.mjs', await txt('src/systemy/index.ts', { minify: false }));
} else {
  // Dla Gemini (nie czyta repo): wskazówki tutora z .claude/skills/brydz-tutor bez części o narzędziach Claude Code
  const skill = f => readFileSync('../../.claude/skills/brydz-tutor/' + f, 'utf8').replace(/\r/g, '').replace(/^---[\s\S]*?---\n/, '');
  const sekcje = (t, n) => t.split(/^(?=## )/m).filter(s => n.some(x => s.startsWith('## ' + x + '\n'))).join('').trim();
  const tutor = sekcje(skill('SKILL.md'), ['Zasady', 'Styl', 'Opis rozdania', 'Inny system niż w aplikacji']) + '\n\n' + skill('zasady.md').slice(skill('zasady.md').indexOf('## ')).trim();
  if (tutor.length < 3000) throw new Error('skill brydz-tutor: brak sekcji dla Gemini');
  const [lic, gra, app] = await Promise.all([txt('src/watek-licytacja.js', watek), txt('src/watek-gra.js', watek), txt('src/app.js', { define: { __TUTOR: JSON.stringify(tutor) } })]);
  const wersja = new Date().toLocaleString('sv').slice(0, 16) + (() => { try { return ` (${execSync('git rev-parse --short HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()})`; } catch { return ''; } })();
  const licencje = readFileSync('vendor/README.txt', 'utf8') + '\n' + readFileSync('vendor/yarborough/THIRD_PARTY_NOTICES.md', 'utf8');
  const bez = s => s.replaceAll('</script', '<\\/script');
  const html = readFileSync('src/index.html', 'utf8')
    .replace('/*STYL*/', () => readFileSync('../wspolne/styl.css', 'utf8')).replace('/*LICENCJE*/', () => licencje.replaceAll('--', '- -').replaceAll('<', '&lt;'))
    .replace('/*WERSJA*/', wersja).replace('/*DANE*/', () => { const g = SPIS[0].gry.find(x => x.gotowa); return daneMenu(g.id, dane(g.dane), pokrewne(g.id)); }).replace('/*APP*/', () => bez(app));
  mkdirSync('dist', { recursive: true }); writeFileSync('dist/index.html', html); writeFileSync('dist/licytacja.js', lic); writeFileSync('dist/gra.js', gra);
  for (const [n, s] of [['index.html', html], ['licytacja.js', lic], ['gra.js', gra]]) console.log('dist/' + n, (s.length / 1e6).toFixed(2), 'MB, gzip', (gzipSync(s).length / 1e6).toFixed(2), 'MB');
}
