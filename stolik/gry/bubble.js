// Bubble Gum (kota konno), 2 os: z wygranej lewy karta rywala rośnie w twoim balonie, ale 15 to już trzask. Zasady: gry/wybrane/tt-bubble-gum.txt, sim/bubble.mjs.
import { S, R, talia, karta, karty, kolor, sortuj } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { nowaGraLewowa, poloz, doKoloru, srodekLewy, rozdziel } from '../wspolne/lewy.js';
export const T24 = talia(1, 6), LIMIT = 14, suma = t => t.reduce((a, k) => a + R(k), 0);
const lepszy = s => { const [a, b] = s.balon, d = suma(a) - suma(b) || a.length - b.length; return d > 0 ? 0 : d < 0 ? 1 : -1; };
function odrzuc(s, p, k) { s.rece[p].splice(s.rece[p].indexOf(k), 1); s.odrz[p].push(k); s.faza = 'gra'; s.tura = 1 - p; if (++s.nrLewy === 10) s.koniec = true; }
const G = {
  id: 'bubble', nazwa: 'Bubble Gum', krotko: 'We dwoje: wygrane lewy nadmuchują balon, ale przy 15 pęka i zostajesz z niczym', plik: 'wybrane/tt-bubble-gum.txt',
  wersja: 'pełne zasady. Balony liczy aplikacja.',
  opcje: [{ id: 'do', nazwa: 'Gra', lista: [['2', 'do 2 wygranych rozdań'], ['4', 'do 4 wygranych rozdań'], ['1', 'jedno rozdanie']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => ['Ty', 'Bot'],
  // moze[p]: karty, które p może mieć na ręce według tego, co widzi drugi gracz
  rozdaj(m, l) { const t = tasuj(T24.slice(), l), rece = [t.splice(0, 10), t.splice(0, 10)], odk = t.pop(); return Object.assign(nowaGraLewowa(rece, S(odk), (m.start + m.nr) % 2), { odk, stos: t, balon: [[], []], pekle: [], odrz: [[], []], moze: [0, 1].map(() => T24.filter(k => k !== odk)), faza: 'gra', nrLewy: 0, co: null }); },
  ruchy: s => s.koniec ? [] : s.faza === 'odrzut' ? s.rece[s.tura].slice() : doKoloru(G, s).slice(),
  graj(s, k) {
    const p = s.tura; if (s.faza === 'odrzut') return odrzuc(s, p, k); const c = s.lewa.length ? S(s.lewa[0].k) : S(k);
    s.moze = s.moze.map((L, q) => L.filter(x => x !== k && (q !== p || S(k) === c || S(x) !== c)));
    const w = poloz(G, s, k); if (w < 0) return; const q = 1 - w, L = s.ost.lewa, moja = L.find(x => x.p === w).k, jego = L.find(x => x.p === q).k;
    s.balon[w].push(jego); const ile = suma(s.balon[w]), pekl = ile > LIMIT; if (pekl) { s.pekle.push(...s.balon[w]); s.balon[w] = []; }
    s.rece[q].push(moja); s.moze[q].push(moja); s.co = { w, moja, jego, ile, pekl }; s.faza = 'odrzut'; s.tura = q; if (s.rece[q].length === 1) odrzuc(s, q, moja);
  },
  wynik(s) { const w = lepszy(s), [a, b] = s.balon; return { punkty: [w !== 1 ? 1 : 0, w !== 0 ? 1 : 0], opis: `<strong>${w < 0 ? 'Remis, liczy się obu' : w ? 'Rozdanie dla bota' : 'Rozdanie dla ciebie'}</strong><br>balon ty ${suma(a)}, bot ${suma(b)}${w < 0 || suma(a) !== suma(b) ? '' : ` (rozstrzyga liczba kart, ${a.length} : ${b.length})`}` }; },
  koniecMeczu(m) { const [a, b] = m.punkty, d = +m.o.do; if (d === 1 ? !m.nr : Math.max(a, b) < d || a === b) return null; return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana'} ${a} : ${b}` }; },
  losuj(s, ja, l) { const d = Object.assign(kopia(s), { proba: 1 }), q = 1 - ja, m = new Set(s.moze[q]), byly = new Set(s.zeszlo);
    rozdziel([...s.rece[q], ...s.odrz[q], ...s.stos], [{ ile: s.rece[q].length, moze: k => m.has(k), daj: t => { d.rece[q] = t; } }, { ile: s.stos.length, moze: k => !byly.has(k), daj: t => { d.stos = t; } }, { ile: s.odrz[q].length, daj: t => { d.odrz[q] = t; } }], l); return d; },
  ocena(s) { const w = lepszy(s), v = (w < 0 ? 0 : w ? -1 : 1) + (suma(s.balon[0]) - suma(s.balon[1])) / 100; return [v, -v]; },
  // w próbach drzewa odrzuca się wziętą kartę (wybór tylko przy bieżącym ruchu); bez tego bot dawał się nabierać komuś, kto zawsze ją odrzuca (36% wygranych, teraz 58%, sim/bubble.mjs)
  kandydaci: (s, L) => s.proba && s.faza === 'odrzut' ? [s.co.moja] : L,
  szybki: (s, L, l) => L[Math.floor(l() * L.length)],
  wraca: true, etap: s => s.faza, testM: 60, jednostka: 'wygrane rozdania',
  opis: (s, r) => s.faza === 'odrzut' ? 'odrzuca zakrytą kartę' : null, jawny: s => s.faza !== 'odrzut',
  poLewie(s, ja) { const { w, moja, jego, ile, pekl } = s.co, my = w === ja; return `${karta(jego)} do balonu${pekl ? `, razem ${ile}: <b>trzask!</b> Balon pusty` : ''}; ${karta(moja)} ${my ? 'na rękę bota' : 'na twoją rękę'}`; },
  widok(s, ja, U) {
    const b = 1 - ja, bal = p => `balon <b>${suma(s.balon[p])}</b>${s.balon[p].length ? `: ${karty(s.balon[p])}` : ''}`, o = s.faza === 'odrzut' && !s.koniec, x = s.co;
    return { info: [`atu <b>${kolor(s.atu)}</b> (${karta(s.odk)})`, `lewa ${Math.min(10, s.nrLewy + 1)} z 10`, `limit <b>${LIMIT}</b>`], gracze: { [b]: { info: bal(b), karty: s.koniec && s.odrz[b].length ? `<div class="opis">odrzucił: ${karty(s.odrz[b])}</div>` : '' }, [ja]: { info: bal(ja) } },
      srodek: srodekLewy(s, U, 2, ja) + (x && !s.lewa.length && x.pekl ? `<div class="wynik">Trzask! ${x.w === ja ? 'Twój balon pękł' : 'Balon bota pękł'} przy ${x.ile}.</div>` : ''), reka: s.koniec ? `<div class="opis">odrzuciłeś: ${karty(s.odrz[ja])}</div>` : U.reka(sortuj(s.rece[ja])),
      pytanie: !U.gram ? '' : o ? `Dostałeś ${karta(x.moja)}. Odrzuć zakrytą jedną kartę.` : s.lewa.length ? 'Dołóż do koloru. Bez koloru wolno wszystko.' : 'Wyjdź dowolną kartą.' };
  },
  wyjasnij: s => [`Do koloru trzeba dołożyć. Bierze wyższa karta w kolorze wyjścia albo atu${s ? ` (${kolor(s.atu)})` : ''}. Różne kolory bez atu: bierze wychodzący. As to 1.`, 'Kto bierze lewę, dokłada kartę <b>rywala</b> do swojego balonu. Kto przegrywa, bierze na rękę kartę, która go pobiła, i odrzuca zakrytą jedną kartę.', `Balon mieści ${LIMIT}. Przy 15 i więcej pęka: wszystkie karty z niego przepadają i zaczynasz od zera.`, 'Po 10 lewach wygrywa pełniejszy balon; przy równych ten, w którym jest więcej kart.'],
  karty: s => [...s.rece.flat(), ...s.lewa.map(x => x.k), ...s.balon.flat(), ...s.pekle, ...s.odrz.flat(), ...s.stos, s.odk], talia: T24,
};
export default G;
