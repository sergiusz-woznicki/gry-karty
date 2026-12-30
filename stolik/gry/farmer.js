// The Farmer and the Deal (Matt Hanna, 2022), solo: z dwóch kart używasz jednej na działce albo obie wracają na spód. Zasady: gry/wybrane/solo-farmer.txt, pomiary: sim/farmer.mjs.
// s.t: talia pierwszego sezonu (góra na końcu); s.q: kolejka drugiego sezonu, elementy: [karty odłożonej pary] albo numer działki; s.d: wierzchnia karta działki albo null; s.pz[i]: działka dojdzie jeszcze na wierzch (leży przed jokerem).
// Fazy: para, gleba (przekopanie: do 2 z 6 ostatnio odrzuconych). Ruchy: { k, m: 'd0' }, 'spod' (obie na spód, w drugim sezonie przepadają), 'dosc' (koniec przekopywania).
import { R, S, karta, karty, ranga, talia, usun, ZNAK, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const ETAP = [1, 3, 2, 0], LAT = 5; const PIK = 3, KARO = 1, KIER = 2, nazwa = k => ranga(R(k)) + ZNAK[S(k)], par = n => ile_(n, 'para', 'pary', 'par'), diam = n => ile_(n, 'diament', 'diamenty', 'diamentów');
/** Działki, na które można położyć kartę: pik na pierwszą pustą, inne na poprzedni etap, karta równa albo niższa. */
export function gdzie(d, k) { const e = ETAP[S(k)]; if (!e) { const i = d.indexOf(null); return i < 0 ? [] : [i]; } const L = []; for (let i = 0; i < 3; i++) if (d[i] !== null && ETAP[S(d[i])] === e - 1 && R(k) <= R(d[i])) L.push(i); return L; }
export const wygrana = s => s.spr[0].length > 0 && s.kom[1].length > 0 && s.kasa >= s.czynsz;
const zostalo = s => s.sez === 1 ? Math.ceil(s.t.length / 2) : s.q.filter(x => typeof x !== 'number').length, zaIle = (s, i) => { const j = s.q.lastIndexOf(i); return j < 0 ? -1 : s.q.slice(0, j).filter(x => typeof x !== 'number').length; };
function uzyj(s, k, i) { // zakryte karty idą na odrzucone, zapłata zostaje na stole
  if (s.d[i] !== null) s.kosz.push(s.d[i]);
  if (S(k) === PIK) { s.d[i] = k; s.pz[i] = s.sez === 1; if (s.sez === 1) s.q.push(i); return s.zd.push(`${karta(k)}: nowa działka ${i + 1}`); }
  if (S(k) !== KARO) { s.d[i] = k; return s.zd.push(`${karta(k)} na działkę ${i + 1}`); }
  s.d[i] = null; if (s.pz[i]) { s.q = s.q.filter(x => x !== i); s.pz[i] = false; } s.kasa += R(k); s.spr[s.sez - 1].push(k); s.zd.push(`<b>Sprzedaż</b> z działki ${i + 1}: ${karta(k)}, +${R(k)}`);
}
function nastepna(s) {
  s.para = []; if (s.sez === 1) { if (s.t.length) { s.para = s.t.splice(-2).reverse(); return; } if (!s.spr[0].length) { s.koniec = true; return; } s.faza = 'gleba'; s.gl = s.kosz.splice(-6); s.uzyte = 0; return; }
  while (s.q.length) { const x = s.q.shift(); if (typeof x !== 'number') { s.para = x; return; } const k = s.d[x]; s.d[x] = null; s.pz[x] = false; if (S(k) === KIER) { s.kom[1].push(k); s.kasa++; s.zd.push(`<b>Kompost</b> z działki ${x + 1}: ${karta(k)}, +1`); } else { s.kosz.push(k); s.zd.push(`działka ${x + 1} doszła na wierzch i przepada (${karta(k)})`); } }
  s.koniec = true;
}
const poGlebie = s => { s.kosz.push(...s.gl); s.gl = []; s.sez = 2; s.faza = 'para'; nastepna(s); };
const zKart = (d, K) => K.flatMap(k => gdzie(d, k).map(i => ({ k, m: 'd' + i })));

// --- drugi sezon: kolejność kart jest już znana, więc podpowiedź liczy go do końca ---
/** Najwięcej diamentów, jakie da się jeszcze zarobić z kolejki q, jeśli kompost ma być; -Infinity: kompostu już nie będzie. */
export function licznik(q) {
  const M = new Map(), n = q.length;
  const f = (i, d, pz, kom) => {
    let plus = 0; d = d.slice(); pz = pz.slice(); while (i < n && typeof q[i] === 'number') { const x = q[i++]; if (!pz[x]) continue; if (S(d[x]) === KIER) { plus++; kom = true; } d[x] = null; pz[x] = false; }
    if (i >= n) return kom ? plus : -Infinity; if (!kom && !pz.includes(true)) return -Infinity;
    const kl = i + (kom ? 'k' : 'n') + d.map((k, j) => pz[j] ? '' : k === null ? 0 : k).filter(x => x !== '').sort().join() + '|' + d.map((k, j) => pz[j] ? j + ':' + k : '').join(); let v = M.get(kl);
    if (v === undefined) { v = f(i + 1, d, pz, kom); for (const k of q[i]) for (const j of gdzie(d, k)) { const w = poRuchu(f, i + 1, d, pz, kom, k, j); if (w > v) v = w; } M.set(kl, v); } return plus + v;
  }; return f;
}
function poRuchu(f, i, d, pz, kom, k, j) { const e = d.slice(), p = pz.slice(); if (S(k) === KARO) { e[j] = null; p[j] = false; return R(k) + f(i, e, p, kom); } e[j] = k; return f(i, e, p, kom); }
/** Ruchy z wartością: ile diamentów będzie na koniec przy najlepszej grze. Tylko od przekopania gleby. */
export function policz(s) {
  const kom = s.kom[1].length > 0; if (s.faza === 'para') { const f = licznik(s.q); return G.ruchy(s).map(r => ({ r, v: s.kasa + (r === 'spod' ? f(0, s.d, s.pz, kom) : poRuchu(f, 0, s.d, s.pz, kom, r.k, +r.m[1])) })); }
  const F = new Map(), wart = x => { const kl = x.q.map(y => typeof y === 'number' ? y : '.').join(''); let f = F.get(kl); if (!f) F.set(kl, f = licznik(x.q)); return x.kasa + f(0, x.d, x.pz, false); };
  const krok = (x, r) => { const y = { ...x, d: x.d.slice(), pz: x.pz.slice(), q: x.q, gl: x.gl.filter(k => k !== r.k) }, i = +r.m[1]; if (S(r.k) === PIK) { y.d[i] = r.k; y.pz[i] = true; y.q = [...x.q, i]; } else if (S(r.k) === KARO) { y.d[i] = null; if (y.pz[i]) { y.pz[i] = false; y.q = x.q.filter(z => z !== i); } y.kasa += R(r.k); } else y.d[i] = r.k; return y; };
  const x0 = { d: s.d, pz: s.pz, q: s.q, gl: s.gl, kasa: s.kasa }; return G.ruchy(s).map(r => { if (r === 'dosc') return { r, v: wart(x0) }; const y = krok(x0, r); let v = wart(y); if (!s.uzyte) for (const r2 of zKart(y.d, y.gl)) v = Math.max(v, wart(krok(y, r2))); return { r, v }; });
}
// --- pierwszy sezon: dogrywki na potasowanej reszcie talii ---
export const USTAW = { prob: 120, bez: '' }; const W = [.22, .42, .68, 1], WR = [.1, .1, .12, .14], wd = k => k === null ? 0 : W[ETAP[S(k)]] * R(k), wr = k => WR[ETAP[S(k)]] * R(k);
const lekki = s => ({ t: s.t, q: s.q.slice(), d: s.d.slice(), pz: s.pz.slice(), kosz: s.kosz.slice(-12), kasa: s.kasa, sez: 1, spr1: s.spr[0].length > 0, kom: false, czynsz: s.czynsz });
function uzyjL(s, k, i) { if (s.d[i] !== null) s.kosz.push(s.d[i]); const c = S(k); if (c === KARO) { s.d[i] = null; if (s.pz[i]) { s.q = s.q.filter(y => y !== i); s.pz[i] = false; } s.kasa += R(k); if (s.sez === 1) s.spr1 = true; } else { s.d[i] = k; if (c === PIK) { s.pz[i] = s.sez === 1; if (s.sez === 1) s.q.push(i); } } }
function zagrajL(s, p, k, i) { if (i < 0) { if (s.sez === 1) s.q.push(p); return; } for (const x of p) if (x !== k) s.kosz.push(x); uzyjL(s, k, i); }
function wybierzL(s, p, l) { let bk = null, bi = -1, bv = (s.sez === 1 ? 1.2 : 0) + l() * 1.5; for (const k of p) for (const i of gdzie(s.d, k)) { const e = ETAP[S(k)]; let v = wd(k) - (e ? wd(s.d[i]) : 0); if (s.sez === 1) for (const x of p) if (x !== k) v -= .8 * wr(x);
  if (e === 3) { if (s.sez === 1 && !s.spr1) v += 6; if (s.sez === 2 && !s.kom && s.pz[i]) { let n = 0; for (let j = 0; j < 3; j++) if (s.pz[j] && S(s.d[j]) === KIER) n++; if (n < 2) v -= 8; } } else if (e === 2 && s.pz[i] && !s.kom) v += 3; v += l() * 1.5; if (v > bv) { bv = v; bk = k; bi = i; } } return [bk, bi]; }
function dograjL(s, l) {
  while (s.t.length) { const p = s.t.splice(-2), [k, i] = wybierzL(s, p, l); zagrajL(s, p, k, i); } const ocen = () => (s.spr1 && s.kom && s.kasa >= s.czynsz ? 1 : 0) + Math.min(s.kasa, s.czynsz) * .008 + (s.spr1 ? .08 : 0) + (s.kom ? .05 : 0); if (!s.spr1) return ocen();
  const g = s.kosz.splice(-6); for (let n = 0; n < 2; n++) { let bv = .5, bk = null, bi = -1; for (const k of g) for (const i of gdzie(s.d, k)) { const v = wd(k) - (S(k) === PIK ? 0 : wd(s.d[i])) + l() * .5; if (v > bv) { bv = v; bk = k; bi = i; } } if (bk === null) break; g.splice(g.indexOf(bk), 1); uzyjL(s, bk, bi); }
  s.sez = 2; for (const x of s.q.slice()) { if (typeof x !== 'number') { const [k, i] = wybierzL(s, x, l); zagrajL(s, x, k, i); } else if (s.pz[x]) { if (S(s.d[x]) === KIER) { s.kom = true; s.kasa++; } s.d[x] = null; s.pz[x] = false; } } return ocen();
}
function rada(s, l) {
  let L = G.ruchy(s); if (USTAW.bez === 'spod' && s.sez === 1 && L.length > 1) L = L.filter(r => r !== 'spod'); if (L.length < 2) return L[0] ?? null; if (s.faza === 'gleba' && USTAW.bez === 'gleba') return 'dosc';
  if (s.faza === 'gleba' || s.sez === 2) { const V = policz(s); let b = V.at(-1); for (const x of V) if (x.v > b.v) b = x; return b.r; }
  const v = L.map(() => 0); for (let j = 0; j < USTAW.prob; j++) { const t = tasuj(s.t.slice(), l), z = l() * 4294967296 >>> 0; L.forEach((r, i) => { const x = lekki(s); x.t = t.slice(); let a = z; const l2 = () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; if (r === 'spod') zagrajL(x, s.para, null, -1); else zagrajL(x, s.para, r.k, +r.m[1]); v[i] += dograjL(x, l2); }); }
  return L[v.indexOf(Math.max(...v))];
}
const G = {
  id: 'farmer', nazwa: 'The Farmer and the Deal', krotko: 'Trzy działki i dwa sezony: z dwóch kart używasz jednej, a druga przepada, albo odkładasz obie na później. Trzeba zarobić na czynsz', plik: 'wybrane/solo-farmer.txt',
  wersja: 'pełne zasady, także pięć lat z rzędu. Stolik pamięta za ciebie karty odłożone na drugi sezon (można to wyłączyć).',
  opcje: [{ id: 'gra', nazwa: 'Gra', lista: [['rok', 'jeden rok'], ['lata', 'pięć lat z rzędu']] }, { id: 'czynsz', nazwa: 'Czynsz', lista: [['20', '20'], ['15', '15, łatwiej']] }, { id: 'pamiec', nazwa: 'Karty odłożone na drugi sezon', lista: [['widac', 'widać'], ['zakryte', 'zakryte, trzeba pamiętać']] }], testOpcje: o => (o.czynsz !== '20') + (o.pamiec !== 'widac') < 2,
  mecz: () => ({ n: 1, zapas: 0 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const z = m.zapas ? 16 + m.zapas : null, s = { zapas: z, czynsz: +m.o.czynsz, zakryte: m.o.pamiec === 'zakryte', rok: m.o.gra === 'lata' ? m.nr + 1 : 0, kasa: m.zapas || 0, t: tasuj(talia(1, 13).filter(k => k !== z), l), q: [], d: [null, null, null], pz: [false, false, false], para: [], gl: [], uzyte: 0, kosz: [], spr: [[], []], kom: [[], []], sez: 1, faza: 'para', zd: [], tura: 0, pauza: 0, koniec: false }; nastepna(s); return s; },
  talia: s => talia(1, 13).filter(k => k !== s?.zapas), karty: s => [...s.t, ...s.q.flatMap(x => typeof x === 'number' ? [] : x), ...s.d.filter(k => k !== null), ...s.para, ...s.gl, ...s.kosz, ...s.spr.flat(), ...s.kom.flat()],
  ruchy: s => s.koniec ? [] : s.faza === 'gleba' ? [...zKart(s.d, s.gl), 'dosc'] : [...zKart(s.d, s.para), 'spod'],
  graj(s, r) {
    s.zd = []; if (r === 'dosc') return poGlebie(s); if (s.faza === 'gleba') { usun(s.gl, r.k); uzyj(s, r.k, +r.m[1]); if (++s.uzyte === 2) poGlebie(s); return; }
    if (r === 'spod') { if (s.sez === 1) s.q.push(s.para); else s.kosz.push(...s.para); } else { usun(s.para, r.k); s.kosz.push(...s.para); uzyj(s, r.k, +r.m[1]); } nastepna(s);
  },
  zdarzenia: s => s.zd, opis: () => '',
  wynik(s) { const w = wygrana(s), z = s.kasa - s.czynsz, b = !s.spr[0].length ? 'w pierwszym sezonie nie było sprzedaży' : [!s.kom[1].length && 'w drugim sezonie nie było kompostu', z < 0 && `do czynszu brakuje ${-z}`].filter(Boolean).join(', '); return { punkty: [z], opis: `<strong>${s.rok ? `Rok ${s.rok} z ${LAT}: ` : ''}${w ? `czynsz zapłacony, zarobek ${z}` : `nie udało się: ${b}`}</strong><br>masz ${diam(s.kasa)}, czynsz ${s.czynsz}` }; },
  zamknij(m, s) { m.wyg = wygrana(s); m.zapas = m.wyg && s.rok ? Math.min(13, s.kasa - s.czynsz) : 0; },
  koniecMeczu: m => !m.nr || (m.o.gra === 'lata' && m.wyg && m.nr < LAT) ? null : { wygrana: m.wyg, tekst: m.o.gra !== 'lata' ? (m.wyg ? 'Wygrana' : 'Przegrana') : m.wyg ? `${LAT} dobrych lat: ziemia jest twoja` : `Przegrana w roku ${m.nr} z ${LAT}` },
  losuj(s, ja, l) { const d = kopia(s); tasuj(d.t, l); return d; }, ocena: s => [Math.min(s.kasa, s.czynsz) + 20 * wygrana(s)], horyzont: 100, testM: 12, rada,
  martwe(s) { if (s.koniec || (s.sez === 1 && s.faza !== 'gleba')) return null; const v = Math.max(...policz(s).map(x => x.v)); return v >= s.czynsz ? null : `Najlepiej zacząć od nowa: ${v < 0 ? 'kompostu już nie będzie' : `z kompostem da się dojść najwyżej do ${v}`}, tego roku nie da się wygrać.`; },
  szybki(s, L, l) { if (s.faza === 'gleba') return L[Math.floor(l() * L.length)]; const x = lekki(s); x.sez = s.sez; x.kom = s.kom[1].length > 0; const [k, i] = wybierzL(x, s.para, l); return k === null ? 'spod' : L.find(r => r.k === k && r.m === 'd' + i); },
  tokeny: (s, r) => typeof r === 'string' ? null : ['k' + r.k, r.m], etap: s => s.faza + s.sez, jednostka: 'diamenty', bezPunktow: true, bezDziennika: true,
  etykieta: (s, r) => r === 'spod' ? (s.sez === 1 ? (s.para.length > 1 ? 'Obie na spód' : 'Na spód') : s.para.length > 1 ? 'Obie przepadają' : 'Przepada') : r === 'dosc' ? (s.uzyte ? 'Wystarczy, drugi sezon' : 'Nic nie biorę, drugi sezon') : `${nazwa(r.k)} ${S(r.k) === PIK ? 'nowa działka' : `na działkę ${+r.m[1] + 1}`}`,
  widok(s, ja, U) {
    const moge = new Set(U.gram ? G.ruchy(s).flatMap(r => G.tokeny(s, r) || []) : []), kon = s.koniec, OP = ['wykopana', 'posiana', 'dojrzała'];
    const kiedy = i => { const n = zaIle(s, i); return n < 0 || !s.pz[i] ? 'do końca, bez kompostu' : s.sez === 1 ? (s.zakryte ? 'przed jokerem' : `2. sezon, po: ${par(n)}`) : s.zakryte ? 'dojdzie na wierzch' : n ? `na wierzchu za ${n === 1 ? '1 parę' : par(n)}` : 'zaraz na wierzchu'; };
    const pole = i => { const k = s.d[i], h = `<i>działka ${i + 1}</i><b${k === null ? '' : ` class="k${S(k)}"`}>${k === null ? '·' : nazwa(k)}</b><i>${k === null ? 'pusta' : OP[ETAP[S(k)]]}</i><i>${k === null ? '&nbsp;' : kiedy(i)}</i>`; return moge.has('d' + i) ? U.cel('d' + i, h, 'grzadka') : `<span class="grzadka">${h}</span>`; };
    const kol = !s.zakryte && s.q.length && !kon ? `<div class="opis">${s.sez === 1 ? 'odłożone na drugi sezon, po kolei:' : 'następne pary:'}</div><div class="kolejka">${s.q.map(x => typeof x === 'number' ? `<span class="tu">działka ${x + 1}</span>` : `<span>${karty(x)}</span>`).join('')}</div>` : '';
    const zapl = [...(s.zapas ? [`z zeszłego roku ${R(s.zapas)}`] : []), ...(s.spr.flat().length ? [`sprzedaż ${karty(s.spr.flat())}`] : []), ...(s.kom[1].length ? [`kompost ${karty(s.kom[1])}`] : [])].join(', '), K = s.faza === 'gleba' ? s.gl : s.para, nic = !moge.size;
    return { info: [...(s.rok ? [`rok <b>${s.rok}/${LAT}</b>`] : []), `sezon <b>${s.sez}/2</b>`, ...(s.faza === 'gleba' ? [] : [`zostało <b>${par(zostalo(s))}</b>`]), `diamenty <b>${s.kasa}/${s.czynsz}</b>`, `sprzedaż w 1. sezonie <b>${s.spr[0].length ? '✓' : 'nie ma'}</b>`, ...(s.sez === 2 ? [`kompost <b>${s.kom[1].length ? '✓' : 'nie ma'}</b>`] : [])], gracze: {},
      srodek: `<div class="grzadki">${[0, 1, 2].map(pole).join('')}</div>${zapl ? `<div class="opis">${zapl}</div>` : ''}${kol}`, reka: K.length ? `<div class="karty">${K.map(k => U.gram && moge.has('k' + k) ? U.kz(k) : `<span class="karta k${S(k)}">${nazwa(k)}${U.moc(k)}</span>`).join('')}</div>` : '',
      pytanie: !U.gram ? '' : s.faza === 'gleba' ? `Koniec pierwszego sezonu. Przekopujesz glebę: ${nic ? 'żadna z ostatnio odrzuconych kart nie pasuje.' : `z ostatnio odrzuconych możesz użyć ${s.uzyte ? 'jeszcze jednej' : 'najwyżej dwóch'}.`}` : nic ? (K.length > 1 ? 'Żadna karta nie pasuje.' : 'Ta karta nie pasuje.') : K.length > 1 ? `Użyj jednej karty (druga przepadnie) albo ${s.sez === 1 ? 'odłóż obie na spód' : 'żadnej'}.` : 'Użyj karty albo nie.' };
  },
  wyjasnij: s => ['Działka idzie etapami: ♠ kopie, ♣ sieje, ♥ pielęgnuje, ♦ sprzedaje. Każda następna karta musi być równa albo niższa od tej, która leży na działce. As to 1, król 13.', 'Sprzedaż daje tyle diamentów, ile warte jest ♦. Działka jest potem znowu pusta.', 'Używasz jednej karty z pary, a druga przepada. W pierwszym sezonie możesz zamiast tego odłożyć obie na spód: wrócą razem w drugim. W drugim sezonie odłożone już nie wracają.', 'Działka wykopana w pierwszym sezonie leży w talii między odłożonymi parami i w drugim sezonie dojdzie na wierzch. Jeśli leży na niej ♥, robi się z niej kompost za 1 diament. ♠ albo ♣ przepada.', 'Z działki wykopanej w drugim sezonie kompostu już nie będzie, można z niej tylko sprzedać.', `Żeby wygrać: co najmniej jedna sprzedaż w pierwszym sezonie, co najmniej jeden kompost w drugim i razem ${s.czynsz} diamentów.`, ...(s.rok ? ['Zarobek ponad czynsz przechodzi na następny rok jako karta ♦ o tej wartości (najwyżej król). Tej karty nie ma wtedy w talii i nie liczy się jako sprzedaż.'] : [])],
};
export default G;
