// node build.mjs        -> dist/czwarty.html (jeden plik, wszystko w środku)
// node build.mjs test   -> test/licytacja.mjs (systemy licytacyjne dla Node)
import { build } from 'esbuild'; import { gzipSync } from 'node:zlib'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const wspolne = { bundle: true, write: false, format: 'esm', target: 'es2022', minify: !process.env.JAWNY, external: ['node:*', 'module'], logLevel: 'error', legalComments: 'none' };
// Wątki jako zwykłe skrypty (nie moduły): moduł w wątku nie działa, gdy plik otwarto z dysku (file://). Stąd bez await na najwyższym poziomie:
// silnik dostaje Z3 gotowe z globalThis, a watek-licytacja.js ładuje go dopiero potem.
const bezAwait = { name: 'z3', setup(b) { b.onLoad({ filter: /z3b[\\/]z3\.ts$/ }, a => { const t = readFileSync(a.path, 'utf8'), w = t.replace('await loadZ3()', 'globalThis.__z3 as Awaited<ReturnType<typeof loadZ3>>'); if (w === t) throw new Error('z3.ts: brak await loadZ3()'); return { contents: w, loader: 'ts' }; }); } };
const watek = { format: 'iife', define: { 'import.meta.url': '__URL' }, banner: { js: 'var __URL=self.location.href;' }, plugins: [bezAwait] };
const txt = async (plik, o = {}) => (await build({ ...wspolne, entryPoints: [plik], ...o })).outputFiles[0].text;
if (process.argv[2] === 'test') {
  mkdirSync('test/tmp', { recursive: true }); writeFileSync('test/tmp/licytacja.mjs', await txt('src/systemy/index.ts', { minify: false }));
} else {
  const pak = s => gzipSync(s, { level: 9 }).toString('base64');
  const [lic, gra, app] = await Promise.all([txt('src/watek-licytacja.js', watek), txt('src/watek-gra.js', watek), txt('src/app.js')]);
  const wersja = new Date().toLocaleString('sv').slice(0, 16);
  const licencje = readFileSync('vendor/README.txt', 'utf8') + '\n' + readFileSync('vendor/yarborough/THIRD_PARTY_NOTICES.md', 'utf8');
  const bez = s => s.replaceAll('</script', '<\\/script');
  const html = readFileSync('src/index.html', 'utf8')
    .replace('/*STYL*/', () => readFileSync('../wspolne/styl.css', 'utf8')).replace('/*LICENCJE*/', () => licencje.replaceAll('--', '- -').replaceAll('<', '&lt;'))
    .replace('/*WERSJA*/', wersja).replace('/*LICYTACJA*/', () => pak(lic)).replace('/*GRA*/', () => pak(gra)).replace('/*APP*/', () => bez(app));
  mkdirSync('dist', { recursive: true }); writeFileSync('dist/index.html', html); console.log('dist/index.html', (html.length / 1e6).toFixed(1), 'MB');
}
