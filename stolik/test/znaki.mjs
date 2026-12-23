// Znaki mocy (wspolne/znaki.js): w partiach szybkich botów każda karta dostaje poprawny wpis, ekran ma znaki, legenda opisuje każdy znak z ekranu. node test/znaki.mjs (SPEC=mumin|allin)
import assert from 'node:assert/strict'; import { LISTA } from './lista.mjs'; import { MOCE, moc, legenda } from '../wspolne/znaki.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, domyslne, obraz } from '../wspolne/stol.js';
let gier = 0; for (const { id, sciezka } of LISTA) {
  if (!MOCE[id]) continue; gier++; const G = (await import(sciezka)).default, o = domyslne(G), m = nowyMecz(G, o, 5), s = G.rozdaj(m, los(35)), rnd = los(11), widziane = new Set(); let n = 0, ekranow = 0;
  while (!s.koniec && n++ < 200) {
    for (let k = 0; k < 208; k++) if ((k & 127) < 80) for (const stol of [false, true]) { const x = moc(G, s, k, 0, stol); if (x) { assert.ok(typeof x[0] === 'string' && x[0] && x[1] && !/undefined|NaN|null/.test(x[0] + x[1]), `${id} ${k}: ${x}`); } }
    const b = obraz(G, s, m, 0, {}), h = b.reka + b.srodek + Object.values(b.gracze).join(''); for (const z of h.matchAll(/class="moc[^>]*>(.*?)<\/small>/g)) widziane.add(z[1].replace(/<[^>]*>/g, '')); if (/class="moc/.test(h)) ekranow++;
    if (!['gabinet', 'maszyna', 'sen'].includes(id)) { const L = legenda(G, s).join(' '); for (const z of h.matchAll(/data-k="(\d+)"( data-stol)?/g)) { const x = moc(G, s, +z[1], 0, !!z[2]); assert.ok(L.includes(x[1]), `${id}: brak w legendzie ${x}`); } }
    const L = G.ruchy(s), a = G.automat ? G.automat(s, rnd) : null; G.graj(s, a ?? (G.szybki ? G.szybki(s, L, rnd) : L[Math.floor(rnd() * L.length)]));
  }
  assert.ok(ekranow > 0, `${id}: ani jednego znaku na ekranie`); console.log(`${id}: ekranów ze znakami ${ekranow}/${n}, ${[...widziane].join('  ')}`);
}
console.log(`znaki OK, gier ${gier}`);
