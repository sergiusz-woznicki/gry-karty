// Area 52 (solo): czarni obrońcy odpierają czerwonych obcych, dwie fale. Zasady: gry/wybrane/solo-area-52.txt, sim/ratunek.js (area52).
import { S, R, talia, karta, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const czer = k => S(k) === 1 || S(k) === 2, CZARNE = talia(1, 13, [0, 3]), CZERWONE = talia(1, 13, [1, 2]);
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const wolni = s => s.o.kolejnosc === 'wybor' ? s.pend : s.pend.slice(0, 1);
function opcje(s, a) { const t = s.tab, L = [];
  for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) if (R(t[i]) + R(t[j]) === R(a)) L.push({ a, t: 'd', i: t[i], j: t[j] });
  for (const d of t) if (R(d) > R(a) && czer(d) !== czer(a)) L.push({ a, t: 's', i: d });
  for (const d of t) L.push({ a, t: 'x', i: d }); return L; }
// ocena na oko jak w symulatorze (prosty gracz)
const oko = (s, x) => x.t === 'd' ? 100 - (s.fala2 ? [x.i, x.j].filter(k => czer(k) === czer(x.a)).length * 30 : 0) - Math.max(R(x.i), R(x.j)) : x.t === 's' ? 50 - R(x.i) + R(x.a) * .5 : -R(x.i);
function tura(s) { // początek tury: dobierz obrońców, odkryj trzech obcych; koniec gry
  while (s.tab.length < 6 && s.def.length) s.tab.push(s.def.shift());
  if (!s.ali.length) { if (s.fala2 || !s.disc.length) { s.koniec = true; s.wygrana = true; return; } s.fala2 = true; s.ali = tasuj(s.disc, losS(s)); s.disc = []; s.dol = 0; s.pauza++; }
  s.pend = s.ali.splice(0, 3); s.dol = Math.min(s.dol, s.ali.length);
  if (!s.tab.length) { s.koniec = true; s.wygrana = false; } }
const G = {
  dwaKolory: () => true, id: 'area52', nazwa: 'Area 52', krotko: 'Solo: czarni obrońcy odpierają czerwonych obcych parą o sumie, wyższą kartą albo ofiarą', plik: 'wybrane/solo-area-52.txt',
  wersja: 'solo, pełne zasady. Domyślnie kolejność trzech obcych wybierasz sam.',
  opcje: [{ id: 'kolejnosc', nazwa: 'Kolejność obcych', lista: [['wybor', 'do wyboru (zmiana)'], ['po_kolei', 'po kolei, jak przyszli (oryginał, dużo losu)']] },
    { id: 'zwiad', nazwa: 'Zwiad', lista: [['nie', 'bez zwiadu'], ['tak', 'następna trójka obcych odkryta (łatwiej)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const s = { n: 1, o: m.o, def: tasuj(CZARNE.slice(), l), ali: tasuj(CZERWONE.slice(), l), tab: [], pend: [], disc: [], fala2: false, dol: 0, zabici: 0, ost: null, ziarno: Math.floor(l() * 1e9), tura: 0, pauza: 0, koniec: false, wygrana: false }; tura(s); return s; },
  ruchy(s) { return s.koniec ? [] : wolni(s).flatMap(a => opcje(s, a)); },
  graj(s, x) { usun(s.pend, x.a); s.ost = x;
    if (x.t === 'd') { s.zabici++; s.disc.push(x.a); if (s.fala2) for (const k of [x.i, x.j]) if (czer(k) === czer(x.a)) s.disc.push(usun(s.tab, k)); }
    else if (x.t === 's') { s.zabici++; s.disc.push(x.i); s.tab[s.tab.indexOf(x.i)] = x.a; }
    else { s.disc.push(usun(s.tab, x.i)); s.ali.push(x.a); s.dol++; }
    if (!s.pend.length) tura(s); else if (!s.tab.length) { s.koniec = true; s.wygrana = false; } },
  punkty: s => s.wygrana ? s.def.length + s.tab.length : 0,
  wynik(s) { const p = G.punkty(s); return { punkty: [p], opis: s.wygrana ? `<strong>Wygrana: ${p} pkt</strong> (obrońcy w talii i na stole)` : `<strong>Przegrana</strong>: zabrakło obrońców (odparci obcy: ${s.zabici})` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? `Wygrana, ${m.punkty[0]} pkt` : 'Przegrana' } : null,
  losuj(s, kto, l) { const d = kopia(s), z = s.o.zwiad === 'tak' ? Math.min(3, d.ali.length) : 0, k = Math.max(z, d.ali.length - d.dol); d.ali = [...d.ali.slice(0, z), ...tasuj(d.ali.slice(z, k), l), ...d.ali.slice(k)]; tasuj(d.def, l); d.ziarno = Math.floor(l() * 1e9); return d; },
  ocena: s => [s.wygrana ? 30 + G.punkty(s) : s.zabici * .5],
  szybki(s, L, l) { if (l() < .1) return L[Math.floor(l() * L.length)]; let b = L[0], v = -1e9; for (const x of L) { const w = oko(s, x); if (w > v) { v = w; b = x; } } return b; },
  kandydaci: (s, L) => L.length <= 16 ? L : L.map(x => [oko(s, x), x]).sort((a, b) => b[0] - a[0]).slice(0, 16).map(x => x[1]),
  sam: s => G.ruchy(s).length === 1,
  tokeny: (s, x) => [...(wolni(s).length > 1 ? ['k' + x.a] : []), 'k' + x.i, ...(x.t === 'd' ? ['k' + x.j] : x.t === 'x' ? ['ofiara'] : [])],
  etykieta: (s, x) => `${karta(x.a)}: ${x.t === 'd' ? `podwójny ${karta(x.i)} + ${karta(x.j)}` : x.t === 's' ? `pojedynczy ${karta(x.i)}` : `ofiara ${karta(x.i)}`}`,
  potwierdz: (s, x) => x.t === 's' ? `Pojedynczy: ${karta(x.i)} bije ${karta(x.a)}` : 'Zagraj',
  opis: (s, x) => G.etykieta(s, x),
  etap: s => s.fala2 ? 'fala2' : 'fala1', bezPunktow: true, bezDziennika: true, jednostka: 'punkty (obrońcy na koniec)', tytul: () => 'Area 52', testM: 6,
  widok(s, ja, U) {
    const w = wolni(s), ob = s.pend.map(a => w.length > 1 && w.includes(a) ? U.kz(a) : `<span class="odk">${karta(a)}</span>`).join(' '), o = s.ost;
    const zw = s.o.zwiad === 'tak' && !s.koniec ? `<div class="opis">zwiad: ${s.ali.slice(0, 3).map(karta).join(' ') || '—'}</div>` : '';
    return { info: [`fala <b>${s.fala2 ? 2 : 1}</b>`, `obcy w talii <b>${s.ali.length}</b>`, `obrońcy w talii <b>${s.def.length}</b>`],
      gracze: { 0: { info: `${s.tab.length} na stole` } },
      srodek: `<div class="opis">obcy</div><div class="karty">${ob || '—'}</div>${zw}<div class="opis">${o ? `ostatnio ${G.etykieta(s, o)}; ` : ''}odparci ${s.zabici}, odrzucone ${s.disc.length}</div>`,
      reka: `<div class="karty">${s.tab.map(k => U.kz(k)).join('')}${U.gram && !s.koniec ? U.cel('ofiara', 'Ofiara', 'kosz') : ''}</div>`,
      pytanie: s.koniec ? '' : `${w.length > 1 ? 'Wybierz obcego i obrońców' : `Obcy ${karta(w[0])}: wybierz obrońców`}: dwaj o sumie = podwójny, jeden wyższy przeciwnej barwy = pojedynczy, jeden + Ofiara = ofiara.` };
  },
  wyjasnij: s => ['Obcy przychodzą po trzech. Każdego odpierasz jednym z trzech sposobów:', '<b>Podwójny</b>: dwaj obrońcy o sumie dokładnie równej obcemu (A = 1, J 11, Q 12, K 13). Obcy odpada, obrońcy zostają; w drugiej fali odpadają obrońcy tej barwy co obcy.', '<b>Pojedynczy</b>: obrońca wyższy i przeciwnej barwy. Obcy zajmuje jego miejsce na stole i odtąd broni.', '<b>Ofiara</b>: obrońca odpada, obcy wraca na spód talii obcych.', 'Na początku tury dobierasz obrońców do sześciu. Druga fala: odrzucone karty to nowa talia obcych. Wygrywasz, gdy ją opróżnisz; wynik to obrońcy w talii i na stole. Bez obrońców przegrywasz.', ...(s && s.o.kolejnosc === 'wybor' ? ['Kolejność trzech obcych w turze wybierasz sam.'] : [])],
  karty: s => [...s.def, ...s.ali, ...s.tab, ...s.pend, ...s.disc], talia: [...CZARNE, ...CZERWONE],
};
export default G;
