// Układ jak na GitHub Pages: gra działa po odłączeniu sieci, a nowa wersja wchodzi po odświeżeniu. node test/offline.mjs [adres]
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import http from 'node:http'; import { readFileSync } from 'node:fs';
let dopisek = ''; const PLIKI = { '/gry-karty/': ['../dist/index.html', 'text/html'], '/gry-karty/sw.js': ['../sw.js', 'text/javascript'], '/gry-karty/brydz/': ['dist/index.html', 'text/html'], '/gry-karty/brydz/licytacja.js': ['dist/licytacja.js', 'text/javascript'], '/gry-karty/brydz/gra.js': ['dist/gra.js', 'text/javascript'] };
let padl = false; const srv = http.createServer((q, o) => { if (padl) return q.socket.destroy(); const p = PLIKI[q.url.split('?')[0]]; if (!p) { o.statusCode = 404; return o.end(); } o.setHeader('content-type', p[1] + '; charset=utf-8'); o.setHeader('cache-control', 'max-age=600'); o.end(readFileSync(p[0], 'utf8') + (p[1] === 'text/html' ? dopisek : '')); }).listen(0);
const adres = process.argv[2] || `http://localhost:${srv.address().port}/gry-karty/`, br = await chromium.launch({ channel: 'chrome' });
const wZapisie = async (p, pliki) => { for (let i = 0; i < 120; i++) { if (await p.evaluate(async u => { const k = await caches.open('stolik-1'); return (await Promise.all(u.map(x => k.match(new URL(x, location.href).href)))).every(Boolean); }, pliki)) return; await p.waitForTimeout(500); } throw new Error('nie zapisano: ' + pliki); }; // waitForFunction nie czeka na async
const gotowa = async p => { await p.evaluate(() => { const o = document.querySelector('#okno'); if (o && !o.hidden && o.dataset.co === 'menu' && /Wznów/.test(o.textContent)) o.querySelector('[data-a=zamknij]').click(); }); return p.waitForSelector('[data-b=P]:not(:disabled)', { timeout: 60000 }); };
for (const wejscie of ['brydz/', '']) { // prosto do gry albo przez spis
  const c = await br.newContext(), p = await c.newPage(); await p.goto(adres + wejscie); if (!wejscie) await p.click('a[href="brydz/"]'); await gotowa(p);
  await wZapisie(p, ['', 'licytacja.js', 'gra.js']);
  padl = true; await c.setOffline(true); await p.reload(); await gotowa(p); await p.click('[data-b=P]'); await p.waitForFunction(() => czwarty.stan().odzywki.length > 1);
  await c.setOffline(false); padl = false;
  if (!process.argv[2]) { dopisek = '<i id="nowa"></i>'; await p.reload(); assert.ok(await p.waitForSelector('#nowa', { state: 'attached', timeout: 10000 })); dopisek = ''; }
  await c.close(); console.log('offline ok,', wejscie ? 'prosto do gry' : 'przez spis');
}
{ // sam spis zapisuje Brydża: potem bez internetu od razu do gry
  const c = await br.newContext(), p = await c.newPage(); await p.goto(adres);
  await wZapisie(p, ['brydz/', 'brydz/licytacja.js', 'brydz/gra.js']);
  padl = true;
  await p.click('a[href="brydz/"]'); await p.waitForSelector('#okno[data-co=menu]', { timeout: 5000 }); await p.click('[data-r=rober]'); await gotowa(p); await p.click('[data-b=P]'); await p.waitForFunction(() => czwarty.stan().odzywki.length > 1);
  padl = false; await c.close(); console.log('offline ok, sam spis (serwer nie odpowiada)');
}
await br.close(); srv.close();
