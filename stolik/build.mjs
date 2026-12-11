// node build.mjs [id...]  -> dist/<id>/index.html (każda gra jeden plik), dist/index.html (spis), dist/sw.js
import { build } from 'esbuild'; import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'; import { SPIS } from './gry/spis.js';
const tylko = process.argv.slice(2), wersja = new Date().toLocaleString('sv').slice(0, 16), bez = s => s.replaceAll('</script', '<\\/script'), styl = readFileSync('wspolne/styl.css', 'utf8'), wzor = readFileSync('wspolne/gra.html', 'utf8'); let lista = '';
for (const { grupa, gry } of SPIS) {
  lista += `<h2>${grupa}</h2>\n`;
  for (const g of gry) {
    if (g.gotowa) { lista += `<a href="${g.id}/"><b>${g.nazwa}</b><br>${g.krotko}</a>\n`; continue; }
    const G = (await import(`./gry/${g}.js`)).default; lista += `<a href="${G.id}/"><b>${G.nazwa}</b><br>${G.krotko}</a>\n`; if (tylko.length && !tylko.includes(g)) continue;
    const kod = (await build({ stdin: { contents: `import { stolik } from './wspolne/stol.js'; import G from './gry/${g}.js'; stolik(G);`, resolveDir: '.' }, bundle: true, write: false, format: 'iife', target: 'es2022', minify: !process.env.JAWNY, logLevel: 'error', legalComments: 'none' })).outputFiles[0].text;
    const html = wzor.replace('/*NAZWA*/', G.nazwa).replace('/*STYL*/', () => styl).replace('/*WERSJA*/', wersja).replace('/*ZASADY*/', () => bez(readFileSync(`../gry/${G.plik}`, 'utf8'))).replace('/*APP*/', () => bez(kod));
    mkdirSync(`dist/${G.id}`, { recursive: true }); writeFileSync(`dist/${G.id}/index.html`, html);
  }
}
const strona = (await build({ entryPoints: ['wspolne/strona.js'], bundle: true, write: false, format: 'iife', target: 'es2022', minify: true, logLevel: 'error' })).outputFiles[0].text;
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8').replace('/*STYL*/', () => styl).replace('/*WERSJA*/', wersja).replace('/*APP*/', () => bez(strona)).replace('<!--GRY-->', () => lista)); copyFileSync('sw.js', 'dist/sw.js'); console.log('dist: spis i gry', tylko.join(' '));
