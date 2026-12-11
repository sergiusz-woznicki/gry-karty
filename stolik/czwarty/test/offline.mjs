// Układ jak na GitHub Pages: gra działa po odłączeniu sieci, a nowa wersja wchodzi po odświeżeniu. node test/offline.mjs [adres]
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import http from 'node:http'; import { readFileSync } from 'node:fs';
let dopisek = ''; const PLIKI = { '/gry-karty/': ['../dist/index.html', 'text/html'], '/gry-karty/sw.js': ['../sw.js', 'text/javascript'], '/gry-karty/czwarty/': ['dist/index.html', 'text/html'] };
const srv = http.createServer((q, o) => { const p = PLIKI[q.url]; if (!p) { o.statusCode = 404; return o.end(); } o.setHeader('content-type', p[1] + '; charset=utf-8'); o.setHeader('cache-control', 'max-age=600'); o.end(readFileSync(p[0], 'utf8') + (p[1] === 'text/html' ? dopisek : '')); }).listen(0);
const adres = process.argv[2] || `http://localhost:${srv.address().port}/gry-karty/`, br = await chromium.launch({ channel: 'chrome' });
const gotowa = p => p.waitForSelector('[data-b=P]:not(:disabled)', { timeout: 60000 });
for (const wejscie of ['czwarty/', '']) { // prosto do gry albo przez spis
  const c = await br.newContext(), p = await c.newPage(); await p.goto(adres + wejscie); if (!wejscie) await p.click('a[href="czwarty/"]'); await gotowa(p);
  await p.waitForFunction(async () => !!(await (await caches.open('stolik-1')).match(location.href)), null, { timeout: 30000 });
  await c.setOffline(true); await p.reload(); await gotowa(p); await p.click('[data-b=P]'); await p.waitForFunction(() => czwarty.stan().odzywki.length > 1);
  await c.setOffline(false);
  if (!process.argv[2]) { dopisek = '<i id="nowa"></i>'; await p.reload(); assert.ok(await p.waitForSelector('#nowa', { state: 'attached', timeout: 10000 })); dopisek = ''; }
  await c.close(); console.log('offline ok,', wejscie ? 'prosto do gry' : 'przez spis');
}
await br.close(); srv.close();
