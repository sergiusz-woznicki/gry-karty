// Oh Hell: dokładna zapowiedź lew, rozdający ma hak. Zasady: gry/wybrane/tt-oh-hell.txt.
import { S, R, BA, talia, karta, kolor, lew as lewT, kart, wynikPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js'; import { NAZWY } from '../wspolne/stol.js';
const CIAG = { '10': [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], '7': [7, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 7], '5': [1, 2, 3, 4, 5] };
const G = {
  id: 'ohhell', nazwa: 'Oh Hell', krotko: 'Zapowiadasz, ile dokładnie lew weźmiesz; suma nigdy się nie zgadza', plik: 'wybrane/tt-oh-hell.txt', wersja: '3-5 osób, zapowiedzi jawne, rozdający ma hak. Trafione 10 + lewy, pudło 0. Krótka partia 1-5: bez haka.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [[4, '4 osoby'], [3, '3 osoby'], [5, '5 osób']] }, { id: 'ciag', nazwa: 'Kart w rozdaniach', lista: [['10', 'od 10 do 1'], ['7', '7 ... 1 ... 7'], ['5', 'od 1 do 5, krótko i bez haka']] }],
  mecz: (o, l) => ({ n: o.osob, start: Math.floor(l() * o.osob) }), tytul: (m, s) => `Rozdanie ${s.koniec ? m.nr : m.nr + 1} z ${CIAG[m.o.ciag].length}`,
  rozdaj(m, los) { const n = m.n, ile = CIAG[m.o.ciag][m.nr], t = tasuj(talia(), los), rece = Array.from({ length: n }, () => t.splice(0, ile)), pelne = !t.length, od = (m.start + m.nr + 1) % n; return Object.assign(nowaGraLewowa(rece, pelne ? BA : S(t[0]), od), { faza: 'zapowiedz', ile, reszta: t, zap: Array(n).fill(null), od, hak: m.o.ciag !== '5', rozdane: rece.map(r => r.slice()) }); },
  ruchy(s) { if (s.faza !== 'zapowiedz') return doKoloru(G, s); const L = []; const ost = s.zap.filter(x => x === null).length === 1, sum = s.zap.reduce((a, x) => a + (x || 0), 0); for (let i = 0; i <= s.ile; i++) if (!(s.hak && ost && sum + i === s.ile)) L.push(String(i)); return L; },
  graj(s, r) { if (s.faza === 'zapowiedz') { s.zap[s.tura] = +r; s.tura = (s.tura + 1) % s.zap.length; if (s.zap[s.tura] !== null) s.faza = 'gra'; return; } if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true; },
  wynik(s) { const punkty = s.lewy.map((l, p) => l === s.zap[p] ? 10 + l : 0); return { punkty, opis: `<strong>${punkty[0] ? 'Trafione' : 'Pudło'}</strong><br>${s.lewy.map((l, p) => `${NAZWY[s.lewy.length][p]} ${l}/${s.zap[p]}${punkty[p] ? ' ✓' : ''}`).join(', ')}` }; },
  koniecMeczu: m => m.nr < CIAG[m.o.ciag].length ? null : wynikPartii(m),
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { dodatkowe: s.reszta.length > 1 ? [{ karty: s.reszta.slice(1), daj: (d, t) => { d.reszta = [s.reszta[0], ...t]; } }] : [] }),
  szybki(s, L, los) { if (s.faza !== 'zapowiedz') return szybkaKarta(G, s, L, los, { chce: s.lewy[s.tura] < s.zap[s.tura] }); const n = s.zap.length, e = s.rece[s.tura].reduce((a, k) => a + (S(k) === s.atu ? .35 + (R(k) - 2) / 20 : R(k) === 14 ? .75 : R(k) === 13 ? .5 : R(k) === 12 ? .25 : .04), 0) * (n === 3 ? 1.15 : n === 5 ? .9 : 1), c = Math.round(e + (los() - .5)); return L.reduce((a, b) => Math.abs(b - c) < Math.abs(a - c) ? b : a); },
  kolumny: s => s.faza === 'zapowiedz' ? Math.min(6, s.ile + 1) : 0, etap: s => s.faza, bezDziennika: true,
  widok(s, ja, U) {
    const z = s.faza === 'zapowiedz', n = s.zap.length, sum = s.zap.reduce((a, x) => a + (x || 0), 0), g = {}; for (let p = 0; p < n; p++) g[p] = { info: s.zap[p] === null ? '' : z ? `zapowiada <b>${s.zap[p]}</b>` : `<b>${s.lewy[p]}</b> z ${s.zap[p]}`, karty: s.koniec && p !== ja ? U.tekst(s.rozdane[p]) : '' };
    return { info: [`atu ${s.reszta.length ? karta(s.reszta[0]) : kolor(BA)}`, kart(s.ile), z ? '' : `zapowiedzi razem ${sum} na ${s.ile}`].filter(Boolean), gracze: g, srodek: z ? `<div class="wynik">Zapowiedzi razem: <b>${sum}</b>, lew jest ${s.ile}.${s.hak ? `<br>Ostatni (${s.od === ja ? 'po prawej od ciebie' : (s.od + n - 1) % n === ja ? 'ty' : 'rozdający'}) nie może wyrównać sumy.` : ''}</div>` : srodekLewy(s, U, n, ja), reka: s.koniec ? U.tekst(s.rozdane[ja]) : U.reka(s.rece[ja]), pytanie: z ? 'Ile dokładnie lew weźmiesz?' : '' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.reszta], talia: talia(),
};
export default G;
