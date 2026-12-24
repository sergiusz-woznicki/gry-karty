// Delfy (Martin D. Kruskal, 1962): komputer jest wyrocznią z tajną regułą, gracze zgadują przy każdej karcie z talii, czy pasuje. Zasady: gry/wybrane/inne-delfy.txt, symulator sim/regula.mjs.
import { talia, karta, wynikPartii, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { BOTY, POZIOMY, dopisz, historia, liniaHTML, losujRegule, opisReguly, pasuje, rodzaje, szansa, wnioski } from '../wspolne/regula.js';
const CEL = { pol: 17, cala: 36 }, zet = n => ile_(n, 'żeton', 'żetony', 'żetonów'); // cel solo: tyle średnio zbiera średni bot (sim/regula.mjs)
const G = {
  id: 'delfy', nazwa: 'Delfy', krotko: 'Wyrocznia zna tajną regułę: zgaduj, czy następna karta pasuje, aż regułę odkryjesz (w stronę Eleusis)', plik: 'wybrane/inne-delfy.txt',
  wersja: 'wyrocznią jest zawsze komputer: losuje regułę ze 171 (od łatwych po trudne) i pokazuje ją na końcu. Solo albo z 1-2 botami, które widzą to samo co ty i też muszą regułę odgadnąć. Pomyłka kosztuje 1 żeton.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['1', 'solo'], ['2', 'ty i bot'], ['3', 'ty i 2 boty']] }, { id: 'poz', nazwa: 'Reguły', lista: POZIOMY }, { id: 'talia', nazwa: 'Długość', lista: [['pol', 'pół talii (25 kart do zgadnięcia)'], ['cala', 'cała talia (51 kart)']] }, { id: 'bot', nazwa: 'Boty', lista: BOTY }],
  mecz: o => ({ n: +o.osob }), naraz: () => true, bezPauzy: true, bezOcen: true, bezDziennika: true,
  rozdaj(m, l) { const t = tasuj(talia(), l), reszta = m.o.talia === 'pol' ? t.splice(0, 26) : [], s = { n: m.n, poz: m.o.poz, bot: m.o.bot, dl: m.o.talia, reg: losujRegule(m.o.poz, true, l), talia: t, reszta, linia: [{ k: t.pop(), zle: [] }], k: null, zet: Array(m.n).fill(0), traf: Array(m.n).fill(0), wyb: [], ost: null, zb: [0, 1, 2].map(() => Math.floor(l() * 1e6)), tura: 0, pauza: 0, koniec: false }; s.k = t.pop(); return s; },
  ruchy: s => s.koniec ? [] : ['tak', 'nie'],
  graj(s, r) {
    s.wyb.push(r); if (s.wyb.length < s.n) { s.tura++; return; }
    const na = s.linia.at(-1).k, ok = pasuje(s.reg, na, s.k), zm = s.wyb.map((x, p) => { const d = (x === 'tak') === ok, z = s.zet[p]; s.zet[p] = d ? z + 1 : Math.max(0, z - 1); s.traf[p] += d; return s.zet[p] - z; });
    s.ost = { k: s.k, ok, wyb: s.wyb, zm }; dopisz(s.linia, s.k, ok); s.wyb = []; s.tura = 0; s.pauza++; if (s.talia.length) s.k = s.talia.pop(); else { s.k = null; s.koniec = true; }
  },
  zdarzenia(s, r, przed) { if (!s.ost || s.ost === przed) return null; const { k, ok, wyb, zm } = s.ost, kto = s.n === 1 ? ['Ty'] : s.n === 2 ? ['Ty', 'Bot'] : ['Ty', 'Lewy', 'Prawy']; return [`<b>${karta(k)} ${ok ? 'pasuje' : 'nie pasuje'}</b>`, ...wyb.map((x, p) => `${kto[p]}: „${x}” ${zm[p] > 0 ? '+1' : zm[p] < 0 ? '−1' : 'źle, 0'}`)]; },
  wynik(s) { const ile = s.dl === 'pol' ? 25 : 51; return { punkty: s.zet.slice(), opis: `Reguła: <strong>${opisReguly(s.reg)}</strong><br>${s.traf.map((x, p) => `${s.n === 1 ? 'Trafione' : (s.n === 2 ? ['Ty', 'Bot'] : ['Ty', 'Lewy', 'Prawy'])[p]}: ${x} z ${ile}`).join(', ')}` }; },
  koniecMeczu(m) { if (!m.nr) return null; if (m.n > 1) return wynikPartii(m); const c = CEL[m.o.talia], x = m.punkty[0]; return { wygrana: x >= c, tekst: `${x >= c ? 'Wygrana' : 'Przegrana'}: ${zet(x)}, cel ${c}` }; }, bezPunktow: true,
  losuj(s, kto, l) { const d = kopia(s); if (s.koniec) return d; const t = tasuj([...d.talia, ...d.reszta], l); d.talia = t.splice(0, d.talia.length); d.reszta = t; d.reg = losujRegule(s.poz, true, l, historia(s.linia)); return d; },
  // bot i podpowiedź: wnioskowanie z wyłożonych kart (jak człowiek), tajnej reguły nie czytają
  bezSlabszego: true, // ma własny wybór siły bota
  rada(s, l) { const p = s.tura, x = szansa(wnioski(historia(s.linia), { poz: s.poz, stale: true, sila: p ? s.bot : 'mocny', ziarno: s.zb[p] }), s.linia.at(-1).k, s.k); return (Math.abs(x - .5) < 1e-9 ? l() < .5 : x > .5) ? 'tak' : 'nie'; },
  etykieta: (s, r) => `${s.k ? karta(s.k) + ' ' : ''}${r === 'tak' ? 'pasuje' : 'nie pasuje'}`, opis: () => '', etap: () => 'gra', tytul: () => 'tajna reguła', jednostka: 'żetony', testM: 16,
  karty: s => [...s.talia, ...s.reszta, ...(s.k ? [s.k] : []), ...s.linia.flatMap(x => [x.k, ...x.zle])], talia: talia(),
  wyjasnij: s => ['Wyrocznia ma tajną regułę: czy karta pasuje, zależy od niej samej albo od niej i ostatniej karty w rzędzie (ta w grubej ramce).', 'W rzędzie stoją karty, które pasowały. Pod każdą te, które na nią nie pasowały.', 'Przed odkryciem odpowiedzi każdy mówi „pasuje” albo „nie pasuje”. Trafienie: +1 żeton, pomyłka: −1 (nie poniżej zera).', 'As to 1, walet 11, dama 12, król 13. Niskie: A-7, wysokie: 8-K. Czerwone: ♦♥, czarne: ♣♠.', `Reguły na tym poziomie bywają takie: ${rodzaje(s.poz, true).join('; ')}. Na każdą kartę pasuje co najmniej 10 kart z talii.`],
  widok(s, ja) {
    const gr = {}; for (let p = 0; p < s.n; p++) gr[p] = { info: zet(s.zet[p]) };
    return { info: s.koniec ? [] : [`zostało ${ile_(s.talia.length + 1, 'karta', 'karty', 'kart')}`, ...(s.n === 1 ? [`cel ${CEL[s.dl]}`] : [])], gracze: gr, srodek: liniaHTML(s.linia), reka: s.k ? `<div class="pyt">${karta(s.k)}</div>` : '', pytanie: s.koniec || s.tura !== ja ? '' : `Czy ${karta(s.k)} pasuje na ${karta(s.linia.at(-1).k)}?` };
  },
};
export default G;
