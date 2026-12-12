// Całe gry w prawdziwej przeglądarce: node test/ekran.mjs [rober|chicago|pojedyncze] [najwyżej rozdań] [http|file|adres] [katalog zrzutów]; Z=ziarno
import { G, assert, gotowe, otworz, rozegraj } from './wspolne.mjs'; import { stanZapisu } from '../src/zapis.js';
const [rodzaj, N, skad, kat] = [process.argv[2] || 'rober', +process.argv[3] || 99, process.argv[4], process.argv[5]], z = +process.env.Z || 3, rnd = G.los(z), g = await otworz({ skad, rodzaj, kat }), { pg, T } = g; let cof = 0, zew = 0, odsw = 0; const kto = {};
for (let i = 0; i < N; i++) {
  if (i === 0 || i % 2) await pg.evaluate(x => czwarty.ziarno(x), 7000 + z * 100 + i);
  const t = await rozegraj(g, rnd, { dograj: i % 3 === 2 ? 24 : 99, poTurze: async (t, l, s) => {
    if (t.odzywki.length && rnd() < .1) { await pg.click(`[data-o="${Math.floor(rnd() * t.odzywki.length)}"]`, { timeout: 500 }).catch(() => {}); await pg.waitForFunction(() => !/…$/.test(document.querySelector('.info').textContent)); zew++; }
    if (s && t.zagrania.length > 8 && rnd() < .03) { await pg.click('[data-a=cofnij]'); await gotowe(pg); cof++; assert.ok((await T()).zagrania.length < t.zagrania.length); return true; }
    if (rnd() < .02) { await pg.reload(); await gotowe(pg); assert.deepEqual((await T()).odzywki, t.odzywki); odsw++; return true; }
  } });
  const st = stanZapisu(t.gra.rodzaj, t.rozdania, 0), o = t.rozdania.at(-1), l = G.stanLicytacji(t.odzywki, t.dealer), opis = (await pg.textContent('.wynik')).replace(/\s+/g, ' ');
  if (!l.pas) { const s = G.stanGry(G.rozdaj(t.ziarno), l.rozgrywajacy, l.miano, t.zagrania); kto['NESW'[l.rozgrywajacy]] = 1; assert.deepEqual([o.lew, o.strona, o.wysokosc, o.miano, o.kontra], [s.lewy[l.rozgrywajacy & 1], l.rozgrywajacy & 1, l.wysokosc, l.miano, l.kontra]); }
  // założenia i rozdający zgodni z zapisem liczonym osobno
  const przed = stanZapisu(t.gra.rodzaj, t.rozdania.slice(0, -1), 0); assert.deepEqual([t.dealer, t.zal], [przed.dealer, przed.zal]);
  if (rodzaj !== 'pojedyncze') for (const x of st.suma) assert.ok(opis.includes(String(x)), opis); console.log(i + 1, opis);
  if (kat && i < 3) await g.foto('koniec-' + i); await pg.click('[data-a=zapis]'); assert.ok((await pg.textContent('table.zapis')).includes(String(st.suma[0]))); if (kat) await g.foto('zapis'); await pg.click('[data-a=zamknij]');
  if (st.koniec) { await pg.click('#panel [data-a=nowa]'); await pg.click('[data-r=chicago]'); await gotowe(pg); assert.deepEqual([(await T()).rozdania.length, (await T()).gra.rodzaj], [0, 'chicago']); console.log('gra skończona'); break; }
  await pg.click('#panel [data-a=nastepne]');
}
for (const [n, w, h] of [['poziom', 1180, 760], ['telefon', 390, 800]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(300); await g.foto(n); const sz = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(sz <= 0, `${n}: za szeroko o ${sz}`); }
console.log(`OK. objaśnienia ${zew}, cofnięcia ${cof}, odświeżenia ${odsw}, rozgrywali ${Object.keys(kto)}`); await g.koniec();
