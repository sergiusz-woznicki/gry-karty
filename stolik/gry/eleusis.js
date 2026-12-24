// Eleusis (Robert Abbott, 1956/1959): tajna reguła dokładania; kto ją pierwszy zrozumie, pozbędzie się kart. Zasady: gry/wybrane/inne-eleusis.txt, symulator sim/regula.mjs.
import { talia, karta, usun, wynikPartii, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { BOTY, POZIOMY, dopisz, historia, liniaHTML, losujRegule, opisReguly, pasuje, rodzaje, wnioski, wybierzKarte } from '../wspolne/regula.js';
const top = s => s.linia.at(-1), om = n => ile_(n, 'omyłka', 'omyłki', 'omyłek'), N = n => n === 2 ? ['Ty', 'Bot'] : ['Ty', 'Lewy', 'Prawy'];
const doGry = (s, p) => s.faza === 'reka' ? s.rece[p] : s.om[p].filter(k => !top(s).zle.includes(k)); // ta sama karta drugi raz na tę samą: bez sensu
function nastepny(s, o) {
  if (s.faza === 'reka' && s.rece.every(x => !x.length)) { s.faza = 'omylki'; o.faza = true; s.po1 = s.om.map(x => x.length); }
  if (s.faza === 'omylki') { if (s.om.some(x => !x.length)) { s.koniec = true; return; } if (!s.om.flat().some(k => pasuje(s.reg, top(s).k, k))) { s.koniec = true; s.blokada = true; return; } }
  for (let i = 0; i < s.n; i++) { s.tura = (s.tura + 1) % s.n; if (doGry(s, s.tura).length) return; o.pas.push(s.tura); }
}
export function punkty(s) { const n = s.om.map(x => x.length), min = Math.min(...n), suma = n.reduce((a, b) => a + b, 0); return n.map(x => x === min ? suma - 2 * min + (min ? 0 : 6) : 0); }
const G = {
  id: 'eleusis', nazwa: 'Eleusis', krotko: 'Tajna reguła dokładania: próbuj kartami z ręki, zrozum ją przed innymi i pozbądź się kart', plik: 'wybrane/inne-eleusis.txt',
  wersja: 'pierwotna (1959), rozdającym jest zawsze komputer: losuje regułę ze 144 (od łatwych po trudne), ocenia karty i pokazuje ją na końcu. Ty i 1-2 boty, które znają tylko swoje karty i też muszą regułę odgadnąć. Partia: tyle rozdań, ilu graczy.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', 'ty i bot'], ['3', 'ty i 2 boty']] }, { id: 'poz', nazwa: 'Reguły', lista: POZIOMY }, { id: 'reka', nazwa: 'Na ręku', lista: [['17', '17 kart'], ['12', '12 kart (krócej)']] }, { id: 'bot', nazwa: 'Boty', lista: BOTY }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }),
  rozdaj(m, l) { const t = tasuj(talia(), l), n = m.n, r = +m.o.reka; return { n, poz: m.o.poz, bot: m.o.bot, reg: losujRegule(m.o.poz, false, l), rece: Array.from({ length: n }, () => t.splice(0, r)), om: Array.from({ length: n }, () => []), linia: [{ k: t.pop(), zle: [] }], reszta: t, faza: 'reka', po1: null, blokada: false, ost: null, zb: [0, 1, 2].map(() => Math.floor(l() * 1e6)), tura: (m.start + m.nr) % n, pauza: 0, koniec: false }; },
  ruchy: s => s.koniec ? [] : doGry(s, s.tura).slice(),
  graj(s, k) { const p = s.tura, reka = s.faza === 'reka', ok = pasuje(s.reg, top(s).k, k), o = { p, k, ok, pas: [], faza: false }; if (reka) { usun(s.rece[p], k); if (!ok) s.om[p].push(k); } else if (ok) usun(s.om[p], k); dopisz(s.linia, k, ok); s.ost = o; nastepny(s, o); },
  opis(s, k) { const ok = pasuje(s.reg, top(s).k, k); return `${karta(k)} ${ok ? 'pasuje' : 'nie pasuje'}`; },
  zdarzenia(s, r, przed) { const o = s.ost, w = []; if (!o || o === przed) return null; if (o.faza && !s.koniec) w.push('<b>ręce puste, teraz dokładacie omyłki</b>'); for (const p of o.pas) w.push(`${N(s.n)[p]}: pas, każda omyłka już tu nie pasowała`); return w; },
  wynik(s) { return { punkty: punkty(s), opis: `Reguła: <strong>${opisReguly(s.reg)}</strong><br>${s.blokada ? 'Żadna omyłka już nie pasuje. ' : ''}Zostało: ${s.om.map((x, p) => `${N(s.n)[p]} ${x.length}`).join(', ')}` }; },
  koniecMeczu: m => m.nr >= m.n ? wynikPartii(m) : null,
  losuj(s, kto, l) { const d = kopia(s); if (s.koniec) return d; const t = tasuj([...d.reszta, ...d.rece.flatMap((x, p) => p === kto ? [] : x)], l); d.rece = d.rece.map((x, p) => p === kto ? x : t.splice(0, x.length)); d.reszta = t; d.reg = losujRegule(s.poz, false, l, historia(s.linia)); return d; },
  // bot i podpowiedź: wnioskowanie z wyłożonych kart, tajnej reguły nie czytają
  bezSlabszego: true, // ma własny wybór siły bota
  rada(s) { const p = s.tura, t = doGry(s, p); return wybierzKarte(wnioski(historia(s.linia), { poz: s.poz, stale: false, sila: p ? s.bot : 'mocny', ziarno: s.zb[p] }), t, top(s).k); },
  jawny: () => true, bezOcen: true, bezDziennika: true, etap: s => s.faza, jednostka: 'punkty', testM: 16, potwierdz: (s, k) => `Połóż ${karta(k).replace(/<[^>]*>/g, '')}`,
  karty: s => [...s.reszta, ...s.rece.flat(), ...s.om.flat(), ...s.linia.map(x => x.k)], talia: talia(),
  wyjasnij: s => ['Rozdający (komputer) ma tajną regułę: jaka karta pasuje na ostatnią w rzędzie (ta w grubej ramce).', 'W rzędzie stoją karty, które pasowały. Pod każdą te, które na nią nie pasowały (mała kopia: sama karta wróciła do gracza jako omyłka).', 'Najpierw każdy po kolei zagrywa wszystkie karty z ręki. Ta, która pasuje, zostaje w rzędzie. Ta, która nie pasuje, leży przed graczem jako omyłka.', 'Potem tak samo dokładacie omyłki. Kto pozbędzie się wszystkich, dostaje 6 punktów i po punkcie za każdą omyłkę pozostałych.', 'Gdy żadna omyłka już nie pasuje, punkty dostaje ten, kto ma ich najmniej: omyłki innych minus własne.', 'As to 1, walet 11, dama 12, król 13. Niskie: A-7, wysokie: 8-K. Czerwone: ♦♥, czarne: ♣♠.', `Reguły na tym poziomie bywają takie: ${rodzaje(s.poz, false).join('; ')}. Na każdą kartę pasuje co najmniej 10 kart z talii.`],
  widok(s, ja, U) {
    const gr = {}; for (let q = 0; q < s.n; q++) if (q !== ja) gr[q] = { info: `${s.faza === 'reka' ? `kart ${s.rece[q].length}, ` : ''}${om(s.om[q].length)}`, karty: s.om[q].length ? `<div class="omy">${s.om[q].map(k => karta(k)).join(' ')}</div>` : '' }; gr[ja] = { info: om(s.om[ja].length) };
    const moje = s.faza === 'reka' && !s.koniec;
    return { info: [s.faza === 'reka' ? 'karty z ręki' : 'omyłki'], gracze: gr, srodek: liniaHTML(s.linia), reka: (moje ? U.reka(s.rece[ja]) : '') + (s.om[ja].length ? moje || s.koniec ? `<div class="omy">omyłki: ${s.om[ja].map(k => karta(k)).join(' ')}</div>` : U.rzad(s.om[ja]) : ''),
      pytanie: s.koniec || s.tura !== ja ? '' : `${moje ? 'Karta z ręki' : 'Omyłka'} na ${karta(top(s).k)}: która pasuje?` };
  },
};
export default G;
