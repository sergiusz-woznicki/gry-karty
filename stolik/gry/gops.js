// GOPS: każdy ma ten sam kolor A-K, licytacja w ciemno o odkrytą nagrodę. Zasady: gry/wybrane/inne-gops.txt.
import { R, K, kolor, karta, karty, usun, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const KOL = [3, 0, 2], NAG = 1, wart = r => r === 14 ? 1 : r, pkt = n => ile_(n, 'punkt', 'punkty', 'punktów');
const G = {
  id: 'gops', nazwa: 'GOPS', krotko: 'Licytacja w ciemno o nagrody: każdy ma te same karty, czyste przechytrzanie', plik: 'wybrane/inne-gops.txt',
  wersja: '2 albo 3 osoby (we troje remis najwyższych: wygrywa najwyższa jedyna); zwykły, z mocami (walet) albo krótki A-7. Bot losuje wśród dobrych ruchów, żeby nie był do przewidzenia.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['3', '3 osoby']] }, { id: 'wariant', nazwa: 'Wariant', lista: [['zwykly', 'zwykły, A-K'], ['moce', 'z mocami: walet odzyskuje kartę'], ['krotki', 'krótki, A-7']] }],
  mecz: o => ({ n: +o.osob }), miesza: s => s.faza === 'licytacja', naraz: s => s.faza === 'licytacja',
  rozdaj(m, los) { const n = m.n, rangi = m.o.wariant === 'krotki' ? [14, 2, 3, 4, 5, 6, 7] : [14, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]; return { n, moce: m.o.wariant === 'moce', rece: KOL.slice(0, n).map(c => rangi.map(r => K(c, r))), nagrody: tasuj(rangi.map(r => K(NAG, r)), los), pula: [], wyb: Array(n).fill(null), zagrane: KOL.slice(0, n).map(() => []), pkt: Array(n).fill(0), ost: null, tura: 0, pauza: 0, koniec: false, faza: 'licytacja', odzysk: null }; },
  ruchy: s => s.faza === 'odzysk' ? s.zagrane[s.tura].slice() : s.rece[s.tura].slice(),
  graj(s, r) {
    const p = s.tura; if (s.faza === 'odzysk') { usun(s.zagrane[p], r); s.rece[p].push(r); s.faza = 'licytacja'; s.tura = 0; return dalej(s); }
    s.wyb[p] = r; if (p < s.n - 1) { s.tura = p + 1; return; }
    const w = s.wyb.map(k => wart(R(k))), naj = Math.max(...w), jedyne = w.filter(x => w.filter(y => y === x).length === 1), zw = s.n === 2 ? (w[0] === w[1] ? -1 : w.indexOf(naj)) : jedyne.length ? w.indexOf(Math.max(...jedyne)) : -1;
    s.wyb.forEach((k, q) => { usun(s.rece[q], k); s.zagrane[q].push(k); }); const nag = s.nagrody.shift(); s.pula.push(nag); s.ost = { wyb: s.wyb.slice(), zw, pula: s.pula.slice() }; s.wyb.fill(null); s.pauza++;
    if (zw >= 0) { s.pkt[zw] += s.pula.reduce((a, k) => a + (s.moce && R(k) === 11 ? 0 : wart(R(k))), 0); const walet = s.moce && s.pula.some(k => R(k) === 11); s.pula = []; if (walet && s.zagrane[zw].length) { s.faza = 'odzysk'; s.tura = zw; return; } }
    s.tura = 0; dalej(s);
  },
  wynik(s) { const naj = Math.max(...s.pkt), N = G.nazwy(s); return { punkty: s.pkt.slice(), opis: `<strong>${s.pkt[0] === naj ? (s.pkt.filter(x => x === naj).length > 1 ? 'Remis' : 'Wygrana') : 'Przegrana'}</strong><br>${N.map((x, i) => `${x} ${s.pkt[i]}`).join(', ')}` }; }, nazwy: m => m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Bot'],
  koniecMeczu: m => { if (!m.nr) return null; const p = m.punkty, naj = Math.max(...p), ja = p[0] === naj, remis = ja && p.filter(x => x === naj).length > 1; return { wygrana: remis ? null : ja, tekst: `${remis ? 'Remis' : ja ? 'Wygrałeś' : 'Przegrałeś'} ${p.join(' : ')}` }; },
  losuj(s, kto, los) { const d = kopia(s); if (d.nagrody.length > 2) d.nagrody = [d.nagrody[0], ...tasuj(d.nagrody.slice(1), los)]; d.wyb.forEach((k, p) => { if (k !== null && p !== kto) { d.tura = p; d.wyb[p] = G.szybki(d, d.rece[p], los); } }); d.tura = s.tura; return d; }, // ręce są jawne, cudzy wybór w tej kolejce nie: zgaduje go jak w szybkiej grze
  szybki(s, L, los) { if (s.faza === 'odzysk') return L.reduce((a, b) => R(b) > R(a) ? b : a); const n = wart(R(s.nagrody[0])) + s.pula.reduce((a, k) => a + wart(R(k)), 0), c = L.map(R).sort((a, b) => a - b), cel = Math.min(14, n + (los() < .5 ? 1 : 0) + Math.floor(los() * 3) - 1), x = c.find(r => r >= cel) ?? c[0]; return los() < .2 ? L[Math.floor(los() * L.length)] : L.find(k => R(k) === x); },
  etap: s => s.faza, bezDziennika: true, jednostka: 'punkty', jawna: true, testM: 1000, bezPunktow: true,
  wyjasnij: s => ['Wszyscy kładą kartę naraz; najwyższa bierze nagrodę (karo). As = 1 (najniższy), W 11, D 12, K 13.', s.n > 2 ? 'We troje: gdy dwie najwyższe są równe, obie przepadają i bierze najwyższa jedyna, choćby as. Remis wszystkich: nagroda przechodzi dalej.' : 'Remis: nagroda przechodzi do następnej.', ...(s.moce ? ['Walet: nagroda bez wartości, za to kto ją bierze, odzyskuje jedną swoją zagraną kartę (klikasz ją w ręce).'] : [])],
  opis: (s, r) => s.faza === 'odzysk' ? `walet, wraca ${karta(r)}` : '',
  zdarzenia(s, r, przed) { const o = s.ost, N = G.nazwy(s); return !o || o === przed ? [] : [`${o.wyb.map((k, p) => `${N[p]} ${karta(k)}${R(k) === 14 ? ' (= 1)' : ''}`).join(', ')}; ${o.zw < 0 ? 'remis, nagroda przechodzi dalej' : `${karty(o.pula)} bierze ${N[o.zw]}${remisNaj(o) ? `: ${remisNaj(o)} remisują, wygrywa najwyższa jedyna` : ''}`}`]; },
  widok(s, ja, U) {
    const g = {}; for (let p = 0; p < s.n; p++) g[p] = { info: `<b>${pkt(s.pkt[p])}</b>${p !== ja ? `<br>zostały: ${karty(s.rece[p].slice().sort((a, b) => wart(R(a)) - wart(R(b))))}` : ''}${s.faza === 'licytacja' && p !== ja && s.wyb[p] !== null ? '<br>już wybrał' : ''}` };
    const nag = s.nagrody[0], pula = s.pula.length ? ` + w puli ${karty(s.pula)}` : '';
    return { info: [`nagród zostało ${s.nagrody.length}`], gracze: g, srodek: (s.koniec ? '' : `<div class="wynik">nagroda <span class="duza">${karta(nag)}</span>${pula}</div>`),
      reka: `<div class="karty">${(s.faza === 'odzysk' && s.tura === ja ? s.zagrane[ja] : s.rece[ja]).slice().sort((a, b) => wart(R(a)) - wart(R(b))).map(k => U.k(k)).join('')}</div>`, pytanie: s.faza === 'odzysk' ? 'Walet: którą zagraną kartę odzyskujesz?' : s.koniec ? '' : `Którą kartą licytujesz? ${s.n > 2 ? 'Rywale wybierają' : 'Bot wybiera'} w ciemno.` };
  },
};
// we troje: wartości, które się powtórzyły i były wyższe od wygrywającej (np. „8 i 8”)
const remisNaj = o => { const w = o.wyb.map(k => wart(R(k))), z = w[o.zw], d = [...new Set(w.filter(x => x > z && w.filter(y => y === x).length > 1))]; return d.length ? d.map(x => w.filter(y => y === x).map(String).join(' i ')).join(', ') : ''; };
function dalej(s) { if (!s.nagrody.length) s.koniec = true; }
export default G;
