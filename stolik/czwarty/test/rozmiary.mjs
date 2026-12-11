// Czy na każdym ekranie wszystko mieści się bez przewijania, na każdym etapie: node test/rozmiary.mjs [katalog zrzutów]
import { G, assert, gotowe, otworz, rozegraj } from './wspolne.mjs';
const EKRANY = [[360, 640], [390, 760], [480, 800], [600, 760], [620, 840], [702, 860], [800, 1180], [640, 360], [760, 480], [840, 520], [936, 580], [1180, 760], [1400, 900]], g = await otworz({ kat: process.argv[2] }), { pg } = g, rnd = G.los(2); const naj = {};
async function sprawdz(etap) {
  for (const [w, h] of EKRANY) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(40);
    const m = await pg.evaluate(() => { const poza = [...document.querySelectorAll('#gora *, #stol button, #stol .kto, #panel button')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1); }).length, k = [...document.querySelectorAll('#S .karta')].map(e => e.getBoundingClientRect()); return { poza, u: +getComputedStyle(document.documentElement).getPropertyValue('--u'), karta: k.length ? Math.round(Math.min(...k.map(r => Math.min(r.width, r.height)))) : null }; });
    assert.equal(m.poza, 0, `${etap} ${w}x${h}: poza ekranem ${m.poza}`); (naj[`${w}x${h}`] ??= {})[etap] = m.u + (m.karta ? `/${m.karta}px` : ''); if (process.argv[2] && ((w === 620) || (w === 936) || w === 390)) await g.foto(`e-${w}-${etap}`);
  }
  await pg.setViewportSize({ width: 800, height: 1180 });
}
const juz = new Set(); const raz = async e => { if (!juz.has(e)) { juz.add(e); await sprawdz(e); } };
for (const z of [7301, 7304, 7305, 7311]) { // różni rozgrywający
  await pg.evaluate(x => czwarty.ziarno(x), z); await gotowe(pg);
  await rozegraj(g, rnd, { losowo: 0, dograj: 20, poTurze: async (t, l, s) => { if (!l.koniec) await raz(t.odzywki.length > 5 ? 'licytacja-dluga' : 'licytacja'); else if (t.zagrania.length < 8) { const e = 'gra-' + 'NESW'[l.rozgrywajacy]; if (!juz.has(e)) { await pg.click('[data-a=podpowiedz]'); await gotowe(pg); await raz(e); } } } });
  await raz('koniec'); await pg.click('#panel [data-a=nastepne], #panel [data-a=nowa]'); if (await pg.$('[data-r=rober]')) await pg.click('[data-r=rober]'); await gotowe(pg);
}
console.table(naj); console.log('OK', [...juz].join(', ')); await g.koniec();
