// Schnapsen i 66: talon, pary K+Q, zamykanie. Zasady: gry/wybrane/tt-schnapsen.txt.
import { S, R, K, talia, karta, kolor, karty, lew as lewT, oczka, silaSkat, koniecPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, dowiedz, bije, bierze } from '../wspolne/lewy.js';
const T = s => s.g66 ? talia(9) : talia(10), para = (s, k) => (R(k) === 12 || R(k) === 13) && s.rece[s.tura].includes(K(S(k), 25 - R(k))), WAL = s => K(s.atu, s.g66 ? 9 : 11);
const otwarty = s => s.talon.length > 0 && s.zamknal === null, suma = (s, p) => s.lewy[p] ? s.oczka[p] + s.par[p] : s.oczka[p];
// bez oczek: liczą się tylko asy i dziesiątki, cel 5 z 8
const cel = s => s.bez ? 5 : 66, polowa = s => s.bez ? 2 : 33;
function zakoncz(s, kto, ile, powod) { s.koniec = true; s.res = { kto, ile, powod }; }
function stopien(s, q) { const z = s.przyZam && s.zamknal !== q ? s.przyZam : { lewy: s.lewy[q], pkt: suma(s, q) }; return !z.lewy ? 3 : z.pkt < polowa(s) ? 2 : 1; } // q: przegrany
function sprawdz(s, p) { if (suma(s, p) < cel(s)) return false; const q = 1 - p; if (s.zamknal === q) zakoncz(s, p, s.przyZam.lewy ? 2 : 3, 'zamykający nie zdążył'); else zakoncz(s, p, stopien(s, q), `${s.bez ? suma(s, p) + ' z 8' : suma(s, p) + ' oczek'}`); return true; }
const G = {
  id: 'schnapsen', nazwa: 'Schnapsen i 66', krotko: 'We dwoje: talon, pary K+Q i decyzja, kiedy go zamknąć', plik: 'wybrane/tt-schnapsen.txt',
  wersja: 'do 7 punktów. Oczka liczy aplikacja: kto po lewie albo parze ma 66, kończy od razu (fałszywego „66” nie ma). Wychodząc K albo Q z pary, ogłaszasz ją automatycznie. Bez oczek: 5 z 8 asów i dziesiątek.',
  opcje: [{ id: 'wersja', nazwa: 'Gra', lista: [['s', 'Schnapsen, 20 kart'], ['66', '66, 24 karty'], ['bez', 'Schnapsen bez oczek (asy i dziesiątki)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), kolorKarty: (s, k) => S(k), silaKarty: (s, k) => silaSkat(k), bezObowiazku: otwarty,
  rozdaj(m, los) {
    const g66 = m.o.wersja === '66', t = tasuj(talia(g66 ? 9 : 10), los), n = g66 ? 6 : 5, s = nowaGraLewowa([t.splice(0, n), t.splice(0, n)], null, (m.start + m.nr) & 1); t.push(t.shift()); // odkryta leży pod talonem, więc bierze się ją ostatnią
    return Object.assign(s, { g66, bez: m.o.wersja === 'bez', talon: t, odkryta: t.at(-1), atu: S(t.at(-1)), n, oczka: [0, 0], par: [0, 0], pary: [], zamknal: null, przyZam: null, wie: [[], []], res: null });
  },
  ruchy(s) {
    const r = s.rece[s.tura]; if (s.lewa.length) {
      if (otwarty(s)) return r.slice(); const d = doKoloru(G, s), w = s.lewa[0]; let f = d.filter(k => bije(G, s, k, w.k)); if (S(d[0]) === S(w.k)) return f.length ? f : d; f = d.filter(k => S(k) === s.atu); return f.length ? f : d;
    }
    const L = r.slice(); if (otwarty(s) && r.length === s.n) { if (s.talon.length >= 2) L.push('zamknij'); if (r.includes(WAL(s)) && s.odkryta !== WAL(s)) L.push('wymień'); } return L;
  },
  graj(s, r) {
    const p = s.tura;
    if (r === 'zamknij') { s.zamknal = p; s.przyZam = { lewy: s.lewy[1 - p], pkt: suma(s, 1 - p) }; return; }
    if (r === 'wymień') { const w = WAL(s), o = s.odkryta; s.rece[p].splice(s.rece[p].indexOf(w), 1, o); s.talon[s.talon.length - 1] = s.odkryta = w; dowiedz(s, 1 - p, p, o); return; }
    s.para = null; if (!s.lewa.length && para(s, r) && !s.bez && !(s.g66 && s.zamknal !== null)) { s.par[p] += S(r) === s.atu ? 40 : 20; s.pary.push({ p, c: S(r) }); s.para = { p, c: S(r) }; const druga = K(S(r), 25 - R(r)); if (!s.wie[1 - p].some(x => x.k === druga)) dowiedz(s, 1 - p, p, druga); if (s.lewy[p] && sprawdz(s, p)) return; }
    const w = poloz(G, s, r); if (w < 0) return; for (const x of s.ost.lewa) s.oczka[w] += s.bez ? (oczka(x.k) >= 10 ? 1 : 0) : oczka(x.k);
    const ostatnia = !s.rece[0].length && !otwarty(s); if (s.g66 && ostatnia && s.zamknal === null) s.oczka[w] += 10; if (sprawdz(s, w)) return;
    if (otwarty(s)) { const a = s.talon.shift(), b = s.talon.shift(); s.rece[w].push(a); s.rece[1 - w].push(b); if (b === s.odkryta) dowiedz(s, w, 1 - w, b); if (!s.talon.length) { s.odkryta = null; for (const x of s.braki) x.fill(0); } return; }
    if (ostatnia) { if (s.zamknal !== null) zakoncz(s, 1 - s.zamknal, s.przyZam.lewy ? 2 : 3, 'zamykający nie doszedł'); else if (s.g66) { const [x, y] = [suma(s, 0), suma(s, 1)]; x === y ? zakoncz(s, -1, 0, 'po równo') : zakoncz(s, x > y ? 0 : 1, 1, `${x} : ${y}`); } else zakoncz(s, w, 1, 'ostatnia lewa'); }
  },
  wynik(s) { const { kto, ile, powod } = s.res, punkty = [0, 0]; if (kto >= 0) punkty[kto] = ile; return { punkty, opis: `<strong>${kto < 0 ? 'Remis' : kto ? `Bot +${ile}` : `Ty +${ile}`}</strong> (${powod})<br>${s.bez ? 'asy i dziesiątki' : 'oczka'} ty ${suma(s, 0)}, bot ${suma(s, 1)}` }; },
  koniecMeczu: m => koniecPartii(m, 7),
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { dodatkowe: s.talon.length > 1 ? [{ karty: s.talon.slice(0, -1), daj: (d, t) => { d.talon = [...t, s.talon.at(-1)]; } }] : [] }),
  szybki(s, L, los) {
    const k = L.filter(x => typeof x === 'number'); if (k.length < L.length) { if (L.includes('wymień')) return 'wymień'; if (los() < .06) return 'zamknij'; } const v = x => oczka(x) + (S(x) === s.atu ? 8 : 0) + (para(s, x) ? 6 : 0);
    if (!s.lewa.length) { const p = k.filter(x => para(s, x) && !s.bez); if (p.length && los() < .85) return p.reduce((a, b) => R(a) < R(b) ? a : b); if (otwarty(s)) return k.reduce((a, b) => v(b) < v(a) ? b : a); return szybkaKarta(G, s, k, los); }
    if (otwarty(s)) { const w = s.lewa[0].k, b = k.filter(x => bije(G, s, x, w)), wart = oczka(w); if (b.length && (wart >= 10 || los() < .4)) return b.reduce((a, c) => v(c) < v(a) ? c : a); return k.reduce((a, b) => v(b) < v(a) ? b : a); } return szybkaKarta(G, s, k, los);
  },
  etykieta: (s, r) => r === 'zamknij' ? 'Zamknij talon' : r === 'wymień' ? `Wymień ${karta(WAL(s))} na ${karta(s.odkryta)}` : r,
  opis: (s, r) => r === 'zamknij' ? 'zamyka talon' : r === 'wymień' ? 'wymienia atu pod talonem' : !s.lewa.length && para(s, r) && !s.bez && !(s.g66 && s.zamknal !== null) ? `para ${kolor(S(r))}, ${S(r) === s.atu ? 40 : 20}` : null,
  etap: s => otwarty(s) ? 'talon' : 'scisle',
  widok(s, ja, U) {
    const b = 1 - ja, zn = s.wie[ja].map(x => x.k), j = s.bez ? ' z 8' : ' oczek', ile = p => `${lewT(s.lewy[p])}, <b>${s.oczka[p]}</b>${j}${s.par[p] ? ` + pary ${s.par[p]}${s.lewy[p] ? '' : ' (gdy weźmiesz lewę)'}` : ''}`.replace('weźmiesz', p === ja ? 'weźmiesz' : 'weźmie');
    return { info: [`atu <b>${kolor(s.atu)}</b>`, s.zamknal !== null ? `talon zamknięty (${s.zamknal === ja ? 'ty' : 'bot'})` : s.talon.length ? `talon ${s.talon.length}` : 'talon pusty'], gracze: { [b]: { info: ile(b) + (zn.length ? `<br>wiadomo, że ma: ${karty(zn)}` : '') }, [ja]: { info: ile(ja) } },
      srodek: srodekLewy(s, U, 2, ja) + (s.talon.length ? `<div class="wynik">pod talonem ${karta(s.odkryta)}</div>` : ''), reka: U.reka(s.rece[ja], { sila: silaSkat }), pytanie: otwarty(s) ? 'Talon otwarty: wolno zagrać cokolwiek.' : 'Do koloru, bij i przebijaj, jeśli możesz.' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.talon], talia: T,
};
export default G;
