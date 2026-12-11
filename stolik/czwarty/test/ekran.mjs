// Prawdziwa przeglądarka klika całe rozdania: node test/ekran.mjs [rozdań] [spowolnienie procesora] [file|http|adres] [katalog na zrzuty]
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import http from 'node:http'; import { readFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import * as G from '../src/gra.js';
const [N, wolno, skad, kat] = [+process.argv[2] || 3, +process.argv[3] || 1, process.argv[4] || 'http', process.argv[5]];
const srv = http.createServer((q, o) => { o.setHeader('content-type', 'text/html; charset=utf-8'); o.end(readFileSync('dist/index.html')); }).listen(0); const url = skad.startsWith('http') && skad !== 'http' ? skad : skad === 'file' ? pathToFileURL('dist/index.html').href : `http://localhost:${srv.address().port}/`;
const br = await chromium.launch({ channel: 'chrome' }), ctx = await br.newContext({ viewport: { width: 800, height: 1180 }, hasTouch: true }), pg = await ctx.newPage(); const bledy = [];
pg.on('pageerror', e => bledy.push(e.message)); pg.on('console', m => m.type() === 'error' && bledy.push(m.text()));
const cdp = await ctx.newCDPSession(pg); if (wolno > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: wolno });
const t0 = performance.now(); await pg.goto(url); const foto = n => kat && pg.screenshot({ path: `${kat}/${n}.png`, fullPage: true });
const T = () => pg.evaluate(() => JSON.parse(JSON.stringify(czwarty.stan()))), rnd = G.los(+process.env.Z || 3);
// czekaj, aż aplikacja czeka na gracza
const gotowe = () => pg.waitForFunction(() => { const i = document.querySelector('#panel').textContent; if (/Coś poszło nie tak/.test(i)) return true; return !/myśli…|Liczę…/.test(i) && (document.querySelector('[data-b]:not(:disabled)') || document.querySelector('.karta[aria-disabled]') && document.querySelector('.karta:not([aria-disabled])') || document.querySelector('[data-a=nastepne]') || document.querySelector('.karta:not([aria-disabled])') || document.querySelector('[data-a=dalej]')); }, null, { timeout: 120000 });
await gotowe(); const start = performance.now() - t0; let podp = 0, cof = 0, dal = 0, zew = 0; const gracze = {};
for (let i = 0; i < N; i++) {
  await pg.evaluate(([n, z]) => czwarty.rozdanie(n, z), [i + 1, 4000 + i * 7 + (+process.env.Z || 0)]); let ost = 0;
  for (let krok = 0; krok < 200; krok++) {
    await gotowe(); const t = await T(), d = G.rozdajacy(t.nr), l = G.stanLicytacji(t.odzywki, d); assert.ok(!/Coś poszło/.test(await pg.textContent('#panel')), await pg.textContent('#panel'));
    if (kat && i === 0 && krok === 0) await foto('licytacja');
    if (await pg.$('[data-a=nastepne]')) break;
    if (!l.koniec) {
      assert.equal(l.tura, 2); if (rnd() < .25) { const ile = t.odzywki.length; if (ile) { await pg.click(`[data-o="${Math.floor(rnd() * ile)}"]`); await pg.waitForFunction(() => !/…$/.test(document.querySelector('.info').textContent)); zew++; } }
      await pg.click('[data-a=podpowiedz]'); await gotowe(); podp++; if (kat && i === 1) await foto('podpowiedz-licytacja');
      const b = rnd() < .85 ? await pg.$('[data-b].naj') : (await pg.$$('[data-b]:not(:disabled)'))[Math.floor(rnd() * 4)]; assert.ok(b); await b.click(); continue;
    }
    const s = G.stanGry(G.rozdaj(t.ziarno), l.rozgrywajacy, l.miano, t.zagrania);
    if (await pg.$('[data-a=dalej]')) { assert.equal(s.lewa.length, 0); dal++; await pg.click('[data-a=dalej]'); continue; }
    const czyj = s.tura; assert.ok(czyj === 2 || (czyj === 0 && G.strona(l.rozgrywajacy) === 0), 'nie moja kolej'); gracze['NESW'[l.rozgrywajacy]] = 1;
    // widoczność: nigdy cudzych zakrytych rąk
    const wid = await pg.evaluate(() => ['N', 'E', 'W'].filter(p => document.querySelector(`#${p} .kolor`))); const wolnoWidziec = ['NESW'[s.dziadek], ...(l.rozgrywajacy === 0 ? ['N'] : [])].filter(x => x !== 'S'); assert.ok(wid.every(x => wolnoWidziec.includes(x)), `widać ${wid}`);
    if (rnd() < .06) { await pg.click('[data-a=podpowiedz]'); await gotowe(); podp++; if (kat) await foto('podpowiedz-gra'); }
    if (rnd() < .03 && t.zagrania.length > 8) { const n = t.zagrania.length; await pg.click('[data-a=cofnij]'); await gotowe(); cof++; assert.ok((await T()).zagrania.length < n); continue; }
    const karty = await pg.$$('.karta:not([aria-disabled])'), leg = G.dozwolone(s.zostalo[czyj], s.lewa); assert.equal(karty.length, leg.length, 'liczba dozwolonych kart');
    if (kat && t.zagrania.length >= 18 && ost < 18) { await foto('gra-' + (i % 4)); } ost = t.zagrania.length;
    await karty[Math.floor(rnd() * karty.length)].click();
    if (i % 3 === 2 && t.zagrania.length > 30 && await pg.$('[data-a=sam]')) { await gotowe(); const x = await pg.$('[data-a=sam]'); if (x) await x.click(); }
    if (rnd() < .02) { await gotowe(); const przed = await T(); await pg.reload(); await gotowe(); assert.deepEqual((await T()).odzywki, przed.odzywki); }
  }
  const t = await T(), w = t.wyniki.at(-1); assert.equal(w.nr, t.nr); if (w.kto) { const l = G.stanLicytacji(t.odzywki, G.rozdajacy(t.nr)), s = G.stanGry(G.rozdaj(t.ziarno), l.rozgrywajacy, l.miano, t.zagrania); assert.ok(s.koniec); const str = G.strona(l.rozgrywajacy); assert.equal(w.lew, s.lewy[str]); assert.equal(w.w, G.zapis(l, w.lew, G.zalozenia(t.nr)[str]) * (str ? -1 : 1)); }
  await pg.waitForTimeout(600 * wolno ** .5); await foto('koniec-' + (i % 4)); console.log(i + 1, w.kontrakt, w.kto, w.lew, w.w);
}
await pg.click('[data-a=menu]'); await foto('menu'); const m = (await pg.textContent('#okno small')).trim(); await pg.click('[data-a=zamknij]');
for (const [n, w, h] of [['poziom', 1180, 760], ['telefon', 390, 800]]) { await pg.setViewportSize({ width: w, height: h }); await foto(n); const sz = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(sz <= 0, `${n}: za szeroko o ${sz}`); }
assert.deepEqual(bledy, []); console.log(`OK. start ${(start / 1000).toFixed(1)} s, podpowiedzi ${podp}, objaśnienia ${zew}, cofnięcia ${cof}, dalej ${dal}, rozgrywali ${Object.keys(gracze)}\n${m}`); await br.close(); srv.close();
