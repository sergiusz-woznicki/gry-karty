// Cross Purposes: jeden wybiera atu, drugi najstarszą rangę. Zasady: gry/wybrane/tt-cross-purposes.txt.
import { S, R, talia, kolor, karty, lew as lewT, ile, ranga, wynikPartii, koniecPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js';
const T52 = talia(), MI = ['dwójki', 'trójki', 'czwórki', 'piątki', 'szóstki', 'siódemki', 'ósemki', 'dziewiątki', 'dziesiątki', 'walety', 'damy', 'króle', 'asy'], mian = r => MI[r - 2];
export const sila = (top, r) => 13 - ((top - r + 13) % 13); // najstarsza ranga 13, pod nią w dół i w koło
const rzecz = r => r.length === 1 ? 'atu' : 'ranga', opisz = r => r.length === 1 ? `atu ${kolor('CDHS'.indexOf(r))}` : `najstarsze ${mian(+r.slice(1))}`;
function ustaw(s, a, b) { for (const x of [a, b]) if (rzecz(x) === 'atu') s.atu = 'CDHS'.indexOf(x); else s.top = +x.slice(1); }
const RZECZY = { atu: ['C', 'D', 'H', 'S'], ranga: Array.from({ length: 13 }, (_, i) => 'r' + (i + 2)) };
function graj2(s) { s.faza = 'gra'; s.tura = s.wychodzi; }
const G = {
  id: 'cross', nazwa: 'Cross Purposes', krotko: 'Jeden wybiera atu, drugi rangę, która staje się najstarsza', plik: 'wybrane/tt-cross-purposes.txt',
  wersja: '2 osoby (dwie fazy po 13 lew; iloczyn do 100 albo suma lew do 3 wygranych rozdań) albo 4 osoby (pary z licytacji, iloczyn, 4 rozdania; po dwóch kolejkach propozycji wolno już tylko się zgodzić).',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['4', '4 osoby, pary z licytacji']] }, { id: 'wynik', nazwa: 'Wynik (2 osoby)', lista: [['iloczyn', 'iloczyn, do 100'], ['suma', 'suma lew, do 3 wygranych rozdań']] }],
  mecz: (o, l) => { const n = +o.osob; return { n, start: Math.floor(l() * n), wygrane: [0, 0] }; }, nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Górny', 'Prawy'] : ['Ty', 'Bot'],
  silaKarty: (s, k) => s.top ? sila(s.top, R(k)) : R(k),
  rozdaj(m, los) {
    const n = m.n, t = tasuj(T52.slice(), los), rozd = (m.start + m.nr) % n, s = nowaGraLewowa(Array.from({ length: n }, () => t.splice(0, 13)), null, (rozd + 1) % n);
    Object.assign(s, { n, rozd, druga: t, atu: null, top: null, faza: 'wybor', etapGry: 1, etap4: 0, prop: [], para: null, rzecz1: null, lewy1: null, wychodzi: (rozd + 1) % n, wyn: m.o.wynik, zagrane: s.rece.map(() => []) }); return s;
  },
  ruchy(s) {
    if (s.faza === 'gra') return doKoloru(G, s);
    if (s.n === 2) { if (s.etapGry === 2 && !s.prop.length) return RZECZY[s.wybral1 === s.tura ? (rzecz(s.rzecz1) === 'atu' ? 'ranga' : 'atu') : rzecz(s.rzecz1)]; return s.prop.length ? RZECZY[rzecz(s.prop[0].r) === 'atu' ? 'ranga' : 'atu'] : [...RZECZY.atu, ...RZECZY.ranga]; }
    const L = s.para ? RZECZY[rzecz(s.para.r) === 'atu' ? 'ranga' : 'atu'] : [...RZECZY.atu, ...RZECZY.ranga]; if (s.etap4 < 8) return L; // po dwóch kolejkach już tylko zgoda z kimś
    const z = new Set(s.prop.filter(x => x.p !== s.tura && !(s.para && s.para.gracze.includes(x.p))).map(x => x.r)); return L.filter(x => z.has(x));
  },
  graj(s, r) {
    const p = s.tura, n = s.n;
    if (s.faza === 'wybor' && n === 2) { s.prop.push({ p, r }); if (s.prop.length === 1) { if (s.etapGry === 1) { s.rzecz1 = r; s.wybral1 = p; } s.tura = 1 - p; return; } ustaw(s, s.prop[0].r, r); return graj2(s); }
    if (s.faza === 'wybor') {
      const z = s.prop.find(x => x.p !== p && x.r === r && (!s.para || !s.para.gracze.includes(x.p))); s.prop.push({ p, r }); s.etap4++;
      if (z && !s.para) { s.etap4 = 0; s.para = { gracze: [z.p, p], r }; ustaw(s, r, r); s.prop = s.prop.filter(x => rzecz(x.r) !== rzecz(r)); const inni = [0, 1, 2, 3].filter(q => !s.para.gracze.includes(q)); s.tura = (p + 1) % 4; while (!inni.includes(s.tura)) s.tura = (s.tura + 1) % 4; return; }
      if (z && s.para) { ustaw(s, r, r); s.pary = [s.para.gracze, [0, 1, 2, 3].filter(q => !s.para.gracze.includes(q))]; return graj2(s); }
      do s.tura = (s.tura + 1) % 4; while (s.para && s.para.gracze.includes(s.tura)); return;
    }
    s.zagrane[p].push(r); if (poloz(G, s, r) < 0 || s.rece[s.tura].length) return; if (n === 4 || s.etapGry === 2) { s.koniec = true; return; }
    // faza 2: niegrane karty rozdaje drugi, mówi ten, kto poprzednio rozdawał
    s.lewy1 = s.lewy.slice(); s.etapGry = 2; s.rece = [s.druga.slice(0, 13), s.druga.slice(13)]; s.druga = []; s.lewy = [0, 0]; s.braki = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; s.atu = s.top = null; s.prop = []; s.wychodzi = s.rozd; s.tura = s.rozd; s.faza = 'wybor'; s.pauza++;
  },
  wynik(s) {
    const N = G.nazwy(s);
    if (s.n === 4) { const pkt = s.pary.map(([a, b]) => (s.lewy[a] + 1) * (s.lewy[b] + 1)), punkty = [0, 1, 2, 3].map(p => pkt[s.pary[0].includes(p) ? 0 : 1]); return { punkty, opis: `<strong>${s.pary.map(([a, b], i) => `${N[a]} i ${N[b]}: (${s.lewy[a]}+1)×(${s.lewy[b]}+1) = ${pkt[i]}`).join('<br>')}</strong>` }; }
    const suma = s.wyn === 'suma', punkty = [0, 1].map(p => suma ? s.lewy1[p] + s.lewy[p] : s.lewy[p] * (s.lewy1[p] + 1)); return { punkty, opis: `<strong>${suma ? `lewy razem ${punkty.join(' : ')}` : `ty ${s.lewy[0]}×(${s.lewy1[0]}+1) = ${punkty[0]}, bot ${s.lewy[1]}×(${s.lewy1[1]}+1) = ${punkty[1]}`}</strong><br>faza 1 ${s.lewy1.join(' : ')}, faza 2 ${s.lewy.join(' : ')}` };
  },
  zamknij(m, s, w) { if (m.n === 2 && m.o.wynik === 'suma') { const [a, b] = w.punkty; if (a !== b) m.wygrane[a > b ? 0 : 1]++; } },
  koniecMeczu(m) { if (m.n === 4) return m.nr < 4 ? null : wynikPartii(m); if (m.o.wynik === 'suma') { const i = m.wygrane.indexOf(3); return i < 0 ? null : { wygrana: !i, tekst: `${i ? 'Przegrałeś' : 'Wygrałeś'} ${m.wygrane.join(' : ')} w rozdaniach` }; } return koniecPartii(m, 100); },
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { widoczne: s.druga.length ? [] : [0, 1, 2, 3].filter(p => p !== kto && s.n === 2), dodatkowe: s.druga.length ? [{ karty: s.druga, daj: (d, t) => { d.druga = t; } }] : [] }),
  szybki(s, L, los) {
    if (s.faza !== 'gra') { const r = s.rece[s.tura]; if (los() < .3) return L[Math.floor(los() * L.length)]; const inni = s.prop.filter(x => x.p !== s.tura && L.includes(x.r) && !(s.para && s.para.gracze.includes(x.p))); if (inni.length && los() < .5) return inni[Math.floor(los() * inni.length)].r; const dl = c => ile(r, k => S(k) === c), at = L.filter(x => x.length === 1), rg = L.filter(x => x.length > 1); if (at.length && (!rg.length || los() < .5)) return at.reduce((a, b) => dl('CDHS'.indexOf(b)) > dl('CDHS'.indexOf(a)) ? b : a); return rg.reduce((a, b) => ile(r, k => R(k) === +b.slice(1)) > ile(r, k => R(k) === +a.slice(1)) ? b : a); }
    return szybkaKarta(G, s, L, los, { razem: (a, b) => a === b || (s.pary && s.pary.some(x => x.includes(a) && x.includes(b))) });
  },
  kolumny: s => s.faza === 'wybor' ? 13 : 0, etap: s => s.faza + s.etapGry, jawna: false,
  etykieta: (s, r) => r.length === 1 ? kolor('CDHS'.indexOf(r)) : ranga(+r.slice(1)), opis: (s, r) => s.faza === 'wybor' ? opisz(r) : null,
  widok(s, ja, U) {
    const N = G.nazwy(s), g = {}, para = p => s.pary ? (s.pary[0].includes(p) === s.pary[0].includes(ja) ? 'razem z tobą' : '') : s.para && s.para.gracze.includes(p) ? `para: ${opisz(s.para.r)}` : '';
    for (let p = 0; p < s.n; p++) g[p] = { rola: para(p), info: s.faza === 'wybor' ? s.prop.filter(x => x.p === p).map(x => opisz(x.r)).join(', ') : lewT(s.lewy[p]) + (s.lewy1 && s.etapGry === 2 ? `; w fazie 1 ${s.lewy1[p]}` : ''), karty: s.koniec && p !== ja ? U.tekst(s.zagrane[p].slice(-13), { sila: k => G.silaKarty(s, k) }) : '' };
    const typ = s.faza === 'wybor' ? rzecz(G.ruchy(s)[0]) : '', info = [...(s.n === 2 ? [`faza ${s.etapGry}`] : []), s.atu === null ? 'atu ?' : `atu <b>${kolor(s.atu)}</b>`, s.top ? `najstarsze <b>${mian(s.top)}</b>` : 'ranga ?'];
    return { info, gracze: g, srodek: s.faza === 'gra' ? srodekLewy(s, U, s.n, ja) : s.n === 2 && s.etapGry === 2 && s.faza === 'wybor' ? `<div class="wynik">Faza 2: reszta talii. Bot ma: ${karty(s.rece[1 - ja].slice().sort((a, b) => b - a))}</div>` : '',
      reka: s.koniec ? U.tekst(s.zagrane[ja].slice(-13), { sila: k => G.silaKarty(s, k) }) : U.reka(s.rece[ja], { sila: k => G.silaKarty(s, k) }), pytanie: s.faza !== 'wybor' ? '' : s.n === 4 ? (s.para ? `Para już jest. Zaproponuj ${typ === 'atu' ? 'atu' : 'najstarszą rangę'}: zgoda, gdy powtórzysz cudzą.` : 'Zaproponuj atu albo najstarszą rangę. Kto powtórzy cudzą propozycję, gra z jej autorem.') : `Wybierz ${typ === 'atu' ? 'atu' : 'najstarszą rangę'}.` };
  },
  wyjasnij: s => ['Jeden wybiera atu, drugi rangę, która staje się najstarsza: pod nią dalej w dół i w koło (przy ósemkach: 8 7 6 5 4 3 2 A K Q J 10 9).', ...(s.n === 2 ? ['Dwie fazy po 13 lew; wynik: lewy z fazy 2 × (lewy z fazy 1 + 1).'] : ['Kto powtórzy cudzą propozycję, gra w parze z jej autorem; pozostali dwaj uzgadniają drugą rzecz. Wynik pary: (lewy jednego + 1) × (lewy drugiego + 1).'])],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.druga], talia: T52,
};
export default G;
