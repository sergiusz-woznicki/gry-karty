// Alice's Nightmares (Ighalen, Musella, 2024), solo, budowa talii: czerwonymi strażnikami kupujesz mocniejszych albo zabijasz czarne koszmary. Zasady: gry/wybrane/solo-alice.txt, pomiary: sim/alice.mjs.
// s.b: stół, b[0] skrajna prawa karta (odchodzi pierwsza), null: puste miejsce. s.pod[i]: karty położone pod b[i], liczą się dopiero na koniec tury. s.g, s.go: talia strażników i odrzucone; s.t, s.o: talia snu i odrzucone; s.uS, s.uK: usunięci strażnicy i zabite koszmary; s.jok: jokery poza grą.
// Ruchy: { p: pole, k: [karty] } połóż, { w: pole, k: karta } wygnanie, { d: karta } odrzuć i zakończ turę, 'rem', 'koniec'.
import { K, R, S, karta, karty, ranga, sortuj, talia, usun, ZNAK, kart } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia, klucz } from '../wspolne/bot.js';
export const JK = K(4, 1), JC = K(4, 2), KOSZMAROW = 24; const TALIA = [...talia(1, 13), JK, JC], POLA = ['prawa', 'środkowa', 'lewa'];
export const kosz = k => k === JK || (S(k) < 4 && (S(k) === 0 || S(k) === 3)), as = k => S(k) < 4 && R(k) === 1, fig = k => S(k) < 4 && R(k) > 10;
const kar = k => k === JC ? '<span class="k2">★</span>' : karta(k), naz = k => S(k) === 4 ? '★' : ranga(R(k)) + ZNAK[S(k)], spec = k => as(k) || fig(k);
const cel = (s, k) => k === JC ? s.uS.at(-1) : k === JK ? s.uK.at(-1) : k;
/** Wartość karty stołu: as 0, joker tyle, co wierzch stosu usuniętych jego koloru (pusty: 0). */
export const wart = (s, k) => { const c = cel(s, k); return c === undefined || as(c) ? 0 : R(c); };
/** Czy na stole leży czarny as: siły o połowę mniejsze. */
export const polowa = s => s.b.some(k => k !== null && as(k) && kosz(k));
/** Siła kart położonych razem: jeden as podwaja albo znosi połowę. */
export function sila(m, pol) { let w = 0, a = false; for (const x of m) if (as(x)) a = true; else w += R(x); return pol && !a ? Math.floor(w / 2) : a && !pol ? w * 2 : w; }
/** Skutek kart m pod kartą stołu k: null (nie wolno) albo { zb: zabity lub kupiony, ob: ile życia tracisz }. */
export function skutek(s, k, m, pol = polowa(s)) {
  const a = m.filter(as).length, w = sila(m, pol), v = wart(s, k); if (a > 1) return null;
  if (!m.length) return { zb: false, ob: kosz(k) ? v : 0 };
  const c = k === JK ? k : cel(s, k); if (c === undefined) return null; if (as(c)) return m.length === 1 && spec(m[0]) ? { zb: true, ob: 0 } : null; // asa zabija albo kupuje jedna figura albo as
  if (a === m.length) return null; if (!kosz(k)) return w >= v ? { zb: true, ob: 0 } : null; if (m.length - a > 2) return null; return w > v ? { zb: true, ob: 0 } : { zb: false, ob: v - w };
}
export const USTAW = { bez: '' }; // tylko pomiary: czego gracz nie robi
const nieWolno = (k, x) => USTAW.bez && (USTAW.bez === 'kupuje' ? !kosz(k) : kosz(k) && (USTAW.bez === 'zabija' ? x.zb : USTAW.bez === 'broni' && !x.zb));
const losS = s => () => { s.z = (s.z * 1103515245 + 12345) % 2147483648; return s.z / 2147483648; };
const porzadek = r => r.sort((a, b) => R(b) - R(a) || S(b) - S(a));
function dobierz(s, n) { while (n-- > 0) { if (!s.g.length) { if (!s.go.length) break; s.g = tasuj(s.go.splice(0), losS(s)); } s.reka.push(s.g.pop()); } porzadek(s.reka); }
function uzupelnij(s) { for (let i = 0; i < 3; i++) if (s.b[i] === null) { if (!s.t.length) { if (!s.o.length) continue; s.t = tasuj(s.o.splice(0), losS(s)); s.obiegi++; } s.b[i] = s.t.pop(); } }
const pusto = s => s.pod.every(m => !m.length), zabitych = s => { let n = 0; for (const k of s.uK) if (!as(k)) n++; return n; }, straconych = s => { let n = 0; for (const k of s.uS) if (fig(k)) n++; return n; };
const strata = s => { const pol = polowa(s); return s.b.reduce((a, k, i) => a + (k === null ? 0 : skutek(s, k, s.pod[i], pol).ob), 0); };
const koniec = (s, w, czemu = '') => { s.koniec = true; s.wygrana = w; s.czemu = czemu; };
function rozlicz(s) {
  const pol = polowa(s), sk = s.b.map((k, i) => k === null ? null : skutek(s, k, s.pod[i], pol)), zab = [], kup = []; let str = 0, plus = 0; const wpisy = () => { if (zab.length) s.zd.push(`zabite: ${zab.map(kar).join(' ')}${plus ? `, +${plus} życia` : ''}`); if (kup.length) s.zd.push(`kupione: ${karty(kup)}`); if (str) s.zd.push(`koszmary zabierają <b>${str}</b> życia`); };
  for (let i = 0; i < 3; i++) { const k = s.b[i], x = sk[i]; if (k === null) continue; s.zycie -= x.ob; str += x.ob; if (s.zycie < 1) { s.zycie = 0; wpisy(); return koniec(s, false, 'Alicji skończyło się życie'); } if (!x.zb) continue; s.b[i] = null;
    if (kosz(k)) { zab.push(k); if (fig(k)) { const z = Math.min(s.max, s.zycie + 3); plus += z - s.zycie; s.zycie = z; } (k === JK ? s.jok : s.uK).push(k); } else { const c = k === JC ? s.uS.pop() : k; if (k === JC) s.jok.push(k); s.go.push(c); kup.push(c); } }
  for (const m of s.pod) s.go.push(...m); s.pod = [[], [], []]; wpisy();
  const p = s.b[0]; if (p !== null) { (kosz(p) ? s.o : p === JC ? s.jok : s.uS).push(p); s.zd.push(`${kar(p)} ${kosz(p) ? 'wróci później' : 'znika z gry'}`); } s.b = [s.b[1], s.b[2], null];
  if (zabitych(s) === KOSZMAROW) return koniec(s, true); if (straconych(s) === 6) return koniec(s, false, 'wszystkie czerwone figury usunięte');
  uzupelnij(s); s.wyg = false; s.nr++; dobierz(s, s.reka.length ? 4 - s.reka.length : 3);
}
/** Wszystkie dokończenia tury (pola jeszcze puste, w próbach bota tylko od s.od) z oceną na oko: [{ m: [maski kart ręki], d: odrzucana karta albo -1, v }]. */
function plany(s) {
  const h = s.reka, n = h.length, W = 1 << n, pol = polowa(s), L = [], od = s.od || 0;
  const opcje = i => { const k = s.b[i]; if (k === null) return [[0, 0, 0]]; const O = [], wolne = !s.pod[i].length && i >= od; for (let m = 0; m < (wolne ? W : 1); m++) { const x = skutek(s, k, wolne ? h.filter((_, j) => m >> j & 1) : s.pod[i], pol); if (!x || (m && nieWolno(k, x))) continue; const w = wart(s, k); O.push([m, x.ob, !x.zb || !wolne ? 0 : kosz(k) ? 2 + w * .5 + (fig(k) ? 3 : 0) + (as(k) ? 6 : 0) : (as(cel(s, k)) ? 9 : w) * .7 + (fig(cel(s, k)) ? 3 : 0)]); } return O; };
  const koszt = h.map(k => as(k) ? 1 : R(k) * .05), [A, B, C] = [0, 1, 2].map(opcje), kara = s.zycie < 16 ? 1.5 : 1; let nic = null;
  for (const a of A) for (const b of B) { if (a[0] & b[0]) continue; for (const c of C) { const uz = a[0] | b[0]; if (c[0] & uz) continue; const u = uz | c[0], ob = a[1] + b[1] + c[1]; let v = a[2] + b[2] + c[2] - ob * kara - (ob >= s.zycie ? 99 : 0); for (let j = 0; j < n; j++) if (u >> j & 1) v -= koszt[j]; const x = { m: [a[0], b[0], c[0]], d: -1, v }; L.push(x); if (!u) nic = x; } }
  if (n && nic && pusto(s)) { let j = 0; for (let i = 1; i < n; i++) if (!as(h[i]) && (as(h[j]) || R(h[i]) < R(h[j]))) j = i; L.push({ ...nic, d: h[j], v: nic.v + .3 }); } return L;
}
const kroki = (s, x) => { if (x.d >= 0) return [{ d: x.d }]; const L = []; for (let i = 0; i < 3; i++) if (x.m[i]) L.push({ p: i, k: s.reka.filter((_, j) => x.m[i] >> j & 1) }); L.push('koniec'); return L; };
const mozeRem = s => !s.rem && s.zycie < 11 && pusto(s) && USTAW.bez !== 'rem', mozeWyg = s => !s.wyg && s.zycie > 5 && s.reka.length > 0 && USTAW.bez !== 'wygnanie', doWygnania = (s, i) => s.b[i] !== null && kosz(s.b[i]) && !s.pod[i].length;
function wybierz(s, l) { // szybki gracz: najlepszy na oko plan tury z odrobiną losu
  let b = null, bv = -1e9; for (const x of plany(s)) { const v = x.v + l() * 2; if (v > bv) { bv = v; b = x; } } if (mozeRem(s) && (s.zycie < 6 ? 5 : -5) + l() * 2 > bv) return ['rem'];
  if (mozeWyg(s) && bv < -20) { let j = -1; for (let i = 0; i < 3; i++) if (doWygnania(s, i) && (j < 0 || wart(s, s.b[i]) > wart(s, s.b[j]))) j = i; if (j >= 0 && -35 + wart(s, s.b[j]) + l() * 2 > bv) return [{ w: j, k: s.reka.findLast(k => !as(k)) ?? s.reka[0] }]; } return kroki(s, b);
}
const G = {
  id: 'alice', nazwa: "Alice's Nightmares", krotko: 'Budujesz talię strażników Alicji: tymi samymi kartami kupujesz mocniejszych albo zabijasz koszmary, a niezabite zabierają życie', plik: 'wybrane/solo-alice.txt',
  wersja: 'pełne zasady. Stolik liczy siły i pokazuje pod każdą kartą stołu, co się z nią stanie na koniec tury.',
  opcje: [{ id: 'zycie', nazwa: 'Życie Alicji', lista: [['40', '40 (oryginał)'], ['50', '50, łatwiej']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) {
    const as2 = K(2, 1), g = TALIA.filter(k => k === as2 || (S(k) < 3 && S(k) > 0 && R(k) > 1 && R(k) < 6)), t = tasuj(TALIA.filter(k => S(k) < 4 && !spec(k) && !g.includes(k)), l), b = t.splice(-3); t.push(...TALIA.filter(k => S(k) === 4 || (spec(k) && k !== as2)));
    const s = { max: +m.o.zycie, zycie: +m.o.zycie, g: tasuj(g, l), go: [], reka: [], t: tasuj(t, l), o: [], b, pod: [[], [], []], uS: [], uK: [], jok: [], wyg: false, rem: false, nr: 1, obiegi: 0, z: Math.floor(l() * 1e9), zd: [], tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: '' }; dobierz(s, 4); return s;
  },
  talia: TALIA, karty: s => [...s.g, ...s.go, ...s.reka, ...s.t, ...s.o, ...s.b.filter(k => k !== null), ...s.pod.flat(), ...s.uS, ...s.uK, ...s.jok],
  ruchy(s) {
    if (s.koniec) return []; const L = [], h = s.reka, pol = polowa(s);
    for (let i = 0; i < 3; i++) if (s.b[i] !== null && !s.pod[i].length) for (let m = 1; m < 1 << h.length; m++) { const k = h.filter((_, j) => m >> j & 1); if (skutek(s, s.b[i], k, pol)) L.push({ p: i, k }); }
    if (mozeWyg(s)) for (let i = 0; i < 3; i++) if (doWygnania(s, i)) for (const k of h) L.push({ w: i, k }); if (pusto(s)) for (const k of h) L.push({ d: k }); if (mozeRem(s)) L.push('rem'); L.push('koniec'); return L;
  },
  graj(s, r) {
    s.zd = []; if (r === 'koniec') { if (s.od !== undefined) s.od = 0; return rozlicz(s); }
    if (r === 'rem') { s.rem = true; s.t = tasuj([...s.t, ...s.o, ...s.b.filter(k => k !== null)], losS(s)); s.o = []; s.b = [null, null, null]; uzupelnij(s); s.g = tasuj([...s.g, ...s.go, ...s.reka], losS(s)); s.go = []; s.reka = []; dobierz(s, 4); s.zd.push('<b>Faza REM</b>: obie talie potasowane od nowa, nowy stół i nowa ręka'); return; }
    if (r.d !== undefined) { s.go.push(usun(s.reka, r.d)); s.zd.push(`odrzucasz ${karta(r.d)}`); if (s.od !== undefined) s.od = 0; return rozlicz(s); }
    if (r.w !== undefined) { s.wyg = true; s.zycie -= 5; s.go.push(usun(s.reka, r.k)); s.o.push(s.b[r.w]); s.zd.push(`<b>Wygnanie</b>: ${kar(s.b[r.w])} wróci później, −5 życia, odrzucona ${karta(r.k)}`); s.b[r.w] = null; return; }
    for (const k of r.k) usun(s.reka, k); s.pod[r.p] = r.k.slice(); if (s.od !== undefined) s.od = r.p + 1;
  },
  zdarzenia: s => s.zd, opis: () => '', etap: s => polowa(s) ? 'as' : 'gra',
  wynik: s => ({ punkty: [s.wygrana ? 1 : 0], opis: s.wygrana ? `<strong>Wygrana</strong>: wszystkie koszmary zabite, zostało ${s.zycie} życia` : `<strong>Przegrana</strong>: ${s.czemu}; koszmarów zostało ${KOSZMAROW - zabitych(s)}` }),
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, ja, l) { const d = kopia(s); tasuj(d.t, l); tasuj(d.g, l); d.z = Math.floor(l() * 1e9); return d; }, ocena: s => [s.wygrana ? 100 : zabitych(s)], horyzont: 1500, testM: 6, jednostka: 'wygrana 100, przegrana: zabite koszmary', bezPunktow: true, bezDziennika: true, wraca: true,
  szybki: (s, L, l) => wybierz(s, l)[0],
  tokeny: (s, r) => r.d !== undefined ? ['wdech', 'k' + r.d] : r.w !== undefined ? ['wyg', 'p' + r.w, 'k' + r.k] : ['p' + r.p, ...r.k.map(k => 'k' + k)],
  potwierdz: (s, r) => { if (r.d !== undefined) return 'Odrzuć i zakończ turę'; if (r.w !== undefined) return `Wygnaj ${naz(s.b[r.w])} (−5 życia)`; const k = s.b[r.p], x = skutek(s, k, r.k); return kosz(k) ? x.zb ? `Zabij ${naz(k)}` : `Osłona: ${x.ob ? `−${x.ob} życia` : 'bez straty'}` : `Kup ${naz(cel(s, k))}`; },
  etykieta: (s, r) => r === 'koniec' ? `Koniec tury${strata(s) ? ` (−${strata(s)} życia)` : ''}` : r === 'rem' ? 'Faza REM (raz w grze)' : r.d !== undefined ? `Odrzuć ${naz(r.d)} i zakończ turę` : r.w !== undefined ? `Wygnaj ${naz(s.b[r.w])} za ${naz(r.k)} i 5 życia` : `${r.k.map(naz).join(' ')} pod ${naz(s.b[r.p])}: ${kosz(s.b[r.p]) ? skutek(s, s.b[r.p], r.k).zb ? 'zabity' : 'osłona' : 'kupiony'}`,
  widok(s, ja, U) {
    const pol = polowa(s), h = s.reka, zk = U.zazn.filter(t => t[0] === 'k').map(t => +t.slice(1)), zp = U.zazn.find(t => t[0] === 'p');
    const pole = i => {
      const k = s.b[i], pod = s.pod[i], tyt = `<i>${i ? POLA[i] : 'odchodzi'}</i>`; if (k === null) return `<span class="sen puste">${tyt}<b>·</b><i>puste</i><i>&nbsp;</i></span>`;
      const pr = zp === 'p' + i && !U.zazn.includes('wyg') ? zk : [], m = pod.length ? pod : pr, x = skutek(s, k, m, pol), zly = kosz(k), v = wart(s, k), asem = as(cel(s, k) ?? k) && k !== JK, w = m.length ? sila(m, pol) : 0;
      const stan = m.length ? !x ? asem ? 'tu jedna: figura lub as' : m.filter(as).length > 1 ? 'tylko jeden as' : m.every(as) ? 'as sam nic nie da' : zly ? 'najwyżej dwie i as' : `siła ${w}, za mało` : x.zb ? zly ? '✓ zabity' : '✓ kupiony' : x.ob ? `siła ${w}, −${x.ob} życia` : `siła ${w}, bez straty` : asem ? zly ? 'siły o połowę' : 'za figurę lub asa' : zly ? `−${v} życia` : cel(s, k) === undefined ? 'nie do kupienia' : `kup za ${v}`;
      const t = `${tyt}<b>${kar(k)}${S(k) === 4 ? `<small>=${cel(s, k) === undefined ? 0 : naz(cel(s, k))}</small>` : ''}</b>${U.moc(k)}<i>${stan}</i><i>${pod.length ? karty(pod) : '&nbsp;'}</i>`, kl = `sen${zly ? ' zly' : ''}${pod.length ? ' obsadzone' : ''}`; return U.gram && (!pod.length) ? U.cel('p' + i, t, kl) : `<span class="${kl}">${t}</span>`;
    };
    const opisTalii = `<div class="opis">twoja talia: ${s.g.length ? karty(sortuj(s.g)) : '—'}<br>odrzucone: ${s.go.length ? karty(sortuj(s.go)) : '—'}</div>`, akcje = !U.gram || !h.length ? '' : (pusto(s) ? U.cel('wdech', 'Odrzuć jedną', 'kosz') : '') + (mozeWyg(s) && [0, 1, 2].some(i => doWygnania(s, i)) ? U.cel('wyg', 'Wygnaj (−5)', 'kosz') : '');
    return { info: [`życie <b>${s.zycie}/${s.max}</b>`, `koszmary <b>${KOSZMAROW - zabitych(s)}</b>`, `talia snu <b>${s.t.length}</b>`, `stracone figury <b>${straconych(s)}/6</b>`], gracze: {},
      srodek: `<div class="noc">${[2, 1, 0].map(pole).join('')}</div>${opisTalii}`, reka: h.length ? `<div class="karty">${h.map(k => U.kz(k)).join('')}</div>${akcje ? `<div class="karty">${akcje}</div>` : ''}` : '',
      pytanie: !U.gram ? '' : U.zazn.includes('wyg') ? 'Wygnanie: wybierz koszmar i kartę, którą odrzucasz.' : U.zazn.includes('wdech') ? 'Wybierz kartę do odrzucenia. To kończy turę.' : !h.length ? 'Pusta ręka: zakończ turę.' : pusto(s) ? 'Wybierz kartę stołu i swoje karty pod nią.' : 'Połóż następne albo zakończ turę.' };
  },
  wyjasnij: s => ['Karty ♣ ♠ to koszmary (gruba ramka), ♥ ♦ to strażnicy. Wygrywasz, gdy zabijesz wszystkie koszmary od 2 do K. Czarne asy i ★ nie muszą zginąć.',
    'Pod kartę stołu kładziesz swoje karty, ich wartości się sumują. Wszystko liczy się dopiero po „Koniec tury”.',
    '<b>Koszmar</b> ginie, gdy suma jest większa od jego wartości. Kładziesz najwyżej dwie karty i asa. Gdy suma nie wystarcza, tracisz tylko różnicę życia. Koszmar bez kart zabiera całą swoją wartość.',
    '<b>Strażnika</b> kupujesz za sumę co najmniej równą jego wartości, dowolną liczbą kart. Idzie na twoje odrzucone razem z kartami, którymi płacisz.',
    'W ma 11, D 12, K 13. Twój as sam nic nie waży, ale podwaja karty położone razem z nim. Czarny as na stole zmniejsza wszystkie twoje siły o połowę, a as położony z kartami to znosi.', 'Asa ze stołu, czarnego i czerwonego, bierzesz jedną figurą albo jednym asem.',
    '★ ma wartość karty, która leży na wierzchu usuniętych jego koloru (napisana obok). Kupując czerwony ★, dostajesz właśnie tę kartę.',
    'Po turze skrajna prawa karta odchodzi: koszmar wróci, gdy talia snu się skończy, a strażnik przepada na zawsze. Przepadnie wszystkich sześć czerwonych figur: przegrana.',
    `Dobierasz do czterech, ale z pustą ręką tylko trzy. Zabita figura daje 3 życia (najwyżej ${s.max}).`, 'Raz na turę <b>Wygnaj</b>: odrzuć kartę i zapłać 5 życia, a koszmar wróci później. <b>Odrzuć jedną</b>: tylko gdy nic nie położyłeś, kończy turę.', 'Przy 10 życia albo mniej, raz w grze, <b>faza REM</b>: obie talie, ręka i stół tasują się od nowa.'],
};
// Bot planuje całe tury: z najlepszych na oko planów bierze pierwszy krok, pola od prawej, żeby ta sama tura nie liczyła się w kilku kolejnościach.
G.bot = {
  ...G, ruchy(s) {
    if (s.koniec) return []; const W = new Map(), dodaj = r => W.set(klucz(r), r); for (const x of plany(s).sort((a, b) => b.v - a.v).slice(0, 10)) dodaj(kroki(s, x)[0]);
    if (mozeWyg(s)) { const P = [0, 1, 2].filter(i => doWygnania(s, i) && (wart(s, s.b[i]) > 5 || as(s.b[i]))).sort((a, b) => wart(s, s.b[b]) - wart(s, s.b[a])).slice(0, 2), k = s.reka.findLast(x => !as(x)) ?? s.reka[0]; for (const i of P) dodaj({ w: i, k }); } if (mozeRem(s)) dodaj('rem'); return [...W.values()];
  },
  losuj(s, ja, l) { const d = G.losuj(s, ja, l); d.od = 0; return d; },
  szybki(s, L, l) { const p = wybierz(s, l); if (s.od !== undefined && p.length > 1) s.plan = p.slice(1); return p[0]; },
  automat(s) { if (!s.plan) return null; const r = s.plan.shift(); if (!s.plan.length) s.plan = null; return r; },
};
export default G;
