// Strona główna z dist/: zrzuty 1000 i 390 px (jasny i ciemny), nic nie wystaje w bok, filtry, oceny, legenda mechanik i okno „?” działają. node test/glowna.mjs katalog
import { chromium } from 'playwright-core'; import http from 'node:http'; import { readFileSync, existsSync } from 'node:fs'; import assert from 'node:assert/strict';
const D = 'C:/serg/data/gry-karty/stolik/dist', srv = http.createServer((q, o) => { const p = D + q.url.split('?')[0] + (q.url.endsWith('/') ? 'index.html' : ''); if (!existsSync(p)) { o.statusCode = 404; return o.end('<p>gra</p>'); } o.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8'); o.end(readFileSync(p)); }).listen(0);
const br = await chromium.launch({ channel: 'chrome' }); const K = process.argv[2], adres = `http://localhost:${srv.address().port}/`;
const widoczne = pg => pg.evaluate(() => [...document.querySelectorAll('main a')].filter(a => !a.hidden).map(a => a.getAttribute('href')));
for (const ciemny of [false, true]) for (const [w, h] of [[1000, 1400], [390, 1600]]) {
  const pg = await br.newPage({ viewport: { width: w, height: h } }); if (ciemny) await pg.addInitScript(() => localStorage.setItem('stolik-motyw', 'ciemny')); await pg.goto(adres); await pg.waitForTimeout(300);
  const nazwa = `${ciemny ? 'ciemna' : 'jasna'}-${w}`, szer = async () => assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nazwa}: wystaje w bok`);
  await szer(); console.log(nazwa, 'scrollWidth', await pg.evaluate(() => document.documentElement.scrollWidth)); await pg.screenshot({ path: `${K}/glowna-${nazwa}.png` });
  // menu: ustawienia otwierają się i zamykają
  await pg.click('#nav [data-a=menu]'); assert.ok(await pg.isVisible('.ust > div'), 'menu otwarte'); await szer(); await pg.screenshot({ path: `${K}/menu-${nazwa}.png` }); await pg.click('#nav [data-a=menu]'); assert.ok(!(await pg.isVisible('.ust > div')), 'menu zamknięte');
  // oceny: klik w gwiazdkę zapisuje i nie nawiguje, drugi klik zeruje
  const g = pg.locator('main a').nth(1), href = await g.getAttribute('href'), id = href.replace('/', '');
  await g.locator('.oc button[data-gw="4"]').click(); await pg.waitForTimeout(200); assert.equal(await pg.evaluate(() => location.pathname), '/', 'gwiazdka nawiguje'); assert.equal(JSON.parse(await pg.evaluate(() => localStorage.getItem('stolik-oceny')))[id], 4);
  assert.equal(await g.locator('.oc button.jest').count(), 4); assert.equal(await g.getAttribute('data-ocena'), '★4');
  const bb = await g.locator('.oc button').first().boundingBox(); assert.ok(bb.width >= 20 && bb.height >= 24, 'gwiazdka za mała ' + bb.width + 'x' + bb.height);
  await pg.click('#filtry button[data-f=ocena][data-v="★4"]'); assert.deepEqual(await widoczne(pg), [href], 'filtr ★4'); await pg.screenshot({ path: `${K}/ocena-${nazwa}.png` });
  await g.locator('.oc button[data-gw="4"]').click(); assert.deepEqual(await widoczne(pg), [], 'po wyzerowaniu ★4 pusto'); assert.equal(await pg.evaluate(() => JSON.parse(localStorage.getItem('stolik-oceny'))[location.pathname] ?? null), null);
  await pg.click('#filtry button[data-f=ocena][data-v="★4"]'); await pg.click('#filtry button[data-f=ocena][data-v="bez"]'); assert.equal((await widoczne(pg)).length, await pg.locator('main a').count(), 'filtr bez = wszystkie'); await pg.click('#filtry button[data-f="zero"]');
  // klik w resztę kafelka nadal prowadzi do gry
  if (w === 1000 && !ciemny) { const p2 = await br.newPage(); await p2.goto(adres); await Promise.all([p2.waitForURL(u => u.pathname !== '/'), p2.locator('main a').nth(1).locator('.nz b').click()]); await p2.close(); }
  // legenda mechanik pod filtrem i title tagu
  await pg.click('#filtry button[data-v="TAL"]'); const leg = await pg.textContent('#legmech'); assert.ok(/TAL budowa talii/.test(leg) && await pg.isVisible('#legmech'), 'legenda TAL: ' + leg); assert.equal(await pg.getAttribute('#filtry button[data-v="TAL"]', 'title'), 'budowa talii'); assert.ok((await pg.locator('main a .tag[title]').count()) > 0); await szer(); await pg.screenshot({ path: `${K}/legenda-${nazwa}.png` });
  await pg.click('#filtry button[data-f="zero"]'); assert.ok(!(await pg.isVisible('#legmech')), 'legenda znika');
  // okno „?”
  await pg.click('#nav [data-a=pomoc]'); assert.ok(await pg.isVisible('#okno'), 'okno ?'); assert.ok(/TAL/.test(await pg.textContent('#okno')) && /budowa talii/.test(await pg.textContent('#okno')), 'okno bez TAL'); await pg.screenshot({ path: `${K}/okno-${nazwa}.png` });
  await pg.keyboard.press('Escape'); assert.ok(!(await pg.isVisible('#okno')), 'Esc zamyka'); await pg.click('#nav [data-a=pomoc]'); await pg.click('#okno .rzad [data-a=zamknij]'); assert.ok(!(await pg.isVisible('#okno')), 'Zamknij zamyka');
  if (w === 1000 && !ciemny) { await pg.click('#filtry button[data-v="S"]'); await pg.click('#filtry button[data-v="◔"]'); await pg.screenshot({ path: `${K}/glowna-filtr.png` }); console.log('widoczne po filtrze', (await widoczne(pg)).join(', ')); await pg.click('#filtry button[data-f="zero"]'); }
  await pg.close();
}
{ // kolejność w grupie: ocena, potem miód; klik w gwiazdkę nic nie przesuwa, dopiero następne otwarcie strony
  const pg = await br.newPage({ viewport: { width: 1000, height: 1400 } }); await pg.goto(adres); const grupy = () => pg.evaluate(() => [...document.querySelectorAll('main section')].map(s => [...s.querySelectorAll('a')].map(a => [a.getAttribute('href').replace('/', ''), a.querySelector('.mi')?.textContent ?? null])));
  const g0 = await grupy(), miod = x => x === null ? 99 : +x.trim().split(' ').at(-1).replace('−', '-'); for (const g of g0) for (let i = 1; i < g.length; i++) assert.ok(miod(g[i - 1][1]) >= miod(g[i][1]), `miód nie po kolei: ${g[i - 1]} / ${g[i]}`);
  const g = g0.find(x => x.length >= 5).map(x => x[0]), ost = g.at(-1), pier = g[0], kl = (id, n) => pg.click(`main a[href="${id}/"] .oc button[data-gw="${n}"]`); await kl(ost, 5); await kl(pier, 2); assert.deepEqual(await grupy(), g0, 'klik przestawił kafelki');
  await pg.reload(); const g1 = (await grupy()).find(x => x.some(y => y[0] === ost)).map(x => x[0]); assert.deepEqual(g1, [ost, ...g.slice(1, -1), pier], 'kolejność po ocenach'); await pg.close(); }
await br.close(); srv.close(); console.log('glowna: ok');
