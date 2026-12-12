// „?” w roberze i chicago: okno od razu, znaczenia odzywek dochodzą w tle ze znacznikiem, potem idą do Claude'a;
// także zaraz po poprzednim rozdaniu, gdy jego analiza jeszcze trwa (wątek licytacji: analiza w tle ustępuje pilnym): node test/pomoc-ekran.mjs [katalog zrzutów]
import { G, assert, gotowe, otworz, rozegraj } from './wspolne.mjs';
for (const rodzaj of ['rober', 'chicago']) {
  const g = await otworz({ rodzaj, kat: process.argv[2] }), { pg, T, ctx } = g;
  await pg.evaluate(() => czwarty.ziarno(7399)); await rozegraj(g, G.los(3), { losowo: .5, dograj: 0 }); const r0 = (await pg.evaluate(() => czwarty.baza.wszystkie())).at(-1); await pg.evaluate(r => czwarty.baza.zapisz(...[1, 2, 3, 4, 5, 6].map(i => ({ ...r, id: r.id + '-k' + i, analiza: undefined }))), r0); // zaległa analiza kilku rozdań, jak na wolnym tablecie
  await pg.click('#panel [data-a=nastepne]'); // analiza rusza teraz w tle
  let z = 7400; for (;; z++) { await pg.evaluate(n => czwarty.ziarno(n), z); await gotowe(pg); if ((await T()).odzywki.some(o => o !== 'P')) break; } // ktoś już otworzył przed S
  const analiza = (await pg.evaluate(() => czwarty.baza.wszystkie())).some(r => !r.analiza);
  const t0 = Date.now(); await pg.click('[data-a=pomoc]'); await pg.waitForSelector('#okno[data-co=pomoc]'); const ms = Date.now() - t0;
  assert.match(await pg.textContent('#okno'), /Licytacja: twoja odzywka/); assert.match(await pg.textContent('#pomoc-stan'), /Dopisuję/); await g.foto(rodzaj + '-pomoc');
  await pg.waitForFunction(() => /gotowy/.test(document.querySelector('#pomoc-stan').textContent), null, { timeout: 60000 }); const gotowy = Date.now() - t0;
  const adresy = []; await ctx.route('https://claude.ai/**', q => { adresy.push(q.request().url()); q.fulfill({ contentType: 'text/html', body: 'claude' }); });
  await Promise.all([ctx.waitForEvent('page'), pg.click('#okno [data-a=pomoc-claude]')]); await pg.waitForTimeout(300);
  assert.match(new URL(adresy[0]).searchParams.get('prompt'), /Licytacja: .*\[[^\]]+\]/, 'znaczenia w opisie');
  await pg.click('[data-a=zamknij]'); const t1 = Date.now(); await pg.click('[data-a=pomoc]'); await pg.waitForFunction(() => /gotowy/.test(document.querySelector('#pomoc-stan')?.textContent), null, { timeout: 5000 });
  console.log(`${rodzaj} (ziarno ${z}, analiza poprzedniego ${analiza ? 'jeszcze trwa' : 'już skończona'}): okno ${ms} ms, znaczenia ${gotowy} ms, drugi raz gotowe po ${Date.now() - t1} ms`);
  assert.ok(ms < 1000, 'okno od razu'); await g.koniec();
}
console.log('OK');
