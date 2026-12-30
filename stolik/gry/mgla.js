// Mgła: po 13 zakrytych oddziałów na siatce 4×3; ruch, posiłki, atak; wygrywa zajęcie trzech z czterech celów. Zasady: gry/wybrane/inne-mgla.txt.
import { R, K, karta, ile, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const KOL = [3, 2], DOM = [2, 0], CELE = [4, 5, 6, 7], START = 4, PAT = 30, LIMIT = 150;
const sasiedzi = i => [i - 4, i + 4, i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1].filter(x => x >= 0 && x < 12);
const talia_ = p => Array.from({ length: 13 }, (_, i) => K(KOL[p], i + 1));
/** Kto wygrywa starcie: 1 atakujący, -1 obrońca, 0 oba wypadają. As (1) bije figury. */
export function starcie(a, b) { const x = R(a), y = R(b); if (x === y) return 0; if (x === 1) return y >= 11 ? 1 : -1; if (y === 1) return x >= 11 ? -1 : 1; return x > y ? 1 : -1; }
const cele = (s, p) => ile(CELE, i => s.pole[i] && s.pole[i].p === p);
const faza = s => s.wystawione[s.tura] < START ? 'start' : 'gra';
function akcje(s, p) {
  const L = [], h = s.rece[p];
  for (let c = 0; c < 4; c++) { const i = DOM[p] * 4 + c; if (!s.pole[i]) for (const k of h) L.push({ k, i }); }
  if (s.wystawione[p] < START) return L;
  for (let i = 0; i < 12; i++) if (s.pole[i] && s.pole[i].p === p) for (const j of sasiedzi(i)) if (!s.pole[j]) L.push({ z: i, na: j }); else if (s.pole[j].p !== p) L.push({ z: i, atak: j });
  return L;
}
function koniec(s, w, opis) { s.koniec = true; s.zwyc = w; s.powod = opis; }
function liczCele(s, opis) { const a = cele(s, 0), b = cele(s, 1); koniec(s, a > b ? 0 : b > a ? 1 : -1, `${opis}: cele ${a} : ${b}`); }
const G = {
  id: 'mgla', nazwa: 'Mgła', krotko: 'Trzynaście zakrytych oddziałów na siatce: ruch, posiłki i starcia; zajmij trzy cele', plik: 'wybrane/inne-mgla.txt',
  wersja: 'we dwoje z botem, z wariantami. Pierwsze cztery oddziały wystawia się po jednym na zmianę. Gdy przez 30 tur nie ma starcia (albo po 150 turach), liczą się zajęte cele.',
  opcje: [{ id: 'widok', nazwa: 'Karty', lista: [['mgla', 'zakryte'], ['odkryte', 'wszystko odkryte']] }, { id: 'wejscie', nazwa: 'Po wygranym ataku', lista: [['stoi', 'zwycięzca zostaje na swoim polu'], ['wchodzi', 'wchodzi na pole pokonanego']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m) { return { pole: Array(12).fill(null), rece: [talia_(0), talia_(1)], zbite: [], wystawione: [0, 0], tura: (m.start + m.nr) % 2, odkryte: m.o.widok === 'odkryte', wchodzi: m.o.wejscie === 'wchodzi', tur: 0, cisza: 0, ost: null, pauza: 0, koniec: false, zwyc: -1, powod: '' }; },
  ruchy(s) { if (s.koniec) return []; const L = akcje(s, s.tura); return L.length ? L : ['pas']; },
  graj(s, x) {
    const p = s.tura; s.tur++; s.cisza++;
    if (x === 'pas') s.ost = { p, t: 'pasuje' };
    else if (x.k !== undefined) { s.rece[p].splice(s.rece[p].indexOf(x.k), 1); s.pole[x.i] = { k: x.k, p, odk: false }; if (s.wystawione[p] < START) { s.wystawione[p]++; s.cisza = 0; } s.ost = { p, t: 'posiłki', i: x.i }; }
    else if (x.na !== undefined) { s.pole[x.na] = s.pole[x.z]; s.pole[x.z] = null; s.ost = { p, t: 'ruch', z: x.z, i: x.na }; }
    else {
      const a = s.pole[x.z], b = s.pole[x.atak], w = starcie(a.k, b.k); a.odk = b.odk = true; s.cisza = 0; s.pauza++;
      s.ost = { p, t: `atak ${karta(a.k)} na ${karta(b.k)}: ${w > 0 ? 'atak wygrywa' : w < 0 ? 'obrona wygrywa' : 'oba wypadają'}`, i: x.atak };
      if (w <= 0) { s.zbite.push(a.k); s.pole[x.z] = null; } if (w >= 0) { s.zbite.push(b.k); s.pole[x.atak] = null; } if (w > 0 && s.wchodzi) { s.pole[x.atak] = a; s.pole[x.z] = null; }
    }
    s.tura = 1 - p;
    const q = s.tura; if (s.wystawione[q] >= START && cele(s, q) >= 3) return koniec(s, q, 'trzy cele');
    const sily = y => s.rece[y].length + ile(s.pole, c => c && c.p === y); if (!sily(0) || !sily(1)) return sily(0) === sily(1) ? koniec(s, -1, 'brak oddziałów') : koniec(s, sily(0) ? 0 : 1, 'przeciwnik bez oddziałów');
    if (s.cisza >= PAT || s.tur >= LIMIT) liczCele(s, 'pat');
  },
  wynik(s) { const z = s.zwyc; return { punkty: [z === 0 ? 1 : 0, z === 1 ? 1 : 0], opis: `<strong>${z === 0 ? 'Wygrywasz' : z === 1 ? 'Wygrywa bot' : 'Remis'}</strong><br>${s.powod}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > m.punkty[1] ? true : m.punkty[1] > m.punkty[0] ? false : null, tekst: m.punkty[0] > m.punkty[1] ? 'Wygrana' : m.punkty[1] > m.punkty[0] ? 'Przegrana' : 'Remis' } : null,
  losuj(s, kto, l) {
    const d = kopia(s), q = 1 - kto; if (s.odkryte) return d; const zakryte = d.pole.filter(c => c && c.p === q && !c.odk), pula = tasuj([...d.rece[q], ...zakryte.map(c => c.k)], l);
    zakryte.forEach((c, i) => { c.k = pula[i]; }); d.rece[q] = pula.slice(zakryte.length); return d;
  },
  ocena(s) { let v; if (s.koniec) v = s.zwyc === 0 ? 30 : s.zwyc === 1 ? -30 : 0; else v = (cele(s, 0) - cele(s, 1)) * 3 + (s.pole.filter(c => c && c.p === 0).length + s.rece[0].length - s.pole.filter(c => c && c.p === 1).length - s.rece[1].length); return [v, -v]; },
  szybki(s, L, l) {
    if (L.length === 1 || l() < .2) return L[Math.floor(l() * L.length)];
    const p = s.tura, waga = x => {
      if (x === 'pas') return -5; if (x.k !== undefined) return (CELE.some(c => sasiedzi(x.i).includes(c)) ? 2 : 0) + l() * 3;
      if (x.na !== undefined) return (CELE.includes(x.na) ? 4 : 0) - (CELE.includes(x.z) ? 5 : 0) + l();
      const w = starcie(s.pole[x.z].k, s.pole[x.atak].k); return w * 6 + (CELE.includes(x.atak) ? 2 : 0) + l();
    };
    return L.reduce((a, b) => waga(b) > waga(a) ? b : a);
  },
  horyzont: 60, testM: 12, miesza: () => true,
  tokeny: (s, x) => x.k !== undefined ? ['k' + x.k, 'g' + x.i] : ['g' + x.z, 'g' + (x.na ?? x.atak)],
  opis(s, x) { const f = i => 'ABCD'[i & 3] + ((i >> 2) + 1); if (x === 'pas') return 'pas'; if (x.k !== undefined) return `zakryte posiłki na ${f(x.i)}`; if (x.na !== undefined) return `ruch ${f(x.z)} → ${f(x.na)}`;
     const a = s.pole[x.z].k, b = s.pole[x.atak].k, w = starcie(a, b); return `atak ${f(x.z)} → ${f(x.atak)}: ${karta(a)} na ${karta(b)}, ${w ? `ginie ${karta(w > 0 ? b : a)}` : 'giną oba'}`; }, jawny: (s, x) => x.atak !== undefined,
  etykieta: (s, x) => x === 'pas' ? 'Pas' : x.k !== undefined ? `Posiłki: ${karta(x.k)}` : x.na !== undefined ? 'Ruch' : 'Atak',
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: faza, jednostka: 'przewaga', bezPunktow: true,
  widok(s, ja, U) {
    const b = 1 - ja, gram = U.gram, widac = c => c.p === ja || c.odk || s.odkryte || s.koniec;
    const pole = i => { const c = s.pole[i], cel = CELE.includes(i), tresc = !c ? (cel ? '◎' : '·') : widac(c) ? karta(c.k) + U.moc(c.k) : '?', opis = c && c.odk && c.p === ja ? 'jawny' : '', kl = `pole${cel ? ' celp' : ''}${c ? (c.p === ja ? ' moj' : ' jego') : ''}${s.ost && s.ost.i === i && s.ost.p !== ja ? ' traf' : ''}`;
      return gram ? U.cel('g' + i, `${tresc}${opis ? `<small>${opis}</small>` : ''}`, kl) : `<span class="${kl} tk">${tresc}</span>`; };
    const kolej = ja ? [2, 1, 0] : [0, 1, 2], siatka = `<div class="rozkaz">${kolej.flatMap(r => [0, 1, 2, 3].map(c => pole(r * 4 + c))).join('')}</div>`;
    const reka = `<div class="karty male">${s.rece[ja].map(k => gram ? U.kz(k) : `<span class="karta">${karta(k)}</span>`).join('')}</div>`;
    const zb = p => s.zbite.filter(k => (k >> 4) === KOL[p]).map(karta).join(' ') || '—';
    return { info: [`cele <b>${cele(s, ja)}</b> : ${cele(s, b)}`, `tura ${s.tur + 1}`], gracze: { [b]: { info: `${ile_(s.rece[b].length, 'karta', 'karty', 'kart')} na ręce` } },
      srodek: `${siatka}<div class="opis">straty: ty ${zb(ja)} · bot ${zb(b)}</div>`, reka,
      pytanie: !gram ? '' : faza(s) === 'start' ? `Wystaw oddział ${s.wystawione[ja] + 1} z ${START}: karta i pole w swoim rzędzie.` : 'Posiłki (karta i puste pole u siebie) albo ruch i atak (swój oddział i pole obok).' };
  },
  wyjasnij: () => ['◎ to cele: wygrywa, kto na początku swojej tury stoi na trzech z czterech. ? to zakryty oddział przeciwnika.', 'Tura to jedna rzecz: posiłki, ruch o jedno pole (nie po skosie) albo atak na sąsiada.', 'Starcie: oba odkryte, wyższy zostaje, niższy wypada, równe wypadają oba. As jest najniższy, ale bije W, D i K.', 'Przeciwnik ma te same 13 rang: ty nie wiesz tylko, gdzie która stoi.'],
  karty: s => [...s.rece.flat(), ...s.zbite, ...s.pole.filter(c => c).map(c => c.k)], talia: [...talia_(0), ...talia_(1)],
};
export default G;
