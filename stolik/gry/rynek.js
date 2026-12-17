// Remik z rynkiem: 2-5 os, bez ślepego dobierania; bierzesz z odkrytych kart rynku (5, 8 albo 12), wolno zabrać skrajną kartę cudzego układu. Zasady: gry/wybrane/uk-remik-rynek.txt.
import { S, R, talia, karta, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { uklady, podzial, pasuje, zabieralne } from '../wspolne/remik.js';

const AW = { asWysoki: true }, TALIA = n => n > 2 ? [...talia(1, 13), ...talia(1, 13).map(k => k + DRUGA)] : talia(1, 13), ROZDAN = 4;
const luz = t => podzial(t, { asWysoki: true }), naz = n => ['Ty', 'Lewy', 'Górny', 'Górny 2', 'Prawy'].slice(0, n).map((x, i, a) => n === 2 && i ? 'Bot' : n === 3 && i === 2 ? 'Prawy' : n === 4 && i === 3 ? 'Prawy' : x);
function uzupelnij(s) { while (s.rynek.length < s.ile && s.stos.length) s.rynek.push(s.stos.shift()); }
function zamknijTure(s) { const p = s.tura; s.ost = s.log; s.log = [];
  if (!s.rece[p].length && s.zamyka === null) { s.zamyka = p; s.zostalo = s.n - 1; } else if (s.zamyka !== null) s.zostalo--;
  if ((s.zamyka !== null && s.zostalo <= 0) || (!s.rynek.length && !s.stos.length)) { s.koniec = true; return; }
  s.tura = (p + 1) % s.n; s.faza = 'bierz'; s.musi = null; s.pauza++; }
const G = {
  id: 'rynek', nazwa: 'Remik z rynkiem', krotko: 'Remik bez ślepego dobierania: bierzesz z odkrytych kart rynku, wolno zabrać kartę z cudzego układu', plik: 'wybrane/uk-remik-rynek.txt',
  wersja: 'pełne zasady, 2-5 os (3+ os dwie talie), cztery rozdania.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] }, { id: 'rynek', nazwa: 'Rynek', lista: [['5', '5 kart'], ['8', '8 kart (mniej losu)'], ['12', '12 kart (najmniej losu)']] }],
  mecz: o => ({ n: +o.osob }), nazwy: m => naz(m.n),
  rozdaj(m, l) { const n = m.n, t = tasuj(TALIA(n), l), rece = Array.from({ length: n }, (_, p) => t.slice(p * 10, p * 10 + 10)), r = t.slice(n * 10), ile = +(m.o.rynek || 5);
    const s = { n, ile, rece, rynek: r.slice(0, ile), stos: r.slice(ile), odrz: [], stol: [], tura: m.nr % n, faza: 'bierz', musi: null, zamyka: null, zostalo: 0, log: [], ost: [], pauza: 0, koniec: false }; return s; },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p];
    if (s.faza === 'bierz') { const L = s.rynek.map((_, i) => ({ r: i })); const top = s.odrz.at(-1); if (top !== undefined && uklady([...h, top], AW).some(u => u.includes(top))) L.push('odrz'); if (!L.length) L.push('pas'); return L; }
    const L = [], musi = s.musi;
    for (const u of uklady(h, AW)) if (!musi || u.includes(musi)) L.push({ m: u });
    for (const k of h) s.stol.forEach((x, j) => { if (pasuje(x.u, k, AW) && (!musi || k === musi)) L.push({ k, u: j }); });
    if (!musi) s.stol.forEach((x, j) => { if (x.p === p) return; for (const c of zabieralne(x.u, true)) for (const u of uklady([...h, c], AW)) if (u.includes(c)) L.push({ z: j, c, m: u }); });
    if (!musi) for (const k of h) L.push({ d: k }); if (!musi && !h.length) L.push('koniec');
    return L;
  },
  graj(s, x) {
    const p = s.tura, h = s.rece[p], wez = k => h.splice(h.indexOf(k), 1);
    if (s.faza === 'bierz') { if (x === 'odrz') { const k = s.odrz.pop(); h.push(k); s.musi = k; s.log.push(`bierze ${karta(k)} z odrzuconych`); } else if (x !== 'pas') { const k = s.rynek.splice(x.r, 1)[0]; h.push(k); uzupelnij(s); s.log.push(`bierze ${karta(k)}`); } s.faza = 'wyklad'; return; }
    if (x === 'koniec') return zamknijTure(s);
    if (x.d !== undefined) { wez(x.d); s.odrz.push(x.d); s.log.push(`odrzuca ${karta(x.d)}`); return zamknijTure(s); }
    if (x.z !== undefined) { const u = s.stol[x.z].u; u.splice(u.indexOf(x.c), 1); h.push(x.c); s.log.push(`zabiera ${karta(x.c)}`); }
    if (x.m) { x.m.forEach(wez); s.stol.push({ p, u: x.m.slice() }); s.log.push(`wykłada ${x.m.map(karta).join(' ')}`); if (x.m.includes(s.musi)) s.musi = null; }
    else if (x.u !== undefined) { wez(x.k); s.stol[x.u].u.push(x.k); s.log.push(`dokłada ${karta(x.k)}`); if (x.k === s.musi) s.musi = null; }
    if (!h.length) zamknijTure(s);
  },
  wynik(s) { const pk = s.rece.map(r => -r.length); return { punkty: pk, opis: s.zamyka !== null ? `Zamyka: ${naz(s.n)[s.zamyka]}. Na rękach: ${s.rece.map(r => r.length).join(' : ')}` : `Karty się skończyły. Na rękach: ${s.rece.map(r => r.length).join(' : ')}` }; },
  koniecMeczu(m) { if (m.nr < ROZDAN) return null; const naj = Math.max(...m.punkty), ja = m.punkty[0] === naj, rem = ja && m.punkty.filter(x => x === naj).length > 1; return { wygrana: rem ? null : ja, tekst: `${rem ? 'Remis' : ja ? 'Wygrana' : 'Przegrana'}: ${m.punkty.join(' : ')}` }; },
  losuj(s, kto, l) { const d = kopia(s), pula = [...d.stos]; d.rece.forEach((r, p) => { if (p !== kto) pula.push(...r); }); tasuj(pula, l); let i = 0; d.rece.forEach((r, p) => { if (p !== kto) { d.rece[p] = pula.slice(i, i + r.length); i += r.length; } }); d.stos = pula.slice(i); return d; },
  rada: s => s.koniec ? null : rada(s),
  ocena(s) { const p = G.wynik(s).punkty, sr = p.reduce((a, b) => a + b, 0) / p.length; return p.map(x => x - sr); },
  szybki: (s, L) => rada(s) ?? L[0],
  tokeny: (s, x) => typeof x === 'string' ? null : x.r !== undefined ? ['r' + x.r] : x.d !== undefined ? ['k' + x.d, 'kosz'] : x.z !== undefined ? ['t' + x.c, ...x.m.filter(k => k !== x.c).map(k => 'k' + k)] : x.m ? x.m.map(k => 'k' + k) : ['k' + x.k, 'u' + x.u],
  opis(s, x) { const t = a => a.map(karta).join(' '); return x === 'odrz' ? `wzięta ${karta(s.odrz.at(-1))} z odrzuconych` : x === 'pas' ? 'nic z rynku' : x === 'koniec' ? 'zamyka' : x.r !== undefined ? `z rynku ${karta(s.rynek[x.r])}` : x.d !== undefined ? `odrzucona ${karta(x.d)}` : x.z !== undefined ? `zabrana ${karta(x.c)}, wyłożone ${t(x.m)}` : x.m ? `wyłożone ${t(x.m)}` : `${karta(x.k)} dołożona do ${t(s.stol[x.u].u)}`; }, jawny: () => true,
  etykieta: (s, x) => x === 'odrz' ? `Weź ${karta(s.odrz.at(-1))} z odrzuconych (musisz go wyłożyć)` : x === 'pas' ? 'Nic do wzięcia' : x === 'koniec' ? 'Zamykam' : x.r !== undefined ? `Weź ${karta(s.rynek[x.r])}` : x.d !== undefined ? `Odrzuć ${karta(x.d)}` : x.z !== undefined ? `Zabierz ${karta(x.c)} i wyłóż ${x.m.map(karta).join(' ')}` : x.m ? `Wyłóż ${x.m.map(karta).join(' ')}` : `Dołóż ${karta(x.k)}`,
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: s => s.faza, jednostka: 'karty na ręce',
  widok(s, ja, U) {
    const N = naz(s.n), gr = {}; for (let p = 0; p < s.n; p++) if (p !== ja) gr[p] = { info: `${s.rece[p].length} kart${p === s.zamyka ? ' · zamknął' : ''}` };
    const moj = U.gram, stol = s.stol.length ? s.stol.map((x, j) => `<div class="kolor uklad">${x.u.slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => moj && x.p !== ja && zabieralne(x.u, true).includes(k) ? U.cel('t' + k, karta(k), 'karta mala') : `<span class="karta mala">${karta(k)}</span>`).join('')}${moj ? U.cel('u' + j, '+', 'mala') : ''}<small>${x.p === ja ? 'twój' : N[x.p]}</small></div>`).join('') : '<div class="opis">nic nie wyłożono</div>';
    const ryn = `<div class="karty">${s.rynek.map((k, i) => moj && s.faza === 'bierz' && s.tura === ja ? U.cel('r' + i, karta(k), 'karta') : `<span class="duza">${karta(k)}</span>`).join('')}<span class="opis">stos ${s.stos.length} · odrzucone: ${s.odrz.length ? karta(s.odrz.at(-1)) : '—'}</span></div>`;
    const h = s.rece[ja], z = luz(h);
    const reka = `<div class="karty">${z.uklady.map(u => `<div class="kolor uklad">${u.map(k => U.kz(k)).join('')}</div>`).join('')}<div class="kolor" style="flex-wrap:wrap;justify-content:center">${z.luzne.map(k => U.kz(k)).join('')}</div>${moj && s.faza === 'wyklad' && !s.musi ? U.cel('kosz', 'Odrzuć', 'kosz') : ''}</div>`;
    return { info: [`na ręce <b>${h.length}</b>`, s.zamyka !== null ? `zamknął ${N[s.zamyka]}, zostało tur ${s.zostalo}` : ''].filter(Boolean), gracze: gr,
      srodek: `<div class="opis">rynek</div>${ryn}<div class="opis">na stole</div><div class="karty">${stol}</div>`, reka: s.koniec ? U.tekst(h) : reka,
      pytanie: !moj ? '' : s.faza === 'bierz' ? 'Weź kartę z rynku (albo wierzch odrzuconych, jeśli od razu go wyłożysz).' : s.musi ? `Wyłóż układ z ${karta(s.musi)}.` : 'Wykładaj (zaznacz karty układu), dokładaj (karta i +), zabieraj z cudzych układów; na koniec odrzuć kartę.' };
  },
  wyjasnij: () => ['Układy: 3-4 karty tej samej rangi w różnych kolorach albo 3+ kolejne w kolorze (as niski albo wysoki). Wyłożone są twoje, ale każdy może do nich dokładać.', 'Tura: weź kartę z rynku (uzupełnia się sam) albo wierzch odrzuconych, jeśli od razu go wyłożysz. Potem wykładaj i dokładaj, na koniec odrzuć jedną.', 'Rozbójnik: zabierz skrajną kartę cudzego układu (zostaje poprawny) i od razu wyłóż ją w swoim.', 'Ktoś zostaje bez kart: pozostali mają jeszcze po jednej turze. Minus 1 za każdą kartę na ręce. Cztery rozdania.'],
  karty: s => [...s.rece.flat(), ...s.rynek, ...s.stos, ...s.odrz, ...s.stol.flatMap(x => x.u)], talia: s => TALIA(s.n),
};
// gracz jak w symulatorze: bierze z rynku pod swoje układy, wykłada, dokłada, zabiera; odrzuca najmniej potrzebną
function rada(s) {
  const p = s.tura, h = s.rece[p], L = G.ruchy(s), d = t => luz(t).kara;
  if (s.faza === 'bierz') { let b = L[0], bv = Infinity; for (const x of L) { if (typeof x === 'string') continue; const k = s.rynek[x.r], v = Math.min(...[...h, k].map(y => d([...h, k].filter(q => q !== y)))) - (s.stol.some(t => pasuje(t.u, k, AW)) ? .5 : 0) + R(k) * .001; if (v < bv) { bv = v; b = x; } }
    if (L.includes('odrz')) { const k = s.odrz.at(-1); if (d([...h, k]) - 1 < bv) return 'odrz'; } return b; }
  const z = luz(h); if (z.uklady.length) { const u = z.uklady[0], x = L.find(y => y.m && y.z === undefined && y.m.length === u.length && y.m.every(k => u.includes(k))); if (x) return x; }
  const dok = L.find(y => y.u !== undefined); if (dok) return dok; if (s.musi) return L[0];
  const zab = L.filter(y => y.z !== undefined).sort((a, b) => b.m.length - a.m.length)[0]; if (zab && zab.m.length >= 3) return zab;
  if (L.includes('koniec')) return 'koniec';
  const D = L.filter(y => y.d !== undefined); let b = D[0], bv = Infinity; for (const x of D) { const v = d(h.filter(k => k !== x.d)) * 10 - R(x.d) * .1; if (v < bv) { bv = v; b = x; } } return b;
}
export default G;
