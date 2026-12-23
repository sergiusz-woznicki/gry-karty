// Cardello (Marek Kolcun, 2025), pojedynek: linia kart i oddziałów, zakryte z podwójną siłą, podkradanie zagrań za straconego wodza. Zasady: gry/wybrane/inne-cardello.txt.
// s.lin[p]: [{ id, k: [karty], z: zakryta, t: tarcza (♦) jeszcze cała }], s.zywi / s.padli / s.zuz [p]: wodzowie w grze, straceni (każdy to jedno podkradnięcie), zużyci; s.bok: liczby odłożone na start (nikt ich nie zna), s.znisz: usunięte z gry.
// s.gr[karta]: z którego przetasowania pochodzi (0 = rozdanie, -1 = karta znana obu): losuj miesza ukryte karty tylko w obrębie tego samego.
// Fazy: akcja (s.czyja), obrona (druga strona), cel (atakujący z ♠ wskazuje obrońcę), drugi (atakujący z ♣ po wygranej). s.at: { id, dr: drugi atak }, s.nowa: id tego, co przeciwnik zagrał turę wcześniej.
import { S, R, karta, ranga, usun, talia, ZNAK, sortuj, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], MAXT = 100, nazwa = k => ranga(R(k)) + ZNAK[S(k)], suma = t => { let n = 0; for (const k of t) n += R(k); return n; }, ma = (x, c) => !x.z && x.k.some(k => S(k) === c);
const [TREFL, KARO, KIER, PIK] = [0, 1, 2, 3], sila = x => x.z ? 2 * R(x.k[0]) : suma(x.k), mow = (s, f) => { if (s.op) s.op.push(f()); };
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const znajdz = (s, p, id) => s.lin[p].find(x => x.id === id), co = x => x.k.map(karta).join(' ');
export const oddzialy = H => { const L = []; for (let m = 1; m < 1 << H.length; m++) { const g = H.filter((_, i) => m >> i & 1); if (g.length < 2 || suma(g) > 10 || new Set(g.map(S)).size < g.length) continue; L.push(g); } return L; };
export const obroncy = (s, p, at) => s.lin[p].filter(x => !ma(at, KIER) || x.z || ma(x, KIER));
function przetasuj(s, p) { if (s.talie[p].length || !s.stosy[p].length) return; s.talie[p] = tasuj(s.stosy[p], losS(s)); s.stosy[p] = []; const g = ++s.cykl; for (const k of s.talie[p]) s.gr[k] = g; const x = s.talie[p].pop(); s.znisz.push(x); mow(s, () => `odrzucone przetasowane, ${karta(x)} wypada z gry`); }
function odrzuc(s, p, x) { s.lin[p].splice(s.lin[p].indexOf(x), 1); s.stosy[p].push(...x.k); }
function koniecTury(s, nowa = null) { s.at = null; s.nowa = nowa; s.czyja = s.tura = 1 - s.czyja; s.faza = 'akcja'; if (++s.nr >= 2 * MAXT && !s.koniec) { s.koniec = true; s.win = -1; } }
function przepusc(s) { const p = s.czyja, q = 1 - p, x = znajdz(s, p, s.at.id); s.padli[q].push(s.zywi[q].pop()); mow(s, () => `nie broni się: traci wodza, ${co(x)} na odrzucone`); odrzuc(s, p, x); if (!s.zywi[q].length) { s.koniec = true; s.win = p; } koniecTury(s); }
function walka(s, id) {
  const p = s.czyja, q = 1 - p, a = znajdz(s, p, s.at.id), b = znajdz(s, q, id), x = sila(a), y = sila(b), klub = ma(a, TREFL), tarcza = ma(b, KARO) && b.t, zak = [a, b].map(u => u.z ? 'zakryta ' : ''); let t = `${zak[0]}${co(a)} (${x}) na ${zak[1]}${co(b)} (${y}): `;
  a.z = b.z = false; const ginieA = y >= x, ginieB = x >= y && !tarcza; if (x >= y && tarcza) b.t = false; if (ginieB) odrzuc(s, q, b);
  t += ginieA && ginieB ? 'giną obie' : ginieA ? `ginie ${co(a)}${x >= y ? `, ${co(b)} ratuje tarcza` : ''}` : ginieB ? `ginie ${co(b)}` : `${co(b)} ratuje tarcza`;
  if (ginieA) odrzuc(s, p, a); else if (s.at.dr) { odrzuc(s, p, a); t += `, ${co(a)} po drugim ataku na odrzucone`; } mow(s, () => t);
  if (!ginieA && !s.at.dr && klub) { s.faza = 'drugi'; s.tura = p; return; } koniecTury(s);
}
// szybka ocena strony: wodzowie, podkradnięcia, linia, ręka
const wartLinii = x => { const v = x.z ? R(x.k[0]) * 1.45 : suma(x.k); return v * .13 + (x.k.length > 0 ? .25 : 0) + (ma(x, KARO) && x.t ? .35 : 0) + (ma(x, PIK) || ma(x, KIER) ? .15 : 0) + (ma(x, TREFL) ? .1 : 0); };
function strona(s, p) { let v = [0, 4, 7, 9][s.zywi[p].length] + s.padli[p].length * .9, m = 0; for (const x of s.lin[p]) { v += wartLinii(x); m = Math.max(m, x.z ? R(x.k[0]) * 1.6 : suma(x.k)); } for (const k of s.rece[p]) v += .12 + R(k) * .05; return v + m * .08 - (s.lin[p].length ? 0 : 1.2); }
const najw = (s, p) => { let m = 0; for (const x of s.lin[p]) m = Math.max(m, x.z ? 11 : suma(x.k)); return m; };
function waga(s, r) {
  const p = s.tura, q = 1 - p;
  if (s.faza === 'obrona') { const a = znajdz(s, q, s.at.id), x = a.z ? 11 : suma(a.k), zostanie = s.zywi[p].length - 1; if (r === 'pas') return zostanie ? [0, .7, 1.3][zostanie] : .01; if (r === 'bron') return najw(s, p) > x ? 4 : 1.2; const b = znajdz(s, p, r.i), y = sila(b); return y > x ? 6 - y * .1 : ma(b, KARO) && b.t ? 4 : y === x ? 3 : Math.max(.2, 2.2 - suma(b.k) * .2); }
  if (s.faza === 'cel') { const a = znajdz(s, p, s.at.id), b = znajdz(s, q, r.i), x = sila(a), y = b.z ? 11 : suma(b.k); return x > y ? 2 + y : .3; }
  if (s.faza === 'drugi') return r === 'dosc' ? 1 : s.lin[q].length ? 1 : 6;
  if (r === 'dobierz') return [6, 4, 2, .8, .3][s.rece[p].length]; if (r === 'nic') return 1;
  if (r.a === 'podkradnij') { const x = znajdz(s, q, s.nowa), v = x.z ? 7 : R(x.k[r.j]); return v > 5 ? v * .6 : .4; }
  if (r.a === 'atak') { const a = znajdz(s, p, r.i), O = obroncy(s, q, a), x = sila(a); if (!O.length) return 9 - x * .15 + (s.zywi[q].length === 1 ? 50 : 0); let m = 0; for (const b of O) m = Math.max(m, b.z ? 11 : suma(b.k)); return x > m ? 4 : x === m ? 1 : ma(a, PIK) ? 1 : .15; }
  if (r.a === 'zakryta') return .4 + R(r.k) * .12; const v = suma(r.k); return .2 + v * .16;
}

const G = {
  id: 'cardello', nazwa: 'Cardello', krotko: 'Szybki pojedynek: karty w linii atakują i bronią trzech wodzów; łączysz je w oddziały, zakrywasz, a za straconego wodza podkradasz zagranie (w stronę Mindbug)', plik: 'wybrane/inne-cardello.txt',
  wersja: 'pojedynek z botem (odmian na 3-4 osoby nie ma). Po 100 turach na gracza remis.',
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => N,
  rozdaj(m, l) {
    const t = tasuj(talia(1, 10), l), f = tasuj(talia(11, 13), l), s = { n: 2, rece: [[], []], talie: [t.splice(0, 15), t.splice(0, 15)], stosy: [[], []], lin: [[], []], zywi: [f.splice(0, 3), f.splice(0, 3)], padli: [[], []], zuz: [[], []], bok: t, bokF: f, znisz: [], gr: Array(64).fill(0), cykl: 0, ids: 0, czyja: m.start, tura: m.start, faza: 'akcja', at: null, nowa: null, nr: 0, win: -1, pauza: 0, koniec: false, ziarno: Math.floor(l() * 1e9), op: null };
    for (const p of [0, 1]) s.rece[p] = s.talie[p].splice(0, 5); return s;
  },
  talia: () => talia(1, 13), karty: s => [...s.bok, ...s.bokF, ...s.znisz, ...[s.rece, s.talie, s.stosy, s.zywi, s.padli, s.zuz].flat(2), ...s.lin.flat().flatMap(x => x.k)],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, q = 1 - p, H = s.rece[p];
    if (s.faza === 'obrona') { const a = znajdz(s, q, s.at.id), O = obroncy(s, p, a); return ['pas', ...(!O.length ? [] : ma(a, PIK) ? ['bron'] : O.map(x => ({ a: 'bron', i: x.id })))]; }
    if (s.faza === 'cel') return obroncy(s, q, znajdz(s, p, s.at.id)).map(x => ({ a: 'cel', i: x.id })); if (s.faza === 'drugi') return ['drugi', 'dosc'];
    const L = [...s.lin[p].map(x => ({ a: 'atak', i: x.id })), ...H.map(k => ({ a: 'graj', k: [k] })), ...oddzialy(H).map(k => ({ a: 'graj', k })), ...H.map(k => ({ a: 'zakryta', k }))];
    const x = s.nowa !== null && s.padli[p].length ? znajdz(s, q, s.nowa) : null; if (x) x.k.forEach((_, j) => L.push({ a: 'podkradnij', j }));
    if (H.length < 5 && s.talie[p].length + s.stosy[p].length > (s.talie[p].length ? 0 : 1)) L.push('dobierz'); return L.length ? L : ['nic'];
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p;
    if (r === 'pas') return przepusc(s); if (r === 'bron') { mow(s, () => 'broni się, obrońcę wskazuje atakujący'); s.faza = 'cel'; s.tura = q; return; } if (r.a === 'bron' || r.a === 'cel') return walka(s, r.i);
    if (r === 'dosc') { mow(s, () => 'bez drugiego ataku'); return koniecTury(s); } if (r === 'drugi') { const x = znajdz(s, p, s.at.id); mow(s, () => `${co(x)} atakuje drugi raz`); s.at.dr = true; s.faza = 'obrona'; s.tura = q; return; }
    if (r === 'nic') { mow(s, () => 'nie ma czym zagrać'); return koniecTury(s); }
    if (r === 'dobierz') { const n = s.rece[p].length; while (s.rece[p].length < 5) { przetasuj(s, p); if (!s.talie[p].length) break; s.rece[p].push(s.talie[p].pop()); } const d = s.rece[p].length - n; mow(s, () => `dobiera ${ile_(d, 'kartę', 'karty', 'kart')}`); przetasuj(s, p); return koniecTury(s); }
    if (r.a === 'atak') { const x = znajdz(s, p, r.i); mow(s, () => x.z ? 'atakuje zakrytą kartą' : `atakuje: ${co(x)}`); s.at = { id: r.i, dr: false }; s.faza = 'obrona'; s.tura = q; return; }
    if (r.a === 'podkradnij') { const x = znajdz(s, q, s.nowa), k = x.k.splice(r.j, 1)[0], y = { id: ++s.ids, k: [k], z: x.z, t: S(k) === KARO && x.t }; if (!x.k.length) s.lin[q].splice(s.lin[q].indexOf(x), 1); s.gr[k] = -1; s.lin[p].push(y); s.zuz[p].push(s.padli[p].pop()); mow(s, () => `podkrada ${y.z ? 'zakrytą kartę' : karta(k)}`); return koniecTury(s); }
    const k = r.a === 'zakryta' ? [r.k] : r.k.slice(); for (const c of k) usun(s.rece[p], c); const x = { id: ++s.ids, k, z: r.a === 'zakryta', t: true }; s.lin[p].push(x); mow(s, () => x.z ? 'kładzie zakrytą kartę' : `${k.length > 1 ? 'oddział' : 'gra'} ${co(x)}`); koniecTury(s, x.id);
  },
  sam: s => G.ruchy(s)[0] === 'nic', jawny: () => true,
  wynik(s) { const w = s.win; return { punkty: w < 0 ? [0, 0] : w ? [-1, 1] : [1, -1], opis: `<strong>${w < 0 ? `Remis: ${MAXT} tur bez rozstrzygnięcia` : w ? 'Bot wygrywa' : 'Wygrywasz'}</strong><br>wodzowie na koniec ${s.zywi[0].length} : ${s.zywi[1].length}` }; },
  koniecMeczu: m => { if (!m.nr) return null; const x = m.punkty[0]; return { wygrana: x > 0 ? true : x < 0 ? false : null, tekst: x > 0 ? 'Wygrana' : x < 0 ? 'Przegrana' : 'Remis' }; },
  // ukryte: ręka, talia i zakryte karty rywala oraz liczby odłożone na start; po przetasowaniu wiadomo, co rywal ma w talii, więc miesza się tylko karty z tego samego przetasowania
  losuj(s, ja, l) {
    const d = kopia(s), q = 1 - ja, M = [d.rece[q], d.talie[q], ...d.lin[q].filter(x => x.z).map(x => x.k)], g = new Map(), daj = (t, c) => t.forEach((k, i) => { const n = c === undefined ? d.gr[k] : c; if (n >= 0) (g.get(n) || g.set(n, []).get(n)).push([t, i, k]); });
    M.forEach(t => daj(t)); daj(d.bok, 0); for (const [n, m] of g) { const k = tasuj(m.map(x => x[2]), l); m.forEach(([t, i], j) => { t[i] = k[j]; d.gr[k[j]] = n; }); } tasuj(d.talie[ja], l); d.ziarno = Math.floor(l() * 1e9); return d;
  },
  horyzont: 24, ocena(s) { const v = s.koniec ? (s.win < 0 ? 0 : s.win ? -1 : 1) : Math.tanh((strona(s, 0) - strona(s, 1)) * .22) * .95; return [v, -v]; },
  szybki(s, L, l) { let t = 0; const W = L.map(r => { const w = waga(s, r); t += w * w; return w * w; }); let x = l() * t; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) return L[i]; return L[L.length - 1]; },
  tokeny: (s, r) => r.a === 'graj' ? [...r.k.map(k => 'k' + k), 'odk'] : r.a === 'zakryta' ? ['k' + r.k, 'zak'] : r.a === 'podkradnij' ? ['x' + r.j] : ['l' + r.i],
  etap: s => s.faza, jednostka: 'wygrana 1, przegrana -1', testM: 32, bezPunktow: true, tytul: (m, s) => `tura ${Math.floor(s.nr / 2) + 1}`,
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta(s, r) {
    const p = s.tura, q = 1 - p, x = i => { const y = znajdz(s, p, i); return y.k.map(nazwa).join(' ') + (y.z ? ' (zakryta)' : ''); }; if (typeof r === 'string') return { pas: 'Nie bronię: tracę wodza', bron: 'Bronię się', drugi: 'Atakuj drugi raz', dosc: 'Wystarczy', dobierz: 'Dobierz do 5 kart', nic: 'Nic do zagrania' }[r];
    if (r.a === 'cel') { const y = znajdz(s, q, r.i); return `Bronić ma ${y.z ? 'zakryta karta' : y.k.map(nazwa).join(' ')}`; } if (r.a === 'podkradnij') { const y = znajdz(s, q, s.nowa); return `Podkradnij ${y.z ? 'zakrytą kartę' : nazwa(y.k[r.j])}`; }
    return r.a === 'atak' ? `Atakuj: ${x(r.i)}` : r.a === 'bron' ? `Broń: ${x(r.i)}` : r.a === 'zakryta' ? `Zagraj zakrytą ${nazwa(r.k)}` : `${r.k.length > 1 ? 'Oddział' : 'Zagraj'} ${r.k.map(nazwa).join(' ')}`;
  },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: () => ['Cel: przeciwnik traci trzeciego wodza. Wodzowie to figury, ich kolor i wartość nic nie znaczą.', 'W turze jedno z czterech: zagraj kartę albo oddział do linii, zaatakuj jedną kartą z linii, dobierz do 5 albo podkradnij.', 'Atak: broniący wystawia jedną kartę ze swojej linii (wyższa siła wygrywa, przy równej giną obie) albo nie broni się: traci wodza, a karta atakująca idzie na odrzucone.', 'Oddział: kilka kart naraz, każda w innym kolorze, razem najwyżej 10. Liczy się jak jedna karta ze zdolnościami wszystkich kolorów.',
    'Zakryta: w walce ma podwójną siłę, ale żadnej zdolności. Potem zostaje odkryta i działa zwyczajnie.', '<span class="k2">♥</span> przed tym atakiem obroni tylko ♥ albo karta zakryta. <span class="k1">♦</span> tarcza: pierwsza przegrana w obronie jej nie zabija. <span class="k3">♠</span> gdy atakuje, sama wskazuje obrońcę. <span class="k0">♣</span> po wygranej może od razu zaatakować drugi raz, potem idzie na odrzucone.', 'Podkradnij: za każdego straconego wodza raz w partii. Bierzesz do swojej linii kartę, którą przeciwnik zagrał w poprzedniej turze; z oddziału tylko jedną. Podkradziona jest już twoja.', 'Pusta talia: odrzucone się tasuje, a wierzchnia karta wypada z gry na dobre.'],
  widok(s, ja, U) {
    const q = 1 - ja, a = s.at, zk = '<span class="odk">?</span>', lista = t => t.length ? sortuj(t).map(karta).join(' ') : '—', znak = x => `<small>${x.z ? `×2` : suma(x.k)}${ma(x, KARO) && x.t ? ' tarcza' : ''}</small>`;
    const klik = p => U.gram && (p === ja ? s.faza === 'akcja' || s.faza === 'obrona' : s.faza === 'cel'), pod = U.gram && s.faza === 'akcja' && s.nowa !== null && s.padli[ja].length;
    const pole = (p, x) => { const kl = `pole${a && a.id === x.id ? ' bitwa' : ''}`, kr = x.z && p === q ? zk : `${co(x)}${x.z ? ' zakr.' : ''}`; if (p === q && pod && s.nowa === x.id) return `<span class="${kl}">${x.k.map((k, j) => U.cel('x' + j, x.z ? '?' : nazwa(k), `karta k${x.z ? 3 : S(k)}`)).join('')}${znak(x)}</span>`; return klik(p) ? U.cel('l' + x.id, kr + znak(x), kl) : `<span class="${kl}">${kr}${znak(x)}</span>`; };
    const linia = p => `<div class="linia">${s.lin[p].map(x => pole(p, x)).join('') || '<small>pusta linia</small>'}</div>`, inf = p => `wodzowie <b>${s.zywi[p].length}</b>${s.padli[p].length ? ` · podkradnięcia ${s.padli[p].length}` : ''}${p === q ? ` · ręka ${s.rece[q].length}` : ''} · talia ${s.talie[p].length}<br>odrzucone ${lista(s.stosy[p])}`;
    const H = sortuj(s.rece[ja]), gra = U.gram && s.faza === 'akcja' && H.length, z = U.zazn.filter(t => t[0] === 'k').map(t => +t.slice(1)), at = a && znajdz(s, s.czyja, a.id), opA = at && (at.z ? 'zakrytą kartą' : `${co(at)} (${sila(at)})`);
    const pyt = !U.gram ? '' : s.faza === 'obrona' ? `Bot atakuje ${opA}. ${ma(at, KIER) ? 'Broni tylko ♥ albo zakryta. ' : ''}Wskaż obrońcę albo oddaj wodza.` : s.faza === 'cel' ? `Atakujesz ${opA}. Wskaż, która karta bota ma się bronić.` : s.faza === 'drugi' ? `${co(at)} może zaatakować drugi raz, potem idzie na odrzucone.` : z.length > 1 ? `Oddział: razem <b>${suma(z)}</b> (najwyżej 10, każdy kolor raz).` : `Zagraj z ręki${s.lin[ja].length ? ', atakuj kartą z linii' : ''}${G.ruchy(s).includes('dobierz') ? ', dobierz' : ''}${pod ? ' albo podkradnij ostatnie zagranie bota' : ''}.`;
    return { info: s.znisz.length ? [`poza grą ${lista(s.znisz)}`] : [], gracze: { [q]: { info: inf(q), karty: linia(q) }, [ja]: { info: inf(ja) } }, srodek: linia(ja), reka: `<div class="karty">${H.map(k => U.kz(k)).join('')}</div>${gra ? `<div class="karty">${U.cel('odk', 'Zagraj odkryte', 'kosz')}${U.cel('zak', 'Zagraj zakrytą', 'kosz')}</div>` : ''}`, pytanie: pyt };
  },
};
export default G;
