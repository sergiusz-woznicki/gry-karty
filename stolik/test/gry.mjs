// Wszystkie gry w Node: node test/gry.mjs [id...]. Zasady się domykają, karty się nie gubią, bot i ekran nie znają cudzych kart, bot wygrywa z losowym.
import assert from 'node:assert/strict'; import { readdirSync } from 'node:fs'; import { LISTA, szczegolowe as szcz } from './lista.mjs'; import { los } from '../wspolne/los.js'; import { klucz, kopia, kto, mysl } from '../wspolne/bot.js'; import { domyslne, nowyMecz, obraz, odtworz, podziel, przebieg, przedRuchem, tokeny, wpis, zamknij } from '../wspolne/stol.js'; import { karta } from '../wspolne/karty.js';
// CZESC=k/n (test/rownolegle.mjs): tylko co n-te połączenie opcji od k; k = n: tylko siła bota i test szczegółowy
const CZ = process.env.CZESC ? process.env.CZESC.split('/').map(Number) : null, tylko = process.argv.slice(2), N = +process.env.N || 30, PROB = +process.env.PROB || 60, szczegolowe = szcz(LISTA[0]?.pref || 'gra-');
const wszystkieOpcje = G => (G.opcje || []).reduce((a, o) => a.flatMap(x => (o.dom !== undefined ? [[o.dom]] : o.lista).map(([v]) => ({ ...x, [o.id]: v }))), [{}]).filter(o => !G.testOpcje || G.testOpcje(o)); // opcje z dom (liczby, np. własna armia): tylko domyślna
const posortuj = t => t.slice().sort((a, b) => a - b), widok = (G, s, m, ja) => { const o = obraz(G, s, m, ja); return JSON.stringify([o.gora, o.gracze, o.srodek, o.reka, o.L, o.d.przyciski.map(r => G.etykieta ? G.etykieta(s, r) : r), o.w.pytanie]); };
// każdy legalny ruch gracza da się wyklikać tak jak na ekranie: jego znaczniki są na ekranie i aktywne po kolei, a na końcu wybiera się właśnie on
// (tak wyszedł bug kupna w Zaciągu: rynek miał inne znaczniki niż ruchy, a klikający losowo test w Chrome klikał wtedy „Koniec zakupów”)
function klikalne(G, s, m, rnd) {
  if ((G.zaznacz && !(G.pola && G.pola(s))) || kto(G, s) !== 0) return; const L = G.ruchy(s); if (L.length < 2) return; const o = obraz(G, s, m, 0, {}), html = o.gora + Object.values(o.gracze).join('') + o.srodek + o.reka, jest = new Set([...html.matchAll(/data-t="([^"]+)"/g)].map(x => x[1]));
  const proba = L.length > 30 ? Array.from({ length: 30 }, () => L[Math.floor(rnd() * L.length)]) : L;
  for (const r of proba) { const t = tokeny(G, s, r); if (!t) continue; const nazwa = () => `ruch „${String(G.etykieta ? G.etykieta(s, r) : r).replace(/<[^>]*>/g, '')}” (${t.join(' ')})`;
    const brak = t.filter(x => !jest.has(x)); if (brak.length) assert.fail(`${nazwa()}: na ekranie nie ma ${brak.join(' ')}`);
    const z = []; for (const x of t) { const d = podziel(G, s, L, z); if (!d.mozna.has(x) && !z.includes(x)) assert.fail(`${nazwa()}: po ${z.join(' ') || 'niczym'} nie da się kliknąć ${x}`); z.push(x); }
    const d = podziel(G, s, L, z); if (!d.gotowy || klucz(d.gotowy.r) !== klucz(r)) assert.fail(`${nazwa()}: po kliknięciu wszystkich wybiera się ${d.gotowy ? `inny ruch (${klucz(d.gotowy.r)})` : 'nic'}`); }
}
// tekst ekranu gracza 0 i wszystkie karty jako tekst (dziennik bota nie może wymienić karty, której gracz nie widzi)
const tekstH = h => String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '), ekranTekst = (G, s, m) => { const o = obraz(G, s, m, 0); return tekstH(o.gora + Object.values(o.gracze).join(' ') + o.srodek + o.reka); };
const zbior = (G, s) => { const t = typeof G.talia === 'string' ? G.zbior : G.talia; return typeof t === 'function' ? (s ? t(s) : true) : t; }; // G.talia tekstowe = skóra kart kolekcji (spec/talie.js), wtedy komplet kart podaje G.zbior
const WSZYSTKIE = []; for (let c = 0; c < 4; c++) for (let r = 1; r <= 14; r++) WSZYSTKIE.push([c * 16 + r, tekstH(karta(c * 16 + r)).trim()]);
for (const { id: g, sciezka, pref } of LISTA) {
  if (tylko.length && !tylko.includes(g)) continue;
  const G = (await import(sciezka)).default, rnd = los(5), opcje = wszystkieOpcje(G); let ruchow = 0, rozdan = 0, maks = 0, inne = 0, proby = 0, meczy = 0, t0 = performance.now(); assert.equal(G.id, g); assert.ok(G.nazwa && G.krotko && G.wersja && G.plik);
  for (const [io, o] of opcje.entries()) if (!CZ || io % CZ[1] === CZ[0]) for (let i = 0; i < Math.max(2, Math.ceil(N / opcje.length)); i++) {
    let m = nowyMecz(G, o, i * 31 + io); const ruchy = [], z = i * 1000 + io * 7 + 1, s = G.rozdaj(m, los(z)); let n = 0; const ctx = () => `${g} ${JSON.stringify(o)} ziarno ${z} po ${JSON.stringify(ruchy.slice(-6))} (${ruchy.length})`;
    try {
      while (!s.koniec) {
        const a = G.automat && G.automat(s, rnd), L = a !== null && a !== undefined && a !== false && G.automat ? [a] : G.ruchy(s); assert.ok(L.length, 'brak ruchów'); assert.equal(new Set(L.map(klucz)).size, L.length, 'powtórzone ruchy');
        if (zbior(G)) assert.deepEqual(posortuj(G.karty(s)), posortuj(zbior(G, s)), 'karty się nie zgadzają');
        if (n % (i < 3 ? 3 : 11) === i % 3 && !G.automat?.(s, rnd)) for (let p = 0; p < (G.tylkoMoje ? 1 : m.n); p++) { // losowanie zachowuje wszystko, co gracz widzi, i nie zdradza reszty
          const d = G.losuj(s, p, rnd); const a1 = widok(G, d, m, p), a2 = widok(G, s, m, p); if (a1 !== a2) { let q = 0; while (a1[q] === a2[q]) q++; assert.fail(`widok gracza ${p} zdradza albo gubi informację: ...${a2.slice(q - 120, q + 80)}... zamiast ...${a1.slice(q - 20, q + 80)}`); } if (zbior(G)) assert.deepEqual(posortuj(G.karty(d)), posortuj(zbior(G, s)), 'losuj gubi karty'); proby++; if (JSON.stringify(d) !== JSON.stringify(s)) inne++;
          if (p === 0 && Array.isArray(s.rece) && !G.wraca) { const tx = przebieg(G, m, z, ruchy, 0).split('\n').filter(x => x.startsWith('Lewa')).join('\n'), tk = k => karta(k).replace(/<[^>]*>/g, ''); for (let q = 1; q < s.rece.length; q++) for (const k of Array.isArray(s.rece[q]) ? s.rece[q] : []) if (typeof k === 'number' && tk(k) !== '★' && !(Array.isArray(d.rece[q]) && d.rece[q].includes(k)) && !(Array.isArray(s.zeszlo) && s.zeszlo.includes(k ^ 128)) && tx.includes(' ' + tk(k))) assert.fail(`przebieg zdradza ukrytą kartę ${tk(k)} gracza ${q}:\n${tx}`); }
        }
        if (n % 4 === 0) klikalne(G, s, m, rnd);
        const r = i % 2 && G.szybki ? (a ?? G.szybki(s, L, rnd)) : L[Math.floor(rnd() * L.length)]; assert.ok(L.some(x => klucz(x) === klucz(r)), 'szybki: ruch spoza listy'); if (G.opis) assert.ok(typeof (G.opis(s, r) ?? '') === 'string');
        const bota = kto(G, s) !== 0 && n % 3 === 0 && typeof r !== 'string' && !(G.jawny && G.jawny(s, r, s.tura)), ekranPrzed = bota ? ekranTekst(G, s, m) : '', pre = bota ? przedRuchem(G, s, r) : null, op = bota && G.opis ? G.opis(s, r) : '', przedPauza = s.pauza || 0, przedOst = s.ost, kt = s.tura;
        G.graj(s, r); ruchy.push(r); n++; assert.ok(n < 5000, 'rozdanie się nie kończy');
        const wLewie = l => Array.isArray(l) && l.some(x => x && x.k === r); if (bota && !(typeof r === 'number' && (wLewie(s.lewa) || (s.ost && wLewie(s.ost.lewa))))) { let wl = wpis(G, s, m, r, kt, przedOst, op, false, pre) || []; if (pre.naraz && (s.pauza || 0) > przedPauza) wl = []; /* wszyscy odkryli (pauza): wpisy to jawny wynik */ const w = wl.join(' '), ek = ekranPrzed + ' ' + ekranTekst(G, s, m) + ' ' + (Array.isArray(s.rece) ? (s.rece[0] || []).filter(k => typeof k === 'number').map(k => karta(k).replace(/<[^>]*>/g, '')).join(' ') : ''), /* własną rękę gracz widzi */ zdr = WSZYSTKIE.filter(([k, x]) => w.includes(x) && !ek.includes(x)); if (pre.naraz) assert.ok(!WSZYSTKIE.some(([k, x]) => w.includes(x)), `ruch jednoczesny w dzienniku: ${w}`); if (zdr.length) assert.fail(`dziennik ruchu bota zdradza ${zdr.map(x => x[1]).join(' ')}: „${w}”`); }
      }
    } catch (e) { console.error('BŁĄD', ctx()); throw e; }
    assert.equal(JSON.stringify(odtworz(G, m, z, JSON.parse(JSON.stringify(ruchy)))), JSON.stringify(s), 'odtworzenie z zapisu'); assert.ok(G.ruchy(s) !== undefined);
    assert.ok(przebieg(G, m, z, ruchy, 0).includes('Przebieg rozdania:'), 'przebieg po końcu rozdania'); const w = G.wynik(s); assert.ok(w.punkty.length === m.n && w.punkty.every(Number.isFinite), JSON.stringify(w)); ruchow += n; maks = Math.max(maks, n); rozdan++;
    if (i < 2) { // cały mecz się kończy
      let k = null, q = 0; zamknij(G, m, s); while (!(k = G.koniecMeczu(m)) && !(G.bezKonca && q > 60)) { const t = G.rozdaj(m, los(z + ++q)); let c = 0; while (!t.koniec) { const a = G.automat && G.automat(t, rnd), L = G.ruchy(t); G.graj(t, a ?? (G.szybki ? G.szybki(t, L, rnd) : L[Math.floor(rnd() * L.length)])); assert.ok(c++ < 5000); } zamknij(G, m, t); m = JSON.parse(JSON.stringify(m)); assert.ok(q < 400, 'mecz się nie kończy'); } assert.ok(G.bezKonca || k.tekst); if (G.zapisHTML) assert.ok(G.zapisHTML(m)); meczy++;
    }
  }
  // siła: bot na jednym miejscu, reszta losowo, kontra to samo rozdanie z graczem losowym na tym miejscu
  let suma = 0, kw = 0, M = G.bezTestuSily || (CZ && CZ[0] < CZ[1]) ? 0 : +process.env.M || G.testM || 24, czas = 0, decyzji = 0; const zagraj = (z, o, sila) => { const m = nowyMecz(G, o, z), s = G.rozdaj(m, los(z)), l = los(z + 99); while (!s.koniec) { const a = G.automat && G.automat(s, l); if (a !== null && a !== undefined && a !== false && G.automat) { G.graj(s, a); continue; } const L = G.ruchy(s), p = kto(G, s); let r; if (p === 0 && sila && L.length > 1) { const t = performance.now(); r = mysl(G, s, { prob: PROB, los: l, ms: 5000 }).r; czas += performance.now() - t; decyzji++; } else r = L[Math.floor(l() * L.length)]; G.graj(s, r); } const p = G.wynik(s).punkty; return (G.ocena ? G.ocena(s) : p.map(x => x - (p.reduce((a, b) => a + b, 0) - x) / Math.max(1, p.length - 1)))[0]; };
  for (let i = 0; i < M; i++) { const o = opcje[i % opcje.length], d = zagraj(i + 500, o, true) - zagraj(i + 500, o, false); suma += d; kw += d * d; }
  const sr = M ? suma / M : 0, blad = M ? Math.sqrt(Math.max(kw / M - sr * sr, 1e-9) / M) : 0; if (M) assert.ok(sr > 1.5 * blad, `${g}: bot nie lepszy od losowego: ${sr.toFixed(2)} ± ${blad.toFixed(2)}`);
  if (!G.jawna && proby) assert.ok(inne > proby * .3, 'losuj prawie nic nie losuje'); if (szczegolowe.has(g) && (!CZ || CZ[0] === CZ[1])) await import(`./${pref}${g}.mjs`);
  console.log(`${g.padEnd(14)} OK  rozdań ${rozdan}, ruchów śr. ${(ruchow / rozdan).toFixed(0)} maks. ${maks}, meczy ${meczy}; bot minus losowy ${sr.toFixed(1)} ± ${blad.toFixed(1)}; próba ${(czas / Math.max(1, decyzji * PROB)).toFixed(2)} ms; ${((performance.now() - t0) / 1000).toFixed(0)} s${szczegolowe.has(g) ? '; zasady' : ''}`);
}
