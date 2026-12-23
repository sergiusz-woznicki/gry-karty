// The Gauntlet: Twenty Trials of Darkness 3.0 (solo, dwa tryby): śmiałek zbija próby parami kart; mistrz prób układa je tak, żeby śmiałek padł. Zasady: gry/wybrane/solo-gauntlet.txt, sim/gauntlet.mjs.
import { K, S, R, talia, karta, kart, usun } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js';
const AKCJE = talia(1, 10, [1, 2]), PROBY = talia(1, 10, [0, 3]), OST = K(3, 10), fig = k => R(k) > 10, FIGI = { prosty: [], latwy: [1, 2], zwykly: [0, 1, 2, 3], trudny: [0, 3] };
const figury = o => talia(11, 13, FIGI[o.trud]);
// czy para rang spełnia warunek: ♣ stwór (suma większa, równe albo sąsiednie), ♠ czar (suma albo różnica dokładnie)
export const pasuje = (c, n, a, b) => c === 0 ? a + b > n && Math.abs(a - b) < 2 : a + b === n || Math.abs(a - b) === n;
const poz = s => Math.max(1, Math.min(10, R(s.proba) + s.pik) - s.kar), moze = (s, i, j) => pasuje(S(s.proba), poz(s), R(s.reka[i]), R(s.reka[j]));
export const kop = s => { const d = { ...s }; for (const x in d) if (Array.isArray(d[x])) d[x] = x === 'rece' ? [d.rece[0].slice()] : d[x].slice(); return d; };
const mikstura = s => { s.mik--; s.A = [...s.A, ...s.ao, ...s.reka].sort((a, b) => a - b); s.ao = []; s.reka = []; tasuj(s.A, los(s.z)); s.z = (s.z * 48271 + 11) % 2147483647; for (let i = 0; i < 4; i++) s.reka.push(s.A.pop()); s.log.push(['mikstura']); };
const kon = (s, w) => { s.koniec = true; s.wygrana = w; };
// --- śmiałek: kolejna próba ---
function nowaProba(s) {
  while (s.reka.length < 4 && s.A.length) s.reka.push(s.A.pop()); s.log = []; s.pik = s.kar = s.tre = 0; s.faza = 'proba';
  for (;;) { const k = s.L.pop(); if (!fig(k)) { s.proba = k; break; } const c = S(k); if (c === 2) s.ser.push(k); else if (c === 1) s.dia.push(k); else { s.kom.push(k); c ? s.pik++ : s.tre++; } s.log.push(['fig', k]); }
  s.tre = Math.min(s.tre, s.reka.length + s.ser.length); if (s.tre) s.faza = 'trefl'; else sprawdz(s); }
const sprawdz = s => { if (!s.koniec && !G.ruchy(s).length) kon(s, false); };
const sprzataj = s => { s.lo.push(s.proba, ...s.kom); s.proba = null; s.kom = []; s.zbite++; };
// --- mistrz prób: reka = rząd śmiałka, [0] najstarsza (z prawej); rece[0] = próby na ręce gracza ---
function kolejka(s) { while (s.reka.length < 3 && s.A.length) s.reka.push(s.A.pop()); while (s.rece[0].length < 4 && s.L.length) { const k = s.L.pop(); if (!fig(k)) s.rece[0].push(k); else if (S(k) === 2) s.ser.push(k); else if (S(k) === 1) s.dia.push(k); else s.zle.push(k); }
  s.kar = s.dia.length; s.kom.push(...s.dia); s.dia = []; s.pik = 0; s.faza = 'mistrz'; }
const para = s => { for (let j = 1; j < s.reka.length; j++) for (let i = 0; i < j; i++) if (moze(s, i, j)) return [i, j]; return null; };
function walka(s) { let p; while (!(p = para(s))) { if (s.A.length) { const k = s.A.pop(); s.reka.push(k); s.log.push(['dob', k]); } else if (s.mik) mikstura(s); else return kon(s, true); }
  const [i, j] = p, b = s.reka[j], a = s.reka[i]; s.log.push(['para', a, b]); s.reka.splice(j, 1); s.reka.splice(i, 1); s.ao.push(a, b);
  for (let nad = s.reka.length - 2; nad > 0; nad--) { if (s.ser.length) { const k = s.ser.pop(); s.lo.push(k); s.log.push(['serce', k]); } else { const k = s.reka.shift(); s.ao.push(k); s.log.push(['odrz', k]); } }
  s.ost = [s.proba, poz(s)]; sprzataj(s); if (!s.rece[0].length && !s.L.some(k => !fig(k))) return kon(s, false); kolejka(s); }
const G = {
  id: 'gauntlet', nazwa: 'Gauntlet', krotko: 'Solo: dwadzieścia prób, każdą zbijasz dwiema kartami z ręki; albo to ty układasz próby śmiałkowi', plik: 'wybrane/solo-gauntlet.txt', wersja: 'pełne zasady trybów solo.',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['smialek', 'śmiałek: przechodzisz dwadzieścia prób'], ['mistrz', 'mistrz prób: układasz je tak, żeby śmiałek padł']] }, { id: 'trud', nazwa: 'Figury', lista: [['zwykly', 'wszystkie'], ['latwy', 'tylko czerwone (śmiałkowi łatwiej)'], ['prosty', 'bez figur'], ['trudny', 'tylko czarne (śmiałkowi trudniej)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const s = { n: 1, o: m.o, m: m.o.tryb === 'mistrz', A: tasuj(AKCJE.slice(), l), reka: [], ao: [], L: [OST, ...tasuj([...PROBY.filter(k => k !== OST), ...figury(m.o)], l)], lo: [], proba: null, kom: [], ser: [], dia: [], zle: [], pik: 0, kar: 0, tre: 0, mik: 2, zbite: 0, ost: null, z: 1 + Math.floor(l() * 2147483000), log: [], faza: '', tura: 0, pauza: 0, koniec: false, wygrana: false }; if (s.m) { s.rece = [[]]; kolejka(s); } else nowaProba(s); return s; },
  ruchy(s) { if (s.koniec) return []; if (s.m) return [...s.rece[0], ...s.zle.filter(k => S(k) === 3 || s.reka.length).map(k => ({ a: 'z', k }))];
    if (s.faza !== 'proba') return [...s.reka.map(k => ({ a: 'o', k })), ...(s.ser.length ? ['serce'] : [])];
    const L = [], h = s.reka; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) if (moze(s, i, j)) L.push({ a: 'p', k: h[i], l: h[j] });
    if (!L.length && s.A.length) L.push('dobierz'); if (s.dia.length && poz(s) > 1) L.push('karo'); if (s.mik) L.push('mikstura'); return L; },
  graj(s, x) {
    if (s.m) { if (typeof x !== 'number') { usun(s.zle, x.k); s.kom.push(x.k); if (S(x.k)) s.pik++; else s.ao.push(s.reka.shift()); return; } s.log = []; usun(s.rece[0], x); s.proba = x; walka(s); return; }
    if (x === 'serce' || x.a === 'o') { if (x === 'serce') s.lo.push(s.ser.pop()); else s.ao.push(usun(s.reka, x.k)); if (s.faza === 'trefl' && --s.tre) return; s.faza = 'proba'; return sprawdz(s); }
    if (x === 'dobierz') { s.reka.push(s.A.pop()); s.faza = 'odrzuc'; return; }
    if (x === 'karo') { s.kom.push(s.dia.pop()); s.kar++; return sprawdz(s); }
    if (x === 'mikstura') return mikstura(s);
    s.ao.push(usun(s.reka, x.k), usun(s.reka, x.l)); sprzataj(s); s.L.length ? nowaProba(s) : kon(s, true); },
  punkty: s => !s.wygrana ? 0 : s.m ? 20 - s.zbite : zostalo(s),
  wynik(s) { const p = G.punkty(s); return { punkty: [p], opis: s.m ? (s.wygrana ? `śmiałek padł, zostało ${prob(p)}` : 'śmiałek pokonał wszystkie próby') : s.wygrana ? `w zapasie ${kart(p)}: ${medal(p)}` : `pokonane ${s.zbite} z 20 prób` }; },
  zamknij(m, s) { m.wyg = s.wygrana; m.tekst = !s.wygrana ? 'Przegrana' : s.m ? 'Wygrana' : `Wygrana, ${medal(zostalo(s))}`; },
  koniecMeczu: m => m.nr ? { wygrana: m.wyg, tekst: m.tekst } : null,
  tokeny: (s, x) => typeof x === 'string' ? null : typeof x === 'number' ? ['k' + x] : x.a === 'p' ? ['k' + x.k, 'k' + x.l] : ['k' + x.k],
  etykieta: (s, x) => typeof x === 'number' ? `próba ${karta(x)}` : x === 'serce' ? 'Odrzuć figurę ♥ zamiast karty' : x === 'dobierz' ? 'Dobierz kartę, potem jedną odrzuć' : x === 'karo' ? 'Użyj figury ♦: poziom −1' : x === 'mikstura' ? 'Wypij miksturę' : x.a === 'p' ? `${karta(x.k)} i ${karta(x.l)} pokonują próbę` : x.a === 'z' ? `${karta(x.k)}: ${S(x.k) ? 'poziom +1' : 'śmiałek traci kartę z prawej'}` : `odrzuć ${karta(x.k)}`,
  potwierdz: (s, x) => G.etykieta(s, x).replace(/^[a-ząćęłńóśźż]/, c => c.toUpperCase()), opis: (s, x) => G.etykieta(s, x),
  etap: s => s.faza, bezPunktow: true, bezDziennika: true, jednostka: 'szansa na wygraną', tytul: (m, s) => s && s.m ? 'mistrz prób' : 'śmiałek', testM: 8, dwaKolory: () => false, talia: s => [...AKCJE, ...PROBY, ...figury(s.o)],
  widok(s, ja, U) {
    const mik = `mikstury <b>${s.mik}</b>`, sp = (t, f = karta) => t.length ? t.map(f).join(' ') : 'nic', wA = `<div class="opis">w talii akcji: ${ranR(s.A)}</div>`, pl = t => '<div class="karty">' + t.map(k => `<span class="karta pole">${karta(k)}${U.moc(k)}</span>`).join('') + '</div>';
    if (s.m) { const o = s.ost && !s.koniec ? `<div class="opis">ostatnio ${karta(s.ost[0])}${s.ost[1] !== R(s.ost[0]) ? ` (poziom ${s.ost[1]})` : ''}: ${dzieje(s.log)}</div>` : s.koniec && s.log.length ? `<div class="opis">na koniec${s.proba !== null ? ` ${karta(s.proba)} (poziom ${poz(s)})` : ''}: ${dzieje(s.log)}</div>` : '';
      return { info: [`pokonane <b>${s.zbite}</b> z 20`, mik], srodek: `${o}<div class="opis">karty śmiałka (traci od prawej)</div>${pl(s.reka.slice().reverse())}${wA}${s.ser.length ? `<div class="opis">jego figury ♥: ${s.ser.length} (każda ratuje kartę)</div>` : ''}${s.kar || s.pik ? `<div class="opis">następna próba: poziom ${s.pik - s.kar > 0 ? '+' : s.pik < s.kar ? '−' : '±'}${Math.abs(s.pik - s.kar)}</div>` : ''}<div class="opis">w lochu: ${lochR(s.L)}</div>`,
        reka: `<div class="opis">twoje próby</div>${U.rzad(s.rece[0].slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)))}${s.zle.length ? `<div class="opis">twoje figury</div>${U.rzad(s.zle)}` : ''}`,
        pytanie: s.koniec ? '' : 'Wybierz próbę dla śmiałka. Przed nią możesz użyć figur.' }; }
    const c = s.proba === null ? 0 : S(s.proba), n = s.proba === null ? 0 : poz(s), zm = s.proba !== null && n !== R(s.proba);
    return { info: [`próba <b>${Math.min(20, s.zbite + 1)}</b> z 20`, mik, `w talii akcji <b>${s.A.length}</b>`],
      srodek: s.proba === null ? '' : `<div class="opis">próba</div>${pl([s.proba, ...s.kom])}<div><b>${c ? 'Czar' : 'Stwór'}, poziom ${n}</b>${zm ? ` (na karcie ${R(s.proba)})` : ''}</div><div class="opis">${c ? `suma albo różnica dokładnie ${n}` : `równe albo sąsiednie, suma co najmniej ${n + 1}`}</div>${s.ser.length + s.dia.length ? `<div class="opis">w zapasie</div>${pl([...s.ser, ...s.dia])}` : ''}${wA}<div class="opis">w lochu: ${lochR(s.L)}</div>`,
      reka: U.rzad(s.reka.slice().sort((a, b) => R(a) - R(b) || a - b)),
      pytanie: s.koniec ? '' : s.faza === 'trefl' ? `Figura ♣: odrzuć ${s.tre > 1 ? s.tre + ' karty, po jednej' : 'kartę'}.` : s.faza === 'odrzuc' ? 'Odrzuć jedną kartę.' : G.ruchy(s).some(x => x.a === 'p') ? 'Wskaż dwie karty, które pokonają próbę.' : 'Żadna para nie pasuje.' };
  },
  wyjasnij: s => s && s.m ? ['Śmiałek gra sam, zawsze tak samo. Gdy żadna para w jego rzędzie nie pasuje do próby, dobiera, aż któraś będzie pasować. Zużywa parę leżącą najbliżej prawej strony, potem odrzuca od prawej, aż zostaną dwie karty.', STW, CZA, 'Wybieraj próby, do których nic w rzędzie nie pasuje i mało co z talii pomoże: każda dobrana karta przepada.', 'Pusta talia: śmiałek pije miksturę i tasuje wszystko od nowa. Bez mikstur pada, a ty wygrywasz.'] : [STW, CZA, 'Żadna para nie pasuje: dobierasz kartę i jedną odrzucasz, aż któraś będzie pasować. Każde takie dobranie to karta mniej na dalsze próby.', 'Mikstura, kiedy chcesz: ręka i odrzucone wracają do talii, tasujesz, dobierasz cztery. Im później, tym więcej kart odzyskasz.', 'Ostatnia próba to zawsze 10♠: zostaw na nią dwie karty o sumie 10.'],
  losuj(s, kto, l) { const d = kop(s); tasuj(d.A, l); if (d.L.length) { const b = d.L[0] === OST ? [OST] : []; d.L = [...b, ...tasuj(d.L.slice(b.length), l)]; } d.z = 1 + Math.floor(l() * 2147483000); return d; },
  szybki: (s, L, l) => s.m ? zlosliwy(s, L, l) : chciwy(s, L),
  karty: s => [...s.A, ...s.reka, ...s.ao, ...s.L, ...s.lo, ...(s.proba === null ? [] : [s.proba]), ...s.kom, ...s.ser, ...s.dia, ...s.zle, ...(s.rece ? s.rece[0] : [])],
};
const STW = '<b>♣ stwór</b>: dwie karty równe albo sąsiednie, razem więcej niż poziom.', CZA = '<b>♠ czar</b>: suma albo różnica dwóch kart równa dokładnie poziomowi.';
const prob = n => `${n} ${n === 1 ? 'próba' : n > 1 && n < 5 ? 'próby' : 'prób'}`, medal = p => p > 6 ? 'złoto' : p > 3 ? 'srebro' : 'brąz';
const ran = r => r === 1 ? 'A' : r, ranR = t => t.length ? t.map(R).sort((a, b) => a - b).map(ran).join(' ') : 'pusto';
// skład reszty lochu (wynika z tego, co już wyszło), nie kolejność
const lochR = L => { const x = [0, 3].map(c => { const t = L.filter(k => S(k) === c && !fig(k)); return t.length ? `<span class="k${c}">${c ? '♠' : '♣'}</span> ${ranR(t)}` : ''; }), f = L.filter(fig).length; return [...x, f ? `figury ${f}` : ''].filter(Boolean).join(', ') || 'pusto'; };
const dzieje = l => l.map(([a, k, q]) => a === 'mikstura' ? 'wypił miksturę' : a === 'dob' ? `dobrał ${karta(k)}` : a === 'para' ? `pokonał ${karta(k)} i ${karta(q)}` : a === 'serce' ? `oddał ${karta(k)} zamiast karty` : `odrzucił ${karta(k)}`).join(', ');
// --- prosty gracz: którą dwójkę kart zostawić na następne próby (zna skład talii i lochu, nie kolejność) ---
const TAB = [0, 3].map(c => Array.from({ length: 11 }, (_, n) => { const t = new Uint8Array(121); for (let a = 1; a < 11; a++) for (let b = 1; b < 11; b++) t[a * 11 + b] = +(n > 0 && pasuje(c, n, a, b)); return t; }));
const rozklad = s => { const c = new Float64Array(11); for (const k of s.A) c[R(k)]++; if (s.A.length < 4) for (const k of s.ao) c[R(k)] += .2; let n = 0; for (const x of c) n += x; if (n) for (let i = 0; i < 11; i++) c[i] /= n; return c; };
function wart(s, h, nowych, c = rozklad(s), teraz = false) { let v = 0, w = 0; for (const p of teraz ? [s.proba] : s.L) { if (fig(p)) continue; const t = TAB[S(p) ? 1 : 0][teraz ? poz(s) : R(p)]; let ok = 0; for (let i = 0; i < h.length && !ok; i++) for (let j = i + 1; j < h.length; j++) if (t[R(h[i]) * 11 + R(h[j])]) { ok = 1; break; }
  if (!ok) { let q = 0; for (let b = 1; b < 11; b++) if (c[b]) for (const x of h) if (t[R(x) * 11 + b]) { q += c[b]; break; } ok = 1 - (1 - q) ** nowych; } v += ok; w++; } return w ? v / w : 0; }
function chciwy(s, L) { if (L.length === 1) return L[0]; const c = rozklad(s);
  if (s.faza !== 'proba') { if (s.ser.length) return 'serce'; let b = L[0], bv = -1; for (const x of L) { const h = s.reka.filter(k => k !== x.k), v = wart(s, h, 1, c, true) * 2 + wart(s, h, 1, c); if (v > bv) { bv = v; b = x; } } return b; }
  const P = L.filter(x => x.a === 'p'); if (P.length) { let b = P[0], bv = -1; for (const x of P) { const v = wart(s, s.reka.filter(k => k !== x.k && k !== x.l), 2, c); if (v > bv) { bv = v; b = x; } } return b; }
  if (L.includes('karo')) for (let d = 1; d <= s.dia.length; d++) { const t = { ...s, kar: s.kar + d }; for (let i = 0; i < s.reka.length; i++) for (let j = i + 1; j < s.reka.length; j++) if (moze(t, i, j)) return 'karo'; }
  return L.includes('dobierz') ? 'dobierz' : L.includes('mikstura') ? 'mikstura' : L[0]; }
function zlosliwy(s, L) { const c = rozklad(s); let b = null, bv = 9; for (const x of L) if (typeof x === 'number') { const v = wart({ ...s, proba: x }, s.reka, 1, c, true); if (v < bv) { bv = v; b = x; } }
  if (bv > .5) { const z = L.find(x => typeof x !== 'number'); if (z) return z; } return b; }
// --- mocny gracz: każdy ruch sprawdzony M dograniami prostego ---
const dogr = s => { let i = 0; while (!s.koniec && i++ < 400) G.graj(s, G.szybki(s, G.ruchy(s))); return s; }, zostalo = s => s.reka.length + s.A.length;
export const wartosc = s => s.m ? (s.wygrana ? 1 + .01 * (20 - s.zbite) : .02 * (2 - s.mik) - .002 * s.A.length) : s.wygrana ? 1 + .01 * zostalo(s) : .02 * s.zbite;
export function rada(s, M = 60) { const L = G.ruchy(s); if (L.length < 2) return L[0]; const v = L.map(() => 0), l = los(s.z ^ (s.A.length * 977 + s.L.length * 31 + s.reka.reduce((a, k) => a * 7 + k, 1)));
  for (let m = 0; m < M; m++) { const d = G.losuj(s, 0, l); L.forEach((x, i) => { const e = kop(d); G.graj(e, x); v[i] += wartosc(dogr(e)); }); } return L[v.indexOf(Math.max(...v))]; }
G.rada = s => rada(s);
export default G;
