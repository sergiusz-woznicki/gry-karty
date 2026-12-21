// 358: normy lew 8, 5 i 3, nadwyżka daje wymianę kart w następnym rozdaniu. Zasady: gry/wybrane/tt-358.txt.
import { S, R, talia, karta, kolor, karty, lew as lewT, ile, usun, maxPo, wynikPartii, PH, wyrownanie } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, dowiedz } from '../wspolne/lewy.js';
const N3 = ['Ty', 'Lewy', 'Prawy'];
function zapomnij(s, p, k) { for (const w of s.wie) { const i = w.findIndex(x => x.p === p && x.k === k); if (i >= 0) w.splice(i, 1); } }
function przekaz(s, z, dla, k) { usun(s.rece[z], k); zapomnij(s, z, k); s.rece[dla].push(k); dowiedz(s, z, dla, k); }
function dalejWymiana(s) { if (s.wym.length) { s.tura = s.wym[0][0]; s.faza = 'wymiana'; } else { s.faza = 'talon'; s.tura = s.rozd; s.rece[s.rozd].push(...s.talon); s.talon = []; } }
const G = {
  id: 'trzy58', nazwa: '3-5-8', krotko: 'Trzy osoby: każdy ma inną normę lew, zwycięzca wyciąga potem dobre karty od przegranego', plik: 'wybrane/tt-358.txt', wersja: '9 rozdań, z wymianą albo bez.',
  opcje: [{ id: 'wym', nazwa: 'Wymiana', lista: [['tak', 'z wymianą'], ['nie', 'bez wymiany']] }, { id: 'wyr', nazwa: 'Wyrównanie PH', lista: [['nie', 'bez'], ['tak', 'kto ma mniej PH od najsilniejszego, dopisuje 1 lewę za każde pełne 4 PH różnicy (najlepiej bez wymiany)']] }], jednostka: 'lewy',
  mecz: (o, l) => ({ n: 3, start: Math.floor(l() * 3), poprz: null }),
  rozdaj(m, los) {
    const t = tasuj(talia(), los), rece = [0, 1, 2].map(() => t.splice(0, 16)), rozd = (m.start + m.nr) % 3, s = Object.assign(nowaGraLewowa(rece, null, rozd), { rozd, norma: [0, 1, 2].map(p => [8, 5, 3][(p - rozd + 3) % 3]), talon: t, ph: rece.map(PH), wyrOpc: m.o.wyr === 'tak', odl: [], wie: [[], [], []], wym: [], hist: [], oddaj: null, faza: 'talon' });
    if (m.o.wym === 'tak' && m.poprz) { const plus = [0, 1, 2].filter(p => m.poprz[p] > 0).sort((a, b) => m.poprz[b] - m.poprz[a]), minus = [0, 1, 2].filter(p => m.poprz[p] < 0).sort((a, b) => m.poprz[a] - m.poprz[b]), dl = minus.flatMap(p => Array(-m.poprz[p]).fill(p)); for (const p of plus) for (let i = 0; i < m.poprz[p]; i++) s.wym.push([p, dl.shift()]); }
    dalejWymiana(s); return s;
  },
  ruchy(s) { const r = s.rece[s.tura]; if (s.faza === 'wymiana') return s.oddaj ? r.filter(k => k !== s.oddaj.k) : r.slice(); if (s.faza === 'talon') return r.slice(); if (s.faza === 'atu') return ['C', 'D', 'H', 'S']; return doKoloru(G, s); },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'wymiana') {
      const [w, q] = s.wym[0]; if (s.oddaj) { const k0 = s.oddaj.k; przekaz(s, q, w, r); s.hist.push({ w, q, k: k0, za: r }); s.oddaj = null; s.wym.shift(); return dalejWymiana(s); }
      const te = s.rece[q].filter(k => S(k) === S(r)); przekaz(s, w, q, r); if (te.length) { const za = maxPo(te, R); przekaz(s, q, w, za); s.hist.push({ w, q, k: r, za }); s.wym.shift(); return dalejWymiana(s); } s.oddaj = { k: r }; s.tura = q; return;
    }
    if (s.faza === 'talon') { usun(s.rece[p], r); zapomnij(s, p, r); s.odl.push(r); if (s.odl.length === 4) s.faza = 'atu'; return; }
    if (s.faza === 'atu') { s.atu = 'CDHS'.indexOf(r); s.faza = 'gra'; s.tura = (p + 1) % 3; return; }
    if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  wynik(s) { const w = s.wyrOpc ? wyrownanie(s.ph, d => Math.floor(d / 4)) : [0, 0, 0], punkty = s.lewy.map((l, p) => l - s.norma[p] + w[p]); return { punkty, opis: `<strong>${punkty[0] > 0 ? '+' : ''}${punkty[0]}</strong><br>${N3.map((x, p) => `${x} ${s.lewy[p]} z ${s.norma[p]}`).join(', ')}${s.wyrOpc ? `<br>PH z rozdania: ${N3.map((x, p) => `${x} ${s.ph[p]}${w[p] ? ` (+${w[p]})` : ''}`).join(', ')}` : ''}` }; },
  zamknij(m, s) { m.poprz = s.lewy.map((l, p) => l - s.norma[p]); }, /* wymiana wg lew ponad normę, bez wyrównania */ koniecMeczu: m => m.nr < 9 ? null : wynikPartii(m),
  // odłożone karty zna tylko rozdający; gdy odłożył kartę, o której ktoś wiedział, że ją miał, tamten dowiaduje się dopiero z gry: dlatego wiedza znika bez śladu
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { dodatkowe: [...(s.talon.length ? [{ karty: s.talon, daj: (d, t) => { d.talon = t; } }] : []), ...(s.odl.length && kto !== s.rozd ? [{ karty: s.odl, daj: (d, t) => { d.odl = t; } }] : [])] }),
  szybki(s, L, los) {
    const r = s.rece[s.tura], dl = c => ile(r, k => S(k) === c), naj = [0, 1, 2, 3].reduce((a, b) => dl(b) * 10 + r.filter(k => S(k) === b).reduce((x, k) => x + R(k), 0) > dl(a) * 10 + r.filter(k => S(k) === a).reduce((x, k) => x + R(k), 0) ? b : a);
    if (s.faza === 'atu') return 'CDHS'[naj]; if (s.faza === 'talon' || s.faza === 'wymiana') return L.reduce((a, b) => { const v = k => R(k) + dl(S(k)) + (S(k) === naj ? 30 : 0) + los() * 4; return v(b) < v(a) ? b : a; }); return szybkaKarta(G, s, L, los);
  },
  wyjasnij: s => s && s.wyrOpc ? ['Wyrównanie: PH z rozdania (A 4, K 3, D 2, W 1; 16 kart, bez talonu i przed wymianą). Kto ma mniej od najsilniejszego, dopisuje po rozdaniu 1 lewę za każde pełne 4 PH różnicy.'] : [],
  etykieta: (s, r) => kolor('CDHS'.indexOf(r)), etap: s => s.faza,
  opis: (s, r) => s.faza === 'atu' ? `atu ${kolor('CDHS'.indexOf(r))}` : null,
  widok(s, ja, U) {
    const g = {}; for (const p of [0, 1, 2]) g[p] = { rola: p === s.rozd ? 'rozdaje' : '', info: `norma ${s.norma[p]}${s.atu === null ? '' : `, ${lewT(s.lewy[p])}`}${p !== ja && s.wie[ja].some(x => x.p === p) ? `<br>wiadomo, że ma: ${karty(s.wie[ja].filter(x => x.p === p).map(x => x.k))}` : ''}` };
    const h = s.hist.filter(x => x.w === ja || x.q === ja).map(x => x.w === ja ? `oddałeś ${karta(x.k)}, dostałeś ${karta(x.za)}` : `dostałeś ${karta(x.k)}, oddałeś ${karta(x.za)}`).join('<br>'), w = s.wym[0];
    return { info: s.atu === null ? [] : [`atu <b>${kolor(s.atu)}</b>`], gracze: g, srodek: s.faza === 'gra' ? srodekLewy(s, U, 3, ja) : `<div class="wynik">${s.faza === 'wymiana' ? (s.oddaj ? `Dostałeś ${karta(s.oddaj.k)}. Innych w tym kolorze nie masz: oddaj dowolną kartę.` : `Wymiana z graczem ${w[1] === ja ? 'ty' : N3[w[1]]}: dajesz kartę, a wraca jego najwyższa w tym kolorze.`) : s.faza === 'talon' ? `Wziąłeś talon. Odłóż jeszcze ${4 - s.odl.length}.` : 'Wybierz atu.'}${h ? `<br>${h}` : ''}</div>`, reka: U.reka(s.rece[ja]), pytanie: s.faza === 'gra' ? '' : s.faza === 'atu' ? 'Jakie atu?' : 'Wybierz kartę.' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.talon, ...s.odl], talia: talia(),
};
export default G;
