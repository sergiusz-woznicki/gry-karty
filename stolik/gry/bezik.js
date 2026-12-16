// Bezik (64 karty) i Pinochle na dwoje (48): lewy z dobieraniem, po wziętej lewie jeden meldunek, na końcu ścisłe lewy. Zasady: gry/wybrane/mix-bezik-pinochle.txt.
import { S, R, K, DRUGA, talia, karta, kolor, karty, oczka, silaSkat, koniecPartii, wynikPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, dowiedz, bije } from '../wspolne/lewy.js';
const T = pin => { const t = talia(pin ? 9 : 7); return [...t, ...t.map(k => k + DRUGA)]; }, ROZDAN = 4, DAMA = K(3, 12), WALET = K(1, 11), CZW = { 14: ['asy', 100], 13: ['króle', 80], 12: ['damy', 60], 11: ['walety', 40] };
const jak = k => k & 127, otwarty = s => s.talon.length > 0, niskie = s => K(s.atu, s.pin ? 9 : 7), oczko = (s, k) => s.pin ? oczka(k) : R(k) === 14 || R(k) === 10 ? 10 : 0;
/** Meldunki możliwe teraz z ręki gracza p: { id, pkt, karty, nazwa, typ (do czego karty są potem zużyte) }. Karta może wejść do kilku meldunków, ale każdy innego rodzaju. */
export function meldunki(s, p) {
  const h = s.rece[p], uz = k => s.uzyte[k] || '', L = [], ma = (w, bez) => h.filter(k => jak(k) === w && ![...bez].some(z => uz(k).includes(z))), dodaj = (id, pkt, karty, nazwa, typ, rodzaj = id) => { if (s.klas || !s.rodzaje[p].includes(rodzaj)) L.push({ id, pkt: s.klas ? pkt : 1, karty, nazwa, typ, rodzaj }); };
  const sw = (w, bez) => ma(w, bez).sort((a, b) => uz(a).length - uz(b).length)[0]; // najpierw karty jeszcze niemeldowane
  const sek = [14, 10, 13, 12, 11].map(r => sw(K(s.atu, r), 's')); if (sek.every(k => k !== undefined)) dodaj('s', s.pin ? 150 - (sek.some(k => uz(k).includes('p')) ? 40 : 0) : 250, sek, 'sekwens atu', 's');
  const D = ma(DAMA, 'B'), W = ma(WALET, 'B'); if (D.length === 2 && W.length === 2) dodaj('B', s.pin ? 300 - (D.some(k => uz(k).includes('b')) ? 40 : 0) : 500, [...D, ...W], s.pin ? 'podwójne pinochle' : 'podwójny bezik', 'B', 'b'); else { const d = sw(DAMA, 'bB'), w = sw(WALET, 'bB'); if (d !== undefined && w !== undefined) dodaj('b', 40, [d, w], s.pin ? 'pinochle' : 'bezik', 'b'); }
  for (const r of [14, 13, 12, 11]) { const t = s.pin ? [0, 1, 2, 3].map(c => sw(K(c, r), '4')).filter(k => k !== undefined) : h.filter(k => R(k) === r && !uz(k).includes('4')).sort((a, b) => uz(a).length - uz(b).length).slice(0, 4); if (t.length === 4) dodaj('4' + r, CZW[r][1], t, `cztery ${CZW[r][0]}`, '4'); }
  for (let c = 0; c < 4; c++) { const k = sw(K(c, 13), 'ps'), d = sw(K(c, 12), 'ps'); if (k !== undefined && d !== undefined) dodaj('p' + c, c === s.atu ? 40 : 20, [k, d], c === s.atu ? 'para atu' : 'para', 'p', c === s.atu ? 'P' : 'p'); }
  const n = ma(niskie(s), '7')[0]; if (n !== undefined && (s.klas || jak(s.odkryta) !== niskie(s))) L.push({ id: '7', pkt: s.klas ? 10 : 0, karty: [n], nazwa: `${R(n)} atu`, typ: '7', wymiana: jak(s.odkryta) !== niskie(s) });
  return L;
}
const zMeld = (s, r) => meldunki(s, s.tura).find(m => 'm' + m.id === r);
function dobierz(s) {
  const w = s.tura, a = s.talon.shift(), b = s.talon.shift(); s.rece[w].push(a); s.rece[1 - w].push(b); s.faza = 'gra'; if (!s.talon.length) { dowiedz(s, w, 1 - w, b); s.odkryta = null; for (const x of s.braki) x.fill(0); }
}
// ile szkoda wydać kartę, póki jest talon: kawałki przyszłych meldunków, atuty, dziesiątki
function zal(s, p) {
  const h = s.rece[p], ile = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const k of h) ile[R(k)]++;
  return k => { const r = R(k), u = s.uzyte[k] || '', a = S(k) === s.atu; let x = (a ? 7 : 0) + silaSkat(k) * .2; if (r === 10) x += s.klas ? 3 : 0; if (a && r >= 10 && !u.includes('s')) x += 8; if (r >= 11 && !u.includes('4')) x += [0, 0, 2, 5, 8][Math.min(4, ile[r])] * (r - 9) / 4; if ((jak(k) === DAMA || jak(k) === WALET) && !/[B]/.test(u)) x += 5; if ((r === 12 || r === 13) && !/[ps]/.test(u)) x += h.some(y => jak(y) === K(S(k), 25 - r)) ? 5 : 2; return x; };
}
// przy otwartym talonie: trzy najtańsze karty i dwie najtańsze bijące; reszta prawie nigdy nie jest lepsza, a rozprasza próby
function waskie(s, L) { if (L.length < 5 || s.faza === 'meld' || !otwarty(s)) return L; const z = zal(s, s.tura), v = new Map(L.map(k => [k, z(k)])), t = L.slice().sort((a, b) => v.get(a) - v.get(b)), w = t.slice(0, 3); if (s.lewa.length) for (const k of t.filter(k => bije(G, s, k, s.lewa[0].k)).slice(0, 2)) if (!w.includes(k)) w.push(k); return w; }
const G = {
  horyzont: 10, ocena(s) { const v = [0, 1].map(p => { let x = s.meld[p] + (s.klas ? s.oczka[p] : s.koncowka[p]); if (!s.koniec) { const z = zal(s, p); x += s.rece[p].reduce((a, k) => a + z(k), 0) * (s.klas ? (otwarty(s) ? 2.5 : 1) : .06); } return x; }); return [v[0] - v[1], v[1] - v[0]]; },
  id: 'bezik', nazwa: 'Bezik i Pinochle', krotko: 'Klasyki we dwoje: lewy z dobieraniem i meldunki po wziętej lewie', plik: 'wybrane/mix-bezik-pinochle.txt', dwaKolory: () => true,
  wersja: 'bezik do 1000, pinochle do 1200, wersja bez oczek 4 rozdania. Po wziętej lewie jeden meldunek, przed dobraniem. Karty meldunku zostają na ręce, a przeciwnik je widzi. Ostatnie odkryte atu bierze przegrany lewy.',
  opcje: [{ id: 'gra', nazwa: 'Gra', lista: [['bezik', 'Bezik, 64 karty'], ['pinochle', 'Pinochle, 48 kart']] }, { id: 'wersja', nazwa: 'Punktacja', lista: [['klas', 'klasyczna: meldunki i oczka'], ['bez', 'bez oczek: rodzaje meldunków i lewy końcówki']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), tytul: m => m.o.wersja === 'klas' ? `rozdanie ${m.nr + 1}` : `${m.nr + 1} z ${ROZDAN}`, kolorKarty: (s, k) => S(k), silaKarty: (s, k) => silaSkat(k), bezObowiazku: otwarty,
  rozdaj(m, los) {
    const pin = m.o.gra === 'pinochle', n = pin ? 12 : 8, t = tasuj(T(pin), los), s = nowaGraLewowa([t.splice(0, n), t.splice(0, n)], null, (m.start + m.nr) & 1); t.push(t.shift());
    Object.assign(s, { pin, klas: m.o.wersja === 'klas', faza: 'gra', talon: t, odkryta: t.at(-1), atu: S(t.at(-1)), n, uzyte: {}, rodzaje: [[], []], meld: [0, 0], oczka: [0, 0], koncowka: [0, 0], wie: [[], []], log: [] }); if (s.klas && jak(s.odkryta) === niskie(s)) s.meld[1 - s.tura] += 10; return s;
  },
  ruchy(s) {
    if (s.faza === 'meld') return [...meldunki(s, s.tura).map(m => 'm' + m.id), 'nic']; const r = s.rece[s.tura]; if (!s.lewa.length || otwarty(s)) return r.slice();
    const d = doKoloru(G, s), w = s.lewa[0].k; let f = d.filter(k => bije(G, s, k, w)); if (S(d[0]) === S(w)) return f.length ? f : d; f = d.filter(k => S(k) === s.atu); return f.length ? f : d;
  },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'meld') {
      const m = r === 'nic' ? null : zMeld(s, r); if (m) {
        s.meld[p] += m.pkt; if (m.rodzaj && !s.rodzaje[p].includes(m.rodzaj)) s.rodzaje[p].push(m.rodzaj); s.log.push({ p, t: m.nazwa, pkt: m.pkt }); for (const k of m.karty) { s.uzyte[k] = (s.uzyte[k] || '') + m.typ; if (!s.wie[1 - p].some(x => x.k === k)) dowiedz(s, 1 - p, p, k); }
        if (m.wymiana) { const k = m.karty[0], o = s.odkryta, h = s.rece[p]; h.splice(h.indexOf(k), 1, o); s.wie[1 - p] = s.wie[1 - p].filter(x => x.k !== k); dowiedz(s, 1 - p, p, o); s.talon[s.talon.length - 1] = s.odkryta = k; }
        s.pauza++;
      } return dobierz(s);
    }
    const otw = otwarty(s), w = poloz(G, s, r); if (w < 0) return; for (const x of s.ost.lewa) s.oczka[w] += oczko(s, x.k); if (!otw) { s.koncowka[w]++; if (!s.rece[0].length) { s.oczka[w] += 10; s.koniec = true; } return; }
    if (meldunki(s, w).length) s.faza = 'meld'; else dobierz(s);
  },
  wynik(s) {
    const L = s.koncowka, punkty = [0, 1].map(p => s.meld[p] + (s.klas ? s.oczka[p] : L[p]));
    return { punkty, opis: `<strong>Ty ${punkty[0]}, bot ${punkty[1]}</strong><br>meldunki ${s.meld[0]} : ${s.meld[1]}<br>${s.klas ? `oczka ${s.oczka[0]} : ${s.oczka[1]}` : `lewy końcówki ${L[0]} : ${L[1]}`}` };
  },
  koniecMeczu: m => m.o.wersja === 'klas' ? koniecPartii(m, m.o.gra === 'pinochle' ? 1200 : 1000) : m.nr < ROZDAN ? null : wynikPartii(m),
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { dodatkowe: s.talon.length > 1 ? [{ karty: s.talon.slice(0, -1), daj: (d, t) => { d.talon = [...t, s.talon.at(-1)]; } }] : [] }),
  kandydaci(s, L) { if (s.faza === 'meld') return L.length > 1 ? L.filter(r => r !== 'nic') : L; const w = new Set(); return waskie(s, L.filter(k => { const x = jak(k) + (s.uzyte[k] || ''); if (w.has(x)) return false; w.add(x); return true; })); },
  szybki(s, L, los) {
    if (s.faza === 'meld') { let b = L[0], v = -1; for (const m of meldunki(s, s.tura)) if (m.pkt > v) { v = m.pkt; b = 'm' + m.id; } return b; } if (!otwarty(s)) return szybkaKarta(G, s, L, los); if (los() < .1) return L[Math.floor(los() * L.length)];
    const p = s.tura, v = zal(s, p);
    const tani = t => t.reduce((a, b) => v(b) < v(a) ? b : a); if (!s.lewa.length) return tani(L); const w = s.lewa[0].k, b = L.filter(k => bije(G, s, k, w)), c = tani(L); if (!b.length) return c; const d = tani(b), zysk = (s.klas ? oczko(s, w) * .7 : 0) + (meldunki(s, p).some(m => !m.karty.includes(d)) ? 10 : 1); return v(d) - v(c) < zysk ? d : c;
  },
  etykieta: (s, r) => { if (r === 'nic') return 'Bez meldunku'; const m = typeof r === 'string' && zMeld(s, r); return m ? m.id === '7' ? (m.wymiana ? `Wymień ${karta(m.karty[0])} na ${karta(s.odkryta)}` : `Pokaż ${karta(m.karty[0])}`) + (m.pkt ? ` (${m.pkt})` : '') : `${m.nazwa[0].toUpperCase() + m.nazwa.slice(1)} ${karty(m.karty)} (${m.pkt})` : r; },
  opis: (s, r) => { if (typeof r !== 'string') return null; if (r === 'nic') return 'bez meldunku'; const m = zMeld(s, r); return m.wymiana ? `wymienia ${karta(m.karty[0])} na ${karta(s.odkryta)}${m.pkt ? ', ' + m.pkt : ''}` : `melduje: ${m.nazwa} ${karty(m.karty)}, ${m.pkt}`; },
  etap: s => s.faza === 'meld' ? 'meldunek' : otwarty(s) ? 'talon' : 'scisle',
  widok(s, ja, U) {
    const b = 1 - ja, wie = p => s.wie[1 - p].map(x => x.k), P = p => s.klas ? `<b>${s.meld[p] + s.oczka[p]}</b> (meldunki ${s.meld[p]}, oczka ${s.oczka[p]})` : `<b>${s.meld[p] + (s.koncowka[p])}</b> (meldunki ${s.meld[p]}, końcówka ${s.koncowka[p]})`, zn = (p, t) => wie(p).length ? `<br>${t}: ${karty(wie(p).sort((x, y) => S(y) - S(x) || silaSkat(y) - silaSkat(x)))}` : '', o = s.log.at(-1);
    return { info: [`atu <b>${kolor(s.atu)}</b>`, otwarty(s) ? `talon ${s.talon.length}` : 'talon pusty: ścisłe lewy'], gracze: { [b]: { info: P(b) + zn(b, 'wiadomo, że ma') }, [ja]: { info: P(ja) + zn(ja, 'bot wie, że masz') } },
      srodek: srodekLewy(s, U, 2, ja) + (otwarty(s) ? `<div class="wynik">pod talonem ${karta(s.odkryta)}</div>` : '') + (o ? `<div class="opis">ostatni meldunek: ${o.p === ja ? 'ty' : 'bot'}, ${o.t}${o.pkt ? ` ${o.pkt}` : ''}</div>` : ''), reka: U.reka(s.rece[ja], { sila: silaSkat }),
      pytanie: s.faza === 'meld' ? 'Wziąłeś lewę: możesz zameldować jedną rzecz.' : otwarty(s) ? 'Talon otwarty: wolno zagrać cokolwiek.' : 'Do koloru, bij i przebijaj, jeśli możesz.' };
  },
  wyjasnij(s) {
    const pin = s && s.pin, kl = !s || s.klas; return ['Starszeństwo: A 10 K Q J 9' + (pin ? '' : ' 8 7') + '. Ta sama karta nie bije: bierze pierwsza.', kl ? `Meldunki: para K+Q 20, w atu 40; ${pin ? 'pinochle' : 'bezik'} Q♠ J♦ 40, podwójny ${pin ? 300 : 500}; sekwens A 10 K Q J w atu ${pin ? 150 : 250}; cztery ${pin ? '(każdy kolor inny) ' : ''}asy 100, króle 80, damy 60, walety 40; ${pin ? 9 : 7} atu 10 (pierwsza wymienia się na odkryte atu).` : 'Każdy rodzaj meldunku 1 punkt, raz na rozdanie: para, para atu, sekwens atu, bezik, cztery asy, króle, damy, walety.',
      'Karta może wejść do kilku meldunków, ale innego rodzaju. Para z kart zameldowanych już w sekwensie: nie.' + (pin && kl ? ' Sekwens po parze atu z tych samych kart daje 110, podwójne pinochle po pojedynczym 260.' : ''), kl ? (pin ? 'Oczka: A 11, 10 10, K 4, Q 3, J 2, ostatnia lewa 10.' : 'Każdy wzięty as i dziesiątka 10, ostatnia lewa 10.') : `Do tego 1 za każdą z ostatnich ${s.n} lew.`, 'Gdy talon się skończy, nie ma meldunków, a lewy są ścisłe: do koloru, bij, przebijaj.'];
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.talon], talia: s => T(s.pin),
};
export default G;
