// Turnover Bridge: we dwoje, bez licytacji; grasz z dwunastu stosików „odkryta na zakrytej” i dwóch kart na ręce. Zasady: gry/wybrane/tt-turnover-bridge.txt.
import { S, R, talia, karta, kolor, usun, ile, lew as lewT, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { srodekLewy, rozdziel } from '../wspolne/lewy.js';

const MI = 'CDHS';
const dost = (s, p) => [...s.stosy[p].map(x => x.o).filter(k => k !== null), ...s.rece[p]];
function legalne(s, p = s.tura) { const L = dost(s, p); if (!s.lewa.length) return L; const c = S(s.lewa[0].k), f = L.filter(k => S(k) === c); return f.length ? f : L; }
const bije = (s, a, b) => S(b) === S(a) ? R(b) > R(a) : S(b) === s.atu;
const G = {
  id: 'turnover', nazwa: 'Turnover Bridge', krotko: 'Whist we dwoje bez licytacji: odkryte karty na zakrytych i dwie tajne na ręce', plik: 'wybrane/tt-turnover-bridge.txt',
  wersja: 'we dwoje z botem, na 52 albo 32 kartach, atu piki albo z wyboru nierozdającego. Wariant z kontraktem: w Open Bridge.',
  opcje: [{ id: 'talia', nazwa: 'Talia', lista: [['52', '52 karty, cel 14 lew'], ['32', '32 karty, cel 9 lew']] }, { id: 'atu', nazwa: 'Atu', lista: [['piki', 'zawsze piki'], ['wybor', 'nazywa nierozdający']] }, { id: 'do', nazwa: 'Gra', lista: [['5', 'do 5 wygranych rozdań'], ['1', 'jedno rozdanie']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) {
    const male = m.o.talia === '32', t = tasuj(talia(male ? 7 : 2), l), N = male ? 7 : 12, rozd = (m.start + m.nr) % 2;
    const stosy = [0, 1].map(() => Array.from({ length: N }, () => ({ d: t.shift(), o: t.shift() }))), rece = [t.splice(0, 2), t.splice(0, 2)];
    return { male, cel: male ? 9 : 14, stosy, rece, rozd, atu: m.o.atu === 'piki' ? 3 : null, faza: m.o.atu === 'piki' ? 'gra' : 'atu', tura: 1 - rozd, lewa: [], ost: null, lewy: [0, 0], zeszlo: [], brak: [[0, 0, 0, 0], [0, 0, 0, 0]], pauza: 0, koniec: false };
  },
  ruchy: s => s.koniec ? [] : s.faza === 'atu' ? [...MI].map(x => 'a' + x) : legalne(s),
  graj(s, x) {
    if (s.faza === 'atu') { s.atu = MI.indexOf(x[1]); s.faza = 'gra'; s.tura = s.rozd; return; }
    const p = s.tura; if (!s.lewa.length) s.ost = null; else if (S(x) !== S(s.lewa[0].k)) s.brak[p][S(s.lewa[0].k)] = 1;
    const st = s.stosy[p].find(y => y.o === x); if (st) st.o = null; else usun(s.rece[p], x); s.zeszlo.push(x); s.lewa.push({ p, k: x });
    if (s.lewa.length < 2) { s.tura = 1 - p; return; }
    const [a, b] = s.lewa, w = bije(s, a.k, b.k) ? b.p : a.p; s.ost = { lewa: s.lewa, bierze: w }; s.lewa = []; s.lewy[w]++; s.tura = w; s.pauza++;
    for (const t of s.stosy) for (const y of t) if (y.o === null && y.d !== null) { y.o = y.d; y.d = null; }
    if (Math.max(...s.lewy) >= s.cel || !dost(s, w).length) s.koniec = true;
  },
  wynik(s) { const [a, b] = s.lewy; return { punkty: [a > b ? 1 : 0, b > a ? 1 : 0], opis: `<strong>${a > b ? 'Wygrane rozdanie' : a < b ? 'Przegrane rozdanie' : 'Remis'}</strong><br>lewy ${a} : ${b}` }; },
  koniecMeczu(m) { const d = +m.o.do, p = m.punkty; if (d === 1 ? !m.nr : Math.max(...p) < d) return null; return { wygrana: p[0] > p[1] ? true : p[0] < p[1] ? false : null, tekst: `${p[0] > p[1] ? 'Wygrana' : p[0] < p[1] ? 'Przegrana' : 'Remis'} ${p.join(' : ')}` }; },
  losuj(s, kto, l) {
    const d = kopia(s), q = 1 - kto, pula = [...d.rece[q]], M = [{ ile: d.rece[q].length, moze: s.brak[q].some(x => x) ? k => !s.brak[q][S(k)] : null, daj: t => { d.rece[q] = t; } }];
    for (const tor of d.stosy) for (const y of tor) if (y.d !== null) { pula.push(y.d); M.push({ ile: 1, daj: t => { y.d = t[0]; } }); }
    rozdziel(pula, M, l); return d;
  },
  ocena: s => { const d = s.lewy[0] - s.lewy[1], v = d / 2 + (s.koniec ? Math.sign(d) * 8 : 0); return [v, -v]; },
  szybki(s, L, l) {
    if (s.faza === 'atu') { const t = dost(s, s.tura), v = c => ile(t, k => S(k) === c) + t.reduce((a, k) => a + (S(k) === c ? Math.max(0, R(k) - 10) / 3 : 0), 0); return 'a' + MI[[0, 1, 2, 3].reduce((a, b) => v(b) > v(a) ? b : a)]; }
    if (l() < .15) return L[Math.floor(l() * L.length)]; const v = k => R(k) + (S(k) === s.atu ? 20 : 0);
    if (!s.lewa.length) return L.reduce((a, b) => v(b) > v(a) ? b : a);
    const b = L.filter(k => bije(s, s.lewa[0].k, k)); return (b.length ? b : L).reduce((a, c) => v(c) < v(a) ? c : a);
  },
  horyzont: 60, testM: 12, bezDziennika: true, etap: s => s.faza, jednostka: 'lewy',
  etykieta: (s, x) => typeof x === 'string' ? `<span class="k${MI.indexOf(x[1])}">${ZNAK[MI.indexOf(x[1])]}</span>` : karta(x),
  widok(s, ja, U) {
    const b = 1 - ja, gram = U.gram && s.faza === 'gra' && s.tura === ja, moze = gram ? new Set(legalne(s)) : null;
    const stosy = (p, klik) => `<div class="stosy${klik ? '' : ' obce'}">${s.stosy[p].map(x => { const pod = x.d !== null ? ' pod' : ''; if (x.o === null) return `<span class="${x.d === null ? 'pusty' : 'tyl'}">${x.d === null ? '' : '?'}</span>`; return klik ? U.kz(x.o, pod) : `<span class="karta k${S(x.o)}${pod}">${karta(x.o).replace(/<[^>]+>/g, '')}</span>`; }).join('')}</div>`;
    const reka = `<div class="opis">na ręce (tajne)</div><div class="karty">${s.rece[ja].map(k => gram || s.faza === 'atu' ? U.kz(k) : `<span class="karta">${karta(k)}</span>`).join('')}</div>`;
    return { info: [s.atu === null ? 'atu: jeszcze nie' : `atu ${kolor(s.atu)}`, `lewy <b>${s.lewy[ja]}</b> : <b>${s.lewy[b]}</b>, cel ${s.cel}`], gracze: { [b]: { info: `${s.rece[b].length} na ręce`, karty: stosy(b, false) } },
      srodek: s.faza === 'atu' ? '<div class="wynik">Nierozdający nazywa atu po obejrzeniu odkrytych kart.</div>' : srodekLewy(s, U, 2, ja), reka: stosy(ja, gram) + reka,
      pytanie: !U.gram ? '' : s.faza === 'atu' ? 'Nazwij atu.' : s.lewa.length ? 'Dołóż do koloru (ze stosików albo z ręki).' : 'Wyjdź kartą ze stosiku albo z ręki.' };
  },
  wyjasnij: s => ['Na stole masz stosiki: odkryta karta na zakrytej. Gdy zagrasz odkrytą, po lewie odkrywa się ta pod spodem (podwójna krawędź: coś tam leży).', 'Dwie karty na ręce widzisz tylko ty. Do koloru trzeba dołożyć; atu to piki (albo nazwane przez nierozdającego).', `Kto pierwszy weźmie ${s ? s.cel : 14} lew, wygrywa rozdanie.`],
  karty: s => [...s.zeszlo, ...s.rece.flat(), ...s.stosy.flat().flatMap(x => [x.d, x.o].filter(k => k !== null))], talia: s => talia(s.male ? 7 : 2),
};
export default G;
