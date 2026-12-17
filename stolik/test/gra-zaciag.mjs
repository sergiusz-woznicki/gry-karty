import assert from 'node:assert/strict'; import G, { sila, plan } from '../gry/zaciag.js'; import { K, R, S, DRUGA } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { kolejnyMecz, nowyMecz, obraz, podziel } from '../wspolne/stol.js'; import { klucz } from '../wspolne/bot.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (tryb, z = 1) => { const s = G.rozdaj(nowyMecz(G, { tryb }, z), los(z + 2)); s.tura = 0; s.start = 0; return s; };
// tura gracza p z daną ręką (faza zagraj); Z: karty w złoto
const reka = (s, t, p = s.tura) => { s.tura = p; s.reka = t.slice(); s.faza = 'zagraj'; s.rece = s.g.map(() => []); s.rece[p] = t.filter(k => S(k) !== D); s.zostaje = []; s.kupione = []; return s; };
const zagraj = (s, Z = []) => G.graj(s, Z.length ? { z: Z } : 'wszystko');
// siła koloru z zasad
assert.equal(sila([K(H, 1), K(H, 2), K(H, 12), K(H, 13)]), 6); assert.equal(sila([K(H, 12), K(H, 13)]), 1); assert.equal(sila([K(H, 5), K(H, 3), K(H, 1)]), 7); assert.equal(sila([]), 0);
// rynek: losowy rząd n kart (nowe z prawej) i zakryta talia; razem 88 kart bez asów i dwójek; opcja szerokości 5-30; bot nie zna kolejności talii rynku
let s = nowe('2'); for (const n of ['5', '6', '7', '8', '9', '10', '15', '20', '25', '30']) { const x = G.rozdaj(nowyMecz(G, { tryb: '2', rynek: n }, 1), los(3)), w = [...x.rynek, ...x.tal]; assert.equal(x.rynek.length, +n); assert.equal(new Set(w).size, 88); assert.ok(w.every(k => R(k) >= 3 && R(k) <= 13)); }
assert.notDeepEqual(nowe('2', 5).rynek, s.rynek); { const x = G.losuj(s, 0, los(9)); assert.deepEqual(x.rynek, s.rynek); assert.notDeepEqual(x.tal, s.tal); assert.deepEqual(x.tal.slice().sort(), s.tal.slice().sort()); }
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
// kupno: dowolna karta rynku, na którą stać; od razu zastępuje ją nowa z prawej; kupione idzie na zużyte
const rzad = (s, t) => { s.rynek = t.slice(); return s; }; s = rzad(nowe('2'), [K(C, 3), K(P, 12), K(H, 4), K(D, 9), K(P, 3)]); reka(s, [K(D, 4)]); zagraj(s); const L = G.ruchy(s); assert.deepEqual(L, [K(C, 3), K(H, 4), K(P, 3), 'koniec']);
const nowa = s.tal[s.tal.length - 1], k3 = K(C, 3); G.graj(s, k3); assert.equal(s.zloto, 1); assert.deepEqual(s.rynek, [K(P, 12), K(H, 4), K(D, 9), K(P, 3), nowa]); G.graj(s, 'koniec'); assert.equal(s.faza, 'wyrzuc'); G.graj(s, 'nie'); assert.ok(s.g[0].zuz.includes(k3)); assert.equal(s.tura, 1);
// nic nie kupiłem: wybrana karta wypada z rynku i z gry; w koopie nie
s = rzad(nowe('2'), [K(C, 3), K(P, 12), K(H, 4), K(D, 9), K(P, 3)]); reka(s, [K(D, 4)]); zagraj(s); G.graj(s, 'koniec'); assert.equal(s.faza, 'odplyw'); assert.equal(G.ruchy(s).length, 5); const t0 = s.tal.length; G.graj(s, K(P, 12)); assert.ok(!s.rynek.includes(K(P, 12)) && s.rynek.length === 5 && s.tal.length === t0 - 1); assert.equal(s.faza, 'wyrzuc');
s = nowe('k1'); reka(s, [K(D, 4)]); zagraj(s); G.graj(s, 'koniec'); assert.equal(s.faza, 'wyrzuc');
// koniec we dwoje: pusta talia rynku po turze nie zaczynającego kończy grę, po turze zaczynającego tura drugiego jeszcze się odbywa; wygrywa więcej życia, potem więcej murów
const koncz = s => { G.graj(s, 'koniec'); if (s.faza === 'odplyw') G.graj(s, s.rynek[0]); G.graj(s, 'nie'); };
s = nowe('2'); s.tal = []; s.g[0].zycie = 20; s.g[1].zycie = 18; reka(s, [K(P, 1)], 0); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(!s.koniec && s.tura === 1); reka(s, [K(P, 1)], 1); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]);
s = nowe('2'); s.start = 1; s.tal = []; s.g[0].zycie = 20; s.g[1].zycie = 20; s.g[0].mury = [K(C, 4)]; reka(s, [K(P, 1)], 0); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]);
s = nowe('2'); s.start = 1; s.tal = []; s.g[0].zycie = 20; s.g[1].zycie = 20; reka(s, [K(P, 1)], 1); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(!s.koniec && s.tura === 0); reka(s, [K(P, 1)], 0); zagraj(s, [K(P, 1)]); koncz(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [0, 0]);
s = nowe('2'); s.g[1].zycie = 3; reka(s, [K(P, 5)]); zagraj(s); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]); // życie 0
// koop: po turze gracza wróg bierze z rynku dwie karty z lewej (najstarsze), rynek się uzupełnia
const turaKoop = s => { reka(s, [K(D, 1)], s.tura); zagraj(s); G.graj(s, 'koniec'); G.graj(s, 'nie'); };
const wr = (t, f) => { const s = rzad(nowe('k1'), t); if (f) f(s); turaKoop(s); return s; };
s = wr([K(P, 5), K(D, 9), K(C, 4), K(H, 3), K(H, 4)]); assert.deepEqual(s.wrogOst, [K(P, 5), K(D, 9)]); assert.equal(s.zycie, 25); assert.equal(s.wrog, 130); assert.equal(s.rynek.length, 5); assert.deepEqual(s.rynek.slice(0, 3), [K(C, 4), K(H, 3), K(H, 4)]); s.wrog = 120; turaKoop(s); assert.equal(s.mur, 4); assert.equal(s.wrog, 123);
s = wr([K(P, 12), K(D, 3)]); assert.equal(s.zycie, 20); // figura = 10
s = wr([K(P, 9), K(D, 3)], s => { s.g[0].mury = [K(C, 4), K(C, 6)]; }); assert.equal(s.zycie, 27); assert.deepEqual(s.g[0].mury.map(R), [4]); // atak wroga burzy najwyższy mur, reszta rani
s = wr([K(P, 4), K(D, 3)], s => { s.g[0].mury = [K(C, 8)]; }); assert.equal(s.zycie, 30); assert.deepEqual(s.g[0].mury.map(R), [8]); // mur stoi
s = wr([K(H, 5), K(H, 9)], s => { s.wrog = 121; }); assert.equal(s.wrog, 130); // wróg leczy do początkowego życia
s = wr([K(C, 9), K(C, 4)]); assert.equal(s.mur, 9); // mur wroga: zostaje wyższy
s = wr([K(D, 3)], s => { s.tal = []; }); assert.ok(s.koniec && s.wygrana === false); // pusty rynek: przegrana
// koop: atak graczy na mur wroga: mniejszy stoi, nie mniejszy burzy, reszta rani
s = nowe('k1'); s.mur = 8; reka(s, [K(P, 6)]); zagraj(s); assert.equal(s.mur, 8); assert.equal(s.wrog, 130); s = nowe('k1'); s.mur = 8; reka(s, [K(P, 10)]); zagraj(s); assert.equal(s.mur, 0); assert.equal(s.wrog, 128);
s = nowe('k1'); s.wrog = 5; reka(s, [K(P, 9)]); zagraj(s); assert.ok(s.koniec && s.wygrana);
for (const [t, n, w] of [['k1', 1, 130], ['k2', 2, 100], ['k3', 3, 60], ['k1t', 1, 220], ['k2t', 2, 180], ['k3t', 3, 100]]) { s = nowe(t); assert.equal(s.g.length, n); assert.equal(s.wrog, w); assert.equal(s.zycieMax, 30); }
// każdy ruch z ruchy() da się wyklikać: zagrać = zaznaczyć karty w złoto (albo „Wszystko działa”), kupno i wyrzucenie = kliknąć kartę (przycisk z data-r); ruch z zaznacz jest zaakceptowany przez graj
for (const tryb of ['2', 'k2']) for (let z = 1; z <= 6; z++) { const m = nowyMecz(G, { tryb }, z), s = G.rozdaj(m, los(z)), l = los(z + 40); let n = 0;
  while (!s.koniec && n++ < 4000) { const L = G.ruchy(s); assert.equal(new Set(L.map(klucz)).size, L.length); const o = obraz(G, s, m, 0, {}), html = o.srodek + o.reka; if (s.faza === 'zagraj') assert.ok(L.includes('wszystko'), 'można zagrać bez oddawania kart w złoto');
    if (s.tura === 0) for (const r of L) { if (typeof r === 'string') { assert.ok(o.d.przyciski.includes(r)); continue; }
      if (typeof r === 'object') { const t = r.z.map(k => 'k' + k); assert.ok(t.every(x => html.includes(`data-t="${x}"`)), 'karta w złoto jest na ekranie'); assert.equal(klucz(G.zaznacz(s, r.z)), klucz(r)); assert.ok(podziel(G, s, L, t.slice(0, 1)).mozna.has(t[0])); }
      else { assert.ok(html.includes(`data-r="${r}"`), `ruch ${G.etykieta(s, r)} jest klikalny na ekranie (${s.faza})`); assert.equal(G.zaznacz(s, [r]), r); } }
    G.graj(s, G.szybki(s, L, l)); } assert.ok(s.koniec); }
// ruch bota tylko w dzienniku (G.opis), z tym, co kupił; środek stołu go nie powtarza
for (const tryb of ['2', 'k2']) { const m = nowyMecz(G, { tryb }, 1), s = G.rozdaj(m, los(1)), l = los(5); let n = 0, kupna = 0; while (!s.koniec && n++ < 4000) { const r = G.szybki(s, G.ruchy(s), l), o = G.opis(s, r); if (s.faza === 'kupno' && r !== 'koniec') { assert.match(o, /^kupno .+ za \d+$/); kupna++; } const p = s.tura; G.graj(s, r); if (p) assert.doesNotMatch(obraz(G, s, m, 0, { mysli: true }).srodek, /zagrał|kupione|wróg wziął/); } assert.ok(kupna > 5); }
// kolejne gry zaczyna się na zmianę; porzucona bez ruchu nie zmienia kolejki; w koopie zawsze ty
{ let m = nowyMecz(G, { tryb: '2' }, 1), k = 1; const z = () => k++ * 7919; for (let i = 0; i < 20; i++) { const x = kolejnyMecz(G, { tryb: '2' }, m, true, z); assert.equal(x.start, 1 - m.start); assert.equal(kolejnyMecz(G, { tryb: '2' }, x, false, z).start, x.start); m = x; } assert.equal(kolejnyMecz(G, { tryb: 'k2' }, { n: 2, start: 0 }, true, z).start, 0); }
console.log('zaciag: zasady OK');
