// Cofnij, gdy bot myśli: node test/cofnij-ekran.mjs (w czwarty/, po budowie). Przycisk jest, cofa od razu do mojej decyzji, spóźniony ruch bota nie wchodzi.
import { G, assert, gotowe, otworz, rozegraj } from './wspolne.mjs';
const g = await otworz(), { pg, T } = g; let ile = 0; await pg.evaluate(() => { sessionStorage.setItem('test-ms', 8000); czwarty.ziarno(7300); });
await rozegraj(g, G.los(3), { poTurze: async (t, l, s) => {
  if (ile > 2 || !s || t.zagrania.length < 2) return false;
  await pg.evaluate(() => { document.querySelector('.karta:not([aria-disabled])').click(); }); await pg.waitForTimeout(20); if (!/myśli/.test(await pg.textContent('#panel'))) return true;
  const n = (await T()).zagrania.length; await pg.evaluate(() => document.querySelector('#panel [data-a=cofnij]').click()); const po = (await T()).zagrania.length; assert.ok(po < n); await pg.waitForTimeout(2500); assert.equal((await T()).zagrania.length, po, 'spóźniony ruch bota'); ile++; return true; } });
assert.ok(ile > 0, 'bot ani razu nie myślał'); await g.koniec(); console.log('cofnij w trakcie myślenia: ok, razy', ile);
