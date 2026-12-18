// Wstecz przeglądarki i zamykanie okien: node test/historia.mjs (po budowie; też Brydż, gdy zbudowany)
// Spis -> Menu gry (strona główna gry) -> podstrona: wstecz wraca do Menu, z Menu na wejściu prosto do spisu (nie przez stół); Menu otwarte przy stole: wstecz do stołu.
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import http from 'node:http'; import { readFileSync, existsSync } from 'node:fs';
const srv = http.createServer((q, o) => { const p = 'dist' + q.url.split('?')[0] + (q.url.endsWith('/') ? 'index.html' : ''); if (!existsSync(p)) { o.statusCode = 404; return o.end(); } o.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8'); o.end(readFileSync(p)); }).listen(0), adres = `http://localhost:${srv.address().port}/`;
const br = await chromium.launch({ channel: 'chrome' });
for (const [id, pod, pod2] of [['crew', 'zasady', 'wyniki'], ['mumin/przyjecie', 'przebieg', 'zapis'], ...(existsSync('dist/brydz/index.html') ? [['brydz', 'historia', 'zapis']] : [])]) {
  const pg = await (await br.newContext({ viewport: { width: 620, height: 840 } })).newPage(), bledy = []; pg.on('pageerror', e => bledy.push(e.message));
  const okno = () => pg.evaluate(() => { const o = document.querySelector('#okno'); return o.hidden ? null : o.dataset.co; }), gdzie = () => new URL(pg.url()).pathname, wstecz = async () => { await pg.goBack({ waitUntil: 'commit' }).catch(() => {}); await pg.waitForTimeout(250); };
  const kliknij = async s => { await pg.click(s); await pg.waitForTimeout(150); }, start = async () => { await pg.goto(adres); await pg.click(`a[href="${id}/"], a[href="${id.split('/').pop()}/"]`).catch(async () => { await pg.goto(adres + id + '/'); }); await pg.waitForSelector('#okno[data-co=menu]'); await pg.waitForTimeout(200); };
  const ruszWGre = async () => { if (id === 'brydz') await kliknij('[data-r=pojedyncze]'); else await kliknij('#okno [data-a=graj]'); assert.equal(await okno(), null, `${id}: po Nowa gra okno zamknięte`); };
  // 1. wejście: Menu; podstrona; wstecz -> Menu; wstecz -> poprzednia strona (spis albo nic przed grą), nie stół
  if (id.startsWith('mumin')) { await pg.goto(adres + 'mumin/'); await pg.click('a[href="przyjecie/"]'); await pg.waitForSelector('#okno[data-co=menu]'); await pg.waitForTimeout(200); } else await start(); const przed = id.startsWith('mumin') ? '/mumin/' : '/';
  await kliknij(`#okno [data-a=${pod}]`); assert.equal(await okno(), pod); await wstecz(); assert.equal(await okno(), 'menu', `${id}: wstecz z ${pod} -> Menu`); assert.equal(gdzie(), `/${id}/`);
  await kliknij(`#okno [data-a=${pod2}]`); await kliknij('#okno .rzad [data-a=zamknij]'); assert.equal(await okno(), 'menu', `${id}: Zamknij w ${pod2} -> Menu`);
  await kliknij(`#okno [data-a=${pod}]`); await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); assert.equal(await okno(), 'menu', `${id}: Esc w ${pod} -> Menu`);
  await wstecz(); assert.equal(gdzie(), przed, `${id}: wstecz z Menu na wejściu -> spis, nie stół`);
  // 2. gra przy stole: Menu z nagłówka, podstrona, wstecz -> Menu, wstecz -> stół, wstecz -> spis
  await wstecz().catch(() => {}); if (id.startsWith('mumin')) { await pg.goto(adres + 'mumin/'); await pg.click('a[href="przyjecie/"]'); await pg.waitForSelector('#okno[data-co=menu]'); await pg.waitForTimeout(200); } else await start(); await ruszWGre();
  await kliknij('#gora [data-a=menu]'); assert.equal(await okno(), 'menu'); await kliknij(`#okno [data-a=${pod2}]`); await wstecz(); assert.equal(await okno(), 'menu', `${id}: przy stole wstecz z ${pod2} -> Menu`);
  await wstecz(); assert.equal(await okno(), null, `${id}: wstecz z Menu -> stół`); assert.equal(gdzie(), `/${id}/`); await wstecz(); assert.equal(gdzie(), przed, `${id}: wstecz ze stołu -> spis`);
  // 3. po odświeżeniu: Menu bez wpisu, Wznów -> stół, wstecz -> spis
  await pg.goForward(); await pg.waitForSelector('#okno[data-co=menu]'); await pg.waitForTimeout(200); await kliknij('#okno [data-a=zamknij]'); assert.equal(await okno(), null); await wstecz(); assert.equal(gdzie(), przed, `${id}: Wznów, wstecz -> spis`);
  assert.deepEqual(bledy, []); console.log(id, 'ok'); await pg.close();
}
await br.close(); srv.close();
