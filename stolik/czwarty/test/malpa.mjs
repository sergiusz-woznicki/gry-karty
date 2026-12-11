// Klikanie na oślep, bez czekania: node test/malpa.mjs [kliknięć] [ziarno]. Stan ma zawsze być legalny, a gra ma się dać dokończyć.
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import { pathToFileURL } from 'node:url'; import * as G from '../src/gra.js';
const N = +process.argv[2] || 500, rnd = G.los(+process.argv[3] || 1), br = await chromium.launch({ channel: 'chrome' }), pg = await br.newPage({ viewport: { width: 800, height: 1180 } }), bledy = [];
pg.on('pageerror', e => bledy.push((e.stack || e.message).slice(0, 700))); pg.on('console', m => m.type() === 'error' && bledy.push(m.text())); await pg.goto(pathToFileURL('dist/index.html').href);
const sprawdz = async () => {
  const t = await pg.evaluate(() => JSON.parse(JSON.stringify(czwarty.stan()))), d = G.rozdajacy(t.nr);
  t.odzywki.forEach((o, i) => assert.ok(G.wolno(t.odzywki.slice(0, i), d, o), `odzywka ${o} po ${t.odzywki.slice(0, i)}`)); const l = G.stanLicytacji(t.odzywki, d);
  if (t.zagrania.length) { assert.ok(l.koniec); t.zagrania.forEach((k, i) => { const s = G.stanGry(G.rozdaj(t.ziarno), l.rozgrywajacy, l.miano, t.zagrania.slice(0, i)); assert.ok(G.dozwolone(s.zostalo[s.tura], s.lewa).some(x => G.taSama(x, k)), 'zagranie ' + i); }); }
  assert.ok(!/Coś poszło/.test(await pg.textContent('#panel'))); return t;
};
let roz = 0, zag = 0;
for (let i = 0; i < N; i++) {
  await pg.evaluate(x => { const o = document.querySelector('#okno'), b = [...(o.hidden ? document : o).querySelectorAll('button:not(:disabled)')].filter(b => !(b.dataset.a === 'zeruj') && !(/nastepne|powtorz|sam|menu/.test(b.dataset.a || '') && Math.random() < .8)); const c = b[Math.floor(x * b.length)]; if (c) { c.click(); if (Math.random() < .2) c.click(); } }, rnd());
  if (rnd() < .6) await pg.waitForTimeout(rnd() * 200); if (i % 10 === 0) { const t = await sprawdz(); roz = Math.max(roz, t.wyniki.length); zag = Math.max(zag, t.zagrania.length); }
}
// po wszystkim: daj botom dokończyć
for (let i = 0; i < 80; i++) { const st = await pg.evaluate(() => { const q = s => document.querySelector(s); if (!q('#okno').hidden) { q('#okno [data-a=zamknij]').click(); return; } if (q('[data-a=nastepne]')) return 'koniec'; (q('[data-a=sam]') || q('[data-a=dalej]') || q('[data-b=P]:not(:disabled)'))?.click(); }); if (st) break; await pg.waitForTimeout(400); if (i === 79) throw new Error('gra nie doszła do końca: ' + await pg.textContent('body')); }
await sprawdz(); assert.deepEqual(bledy, []); console.log('OK, rozdań', roz, 'najdłużej zagrań', zag); await br.close();
