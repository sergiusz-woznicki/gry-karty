import assert from 'node:assert/strict'; import G, { sila, plan } from '../gry/zaciag.js'; import { K, R, S, DRUGA } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, obraz, podziel } from '../wspolne/stol.js'; import { klucz } from '../wspolne/bot.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (tryb, z = 1) => { const s = G.rozdaj(nowyMecz(G, { tryb }, z), los(z + 2)); s.tura = 0; s.start = 0; return s; };
// tura gracza p z daną ręką (faza zagraj); Z: karty w złoto
const reka = (s, t, p = s.tura) => { s.tura = p; s.reka = t.slice(); s.faza = 'zagraj'; s.rece = s.g.map(() => []); s.rece[p] = t.filter(k => S(k) !== D); s.zostaje = []; s.kupione = []; return s; };
const zagraj = (s, Z = []) => G.graj(s, Z.length ? { z: Z } : 'wszystko');
// siła koloru z zasad
assert.equal(sila([K(H, 1), K(H, 2), K(H, 12), K(H, 13)]), 6); assert.equal(sila([K(H, 12), K(H, 13)]), 1); assert.equal(sila([K(H, 5), K(H, 3), K(H, 1)]), 7); assert.equal(sila([]), 0);
// rynek: cztery stosy w kolejności 3 3 4 4 5 5 6 6 W W D D K K 7 7 8 8 9 9 10 10, bez losu (każde rozdanie takie samo)
let s = nowe('2'); const kol = [3, 3, 4, 4, 5, 5, 6, 6, 11, 11, 12, 12, 13, 13, 7, 7, 8, 8, 9, 9, 10, 10]; for (let c = 0; c < 4; c++) { assert.deepEqual(s.rynek[c].map(R), kol); assert.ok(s.rynek[c].every(k => S(k) === c)); }
assert.deepEqual(nowe('2', 5).rynek, s.rynek); assert.deepEqual(G.losuj(s, 0, los(9)).rynek, s.rynek);
// złoto z pojedynczych kart: ♥ 5 i ♥ 3, jedna w złoto: leczy 5, złoto 1 (bez murów)
s = nowe('2'); s.g[0].zycie = 10; reka(s, [K(H, 5), K(H, 3)]); zagraj(s, [K(H, 3)]); assert.equal(s.zloto, 1); assert.equal(s.g[0].zycie, 15); assert.match(s.dzial.tekst, /W złoto: 3♥/);
s = nowe('2'); s.g[0].zycie = 10; reka(s, [K(H, 5), K(H, 3)]); zagraj(s); assert.equal(s.g[0].zycie, 16); assert.equal(s.zloto, 0); assert.match(s.dzial.tekst, /nic w złoto/);
s = nowe('2'); s.g[0].zycie = 24; reka(s, [K(H, 5), K(H, 3)]); zagraj(s); assert.equal(s.g[0].zycie, 25); // leczenie do 25
s = nowe('k1'); s.zycie = 28; reka(s, [K(H, 5), K(H, 3)]); zagraj(s); assert.equal(s.zycie, 30); // koop do 30
// ♦ zawsze działa, z murami: siła ♦ + 1 za każdy mur + 1 za kartę w złoto
s = nowe('2'); s.g[0].mury = [K(C, 4), K(C, 9)]; reka(s, [K(D, 5), K(D, 3), K(P, 2)]); zagraj(s, [K(P, 2)]); assert.equal(s.zloto, 6 + 2 + 1);
// atak mniejszy od muru: mur stoi, nic nie przechodzi, mur nie spada (regresja: „palisada zatrzymała 4”)
s = nowe('2'); s.g[1].mury = [K(C, 7)]; reka(s, [K(P, 4)]); zagraj(s); assert.equal(s.g[1].zycie, 25); assert.deepEqual(s.g[1].mury, [K(C, 7)]); assert.equal(s.g[1].zuz.length, 0); assert.match(s.dzial.tekst, /mur 7♣ stoi, nic nie przechodzi/); assert.doesNotMatch(s.dzial.tekst, /zburzony/);
// atak równy murowi burzy go (mur na zużyte właściciela), nic nie rani; większy: reszta rani
s = nowe('2'); s.g[1].mury = [K(C, 7)]; reka(s, [K(P, 7)]); zagraj(s); assert.equal(s.g[1].zycie, 25); assert.deepEqual(s.g[1].mury, []); assert.deepEqual(s.g[1].zuz, [K(C, 7)]);
s = nowe('2'); s.g[1].mury = [K(C, 7)]; reka(s, [K(P, 8)]); zagraj(s); assert.equal(s.g[1].zycie, 24); assert.deepEqual(s.g[1].mury, []); assert.match(s.dzial.tekst, /mur 7♣ zburzony, rani 1/);
// tylko najwyższy mur blokuje: mury 3 7 5; atak 6 nie rusza nic, atak 9 burzy 7 i rani 2, reszta stoi
const m3 = () => [K(C, 3), K(C, 7), K(C, 5)]; s = nowe('2'); s.g[1].mury = m3(); reka(s, [K(P, 6)]); zagraj(s); assert.equal(s.g[1].zycie, 25); assert.equal(s.g[1].mury.length, 3);
s = nowe('2'); s.g[1].mury = m3(); reka(s, [K(P, 9)]); zagraj(s); assert.equal(s.g[1].zycie, 23); assert.deepEqual(s.g[1].mury.map(R).sort(), [3, 5]);
// bez murów atak rani w całości; figura-mur = 10
s = nowe('2'); reka(s, [K(P, 6), K(P, 4)]); zagraj(s); assert.equal(s.g[1].zycie, 25 - 7); s = nowe('2'); s.g[1].mury = [K(C, 13)]; reka(s, [K(P, 8), K(P, 1)]); zagraj(s); assert.equal(s.g[1].zycie, 25); assert.equal(s.g[1].mury.length, 1);
// ♣ staje murem (as 1, figura 10), czwarty zastępuje najniższy, który idzie na zużyte; nowe mury dają złoto dopiero od następnej tury
s = nowe('2'); reka(s, [K(C, 1), K(C, 13)]); zagraj(s); assert.deepEqual(s.g[0].mury.map(R).sort((a, b) => a - b), [1, 13]); assert.equal(s.zloto, 0);
s = nowe('2'); s.g[0].mury = [K(C, 3), K(C, 5), K(C, 9)]; reka(s, [K(C, 7)]); zagraj(s); assert.deepEqual(s.g[0].mury.map(R).sort((a, b) => a - b), [5, 7, 9]); assert.deepEqual(s.g[0].zuz, [K(C, 3)]); assert.equal(s.zloto, 3);
s = nowe('2'); reka(s, [K(C, 8)]); zagraj(s, [K(C, 8)]); assert.equal(s.g[0].mury.length, 0); assert.equal(s.zloto, 1); // ♣ w złoto: bez muru
// kupno: tylko wierzchnia karta stosu, na którą stać; kupione idzie na zużyte
s = nowe('2'); reka(s, [K(D, 4)]); zagraj(s); const L = G.ruchy(s); assert.deepEqual(L.filter(x => x !== 'koniec').map(R).sort(), [3, 3, 3, 3]); assert.ok(L.includes('koniec'));
const k3 = s.rynek[C][0]; G.graj(s, k3); assert.equal(s.zloto, 1); assert.equal(R(s.rynek[C][0]), 3); assert.ok(G.ruchy(s).every(x => x === 'koniec')); G.graj(s, 'koniec'); assert.equal(s.faza, 'wyrzuc'); G.graj(s, 'nie'); assert.ok(s.g[0].zuz.includes(k3)); assert.equal(s.tura, 1);
// koniec we dwoje: dwa puste stosy po turze nie zaczynającego kończą grę, po turze zaczynającego tura drugiego jeszcze się odbywa; wygrywa więcej życia, potem więcej murów
const koncz = (s, p) => { G.graj(s, 'koniec'); G.graj(s, 'nie'); };
s = nowe('2'); s.rynek[0] = []; s.rynek[1] = []; s.g[0].zycie = 20; s.g[1].zycie = 18; reka(s, [K(P, 1)], 0); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(!s.koniec && s.tura === 1); reka(s, [K(P, 1)], 1); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]);
s = nowe('2'); s.start = 1; s.rynek[0] = []; s.rynek[1] = []; s.g[0].zycie = 20; s.g[1].zycie = 20; s.g[0].mury = [K(C, 4)]; reka(s, [K(P, 1)], 0); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]);
s = nowe('2'); s.start = 1; s.rynek[0] = []; s.rynek[1] = []; s.g[0].zycie = 20; s.g[1].zycie = 20; reka(s, [K(P, 1)], 1); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(!s.koniec && s.tura === 0); reka(s, [K(P, 1)], 0); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [0, 0]);
s = nowe('2'); s.g[1].zycie = 3; reka(s, [K(P, 5)]); zagraj(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]); // życie 0
// koop: po turze gracza wróg bierze dwie wierzchnie karty w kolejności ♠ ♥ ♣ ♦ ♠ ..., pusty stos pomija; wskaźnik krąży przez całą grę
const turaKoop = s => { reka(s, [K(D, 1)], s.tura); zagraj(s); G.graj(s, 'koniec'); G.graj(s, 'nie'); };
s = nowe('k1'); const w0 = s.rynek.map(t => t[0]); turaKoop(s); assert.deepEqual(s.wrogOst, [w0[P], w0[H]]); assert.equal(s.zycie, 30 - R(w0[P]) + 0); assert.equal(s.wrog, 80); turaKoop(s); assert.deepEqual(s.wrogOst, [w0[C], w0[D]]); assert.equal(s.mur, R(w0[C])); turaKoop(s); assert.equal(S(s.wrogOst[0]), P); assert.equal(S(s.wrogOst[1]), H);
s = nowe('k1'); s.rynek[H] = []; turaKoop(s); assert.deepEqual(s.wrogOst.map(S), [P, C]); turaKoop(s); assert.deepEqual(s.wrogOst.map(S), [D, P]); // pusty ♥ pominięty
s = nowe('k1'); s.rynek[P] = [K(P, 12)]; turaKoop(s); assert.equal(s.zycie, 20); // figura = 10; potem ♠ pusty
s = nowe('k1'); s.rynek[P] = [K(P, 9)]; s.g[0].mury = [K(C, 4), K(C, 6)]; turaKoop(s); assert.equal(s.zycie, 30 - 3); assert.deepEqual(s.g[0].mury.map(R), [4]); // atak wroga burzy najwyższy mur, reszta rani
s = nowe('k1'); s.rynek[P] = [K(P, 4)]; s.g[0].mury = [K(C, 8)]; turaKoop(s); assert.equal(s.zycie, 30); assert.deepEqual(s.g[0].mury.map(R), [8]); // mur stoi
s = nowe('k1'); s.wrog = 70; s.rynek[H] = [K(H, 5)]; s.rynek[P] = [K(P, 3)]; turaKoop(s); assert.equal(s.wrog, 75); s.rynek[H] = [K(H, 9)]; s.kol = 1; turaKoop(s); assert.equal(s.wrog, 80); // wróg leczy do początkowego życia
s = nowe('k1'); for (const t of s.rynek) t.length = 1; s.rynek[P] = [K(P, 3)]; turaKoop(s); assert.deepEqual(s.wrogOst.length, 2); turaKoop(s); assert.ok(!s.koniec); turaKoop(s); assert.ok(s.koniec && s.wygrana === false); // pusty rynek: przegrana
// koop: atak graczy na mur wroga: mniejszy stoi, nie mniejszy burzy, reszta rani
s = nowe('k1'); s.mur = 8; reka(s, [K(P, 6)]); zagraj(s); assert.equal(s.mur, 8); assert.equal(s.wrog, 80); s = nowe('k1'); s.mur = 8; reka(s, [K(P, 10)]); zagraj(s); assert.equal(s.mur, 0); assert.equal(s.wrog, 78);
s = nowe('k1'); s.wrog = 5; reka(s, [K(P, 9)]); zagraj(s); assert.ok(s.koniec && s.wygrana);
for (const [t, n, w] of [['k1', 1, 80], ['k2', 2, 50], ['k3', 3, 40], ['k1t', 1, 100], ['k2t', 2, 60], ['k3t', 3, 50]]) { s = nowe(t); assert.equal(s.g.length, n); assert.equal(s.wrog, w); assert.equal(s.zycieMax, 30); }
// każdy ruch z ruchy() da się wyklikać: zagrać = zaznaczyć karty w złoto (albo „Wszystko działa”), kupno i wyrzucenie = kliknąć kartę (przycisk z data-r); ruch z zaznacz jest zaakceptowany przez graj
for (const tryb of ['2', 'k2']) for (let z = 1; z <= 6; z++) { const m = nowyMecz(G, { tryb }, z), s = G.rozdaj(m, los(z)), l = los(z + 40); let n = 0;
  while (!s.koniec && n++ < 4000) { const L = G.ruchy(s); assert.equal(new Set(L.map(klucz)).size, L.length); const o = obraz(G, s, m, 0, {}), html = o.srodek + o.reka;
    if (s.tura === 0) for (const r of L) { if (typeof r === 'string') { assert.ok(o.d.przyciski.includes(r)); continue; }
      if (typeof r === 'object') { const t = r.z.map(k => 'k' + k); assert.ok(t.every(x => html.includes(`data-t="${x}"`)), 'karta w złoto jest na ekranie'); assert.equal(klucz(G.zaznacz(s, r.z)), klucz(r)); assert.ok(podziel(G, s, L, t.slice(0, 1)).mozna.has(t[0])); }
      else { assert.ok(html.includes(`data-r="${r}"`), `ruch ${G.etykieta(s, r)} jest klikalny na ekranie (${s.faza})`); assert.equal(G.zaznacz(s, [r]), r); } }
    G.graj(s, G.szybki(s, L, l)); } assert.ok(s.koniec); }
console.log('zaciag: zasady OK');
