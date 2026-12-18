// Uruchomienie gry w Chrome i gracz klikający za człowieka.
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import http from 'node:http'; import { readFileSync } from 'node:fs'; import * as G from '../src/gra.js';
export async function otworz({ skad = 'http', rodzaj = 'rober', kat, stan } = {}) {
  const srv = http.createServer((q, o) => { if (q.url.endsWith('sw.js')) { o.setHeader('content-type', 'text/javascript'); return o.end(''); } const js = q.url.split('?')[0].match(/\/(licytacja|gra)\.js$/); o.setHeader('content-type', js ? 'text/javascript' : 'text/html; charset=utf-8'); o.end(readFileSync(js ? `dist/${js[1]}.js` : 'dist/index.html')); }).listen(0); const url = /^https/.test(skad) ? skad : `http://localhost:${srv.address().port}/`;
  const br = await chromium.launch({ channel: 'chrome' }), ctx = await br.newContext({ viewport: { width: 800, height: 1180 }, hasTouch: true, acceptDownloads: true }), pg = await ctx.newPage(), bledy = [];
  pg.on('pageerror', e => bledy.push((e.stack || e.message).slice(0, 600))); pg.on('console', m => (m.type() === 'error' || m.type() === 'warning') && bledy.push(m.text()));
  if (stan) await ctx.addInitScript(s => { if (!localStorage.getItem('zasiane')) { localStorage.setItem('zasiane', '1'); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, stan);
  await pg.goto(url); await pg.waitForSelector('#okno[data-co=menu]'); const foto = n => kat && pg.screenshot({ path: `${kat}/${n}.png`, fullPage: true }); await foto('menu-start');
  if (rodzaj) await pg.click(`[data-r=${rodzaj}]`);
  return { br, ctx, pg, bledy, foto, url, T: () => pg.evaluate(() => JSON.parse(JSON.stringify(czwarty.stan()))), koniec: async () => { assert.deepEqual(bledy, []); await br.close(); srv.close(); } };
}
// po wejściu (także po odświeżeniu) otwiera się Menu: przy trwającej grze zamknij je (Wznów)
export const gotowe = async pg => { await pg.evaluate(() => { const o = document.querySelector('#okno'); if (o && !o.hidden && o.dataset.co === 'menu' && /Wznów/.test(o.textContent)) o.querySelector('[data-a=zamknij]').click(); }); return pg.waitForFunction(() => { const i = document.querySelector('#panel').textContent; if (/Coś poszło nie tak/.test(i)) return true; return !/myśli…|Liczę…/.test(i) && !!document.querySelector('#panel [data-b]:not(:disabled), .karta:not([aria-disabled]), #panel [data-a=analiza], #panel [data-a=dalej], #panel [data-a=p-1]'); }, null, { timeout: 120000 }); };
// dogrywa bieżące rozdanie; opcje: losowo (ile odzywek i kart na oślep), dograj (od której karty oddać botowi), poTurze(t, l, s)
export async function rozegraj(g, rnd, { losowo = .15, dograj = 99, poTurze = async () => {} } = {}) {
  const { pg, T } = g;
  for (let krok = 0; krok < 250; krok++) {
    await gotowe(pg); const t = await T(), l = G.stanLicytacji(t.odzywki, t.dealer); assert.ok(!/Coś poszło/.test(await pg.textContent('#panel')), await pg.textContent('#panel')); if (t.rec) return t;
    if (!l.koniec) {
      assert.equal(l.tura, 2); if (await poTurze(t, l, null)) continue;
      await pg.click('[data-a=podpowiedz]'); await gotowe(pg); const b = rnd() >= losowo ? await pg.$('[data-b].naj') : (await pg.$$('[data-b]:not(:disabled)'))[Math.floor(rnd() * 4)]; assert.ok(b); await b.click(); continue;
    }
    const s = G.stanGry(G.rozdaj(t.ziarno), l.rozgrywajacy, l.miano, t.zagrania); if (await pg.$('#panel [data-a=dalej]')) { await pg.click('#panel [data-a=dalej]'); continue; }
    assert.ok(s.tura === 2 || (s.tura === 0 && G.strona(l.rozgrywajacy) === 0), 'nie moja kolej');
    const wid = await pg.evaluate(() => ['N', 'E', 'W'].filter(p => document.querySelector(`#${p} .kolor`))), wolno = ['NESW'[s.dziadek], ...(l.rozgrywajacy === 0 ? ['N'] : [])]; assert.ok(wid.every(x => wolno.includes(x)), `widać cudzą rękę: ${wid}`);
    if (await poTurze(t, l, s)) continue;
    if (t.zagrania.length >= dograj) { await pg.click('[data-a=sam]'); continue; }
    const k = await pg.$$('.karta:not([aria-disabled])'), leg = G.dozwolone(s.zostalo[s.tura], s.lewa); assert.equal(k.length, leg.length, 'liczba dozwolonych kart'); await k[Math.floor(rnd() * k.length)].click();
  }
  throw new Error('rozdanie się nie kończy');
}
export { assert, G };
