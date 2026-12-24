// Kwadrat dla dwóch osób (Lech Pijanowski): 16 kart, dokładanie bokiem, bez powtórek w rzędzie i kolumnie; kto nie może dołożyć, przegrywa. Zasady: gry/wybrane/inne-kwadrat.txt, liczenie: wspolne/kwadrat.js, symulator sim/kwadrat.mjs.
import { S, R, K, talia, usun, karta, wynikPartii } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import * as Q from '../wspolne/kwadrat.js';
const W = Q.W, T16 = talia(1, 4), suma = t => t.reduce((a, k) => a + R(k), 0), na = k => S(k) * 4 + R(k) - 1, zk = x => K(x >> 2, (x & 3) + 1), maska = t => t.reduce((a, k) => a | 1 << na(k), 0);
/** Pozycja dla liczenia (wspolne/kwadrat.js): ruchy odtworzone po kolei. */
const poz = s => { let d = Q.nowa(maska([...s.rece[0], ...s.stol.filter(x => x.p === 0).map(x => x.k)]), maska([...s.rece[1], ...s.stol.filter(x => x.p === 1).map(x => x.k)]), s.stol.length ? s.stol[0].p : s.tura); for (const x of s.stol) d = Q.graj(d, na(x.k) * 49 + x.i); return d; };
const ruch = m => ({ k: zk(Math.floor(m / 49)), i: m % 49 });
function gdzie(s, i) { const c = i % W; for (const [d, t, ok] of [[-1, 'na prawo od', c > 0], [1, 'na lewo od', c < W - 1], [-W, 'pod', true], [W, 'nad', true]]) { const x = ok && s.stol.find(y => y.i === i + d); if (x) return `${t} ${karta(x.k)}`; } return 'na środek'; }
const G = {
  id: 'kwadrat', nazwa: 'Kwadrat', krotko: 'Dokładaj karty w kwadrat 4×4 bez powtórek w rzędzie i kolumnie: kto nie może, przegrywa', plik: 'wybrane/inne-kwadrat.txt',
  wersja: 'dla dwóch osób, z botem. Każde rozdanie gra się dwa razy na tych samych kartach, z zamianą rąk. Karty bota są odkryte: to i tak te, których nie masz ani ty, ani stół. Mocny bot liczy wszystko do końca, najwyżej z nim zremisujesz.',
  opcje: [{ id: 'bot', nazwa: 'Bot', lista: [['sredni', 'średni'], ['slaby', 'słaby'], ['mocny', 'mocny (bezbłędny)']] }, { id: 'partia', nazwa: 'Partia', lista: [['2', '2 rozdania (te same karty, zamiana rąk)'], ['4', '4 rozdania (dwa razy po dwa)'], ['16', 'do 16 punktów, na plusie albo minusie']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2), karty: Math.floor(l() * 1e9) }),
  // karty zależą od m.karty i numeru pary: w rewanżu zaczyna drugi gracz i ma rękę, którą przedtem miał zaczynający
  rozdaj(m) { const t = tasuj(T16.slice(), los(m.karty + Math.floor(m.nr / 2) * 7919)), a = (m.start + m.nr) % 2, r = [t.slice(0, 8), t.slice(8)]; return { bot: m.o.bot, rew: m.nr % 2 === 1, rece: a ? [r[1], r[0]] : r, stol: [], tura: a, ost: null, pauza: 0, koniec: false }; },
  ruchy: s => s.koniec ? [] : Q.ruchy(poz(s)).map(ruch),
  graj(s, x) { const p = s.tura; usun(s.rece[p], x.k); s.stol.push({ ...x, p }); s.ost = { p, ...x }; s.tura = 1 - p; if (!s.rece[p].length || !Q.ruchy(poz(s)).length) { s.koniec = true; s.wygral = p; } },
  wynik(s) { const w = s.wygral, p = 1 - w, pusta = !s.rece[w].length, pk = [0, 0]; pk[w] = pusta ? 8 : 4; pk[p] = -suma(s.rece[p]); return { punkty: pk, opis: `<strong>${w ? 'Bot wygrywa' : 'Wygrywasz'} rozdanie</strong><br>${pusta ? `${w ? 'Bot wyłożył' : 'Wyłożyłeś'} wszystkie karty: +8` : `${p ? 'Bot nie może' : 'Nie możesz'} nic dołożyć. Ostatnia karta ${w ? 'bota' : 'twoja'}: +4`}<br>${p ? 'Botowi' : 'Tobie'} zostało: ${lista(s.rece[p])} = ${pk[p]}` }; },
  koniecMeczu(m) { if (!m.nr || m.nr % 2) return null; return m.o.partia === '16' ? (m.punkty.some(x => Math.abs(x) >= 16) ? wynikPartii(m) : null) : m.nr >= +m.o.partia ? wynikPartii(m) : null; },
  losuj: s => kopia(s), jawna: true, jawny: () => true,
  bezSlabszego: true, // ma własny wybór siły bota
  rada(s, l) { return ruch(Q.wybierz(poz(s), s.tura ? s.bot : 'mocny', l)); }, szybki: (s, L, l) => ruch(Q.wybierz(poz(s), 'slaby', l)),
  tokeny: (s, x) => s.stol.length ? ['k' + x.k, 'p' + x.i] : ['k' + x.k], etykieta: (s, x) => `${karta(x.k)} ${gdzie(s, x.i)}`, opis: (s, x) => `${karta(x.k)} ${gdzie(s, x.i)}`,
  potwierdz: () => 'Połóż', bezDziennika: true, bezOcen: true, etap: () => 'gra', jednostka: 'punkty', testM: 16,
  karty: s => [...s.rece.flat(), ...s.stol.map(x => x.k)], talia: T16,
  wyjasnij: s => ['Na zmianę dokładacie po jednej karcie, bokiem do którejś leżącej.', 'W żadnym rzędzie ani kolumnie nie może się powtórzyć liczba ani kolor, także gdy między kartami jest luka.', 'Całość musi się zmieścić w kwadracie 4×4. Gdzie on leży, okazuje się w trakcie: gdy są już cztery rzędy, piątego nie będzie, tak samo kolumny.', 'Kto nie może nic dołożyć, przegrywa: traci sumę oczek z ręki (as 1). Wygrany dostaje 4, a za wyłożenie wszystkich kart 8.', s.rew ? 'To rewanż: te same karty, ale ty masz teraz rękę bota z poprzedniego rozdania, a on twoją. Zaczyna ten, kto wtedy nie zaczynał.' : 'Po tym rozdaniu zagracie jeszcze raz tymi samymi kartami, z zamianą rąk i zaczynającego.', 'Klikanie: karta, potem pole w przerywanej ramce (albo odwrotnie). Blade pole: wybrana karta, a gdy żadna nie jest wybrana, żadna z twoich, tam nie pasuje. Gruba ramka: ostatnio położona karta.'],
  widok(s, ja, U) {
    const dr = 1 - ja, st = new Map(s.stol.map(x => [x.i, x.k])); let srodek = '';
    if (st.size) { const d = poz(s), r0 = Math.max(0, d.r1 - 3, d.r0 - 1), r1 = Math.min(W - 1, d.r0 + 3, d.r1 + 1), c0 = Math.max(0, d.c1 - 3, d.c0 - 1), c1 = Math.min(W - 1, d.c0 + 3, d.c1 + 1);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const i = r * W + c; srodek += st.has(i) ? `<span class="lezy${s.ost.i === i ? ' ostatnia' : ''}">${karta(st.get(i))}</span>` : !s.koniec && Q.obok(d, r, c) ? U.cel('p' + i, '', 'pole') : '<span></span>'; }
      srodek = `<div class="kwadrat" style="grid-template-columns:repeat(${c1 - c0 + 1},calc(54px * var(--u)))">${srodek}</div>`; }
    return { info: s.rew ? ['rewanż: te same karty, zamiana rąk'] : [], gracze: { [dr]: { karty: s.rece[dr].length ? U.tekst(s.rece[dr]) : '' } }, srodek, reka: s.koniec ? U.tekst(s.rece[ja]) : U.reka(s.rece[ja]), pytanie: s.koniec || s.tura !== ja ? '' : st.size ? 'Karta, potem pole obok leżących.' : 'Zaczynasz: dowolna karta.' };
  },
};
const lista = t => t.slice().sort((a, b) => R(a) - R(b)).map(k => karta(k)).join(' ');
export default G;
