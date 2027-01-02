// Kolekcje Muminki i All In jako osobne strony: node spec/build.mjs [mumin|allin] [id...]  (z katalogu stolik/)
// -> dist/<kol>/index.html (spis), dist/<kol>/<id>/index.html (gra), dist/<kol>/sw.js. Te same szablony i ten sam silnik co główny build.mjs.
import { execSync } from 'node:child_process'; import { build } from 'esbuild'; import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { daneMenu, MECH } from '../wspolne/dane.mjs'; import { pokrewne, zasadyGry } from '../wspolne/pokrewne.mjs'; import { KOLEKCJE } from './kolekcje.js'; import { GRY, dane } from './dane.mjs'; 
const arg = process.argv.slice(2), kolWybrane = arg.filter(x => KOLEKCJE.some(k => k.id === x)), ids = arg.filter(x => !kolWybrane.includes(x));
const wersja = new Date().toLocaleString('sv').slice(0, 16) + (() => { try { return ` (${execSync('git rev-parse --short HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()})`; } catch { return ''; } })();
const samouczek = id => existsSync(`samouczki/${id}.js`) ? `import S from './samouczki/${id}.js';` : 'const S = null;';
const bez = s => s.replaceAll('</script', '<\\/script'), styl = readFileSync('wspolne/styl.css', 'utf8'), wzor = readFileSync('wspolne/gra.html', 'utf8'), indeks = readFileSync('index.html', 'utf8');
const kafel = (id, nazwa, krotko, d) => `<a href="${id}/" data-czas="${d.czas}" data-tryby="${d.tryby}" data-mech="${d.mech}" data-os="${[...new Set(d.os.split(',').flatMap(c => { const [a, b] = c.split('-').map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i); }))].join(' ')}"><span class="nz"><b>${nazwa}</b><br>${krotko}</span><span class="dane"><span class="cz" title="czas">${d.czas}</span> ${d.os} os · <b>${d.tryby}</b><br>${d.czasTxt}<br>${d.mech.split(' ').filter(x => x).map(x => `<span class="tag">${x}</span>`).join(' ')}${d.miary ? ` <span class="mi" title="los · zasady · strategia, miód">${d.miary}</span>` : ''}</span></a>\n`;
// zakładki kolekcji na górze strony, jak w index.html; bieżąca bez linku
const zakladki = id => `<nav class="zakladki" id="kolekcje"><a href="../">Kolekcja główna</a>${KOLEKCJE.map(k => k.id === id ? `<b aria-current="page">${k.NAZWA}</b>` : `<a href="../${k.id}/">${k.NAZWA}</a>`).join('')}</nav>`;
for (const K of KOLEKCJE) {
  if (kolWybrane.length && !kolWybrane.includes(K.id)) continue;
  let lista = '';
  for (const { grupa, gry } of K.SPIS) {
    lista += `<section><h2>${grupa}</h2>\n`;
    for (const id of gry) {
      const G = (await import(`./${K.id}/${id}.js`)).default, d = dane(id); if (!d) throw new Error(`${id}: brak wpisu w coop-klimat-karty.txt`); if (!d.mech || !d.miary) throw new Error(`${id}: brak mechanik albo miar w info/_spis.txt`); for (const x of d.mech.split(' ')) if (!MECH[x]) throw new Error(`${id}: nieznana mechanika ${x}`);
      if (G.id !== id || d.kol !== K.id) throw new Error(`${id}: id gry albo kolekcja się nie zgadza`);
      lista += kafel(id, G.nazwa, G.krotko, d);
      if (ids.length && !ids.includes(id)) continue;
      const kod = (await build({ stdin: { contents: `import { stolik } from './wspolne/stol.js'; import { ustawSkore } from './wspolne/karty.js'; import { SKORY } from './spec/talie.js'; import G from './spec/${K.id}/${id}.js'; ${samouczek(id)} ustawSkore(SKORY[G.talia] || null); stolik(G, S);`, resolveDir: '.' }, bundle: true, write: false, format: 'iife', target: 'es2022', minify: !process.env.JAWNY, logLevel: 'error', legalComments: 'none' })).outputFiles[0].text;
      const Z = zasadyGry(id, K.id), html = wzor.replace('/*NAZWA*/', G.nazwa).replace('/*STYL*/', () => styl).replace('/*WERSJA*/', wersja).replace('/*DANE*/', () => daneMenu(G.id, { os: d.os, czas: d.czas, tryby: d.tryby, mech: d.mech, miary: d.miary }, pokrewne(id, K.id), Z.linki)).replace('<!--DODATKI-->', () => Z.dodatki.map(([f, t]) => `<script type="text/plain" class="dodatek" data-plik="${f}">${bez(t)}</script>`).join('')).replace('/*ZASADY*/', () => bez(readFileSync(`../gry/${G.plik}`, 'utf8'))).replace('/*APP*/', () => bez(kod));
      mkdirSync(`dist/${K.id}/${id}`, { recursive: true }); writeFileSync(`dist/${K.id}/${id}/index.html`, html);
    }
    lista += '</section>\n';
  }
  if (!K.SPIS.some(g => g.gry.length)) lista = '<p>Gry tej kolekcji są w przygotowaniu.</p>';
  const strona = (await build({ entryPoints: ['wspolne/strona.js'], bundle: true, write: false, format: 'iife', target: 'es2022', minify: true, logLevel: 'error' })).outputFiles[0].text;
  mkdirSync(`dist/${K.id}`, { recursive: true });
  writeFileSync(`dist/${K.id}/index.html`, indeks.replace('<title>Stolik</title>', `<title>Stolik: ${K.NAZWA}</title>`).replace('href="manifest.webmanifest"', 'href="../manifest.webmanifest"').replace('href="ikony/ikona-192.png"', 'href="../ikony/ikona-192.png"').replace('<body>', `<body data-kol="${K.id}">`).replace(/<nav [^]*?<\/nav>/, zakladki(K.id))
    .replace('<h1>Stolik</h1>', `<h1>Stolik: ${K.NAZWA}</h1>`)
    .replace('/*STYL*/', () => styl).replace('/*WERSJA*/', wersja).replace('/*MECH*/', () => JSON.stringify(MECH).replaceAll('<', '\\u003c')).replace('/*APP*/', () => bez(strona)).replace('<!--GRY-->', () => lista));
  copyFileSync('sw.js', `dist/${K.id}/sw.js`); console.log(`dist/${K.id}: spis i gry`, ids.join(' '));
}
