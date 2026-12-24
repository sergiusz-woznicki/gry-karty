// Kanasta: odchudzona (rynek, bez dzikich i oczek) i klasyczna (sterta, dzikie, próg pierwszego wyłożenia). Zasady: gry/wybrane/uk-kanasta.txt.
import { S, R, K, DRUGA, talia, karta, usun, kart as kartT } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const DWIE = t => [...t, ...t.map(k => k + DRUGA)], JOKERY = [K(4, 1), K(4, 2)];
const TALIA = w => w === 'klasyczna' ? DWIE([...talia(), ...JOKERY]) : DWIE(talia());
const REKA = { 2: 15, 3: 13, 4: 11 }, ROZDAN = 3;
const kl = s => s.wersja === 'klasyczna';
export const dzika = (s, k) => kl(s) && (S(k) === 4 || R(k) === 2);
export const czerwona3 = (s, k) => kl(s) && R(k) === 3 && (S(k) === 1 || S(k) === 2);
const czarna3 = (s, k) => kl(s) && R(k) === 3 && (S(k) === 0 || S(k) === 3);
export const pkt = k => S(k) === 4 ? 50 : R(k) === 2 || R(k) === 14 ? 20 : R(k) >= 8 ? 10 : 5;
const suma = t => t.reduce((a, k) => a + pkt(k), 0);
export const prog = w => w < 0 ? 15 : w < 1500 ? 50 : w < 3000 ? 90 : 120;
const druz = (s, p) => s.n === 4 ? p % 2 : p;
const nazwaRangi = r => ({ 11: 'W', 12: 'D', 13: 'K', 14: 'A' }[r] || String(r));
const ranga = (s, t) => { const k = t.find(x => !dzika(s, x)); return k === undefined ? null : R(k); };
const kanasty = (s, d) => Object.values(s.meld[d]).filter(u => u.length >= 7).length;
const potrzeba = s => kl(s) && s.n === 2 ? 2 : 1;
const otwarta = (s, d) => Object.keys(s.meld[d]).length > 0;

/** Czy karty t można dołożyć do układu drużyny (albo założyć nowy). Zwraca rangę albo null. */
export function uklad(s, d, t) {
  const r = ranga(s, t), nat = t.filter(k => !dzika(s, k));
  if (r === null || nat.some(k => R(k) !== r) || nat.some(k => czarna3(s, k) || czerwona3(s, k))) return null;
  const u = [...(s.meld[d][r] || []), ...t], dz = u.filter(k => dzika(s, k)).length;
  if (u.length < 3 || dz > 3 || u.length - dz < 2) return null;
  return r;
}
// po wyłożeniu musi zostać co odrzucić i nie wolno zostać z pustą ręką bez kanasty
function zostaje(s, d, ile, nowe) { const c = Object.entries({ ...s.meld[d], ...nowe }).filter(([, u]) => u.length >= 7).length; return c >= potrzeba(s) ? ile >= 0 : ile >= 2; }
const dolozone = (s, d, t) => { const r = ranga(s, t); return { [r]: [...(s.meld[d][r] || []), ...t] }; };
const dzikie = (s, h) => h.filter(k => dzika(s, k)).sort((a, b) => pkt(b) - pkt(a));
const grupy = (s, h) => { const g = new Map(); for (const k of h) if (!dzika(s, k) && !czarna3(s, k) && !czerwona3(s, k)) { const r = R(k); if (!g.has(r)) g.set(r, []); g.get(r).push(k); } return g; };

/** Pierwsze wyłożenie: układy z ręki warte najwięcej (najpierw pełne trójki, potem pary z dziką). */
export function planOtwarcia(s, h) {
  const g = [...grupy(s, h).values()].sort((a, b) => suma(b) - suma(a)), w = dzikie(s, h), plan = []; let wolne = h.length - 2;
  for (const u of g) if (u.length >= 3 && u.length <= wolne) { plan.push(u.slice()); wolne -= u.length; }
  for (const u of g) if (u.length === 2 && w.length && wolne >= 3) { plan.push([...u, w.shift()]); wolne -= 3; }
  for (const u of plan) while (w.length && wolne > 0 && u.filter(k => dzika(s, k)).length < 3) { u.push(w.shift()); wolne--; }
  return plan;
}
const wartoscPlanu = plan => suma(plan.flat());

/** Wzięcie sterty: karty z ręki potrzebne do wierzchu (i przy pierwszym wyłożeniu reszta układów) albo null. */
export function sterta(s, p) {
  if (!kl(s) || !s.sterta.length) return null;
  const top = s.sterta.at(-1), h = s.rece[p], d = druz(s, p); if (dzika(s, top) || czarna3(s, top) || czerwona3(s, top)) return null;
  const r = R(top), nat = h.filter(k => !dzika(s, k) && R(k) === r), dz = dzikie(s, h), zamr = s.sterta.some(k => dzika(s, k) || czerwona3(s, k)) || !otwarta(s, d);
  let z = null; if (!zamr && s.meld[d][r]) z = []; else if (nat.length >= 2) z = nat.slice(0, 2); else if (!zamr && nat.length === 1 && dz.length) z = [nat[0], dz.at(-1)]; if (!z) return null;
  const glowny = [...z, top]; let inne = [];
  if (!otwarta(s, d)) { const reszta = h.filter(k => !z.includes(k)); inne = planOtwarcia(s, reszta).filter(u => R(u.find(k => !dzika(s, k))) !== r); if (suma(glowny) + wartoscPlanu(inne) < prog(s.wynik[d])) return null;
    // tylko tyle dodatkowych układów, ile trzeba do progu
    let v = suma(glowny); inne = inne.filter(u => { if (v >= prog(s.wynik[d])) return false; v += suma(u); return true; }); }
  const zostanie = h.length - z.length - inne.flat().length + s.sterta.length - 1, nowe = { [r]: [...(s.meld[d][r] || []), ...glowny] }; for (const u of inne) nowe[R(u.find(k => !dzika(s, k)))] = u;
  return zostaje(s, d, zostanie, nowe) ? { z, inne, r } : null;
}

/** Ruchy wykładające z ręki. */
function wykladanie(s, p) {
  const h = s.rece[p], d = druz(s, p), L = [];
  if (kl(s) && !otwarta(s, d)) { const plan = planOtwarcia(s, h); if (plan.length && wartoscPlanu(plan) >= prog(s.wynik[d])) L.push({ o: plan }); return L; }
  const dz = dzikie(s, h), widziane = new Set(), dodaj = t => { if (uklad(s, d, t) === null) return; if (!zostaje(s, d, h.length - t.length, dolozone(s, d, t))) return; const klu = t.map(k => `${dzika(s, k) ? (S(k) === 4 ? 'J' : 'D') : R(k)}`).join(); const x = `${ranga(s, t)}:${klu}`; if (!widziane.has(x)) { widziane.add(x); L.push({ m: t }); } };
  const g = grupy(s, h);
  for (const [r, u] of g) { const jest = !!s.meld[d][r]; for (let n = jest ? 1 : 2; n <= u.length; n++) { if (n < u.length && n > 2 && !jest) continue; const baza = u.slice(0, n); dodaj(baza); for (let w = 1; w <= Math.min(3, dz.length); w++) { dodaj([...baza, ...dz.slice(0, w)]); dodaj([...baza, ...dz.slice(-w)]); } } }
  for (const r of Object.keys(s.meld[d])) if (!g.has(+r)) for (const k of dz) { const t = [k]; if (s.meld[d][r].filter(x => dzika(s, x)).length < 3 && zostaje(s, d, h.length - 1, { [r]: [...s.meld[d][r], k] })) { const x = `${r}:${S(k) === 4 ? 'J' : 'D'}`; if (!widziane.has(x)) { widziane.add(x); L.push({ m: t, u: +r }); } } }
  return L;
}
const mozeOdrzucic = (s, p) => kanasty(s, druz(s, p)) >= potrzeba(s) || s.rece[p].length >= 2;
const odrzucenia = (s, p) => mozeOdrzucic(s, p) ? s.rece[p].map(k => ({ d: k })) : [];

// czerwone trójki od razu na stół, w zamian karta z talii
function trojki(s, p) { if (!kl(s)) return; const h = s.rece[p]; for (;;) { const k = h.find(x => czerwona3(s, x)); if (k === undefined) return; usun(h, k); s.czerw[druz(s, p)].push(k); if (s.stos.length) h.push(s.stos.shift()); } }
function dopisz(s, d, t, r = ranga(s, t)) { (s.meld[d][r] ||= []).push(...t); }
function koniecRozdania(s, zamyka = null) { s.koniec = true; s.zamknal = zamyka; }
function poWylozeniu(s) { if (!s.rece[s.tura].length) return koniecRozdania(s, s.tura); if (!wykladanie(s, s.tura).length) s.faza = 'odrzuc'; }
function nastepny(s) { s.tura = (s.tura + 1) % s.n; s.faza = 'bierz'; s.pauza++; s.ost = s.log; s.log = []; }

const G = {
  dwaKolory: () => true, id: 'kanasta', nazwa: 'Kanasta', krotko: 'Zbierasz siódemki tej samej rangi: odchudzona bez oczek albo klasyczna', plik: 'wybrane/uk-kanasta.txt',
  wersja: 'odchudzona i klasyczna, 2-4 os (4: pary; 3: każdy sobie). Klasyczna w skrócie: sterta, dzikie 2 i jokery, czerwone trójki, próg pierwszego wyłożenia, bez układów z czarnych trójek; przy braniu sterty jako pierwszym wyłożeniu aplikacja sama dokłada układy potrzebne do progu.',
  opcje: [{ id: 'wersja', nazwa: 'Wersja', lista: [['odchudzona', 'odchudzona: rynek, kanasta = 1, trzy rozdania'], ['klasyczna', 'klasyczna: sterta, dzikie, punkty']] }, { id: 'osob', nazwa: 'Graczy', lista: [['4', '4, w parach'], ['2', '2'], ['3', '3, każdy sobie']] }, { id: 'rynek', nazwa: 'Odchudzona: rynek', lista: [['5', '5 kart'], ['8', '8 kart (mniej losu)'], ['12', '12 kart (najmniej losu)']] }, { id: 'cel', nazwa: 'Klasyczna do', lista: [['5000', '5000'], ['3000', '3000'], ['1500', '1500']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Partner', 'Prawy'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Bot'],
  rozdaj(m, l) {
    const n = m.n, w = m.o.wersja, t = tasuj(TALIA(w), l), D = n === 4 ? 2 : n;
    const s = { n, wersja: w, rece: Array.from({ length: n }, () => t.splice(0, REKA[n])), stos: t, rynek: [], sterta: [], odrz: [], meld: Array.from({ length: D }, () => ({})), czerw: Array.from({ length: D }, () => []), zn: Array.from({ length: n }, () => []), wynik: Array.from({ length: D }, (_, d) => m.punkty?.[d] || 0), tura: (m.start + m.nr) % n, faza: 'bierz', zamknal: null, log: [], ost: [], pauza: 0, koniec: false };
    if (w === 'klasyczna') { for (let p = 0; p < n; p++) trojki(s, p); do { s.sterta.push(s.stos.shift()); } while (dzika(s, s.sterta.at(-1)) || czerwona3(s, s.sterta.at(-1))); } else s.rynek = s.stos.splice(0, +(m.o.rynek || 5));
    return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'bierz') { if (!kl(s)) return s.rynek.length ? s.rynek.map((_, i) => 'r' + i) : ['koniec']; const L = []; if (s.stos.length) L.push('stos'); if (sterta(s, p)) L.push('sterta'); if (!s.stos.length) L.push('koniec'); return L; }
    if (s.faza === 'wyklad') { const L = wykladanie(s, p); if (mozeOdrzucic(s, p)) L.push('odrzuc'); return L.length ? L : odrzucenia(s, p); }
    return odrzucenia(s, p);
  },
  zaznacz(s, t) {
    if (s.koniec || s.faza === 'bierz' || !t.length) return null; const p = s.tura, h = s.rece[p], d = druz(s, p); if (!t.every(k => h.includes(k))) return null;
    const odrz = t.length === 1 && mozeOdrzucic(s, p) ? { d: t[0] } : null; if (s.faza === 'odrzuc') return odrz;
    if (kl(s) && !otwarta(s, d)) { const g = [...grupy(s, t).values()], w = dzikie(s, t); if (g.flat().length + w.length === t.length && g.length) { const plan = g.map(u => u.slice()); for (const u of plan) while (u.length < 3 && w.length) u.push(w.shift()); for (const u of plan) while (w.length && u.filter(k => dzika(s, k)).length < 3) u.push(w.shift());
        const nowe = {}; for (const u of plan) nowe[R(u.find(k => !dzika(s, k)))] = u; if (!w.length && plan.every(u => uklad(s, d, u) !== null) && wartoscPlanu(plan) >= prog(s.wynik[d]) && zostaje(s, d, h.length - t.length, nowe)) return { o: plan }; } return odrz; }
    if (t.every(k => dzika(s, k))) { const cele = Object.entries(s.meld[d]).filter(([, u]) => u.filter(k => dzika(s, k)).length + t.length <= 3).sort((a, b) => (b[1].length < 7) - (a[1].length < 7) || b[1].length - a[1].length); if (cele.length && zostaje(s, d, h.length - t.length, { [cele[0][0]]: [...cele[0][1], ...t] })) return { m: t.slice(), u: +cele[0][0] }; return odrz; }
    if (uklad(s, d, t) !== null && zostaje(s, d, h.length - t.length, dolozone(s, d, t))) return { m: t.slice() };
    return odrz;
  },
  graj(s, x) {
    const p = s.tura, h = s.rece[p], d = druz(s, p), wez = t => { for (const k of t) { usun(h, k); const i = s.zn[p].indexOf(k); if (i >= 0) s.zn[p].splice(i, 1); } };
    if (x === 'koniec') return koniecRozdania(s);
    if (typeof x === 'string' && x[0] === 'r') { const k = s.rynek.splice(+x.slice(1), 1)[0]; h.push(k); s.zn[p].push(k); if (s.stos.length) s.rynek.push(s.stos.shift()); s.log.push(`bierze ${karta(k)}`); s.faza = 'wyklad'; if (!wykladanie(s, p).length) s.faza = 'odrzuc'; return; }
    if (x === 'stos') { const ile = s.n === 2 ? 2 : 1; h.push(...s.stos.splice(0, ile)); trojki(s, p); s.log.push('ciągnie'); s.faza = 'wyklad'; if (!wykladanie(s, p).length) s.faza = 'odrzuc'; return; }
    if (x === 'sterta') { const { z, inne, r } = sterta(s, p), top = s.sterta.pop(); wez(z); dopisz(s, d, [...z, top], r); for (const u of inne) { wez(u); dopisz(s, d, u); } h.push(...s.sterta); s.zn[p].push(...s.sterta); s.sterta = []; trojki(s, p); s.log.push(`bierze stertę (${karta(top)})`); s.faza = 'wyklad'; return poWylozeniu(s); }
    if (x === 'odrzuc') { s.faza = 'odrzuc'; return; }
    if (x.o) { for (const u of x.o) { wez(u); dopisz(s, d, u); s.log.push(`wykłada ${u.map(karta).join(' ')}`); } return poWylozeniu(s); }
    if (x.m) { wez(x.m); dopisz(s, d, x.m, x.u ?? ranga(s, x.m)); s.log.push(`wykłada ${x.m.map(karta).join(' ')}`); return poWylozeniu(s); }
    wez([x.d]); (kl(s) ? s.sterta : s.odrz).push(x.d); s.log.push(`odrzuca ${karta(x.d)}`);
    if (!h.length) return koniecRozdania(s, p); nastepny(s);
    if (!kl(s) && !s.rynek.length) koniecRozdania(s);
  },
  wynik(s) {
    const D = s.meld.length, opisy = [], pd = Array.from({ length: D }, (_, d) => {
      const U = Object.values(s.meld[d]), kan = U.filter(u => u.length >= 7), zam = s.zamknal !== null && druz(s, s.zamknal) === d;
      if (!kl(s)) return kan.length + (zam ? 1 : 0);
      const uk = suma(U.flat()), bon = kan.reduce((a, u) => a + (u.some(k => dzika(s, k)) ? 300 : 500), 0), tr = (s.czerw[d].length === 4 ? 800 : 100 * s.czerw[d].length) * (U.length ? 1 : -1), reka = suma(s.rece.filter((_, p) => druz(s, p) === d).flat());
      opisy.push(`układy ${uk}, kanasty ${bon}${s.czerw[d].length ? `, trójki ${tr}` : ''}${zam ? ', zamknięcie 100' : ''}, ręka −${reka}`); return uk + bon + tr + (zam ? 100 : 0) - reka;
    });
    const punkty = Array.from({ length: s.n }, (_, p) => pd[druz(s, p)]), N = d => D === 2 && s.n === 4 ? ['Wy', 'Oni'][d] : G.nazwy(s)[d];
    return { punkty, opis: `<strong>${s.zamknal === null ? 'Karty się skończyły' : `Zamyka ${G.nazwy(s)[s.zamknal]}`}</strong><br>${pd.map((x, d) => `${N(d)}: ${x}${opisy[d] ? ` (${opisy[d]})` : ''}`).join('<br>')}` };
  },
  koniecMeczu(m) {
    const p = m.punkty, naj = Math.max(...p); if (m.o.wersja === 'klasyczna') { if (naj < +m.o.cel) return null; } else if (m.nr < ROZDAN) return null;
    const ja = p[0] === naj, rem = ja && p.filter(x => x === naj).length > (m.n === 4 ? 2 : 1);
    return { wygrana: rem ? null : ja, tekst: `${rem ? 'Remis' : ja ? 'Wygrana' : 'Przegrana'} ${m.n === 4 ? `${p[0]} : ${p[1]}` : p.join(' : ')}` };
  },
  punktyNazwa: (m, i) => m.n === 4 ? (i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`) : `${m.n === 2 ? ['Ty', 'Bot'][i] : ['Ty', 'Lewy', 'Prawy'][i]} <b>${m.punkty[i]}</b>`,
  losuj(s, kto, los) {
    const d = kopia(s), pula = [...d.stos], M = []; d.rece.forEach((r, p) => { if (p !== kto) { const zn = d.zn[p], nie = r.filter(k => !zn.includes(k)); pula.push(...nie); M.push([p, nie.length]); } });
    tasuj(pula, los); for (const [p, ile] of M) { const t = []; for (let i = 0; i < pula.length && t.length < ile; i++) if (!czerwona3(s, pula[i])) t.push(...pula.splice(i--, 1)); d.rece[p] = [...d.zn[p].filter(k => d.rece[p].includes(k)), ...t]; } d.stos = pula; return d;
  },
  ocena(s) { const p = G.wynik(s).punkty, sr = p.reduce((a, b) => a + b, 0) / p.length, sk = kl(s) ? .005 : 1; return p.map(x => (x - sr) * sk); },
  bezSlabszego: true, // pomyłki tego bota nie osłabiają (sim/slabszy.mjs)
  rada: s => s.koniec ? null : rada(s),
  szybki: s => rada(s),
  tokeny: (s, x) => (x.d !== undefined ? [x.d] : x.o ? x.o.flat() : x.m).map(k => 'k' + k),
  bezDziennika: true, etap: s => s.faza, jednostka: 'punkty', testM: 16,
  opis(s, x) { const t = u => u.map(karta).join(' '); return x === 'stos' ? (s.n === 2 ? 'dobrane 2 karty' : 'dobrana karta') : x === 'sterta' ? `wzięta sterta (${kartT(s.sterta.length)}, wierzch ${karta(s.sterta.at(-1))})` : x === 'koniec' ? 'koniec rozdania' : x === 'odrzuc' ? '' : typeof x === 'string' ? `z rynku ${karta(s.rynek[+x.slice(1)])}` : x.d !== undefined ? `odrzucona ${karta(x.d)}` : x.o ? `wyłożone ${x.o.map(t).join(' i ')}` : `${s.meld[druz(s, s.tura)][x.u ?? ranga(s, x.m)] ? 'dołożone' : 'wyłożone'} ${t(x.m)}`; }, jawny: () => true,
  etykieta: (s, x) => x === 'stos' ? (s.n === 2 ? 'Ciągnę 2' : 'Ciągnę') : x === 'sterta' ? `Biorę stertę (${s.sterta.length})` : x === 'koniec' ? 'Koniec rozdania' : x === 'odrzuc' ? 'Dość wykładania' : typeof x === 'string' ? `Weź ${karta(s.rynek[+x.slice(1)])}` : x.d !== undefined ? `Odrzucam ${karta(x.d)}` : x.o ? `Wyłóż ${x.o.map(u => u.map(karta).join(' ')).join(' · ')}` : `${s.meld[druz(s, s.tura)][x.u ?? ranga(s, x.m)] ? 'Dołóż' : 'Wyłóż'} ${x.m.map(karta).join(' ')}`,
  potwierdz: (s, x) => G.etykieta(s, x),
  widok(s, ja, U) {
    const N = G.nazwy(s), d = druz(s, ja), gr = {};
    for (let p = 0; p < s.n; p++) if (p !== ja) { const zn = s.zn[p].filter(k => s.rece[p].includes(k)); gr[p] = { rola: s.n === 4 && p % 2 === ja % 2 ? 'twoja para' : '', info: `${kartT(s.rece[p].length)}${zn.length && zn.length <= 6 ? ' · ma ' + zn.map(karta).join(' ') : ''}`, karty: s.koniec ? U.tekst(s.rece[p], { kolejnosc: [4, 3, 2, 0, 1] }) : '' }; }
    const meld = x => Object.entries(s.meld[x]).sort((a, b) => b[0] - a[0]).map(([r, u]) => { const dz = u.filter(k => dzika(s, k)).length; return `<span class="uklad">${nazwaRangi(+r)}×${u.length}${dz ? ` (${dz}★)` : ''}${u.length >= 7 ? ' ✓' : ''}</span>`; }).join(' ') || '<span class="opis">nic</span>';
    const stoly = s.meld.map((_, x) => `<div class="stolik"><span class="opis">${s.n === 4 ? (x === d ? 'wy' : 'oni') : (x === ja ? 'ty' : N[x])}:</span>${meld(x)}${s.czerw[x].length ? `<span class="opis">czerwone 3: ${s.czerw[x].length}</span>` : ''}</div>`).join('');
    const zrodlo = kl(s) ? `<div class="opis">talia ${s.stos.length} · sterta ${s.sterta.length}${s.sterta.length ? `: <span class="duza">${karta(s.sterta.at(-1))}</span>` : ''}${s.sterta.some(k => dzika(s, k)) ? ' zamrożona' : ''}</div>` : `<div class="karty">${s.rynek.map(k => `<span class="duza">${karta(k)}</span>`).join('')}<span class="opis">talia ${s.stos.length}</span></div>`;
    const h = s.rece[ja].slice().sort((a, b) => dzika(s, b) - dzika(s, a) || R(b) - R(a) || S(b) - S(a)), rk = new Map(); for (const k of h) { const r = dzika(s, k) ? 'd' : R(k); if (!rk.has(r)) rk.set(r, []); rk.get(r).push(k); }
    const reka = `<div class="karty male">${[...rk.values()].map(g => `<div class="kolor uklad">${g.map(k => U.gram ? U.kz(k) : `<span class="karta">${karta(k)}</span>`).join('')}</div>`).join('')}</div>`;
    const otw = kl(s) && !otwarta(s, d);
    return { info: [kl(s) ? (otw ? `pierwsze wyłożenie: <b>${prog(s.wynik[d])}</b>` : `kanasty <b>${kanasty(s, d)}</b>`) : `kanasty <b>${kanasty(s, d)}</b>`, `talia ${s.stos.length}`], gracze: gr,
      srodek: zrodlo + stoly, reka,
      pytanie: !U.gram ? '' : s.faza === 'bierz' ? (kl(s) ? 'Ciągnij z talii albo bierz stertę.' : 'Weź jedną kartę z rynku.') : s.faza === 'odrzuc' ? 'Odrzuć kartę (zaznacz ją i potwierdź).' : otw ? `Zaznacz układy warte razem co najmniej ${prog(s.wynik[d])} i potwierdź, albo zaznacz jedną kartę i odrzuć.` : 'Zaznacz karty układu i potwierdź; jedna karta, której nie da się dołożyć, idzie do odrzuconych.' };
  },
  uklady: s => s && kl(s) ? [['Układ', '7♣ 7♦ 2♠', '3+ tej samej rangi: co najmniej 2 naturalne, najwyżej 3 dzikie (2 i ★)'], ['Kanasta czysta', '7♣ 7♦ 7♥ 7♠ 7♣ 7♦ 7♥', 'siedem bez dzikich: 500'], ['Kanasta mieszana', '7♣ 7♦ 7♥ 7♠ 7♣ 2♥ ★', 'siedem z dzikimi: 300']] : [['Układ', '7♣ 7♦ 7♥', '3+ tej samej rangi, kolory dowolne'], ['Kanasta', '7♣ 7♦ 7♥ 7♠ 7♣ 7♦ 7♥', 'siedem tej samej rangi (✓): 1 punkt']],
  wyjasnij: s => s && !kl(s) ? ['W parach układy są wspólne.', 'Tura: weź jedną kartę z odkrytych, wykładaj i dokładaj, odrzuć jedną (przepada).', 'Zamknąć (zostać bez kart) wolno tylko z kanastą. Wynik rozdania: kanasta 1, zamknięcie +1, reszta nic. Trzy rozdania.']
    : ['Oczka: ★ 50, 2 i A 20, K-8 10, 7-4 i czarne 3 po 5. Czerwona trójka 100 (cztery: 800), bez układów liczy się na minus.', 'Pierwsze wyłożenie pary: 15 / 50 / 90 / 120 oczek zależnie od wyniku. Sterta: bierzesz całą, gdy jej wierzch od razu wyłożysz z parą z ręki (niezamrożona: też z jedną naturalną i dziką albo do swojego układu). Czarna trójka na wierzchu blokuje.', `Zamknięcie: z ${potrzeba(s || { n: 4, wersja: 'klasyczna' })} kanastą/kanastami, +100. Oczka kart zostawionych na ręce odejmują się.`],
  karty: s => [...s.rece.flat(), ...s.stos, ...s.rynek, ...s.sterta, ...s.odrz, ...s.meld.flatMap(m => Object.values(m).flat()), ...s.czerw.flat()], talia: s => TALIA(s.wersja),
};
// gracz: zbiera rangi, których ma najwięcej; dzikie dokłada, gdy domykają kanastę albo zamykają
function rada(s) {
  const p = s.tura, h = s.rece[p], d = druz(s, p), L = G.ruchy(s), mam = r => h.filter(k => !dzika(s, k) && R(k) === r).length;
  const val = r => mam(r) * 2 + (s.meld[d][r] ? 3 + s.meld[d][r].length : 0);
  if (s.faza === 'bierz') { if (!kl(s)) { if (L[0] === 'koniec') return L[0]; return L.reduce((a, b) => val(R(s.rynek[+b.slice(1)])) > val(R(s.rynek[+a.slice(1)])) ? b : a); }
    if (L.includes('sterta') && (s.sterta.length >= 3 || !s.stos.length || s.meld[d][R(s.sterta.at(-1))])) return 'sterta'; return L.includes('stos') ? 'stos' : L[0]; }
  if (s.faza === 'wyklad') {
    const o = L.find(x => x.o); if (o) return o; let best = null, bv = 0;
    for (const x of L) { if (!x.m) continue; const r = x.u ?? ranga(s, x.m), stare = s.meld[d][r]?.length || 0, dz = x.m.filter(k => dzika(s, k)).length, po = stare + x.m.length, nat = x.m.length - dz; let v = nat * 10;
      if (dz) { const domyka = stare < 7 && po >= 7, zamyka = x.m.length === h.length || x.m.length === h.length - 1; v = domyka || zamyka ? v + 100 - dz : -1; }
      if (v > bv) { bv = v; best = x; } }
    if (best) return best; if (L.includes('odrzuc')) return 'odrzuc';
  }
  const D = L.filter(x => x.d !== undefined); if (!D.length) return L[0];
  const obce = k => s.meld.some((m, x) => x !== d && m[R(k)]);
  const koszt = k => dzika(s, k) ? 1000 : czarna3(s, k) ? -5 : mam(R(k)) * 10 + (s.meld[d][R(k)] ? 30 : 0) + (kl(s) && obce(k) ? 8 : 0) + pkt(k) * .01;
  return D.reduce((a, b) => koszt(b.d) < koszt(a.d) ? b : a);
}
export default G;
