// Cztery stosy (koop 1-4, w stronę The Game): cała talia na cztery stosy, dwa w górę, dwa w dół, z cofką. Zasady: gry/wybrane/solo-cztery-stosy.txt, sim/stosy.js.
import { S, R, talia, karta, kart, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const V = k => (R(k) - 2) * 4 + S(k), UP = p => p < 2, NAZ = ['↑ 1', '↑ 2', '↓ 1', '↓ 2'];
const ok = (s, k, p) => { const v = V(k), t = s.stosy[p]; if (t < 0 || t > 51) return UP(p) ? v > t : v < t; const cof = s.o.cofka === 'tak' && v >> 2 === t >> 2; return UP(p) ? v > t || cof : v < t || cof; };
// skok: ile stopni stos traci (cofka: zysk)
const skok = (s, k, p) => { const v = V(k), t = s.stosy[p]; if (t >= 0 && t <= 51 && v >> 2 === t >> 2 && (UP(p) ? v < t : v > t)) return -4; return UP(p) ? v - t : t - v; };
const potrzeba = s => s.talia.length ? 2 : 1;
const obce = (s, p) => s.sig.some((x, q) => q !== s.tura && x === p);
function kladzenia(s) { const L = []; for (const k of s.rece[s.tura]) for (let p = 0; p < 4; p++) if (ok(s, k, p)) L.push({ k, p }); return L; }
function kolejny(s) { // koniec tury: dobierz, następny gracz z kartami
  if (!s.tura) s.hist = [];
  const h = s.rece[s.tura]; while (h.length < s.H && s.talia.length) h.push(s.talia.pop());
  if (s.tura && s.n > 1) { let bp = -1, bg = 3; for (const k of h) for (let p = 0; p < 4; p++) if (ok(s, k, p)) { const g = skok(s, k, p); if (g < bg) { bg = g; bp = p; } } s.sig[s.tura] = bp; } // bot: sygnał po dobraniu, gdy ma kartę o skok najwyżej 2 (jak w symulatorze)
  if (!s.talia.length && s.rece.every(r => !r.length)) { s.koniec = true; s.wygrana = true; return; }
  do s.tura = (s.tura + 1) % s.n; while (!s.rece[s.tura].length);
  s.polozone = 0; s.sigDany = false; s.sig[s.tura] = -1; sprawdz(s); }
function sprawdz(s) { if (s.polozone < potrzeba(s) && !kladzenia(s).length) { s.koniec = true; s.wygrana = false; } }
const zostalo = s => s.talia.length + s.rece.reduce((a, r) => a + r.length, 0);
const G = {
  id: 'stosy', nazwa: 'Cztery stosy', krotko: 'Koop albo solo: cała talia na cztery stosy, dwa w górę, dwa w dół; o kartach nie wolno mówić (w stronę The Game)', plik: 'wybrane/solo-cztery-stosy.txt',
  wersja: 'pełne zasady. Partnerzy to boty: widzą tylko swoje karty, szanują twój sygnał „nie ruszajcie” i dają własny po dobraniu kart, gdy mają kartę tuż przy wierzchu.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['1', 'solo (ręka 6)'], ['2', 'ty i bot (ręka 5)'], ['3', 'ty i dwa boty (ręka 5)'], ['4', 'ty i trzy boty (ręka 5)']] },
    { id: 'poziom', nazwa: 'Poziom', lista: [['normalny', 'normalny'], ['latwo', 'łatwo: ręka o jedną większa'], ['trudno', 'trudno: ręka o jedną mniejsza']] },
    { id: 'cofka', nazwa: 'Cofka', lista: [['tak', 'z cofką'], ['nie', 'bez cofki (trudniej; radzę łatwy poziom)']] }],
  mecz: o => ({ n: +o.osob }), nazwy: m => m.n === 1 ? ['Ty'] : m.n === 2 ? ['Ty', 'Bot'] : ['Ty', ...Array.from({ length: m.n - 1 }, (_, i) => 'Bot ' + (i + 1))],
  rozdaj(m, l) { const n = m.n, H = (n === 1 ? 6 : 5) + { normalny: 0, latwo: 1, trudno: -1 }[m.o.poziom], t = tasuj(talia(), l);
    const s = { n, o: m.o, H, talia: t, rece: Array.from({ length: n }, () => t.splice(-H)), stosy: [-1, -1, 52, 52], wierzch: [null, null, null, null], lezy: [], hist: [], sig: Array(n).fill(-1), sigDany: false, polozone: 0, tura: 0, pauza: 0, koniec: false, wygrana: false }; sprawdz(s); return s; },
  ruchy(s) { if (s.koniec) return []; const L = kladzenia(s); if (s.polozone >= potrzeba(s)) L.push('dosc'); if (s.n > 1 && !s.sigDany && s.tura === 0) for (let p = 0; p < 4; p++) L.push({ sig: p }); return L; },
  graj(s, x) {
    if (x === 'dosc') return kolejny(s);
    if (x.sig !== undefined) { s.sig[s.tura] = x.sig; s.sigDany = true; return; }
    usun(s.rece[s.tura], x.k); s.stosy[x.p] = V(x.k); s.wierzch[x.p] = x.k; s.lezy.push(x.k); s.polozone++; s.hist.push({ ...x, kto: s.tura });
    if (!s.rece[s.tura].length) return kolejny(s); sprawdz(s); },
  wynik(s) { const z = zostalo(s); return { punkty: Array(s.n).fill(-z), opis: s.wygrana ? '<strong>Wygrana</strong>: cała talia położona' : `<strong>Przegrana</strong>: zostało ${kart(z)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Przegrana, zostało ${kart(-m.punkty[0])}` } : null,
  losuj(s, kto, l) { const d = kopia(s), pula = tasuj([...d.talia, ...d.rece.flatMap((h, p) => p === kto ? [] : h)], l); for (let p = 0; p < d.n; p++) if (p !== kto) d.rece[p] = pula.splice(0, d.rece[p].length); d.talia = pula; return d; },
  ocena: s => Array(s.n).fill(s.wygrana ? 10 : -zostalo(s)),
  // prosty gracz z symulatora: najmniejszy skok, dokłada przy skoku do 2, omija stosy z cudzym sygnałem (+3)
  szybki(s, L, l) { let b = null, bv = 1e9; for (const x of L) if (x.k !== undefined) { const g = skok(s, x.k, x.p) + (obce(s, x.p) ? 3 : 0) + l() * .5; if (g < bv) { bv = g; b = x; } }
    if (!b || (s.polozone >= potrzeba(s) && bv > 2)) return L.includes('dosc') ? 'dosc' : b || L[0]; return b; },
  kandydaci(s, L) { const k = L.filter(x => x.sig === undefined), bez = k.filter(x => x.k === undefined || !obce(s, x.p) || skok(s, x.k, x.p) < 0), u = bez.length ? bez : k; // najmniejsze skoki: dla każdej karty najlepszy stos, z kart 5 najlepszych
    const kl = new Map(); for (const x of u) if (x.k !== undefined && (!kl.has(x.k) || skok(s, x.k, x.p) < skok(s, x.k, kl.get(x.k).p))) kl.set(x.k, x); return [...[...kl.values()].sort((a, b) => skok(s, a.k, a.p) - skok(s, b.k, b.p)).slice(0, 5), ...u.filter(x => x === 'dosc')]; },
  sam: s => { const L = G.ruchy(s); return L.length === 1; },
  tokeny: (s, x) => x.sig !== undefined ? ['sig', 'p' + x.sig] : ['k' + x.k, 'p' + x.p],
  etykieta: (s, x) => x === 'dosc' ? 'Koniec tury' : x.sig !== undefined ? `sygnał: nie ruszajcie ${NAZ[x.sig]}` : `${karta(x.k)} na ${NAZ[x.p]}`, opis: (s, x) => G.etykieta(s, x),
  etap: s => s.talia.length ? 'gra' : 'bez talii', bezPunktow: true, bezDziennika: true, jednostka: 'karty, które zostały (minus)', tytul: () => 'Cztery stosy', testM: 6,
  widok(s, ja, U, m) {
    const N = G.nazwy(m || s), st = p => { const t = s.wierzch[p], sg = s.sig.map((x, q) => x === p ? N[q] : null).filter(Boolean); return U.cel('p' + p, `<small>${NAZ[p]}</small><br>${t === null ? (UP(p) ? 'od 2♣' : 'od A♠') : karta(t)}${sg.length ? `<br><small>⚑ ${sg.join(', ')}</small>` : ''}`, 'stos'); };
    const gr = {}; for (let p = 1; p < s.n; p++) gr[p] = { info: `${kart(s.rece[p].length)}${s.sig[p] >= 0 ? `, ⚑ ${NAZ[s.sig[p]]}` : ''}` };
    const hb = s.hist.filter(x => x.kto !== ja), hh = s.n > 1 && hb.length ? 'od twojej tury:<br>' + [...new Set(hb.map(x => x.kto))].map(q => `${N[q]} ${hb.filter(x => x.kto === q).map(x => `${karta(x.k)}→${NAZ[x.p]}`).join(' ')}`).join('<br>') : '';
    return { info: [`talia <b>${s.talia.length}</b>`, s.koniec ? '' : s.tura === ja ? `położone ${s.polozone} z ${potrzeba(s)}` : ''].filter(Boolean), gracze: gr,
      srodek: `<div class="karty">${[0, 1, 2, 3].map(st).join('')}</div><div class="opis">${hh}</div>`,
      reka: `<div class="karty">${s.rece[ja].slice().sort((a, b) => V(a) - V(b)).map(k => U.kz(k)).join('')}${U.gram && s.n > 1 && !s.sigDany ? U.cel('sig', '⚑ Nie ruszajcie', 'kosz') : ''}</div>`,
      pytanie: s.koniec || s.tura !== ja ? '' : `Połóż kartę na stos (w górę wyższą, w dół niższą${s.o.cofka === 'tak' ? '; cofka: ta sama ranga w drugą stronę' : ''}). ${s.polozone >= potrzeba(s) ? 'Możesz skończyć turę.' : `Jeszcze ${potrzeba(s) - s.polozone}.`}` };
  },
  wyjasnij: s => ['Wszyscy razem kładziecie całą talię na cztery stosy. ↑ w górę: karta wyższa od wierzchu; ↓ w dół: niższa. Starszeństwo: ranga, przy tej samej randze ♣ < ♦ < ♥ < ♠.', ...(s && s.o.cofka === 'nie' ? [] : ['<b>Cofka</b>: na wierzch wolno położyć kartę tej samej rangi w drugą stronę (na 7♥ w górę 7♣ albo 7♦). Stos odzyskuje miejsce.']), 'W turze co najmniej dwie karty (bez talii: jedna), potem dobierasz. Nie da się położyć wymaganych: przegrana.', '<b>⚑ Nie ruszajcie</b> (gdy grasz z botami): raz w turze wskaż stos, którego inni mają nie ruszać. Boty robią to samo i szanują twój sygnał. O kartach nie mówi się nic więcej.'],
  karty: s => [...s.talia, ...s.rece.flat(), ...s.lezy], talia: talia(),
};
export default G;
