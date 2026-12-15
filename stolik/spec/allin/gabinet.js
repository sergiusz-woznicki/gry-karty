// Gabinet snów (All In: Predictions, koop, nie lewowa): dwanaście snów trzeba wyjaśnić, zanim skończy się cierpliwość.
// Zasady: gry/spec-coop-klimat/coop-klimat-allin-gabinet.txt; silnik i bot: sim/gabinet.js, sim/gabinet2.js (doIcons, leave, endTurn, cand, mc).
// Nazwy w kodzie jak w symulatorze: deck talia, disc odrzucone (jawne), pile kolejka pacjentów, pats fotele [{ c, m: wspomnienia, sl: śpi }], runes olśnienia, candles cierpliwość, eye wgląd.
import { S, R, K, ZNAK, ranga, karta, karty, usun, ile_, maxPo, minPo } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { symbole } from '../talie.js';
const FOTELE = 4, MAX = 7, POTRZEBA = { 11: 2, 12: 3, 13: 4 }, NAZ = { 11: 'walet', 12: 'dama', 13: 'król' }, KLAN = ['drzewo', 'skarabeusz', 'maska', 'zegar'], R1 = K(4, 1), R2 = K(4, 2);
const TALIA = [...[0, 1, 2, 3].flatMap(c => [...Array.from({ length: 9 }, (_, i) => K(c, i + 2)), K(c, 14)]), R1, R2], FIGURY = [0, 1, 2, 3].flatMap(c => [11, 12, 13].map(r => K(c, r)));
const IM = { 1: ['Ty'], 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }, LEGENDA = 'F dobierz · B weź odrzuconą · W wymień z partnerem · cyfra: odkryj tyle kart i weź jedną · M olśnienie · S uśpij pacjenta · O wgląd';
// karta z symbolami na ręce (U.reka pokazuje same znaki, a tu o wyborze decydują symbole): klikalna albo zwykła
const kS = (U, x, klik) => { const t = `${rn(x) ? '↯' : ranga(R(x))}<sub>${symbole(x)}</sub>`, kl = `k${rn(x) ? 3 : S(x)}`; return klik ? U.cel('k' + x, t, `karta ${kl}`) : `<span class="karta ${kl}" title="symbole: ${symbole(x)}">${t}</span>`; };
const rekaS = (U, h, klik) => '<div class="karty">' + [3, 2, 0, 1, 4].map(c => { const g = h.filter(x => S(x) === c).sort((a, b) => R(b) - R(a)); return g.length ? `<div class="kolor">${c < 4 ? `<b class="k${c}">${ZNAK[c]}</b>` : ''}${g.map(x => kS(U, x, klik)).join('')}</div>` : ''; }).join('') + '</div>';
const potrzeba = q => POTRZEBA[R(q.c)], gora = q => q.m.length ? R(q.m.at(-1)) : 0, imie = (s, p) => s.imiona[p], J = (s, p, ty, on) => p === 0 ? ty : `${imie(s, p)} ${on}`;
const L = (s, f) => { if (!s.cichy) s.zd.push(f()); }, pac = c => `${karta(c)} (${NAZ[R(c)]}, ${KLAN[S(c)]})`, rn = k => S(k) === 4;
const SYM = { F: 'Dobierz kartę', B: 'Weź wierzch odrzuconych', W: 'Wymień kartę z partnerem', M: 'Olśnienie (moneta)', S: 'Uśpij pacjenta', O: 'Wgląd (oko)' };
const nazwaSym = y => SYM[y] || `Odkryj ${y} karty, weź jedną`, opisSym = (y, ty, s) => ({ F: ty ? 'dobierasz kartę' : 'dobiera kartę', B: `${ty ? 'bierzesz' : 'bierze'} z odrzuconych ${karta(s.disc.at(-1))}`, W: ty ? 'wymieniasz kartę' : 'wymienia kartę', M: 'olśnienie (moneta)', O: 'wgląd (oko)' })[y] || `${ty ? 'odkrywasz' : 'odkrywa'} ${y} karty i ${ty ? 'bierzesz' : 'bierze'} jedną`;

// wartość karty na ręce (jak w symulatorze): as 3, liczba do dołożenia przy pacjencie swojego klanu 2+, reszta mało
function keep(s, c) { if (rn(c)) return 1; const k = S(c), r = R(c); if (r === 14) return 3; let v = 0; for (const q of s.pats) if (S(q.c) === k && r > gora(q)) v = Math.max(v, 2 + q.m.length - (r - gora(q)) * .15); return v || (s.pile.some(x => S(x) === k) ? .8 : .1); }
const najgorsza = (s, h) => minPo(h, c => keep(s, c)), partner = (s, p) => { for (let i = 1; i < s.n; i++) { const q = (p + i) % s.n; if (s.rece[q].length) return q; } return -1; };
function pop(s) { // karta z talii; pusta: odrzucone tasowane (ziarno w stanie, rozdaj losuje, losuj() zmienia: bot nie przewidzi kolejności)
  if (!s.deck.length && s.disc.length) { s.sd = (s.sd * 1103515245 + 12345) >>> 0; s.deck = tasuj(s.disc, ziarno(s.sd)); s.disc = []; L(s, () => 'Talia pusta: odrzucone tasowane od nowa'); } return s.deck.length ? s.deck.pop() : -1; }
const koniec = (s, ok, powod) => { s.koniec = true; s.wygrana = ok; s.powod = powod; s.faza = 'koniec'; s.sym = []; };
function wyjdz(s, p, q, jak) { // sen wyjaśniony: pacjent odchodzi, wspomnienia na odrzucone, pożegnanie = symbole jego karty
  s.pats.splice(s.pats.indexOf(q), 1); s.disc.push(...q.m); s.done++; s.wyj.push(q.c); L(s, () => `${jak}: sen wyjaśniony, ${pac(q.c)} odchodzi (${s.done} z 12)`);
  if (s.done === 12) return koniec(s, true, 'dwunastu pacjentów wyjaśnionych'); s.sym.push(...symbole(q.c).split('')); s.zrodlo = `pożegnanie: ${karta(q.c)}`; }
function dzwonek(s) { // dzwonek: następny pacjent albo, gdy fotele zajęte przez niespiących, minus cierpliwość
  const bud = s.pats.filter(q => q.sl).length, wolne = s.pats.length - bud, dosiadz = () => { const c = s.pile.shift(); s.pats.push({ c, m: [], sl: 0 }); L(s, () => `Dzwonek: siada ${pac(c)}`); };
  if (!s.pile.length || wolne >= FOTELE) { s.candles--; if (!s.pile.length) L(s, () => `Dzwonek, kolejka pusta: cierpliwość ${s.candles}`); else L(s, () => `Dzwonek, fotele pełne: cierpliwość ${s.candles}`);
    if (s.candles <= 0) return koniec(s, false, 'cierpliwość się skończyła: gabinet zamknięty');
    if (s.pile.length) { const q = s.pats.find(x => !x.sl); s.pats.splice(s.pats.indexOf(q), 1); s.pile.push(q.c); s.disc.push(...q.m); L(s, () => `${pac(q.c)} wychodzi na spód kolejki${q.m.length ? `, wspomnienia (${q.m.length}) na odrzucone` : ''}`); dosiadz(); } }
  else dosiadz();
  for (const q of s.pats) if (q.sl) { q.sl = 0; L(s, () => `Budzi się ${karta(q.c)}`); } if (s.eye) s.eye--; }
const mozna = (s, p, y) => y === 'F' || /\d/.test(y) ? s.deck.length + s.disc.length > 0 : y === 'B' ? s.disc.length > 0 : y === 'W' ? (s.n > 1 ? partner(s, p) >= 0 && s.rece[p].length > 0 : s.disc.length > 0 && s.rece[p].length > 0) : y === 'S' ? s.pats.some(q => !q.sl) : true;
function decyz(s, p, y) { // decyzja bota (jak w symulatorze): 1 / indeks pacjenta / partner albo null = pomiń
  if (y === 'B') return keep(s, s.disc.at(-1)) > 1 ? 1 : null;
  if (y === 'W') { const h = s.rece[p]; if (s.n > 1) { const z = partner(s, p); return z >= 0 && keep(s, najgorsza(s, h)) < 1.5 ? z : null; } return keep(s, najgorsza(s, h)) < keep(s, s.disc.at(-1)) ? 0 : null; }
  if (y === 'S') { let b = -1; s.pats.forEach((q, i) => { if (!q.sl && (b < 0 || R(q.c) > R(s.pats[b].c))) b = i; }); return b >= 0 ? b : null; }
  return 1;
}
function wymien(s, a, b, ka, kb) { // wymiana w ciemno; null = wybiera automat (najgorsza karta); a = b: solo, wymiana z wierzchem odrzuconych
  const ha = s.rece[a]; ka ??= najgorsza(s, ha);
  if (a === b) { const w = s.disc.pop(); usun(ha, ka); ha.push(w); s.disc.push(ka); L(s, () => `${J(s, a, 'Wymieniasz', 'wymienia')} ${karta(ka)} na wierzch odrzuconych${a === 0 ? `: dostajesz ${karta(w)}` : ''}`); return; }
  const hb = s.rece[b]; kb ??= najgorsza(s, hb); usun(ha, ka); usun(hb, kb); ha.push(kb); hb.push(ka);
  L(s, () => a === 0 ? `Wymieniasz z ${imie(s, b)}: oddajesz ${karta(ka)}, dostajesz ${karta(kb)}` : b === 0 ? `${imie(s, a)} wymienia z tobą: oddajesz ${karta(kb)}, dostajesz ${karta(ka)}` : `${imie(s, a)} i ${imie(s, b)} wymieniają po karcie w ciemno`);
}
function wyk(s, p, y, arg) { // jeden symbol (już zdjęty z kolejki); część wymaga wyboru człowieka: s.czeka
  const h = s.rece[p];
  if (y === 'F') { const x = pop(s); if (x >= 0) { h.push(x); if (p === 0) L(s, () => `Dostajesz ${karta(x)}`); } }
  else if (y === 'B') { const x = s.disc.pop(); h.push(x); }
  else if (y === 'M') s.runes++;
  else if (y === 'O') { s.eye = s.n + 1; L(s, () => `Wgląd: ręce otwarte do końca następnej tury ${p === 0 ? 'twojej' : 'gracza ' + imie(s, p)}`); }
  else if (y === 'S') s.pats[arg].sl = 1;
  else if (y === 'W') { const z = s.n > 1 ? arg : p; if (!s.auto && (p === 0 || z === 0)) { Object.assign(s, { czeka: 1, faza: 'wymiana', wx: [p, z] }); return; } wymien(s, p, z, null, null); }
  else { const n = +y, xs = []; for (let i = 0; i < n; i++) { const x = pop(s); if (x >= 0) xs.push(x); } if (!xs.length) return;
    if (!s.auto && p === 0) { s.pokaz = xs; Object.assign(s, { czeka: 1, faza: 'wybor' }); L(s, () => `Odkrywasz ${xs.length} kart: weź jedną`); return; }
    const b = maxPo(xs, c => keep(s, c)); usun(xs, b); h.push(b); s.disc.push(...xs); L(s, () => `${J(s, p, 'Odkrywasz', 'odkrywa')} ${xs.length + 1} kart, ${J(s, p, 'bierzesz jedną', 'bierze jedną')}, reszta na odrzucone`); }
}
function po(s) { // dalszy ciąg po ruchu: symbole w kolejce, następna karta, dobieranie, dzwonek; zatrzymuje się, gdy czeka decyzja
  for (let g = 0; g < 500; g++) { if (s.koniec || s.czeka) return; const p = s.tura;
    if (s.sym.length) { const y = s.sym[0]; if (!mozna(s, p, y)) { s.sym.shift(); continue; } if (s.auto) { s.sym.shift(); const a = decyz(s, p, y); if (a !== null) wyk(s, p, y, a); continue; } s.faza = 'symbol'; return; }
    if (s.wtoku !== null) { s.disc.push(s.wtoku); s.wtoku = null; }
    if (s.k < 2 && s.rece[p].length) { s.faza = 'zagraj'; return; }
    if (!s.dobrane) { for (let i = 0; i < 2; i++) { const x = pop(s); if (x >= 0) s.rece[p].push(x); } s.dobrane = 1; L(s, () => `${J(s, p, 'Dobierasz', 'dobiera')} dwie karty${p === 0 ? `: ${karty(s.rece[0].slice(-2))}` : ''}`); }
    if (s.rece[p].length > MAX) { if (s.auto) { while (s.rece[p].length > MAX) { const x = najgorsza(s, s.rece[p]); usun(s.rece[p], x); s.disc.push(x); } } else { s.faza = 'odrzuc'; return; } }
    dzwonek(s); s.dobrane = 0; s.k = 0; s.tura = (p + 1) % s.n; s.pauza++; s.faza = 'zagraj'; }
}
const G = {
  id: 'gabinet', nazwa: 'Gabinet snów', krotko: 'Koop: dwunastu pacjentów, wspomnienia po kolei, symbole z kart i cierpliwość', plik: 'spec-coop-klimat/coop-klimat-allin-gabinet.txt', talia: 'allin',
  wersja: 'Pomijam żeton oka („ten pacjent jest mój”): bot nie ma jak go czytać. Obie karty run mają symbole MM B O (tak w symulatorze: zasady podają je zbiorczo). Zakaz mówienia o kartach to umowa przy stole; wgląd (O) otwiera ręce na ekranie do końca twojej następnej tury. Konsultacja (biała ze strzałkami) w ciemno: wybieram swoją kartę, partner-bot oddaje najgorszą dla siebie. Symbole wykonuję po kolei, każdy wolno pominąć. Kolejność kolejki pacjentów jest ukryta, ale wiadomo, kto w niej jest. Cierpliwość: domyślnie 10 (12 pierwszy raz, 9 normalnie, 8 trudno).',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['1', 'solo'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'cierp', nazwa: 'Cierpliwość', lista: [['10', '10 (łatwo)'], ['12', '12 (pierwszy raz)'], ['9', '9 (normalnie)'], ['8', '8 (trudno)']] }],
  mecz: o => ({ n: +o.osob, cierp: +o.cierp, ok: null }), nazwy: m => IM[m.n], steruje: (s, p) => s.faza === 'wymiana' ? 0 : p,
  rozdaj(m, los) {
    const t = tasuj(TALIA.slice(), los), pile = [11, 12, 13].flatMap(r => tasuj([0, 1, 2, 3].map(c => K(c, r)), los)), rece = Array.from({ length: m.n }, () => t.splice(0, 5));
    const s = { n: m.n, imiona: IM[m.n], rece, deck: t, disc: [], pile, wyj: [], pats: [], runes: 0, candles: m.cierp, done: 0, k: 0, eye: 0, tura: 0, faza: 'zagraj', sym: [], zrodlo: '', wtoku: null, pokaz: [], wx: [0, 0], czeka: 0, dobrane: 0, pauza: 0, koniec: false, wygrana: null, powod: '', zd: [], sd: Math.floor(los() * 2 ** 31) + 1 };
    for (let i = 0; i < 3; i++) s.pats.push({ c: s.pile.shift(), m: [], sl: 0 }); po(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p];
    if (s.faza === 'odrzuc') return [...new Set(h)];
    if (s.faza === 'wybor') return s.pokaz.slice(); if (s.faza === 'wymiana') return [...new Set(s.rece[0])];
    if (s.faza === 'symbol') { const y = s.sym[0];
      if (y === 'S') return [...s.pats.flatMap((q, f) => q.sl ? [] : [{ a: 'u', f }]), 'pomiń'];
      if (y === 'W' && s.n > 2) return [...[...Array(s.n).keys()].filter(q => q !== p && s.rece[q].length).map(z => ({ a: 'x', z })), 'pomiń']; return ['wykonaj', 'pomiń']; }
    const Lr = [];
    for (const k of new Set(h)) { Lr.push({ a: 'i', k }); const r = R(k);
      if (!rn(k) && r < 14) s.pats.forEach((q, f) => { const zg = S(q.c) === S(k), wy = r > gora(q); if (!zg && !wy) return; const c = zg && wy ? 0 : 2; if (c <= s.runes) Lr.push({ a: 'w', k, f, c }); });
      else if (r === 14) s.pats.forEach((q, f) => { if (S(q.c) === S(k) && R(q.c) < 13) Lr.push({ a: 'p', k, f }); }); }
    return Lr;
  },
  graj(s, r) {
    s.zd = []; const p = s.tura, h = s.rece[p];
    if (s.faza === 'odrzuc') { usun(h, r); s.disc.push(r); }
    else if (s.faza === 'wybor') { usun(s.pokaz, r); s.rece[0].push(r); s.disc.push(...s.pokaz); s.pokaz = []; s.czeka = 0; }
    else if (s.faza === 'wymiana') { const [a, b] = s.wx; s.czeka = 0; wymien(s, a, b, a === 0 ? r : null, a === 0 ? null : r); }
    else if (s.faza === 'symbol') { const y = s.sym.shift(); if (r === 'wykonaj') wyk(s, p, y, y === 'W' ? (s.n > 1 ? partner(s, p) : 0) : 0); else if (r !== 'pomiń') wyk(s, p, y, r.a === 'u' ? r.f : r.z); }
    else if (r.a === 'i') { usun(h, r.k); s.wtoku = r.k; s.sym = symbole(r.k).split(''); s.zrodlo = `interpretacja ${karta(r.k)}`; s.k++; }
    else { usun(h, r.k); s.k++; const q = s.pats[r.f];
      if (r.a === 'p') { s.disc.push(r.k); wyjdz(s, p, q, `Przełom ${karta(r.k)}`); }
      else { s.runes -= r.c; q.m.push(r.k); if (q.m.length >= potrzeba(q)) wyjdz(s, p, q, 'Dość wspomnień'); } }
    po(s); if (s.zd.length) s.ostatnia = s.zd.slice();
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { return { punkty: Array(s.n).fill(s.wygrana ? 1 : 0), opis: `<strong>${s.wygrana ? 'Wszystkie sny wyjaśnione' : 'Gabinet zamknięty'}</strong><br>${s.powod}; wyjaśnionych ${s.done} z 12, cierpliwości zostało ${Math.max(0, s.candles)}` }; },
  zamknij(m, s) { m.ok = s.wygrana; m.done = s.done; m.cz = s.candles; },
  koniecMeczu: m => m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? `Wygrana (cierpliwości zostało ${m.cz})` : `Przegrana (wyjaśnionych ${m.done} z 12)` },
  tytul: m => `Cierpliwość ${m.cierp}`, bezPunktow: true, jednostka: 'szansa na wygraną, w punktach procentowych', testM: 40,
  ocena: s => Array(s.n).fill(s.wygrana ? 100 : s.done * 5),
  // losowanie: nieznane są talia (kolejność), kolejka pacjentów (kolejność) i ręce innych graczy (chyba że wgląd je odkrywa)
  losuj(s, kto, los) {
    const d = kopia(s), pula = [...s.deck], inni = s.eye > 0 ? [] : s.rece.map((r, p) => p).filter(p => p !== kto); for (const p of inni) pula.push(...s.rece[p]); tasuj(pula, los); let q = 0;
    for (const p of inni) { d.rece[p] = pula.slice(q, q + s.rece[p].length); q += s.rece[p].length; } d.deck = pula.slice(q); d.pile = tasuj(d.pile, los); d.sd = Math.floor(los() * 2 ** 31) + 1; return d;
  },
  // bot: zagranie planujące (MC z symulatora), decyzje o symbolach, odrzucaniu i wyborach jak w symulatorze
  rada(s, los) {
    if (s.koniec) return null; const p = s.tura, Lr = G.ruchy(s);
    if (s.faza !== 'zagraj') return G.szybki(s, Lr, los);
    const A = cand(s, p).sort((x, y) => y.v - x.v).slice(0, 7); if (A.length <= 1) return A.length ? znajdz(Lr, A[0]) : Lr[0];
    const tot = A.map(() => 0), N = 90;
    for (let m = 0; m < N; m++) { const B = G.losuj(s, p, los); B.auto = B.cichy = 1; A.forEach((a, i) => { const T = kopia(B); G.graj(T, znajdz(Lr, a)); tot[i] += rollout(T); }); }
    let b = 0; for (let i = 1; i < A.length; i++) if (tot[i] > tot[b]) b = i; return znajdz(Lr, A[b]);
  },
  szybki(s, Lr, los) {
    if (s.faza === 'zagraj') { const A = cand(s, s.tura); return A.length ? znajdz(Lr, maxPo(A, a => a.v)) : Lr[0]; }
    const p = s.tura;
    if (s.faza === 'odrzuc') return najgorsza(s, s.rece[p]); if (s.faza === 'wybor') return maxPo(s.pokaz, c => keep(s, c)); if (s.faza === 'wymiana') return najgorsza(s, s.rece[0]);
    const y = s.sym[0], a = decyz(s, p, y); if (a === null) return 'pomiń'; return y === 'S' ? Lr.find(r => r.a === 'u' && r.f === a) : y === 'W' && s.n > 2 ? Lr.find(r => r.a === 'x' && r.z === a) || 'pomiń' : 'wykonaj';
  },
  etap: s => s.faza + (s.faza === 'symbol' ? s.sym[0] : ''),
  etykieta(s, r) {
    if (typeof r === 'number') return karta(r); if (r === 'pomiń') return 'Pomiń'; if (r === 'wykonaj') return nazwaSym(s.sym[0]);
    if (r.a === 'u') return `Uśpij: ${pac(s.pats[r.f].c)}`; if (r.a === 'x') return `Wymień z: ${imie(s, r.z)}`; if (r.a === 'i') return `Interpretacja ${karta(r.k)}`;
    return `${r.a === 'p' ? 'Przełom' : 'Wspomnienie'} ${karta(r.k)} przy ${pac(s.pats[r.f].c)}${r.c ? ' (2 olśnienia)' : ''}`;
  },
  tokeny: (s, r) => r.a === 'x' ? null : r.a === 'u' ? ['f' + r.f] : r.a === 'i' ? ['k' + r.k, 'zi'] : ['k' + r.k, 'f' + r.f],
  opis(s, r) {
    const p = s.tura, v = (a, b) => p === 0 ? a : b; if (s.faza === 'odrzuc') return `${v('odrzucasz', 'odrzuca')} ${karta(r)} (ręka najwyżej ${MAX})`; if (s.faza === 'wybor') return `${v('bierzesz', 'bierze')} ${karta(r)}, reszta na odrzucone`; if (s.faza === 'wymiana') return '';
    if (s.faza === 'symbol') return r === 'pomiń' ? `${v('pomijasz', 'pomija')} symbol ${s.sym[0]}` : r === 'wykonaj' ? `${v('symbol', 'symbol')} ${s.sym[0]}: ${opisSym(s.sym[0], p === 0, s)}` : r.a === 'u' ? `symbol S: ${v('usypiasz', 'usypia')} ${pac(s.pats[r.f].c)}` : `symbol W: ${v('wymieniasz', 'wymienia')} z ${imie(s, r.z)}`;
    if (r.a === 'i') return `interpretacja ${karta(r.k)} (symbole: ${symbole(r.k)})`; const q = s.pats[r.f]; return r.a === 'p' ? `przełom ${karta(r.k)}: ${pac(q.c)}` : `wspomnienie ${karta(r.k)} przy ${pac(q.c)} (${q.m.length + 1} z ${potrzeba(q)})${r.c ? ', za dwa olśnienia' : ''}`;
  },
  jawny: () => true,
  zapisHTML: m => `<p>${m.ok === null ? 'Rozgrywka trwa.' : m.ok ? 'Wygrana: sny wyjaśnione.' : `Przegrana: wyjaśnionych ${m.done} z 12.`}</p>`,
  widok(s, ja, U, m) {
    const gram = U.gram, Lr = gram ? G.ruchy(s) : [], cele = new Set(Lr.filter(r => typeof r === 'object' && r.f !== undefined).map(r => 'f' + r.f)), N = s.imiona;
    const fot = s.pats.map((q, i) => { const t = `${karta(q.c)} <small>${NAZ[R(q.c)]} · wspomnień ${q.m.length} z ${potrzeba(q)}${q.sl ? ' · śpi' : ''}</small>${q.m.length ? `<br>${karty(q.m)}` : ''}`; return cele.has('f' + i) ? U.cel('f' + i, t, 'stos') : `<div class="opis${q.sl ? ' sp' : ''}" style="border:1px solid var(--linia);border-radius:6px;padding:2px 4px">${t}</div>`; }).join('');
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: ile_(s.rece[p].length, 'karta', 'karty', 'kart'), karty: s.eye > 0 && !s.koniec ? rekaS(U, s.rece[p], false) : '' };
    const od = s.disc.slice(-6).reverse(), kol = [11, 12, 13].map(r => [r, s.pile.filter(c => R(c) === r).length]).filter(x => x[1]).map(([r, n]) => `${NAZ[r]} ${n}`).join(', ');
    const ost = (s.ostatnia || []).length && !s.koniec ? `<div class="opis log">${s.ostatnia.join(' · ')}</div>` : '';
    const wi = s.wtoku !== null || s.sym.length ? `<div class="opis"><b>${s.zrodlo}</b>${s.sym.length ? `<br>symbole do wykonania: ${s.sym.map((y, i) => i ? y : `<b>[${y}]</b>`).join(' ')}` : ''}</div>` : '';
    const pok = s.pokaz.length ? `<div class="opis">odkryte: ${gram && s.faza === 'wybor' ? `<div class="karty">${s.pokaz.map(x => kS(U, x, true)).join('')}</div>` : karty(s.pokaz)}</div>` : '';
    const zi = s.faza === 'zagraj' && gram ? `<div class="rzad">${U.cel('zi', 'Interpretacja: symbole z karty, potem odrzuć', 'przycisk')}</div>` : '';
    return { info: [`wyjaśnieni <b>${s.done}</b> z 12`, `cierpliwość <b>${s.candles}</b>`, `olśnienia <b>${s.runes}</b>`, `talia ${s.deck.length}`, s.eye > 0 ? `wgląd: ręce otwarte` : `ręce zakryte`], gracze: g,
      srodek: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(calc(110px * var(--u)),1fr));gap:calc(4px * var(--u))">${fot}</div><div class="opis">kolejka: ${s.pile.length ? `${s.pile.length} (${kol})` : 'pusta'} · odrzucone ${s.disc.length}${od.length ? `: ${karty(od)}` : ''}</div>${wi}${pok}${zi}${ost}<div class="opis"><small>Symbole: ${LEGENDA}.</small></div>`,
      reka: rekaS(U, s.rece[ja], gram && ['zagraj', 'odrzuc', 'wymiana'].includes(s.faza)),
      pytanie: s.faza === 'zagraj' ? `Zagraj kartę (${s.k + 1} z 2): dotknij karty i pacjenta (wspomnienie; as: przełom) albo karty i „Interpretacja”. Wspomnienie niższe lub z innego klanu: 2 olśnienia.` : s.faza === 'symbol' ? `Symbol ${s.sym[0]} (${s.zrodlo}): ${s.sym[0] === 'S' ? 'dotknij pacjenta do uśpienia albo pomiń' : s.sym[0] === 'W' && s.n > 2 ? 'wybierz partnera do wymiany albo pomiń' : `${nazwaSym(s.sym[0]).toLowerCase()}, albo pomiń`}.` : s.faza === 'wybor' ? 'Dotknij jednej z odkrytych kart: ją bierzesz, reszta idzie na odrzucone.' : s.faza === 'wymiana' ? (s.wx[0] === 0 ? `Wymiana w ciemno z ${s.wx[1] === 0 ? 'odrzuconymi' : N[s.wx[1]]}: którą kartę oddajesz?` : `${N[s.wx[0]]} wymienia z tobą w ciemno: którą kartę oddajesz?`) : s.faza === 'odrzuc' ? `Na ręce najwyżej ${MAX}: dotknij karty do odrzucenia.` : '' };
  },
  wyjasnij: () => ['Dwunastu pacjentów (figury) ma sny. Wspomnienie: liczba 2-10 położona przy pacjencie tego samego klanu, wyżej niż poprzednie przy nim. Dość wspomnień (walet 2, dama 3, król 4): sen wyjaśniony, wspomnienia na odrzucone, a na pożegnanie robisz symbole z karty pacjenta.', 'Wspomnienie za dwa olśnienia (monety): może być niższe albo z innego klanu (jedno z dwóch). As (przełom): wyjaśnia od razu waleta albo damę swojego klanu. Interpretacja: symbole z karty od góry (każdy wolno pominąć), karta idzie na odrzucone.', 'Symbole: F fioletowa karta (dobierz z talii), B biała (weź wierzch odrzuconych), W biała ze strzałkami (wymiana z partnerem w ciemno; solo: z wierzchem odrzuconych), cyfra (odkryj tyle kart z talii, weź jedną, resztę odrzuć), M moneta (olśnienie), S spirala (wybrany pacjent zasypia: najbliższy dzwonek go nie liczy), O oko (wgląd: ręce otwarte do końca twojej następnej tury).', 'Po dwóch kartach dobierasz dwie (na ręce najwyżej 7). Dzwonek: siada następny pacjent z kolejki. Cztery fotele zajęte przez niespiących: minus 1 cierpliwość, najdłużej czekający wraca na spód kolejki (wspomnienia na odrzucone), siada następny. Kolejka pusta: każdy dzwonek to minus 1.', 'Wygrana: dwanaście snów wyjaśnionych. Przegrana: cierpliwość 0.'],
  karty: s => [...s.rece.flat(), ...s.deck, ...s.disc, ...s.pile, ...s.wyj, ...s.pokaz, ...(s.wtoku !== null ? [s.wtoku] : []), ...s.pats.flatMap(q => [q.c, ...q.m])], zbior: [...TALIA, ...FIGURY],
};
// kandydaci do zagrania jak w sim/gabinet2.js (cand): v = ocena heurystyczna; pomija ruchy z góry skazane na niepowodzenie
function cand(s, p) {
  const A = [], h = s.rece[p], awake = s.pats.filter(q => !q.sl).length;
  for (const c of new Set(h)) { const k = S(c), r = R(c), k1 = keep(s, c);
    if (!rn(c) && r < 14) s.pats.forEach((q, f) => { const zg = S(q.c) === k, wy = r > gora(q); if (!zg && !wy) return; const cost = zg && wy ? 0 : 2; if (cost > s.runes) return; const left = POTRZEBA[R(q.c)] - q.m.length - 1; if (left > 0 && 10 - r < left) return;
      A.push({ a: 'w', k: c, f, c: cost, v: 3 + (q.m.length + 1) / potrzeba(q) * 3 - (wy ? Math.max(0, r - gora(q) - 1) * (left > 0 ? .3 : 0) : 0) - cost * .8 + (left === 0 ? 3 : 0) + (R(q.c) === 11 ? .3 : 0) }); });
    if (!rn(c) && r === 14) s.pats.forEach((q, f) => { if (S(q.c) === k && R(q.c) < 13) A.push({ a: 'p', k: c, f, v: 3 + (potrzeba(q) - q.m.length) * 1.5 }); });
    let v = .5 - k1 * .5; for (const y of symbole(c)) v += y === 'F' ? 1.1 : y === 'B' ? (s.disc.length ? Math.min(1.6, keep(s, s.disc.at(-1)) * .5) : .2) : y === 'W' ? .4 : y === 'M' ? .9 : y === 'S' ? (awake >= FOTELE && s.k === 1 ? 6 : awake >= FOTELE ? 2.4 : 1) : y === 'O' ? .3 : 1.6; A.push({ a: 'i', k: c, v }); }
  return A;
}
const znajdz = (Lr, a) => Lr.find(r => r.a === a.a && r.k === a.k && r.f === a.f) || Lr[0];
function rollout(s) { // gracze „szybcy” do końca gry; wynik: wygrana z premią za cierpliwość albo postęp
  for (let g = 0; g < 600 && !s.koniec; g++) { if (s.faza !== 'zagraj') { po(s); if (s.faza !== 'zagraj') break; } const A = cand(s, s.tura); G.graj(s, A.length ? maxPo(A, a => a.v) : G.ruchy(s)[0]); }
  return s.wygrana ? 1 + s.candles * .03 : s.done * .02;
}
export default G;
