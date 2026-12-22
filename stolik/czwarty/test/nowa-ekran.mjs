// Nowa gra w brydżu pyta, gdy jest co stracić: node test/nowa-ekran.mjs [katalog zrzutów].
import { G, assert, gotowe, otworz, rozegraj } from './wspolne.mjs';
const g = await otworz({ rodzaj: 'rober', kat: process.argv[2] }), { pg, T } = g, okno = () => pg.evaluate(() => { const o = document.querySelector('#okno'); return o.hidden ? null : o.dataset.co; });
const menu = async () => { await gotowe(pg); if (await okno() !== 'menu') await pg.click('[data-a=menu]'); await pg.waitForSelector('#okno[data-co=menu]'); }, wybierz = async r => { await menu(); await pg.click(`#okno [data-r=${r}]`); };
// bez własnej odzywki nie ma czego tracić: bez pytania
await gotowe(pg); await wybierz('chicago'); assert.equal(await okno(), null); assert.equal((await T()).gra.rodzaj, 'chicago'); await gotowe(pg);
// własna odzywka: pyta; Nie i × niczego nie zmieniają, Tak zaczyna
await pg.click('[data-b=P]'); await gotowe(pg); const t1 = await T();
for (const nie of ['#okno [data-a=menu]', '#okno .x']) { await wybierz('rober'); assert.equal(await okno(), 'pewno'); assert.match(await pg.textContent('#okno'), /Rozdanie w trakcie przepadnie/); await g.foto('nowa-pytanie'); await pg.click(nie); await pg.waitForSelector('#okno[data-co=menu]'); await pg.click('#okno [data-a=wznow]'); assert.deepEqual(await T(), t1); }
await wybierz('rober'); await pg.click('#okno [data-a=graj-tak]'); assert.equal(await okno(), null); { const t = await T(); assert.equal(t.gra.rodzaj, 'rober'); assert.equal(t.rozdania.length, 0); assert.ok(t.d > t1.d); }
// skończone rozdanie, gra trwa: pyta i nie straszy rozdaniem w trakcie; także z ćwiczenia, które przykrywa grę
await rozegraj(g, G.los(5), { losowo: 0, dograj: 0 }); const t2 = await T(); assert.equal(t2.rozdania.length, 1); await wybierz('chicago'); assert.equal(await okno(), 'pewno'); assert.match(await pg.textContent('#okno'), /skończone rozdania: 1/); assert.doesNotMatch(await pg.textContent('#okno'), /przepadnie/); await pg.click('#okno [data-a=menu]'); await pg.click('#okno [data-a=wznow]');
await pg.evaluate(() => czwarty.spokoj()); await pg.click('#panel [data-a=analiza]'); await pg.click('#okno [data-a=od-nowa]'); await pg.waitForFunction(() => czwarty.stan().cw); await gotowe(pg); assert.ok((await T()).cw); await wybierz('chicago'); assert.equal(await okno(), 'pewno'); await pg.click('#okno [data-a=graj-tak]'); { const t = await T(); assert.equal(t.gra.rodzaj, 'chicago'); assert.equal(t.cw, null); }
await gotowe(pg); console.log('nowa gra: ok'); await g.koniec();
