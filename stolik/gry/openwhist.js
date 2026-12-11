// Open Whist (Sid Sackson): whist ze wszystkimi kartami odkrytymi w kolumnach, gra się tylko wierzchami. Zasady: gry/wybrane/tt-open-whist.txt, sim/whist.js.
import { S, R, talia, karta, kolor, lew as lewT } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { srodekLewy } from '../wspolne/lewy.js';
const KOL = { 4: [1, 2, 3, 4, 3], 3: [1, 2, 3, 4, 5, 2] }, CEL = { latwy: 7, normalny: 8, trudny: 9, mistrz: 10 };
const wierzchy = (s, p) => s.kol[p].filter(c => c.length).map(c => c[c.length - 1]);
function legalne(s, p = s.tura) { const t = wierzchy(s, p); if (!s.lewa.length) return t; const c = S(s.lewa[0].k), f = t.filter(k => S(k) === c); return f.length ? f : t; }
const bije = (s, a, b, c) => S(a) === S(b) ? R(a) > R(b) : S(a) === s.atu ? true : S(b) === s.atu ? false : S(b) !== c && S(a) === c; // a bije b przy kolorze wyjścia c
const bierze = s => { let w = s.lewa[0]; const c = S(w.k); for (const x of s.lewa) if (bije(s, x.k, w.k, c)) w = x; return w; };
const para = p => p % 2, sila = (s, k) => R(k) + (S(k) === s.atu ? 20 : 0);
// automa (solo): bezpieczne wyjście, dokładanie najniższą bijącą
function ruchAutomy(s) { const p = s.tura, L = legalne(s), wrog = [(p + 1) % 4, (p + 3) % 4], kol = k => s.kol[p].findIndex(c => c[c.length - 1] === k), naj = t => t.slice().sort((a, b) => sila(s, a) - sila(s, b) || kol(a) - kol(b))[0];
  if (!s.lewa.length) { const bezp = L.filter(k => wrog.every(q => { const t = wierzchy(s, q), f = t.filter(x => S(x) === S(k)); return f.length ? !f.some(x => R(x) > R(k)) : S(k) === s.atu || !t.some(x => S(x) === s.atu); })); if (bezp.length) return naj(bezp); const nie = L.filter(k => S(k) !== s.atu); return naj(nie.length ? nie : L); }
  const w = bierze(s); if (para(w.p) === para(p)) return naj(L); const c = S(s.lewa[0].k), bij = L.filter(k => bije(s, k, w.k, c)); return naj(bij.length ? bij : L); }
const G = {
  id: 'openwhist', nazwa: 'Open Whist', krotko: 'Whist ze wszystkimi kartami na widoku: grasz tylko wierzchami kolumn', plik: 'wybrane/tt-open-whist.txt',
  wersja: 'bez licytacji (Open Bridge nie). Solo przeciw automie, we dwoje (ty N i S przeciw botowi), we czworo z botami, we troje.',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['solo', 'solo: ty N i S przeciw automie (cel na rozdanie)'], ['2', 'ty N i S przeciw botowi E i W, do 7 pkt'], ['4', 'ty i bot-partner przeciw dwóm botom, do 7 pkt'], ['3', 'we troje, każdy sobie, po 17 kart, do 7 pkt']] },
    { id: 'cel', nazwa: 'Cel w solo', lista: [['normalny', 'normalny: 8 lew'], ['latwy', 'łatwy: 7'], ['trudny', 'trudny: 9'], ['mistrz', 'mistrz: 10']] }],
  mecz: (o, l) => ({ n: o.tryb === '3' ? 3 : 4, rozd: Math.floor(l() * (o.tryb === '3' ? 3 : 4)) }),
  nazwy: m => m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : m.o.tryb === '4' ? ['Ty', 'W', 'Partner', 'E'] : ['Ty (S)', 'W', 'Ty (N)', 'E'],
  rozdaj(m, l) { const n = m.n, t = tasuj(talia(), l), d = (m.rozd + m.nr) % n, ile = n === 4 ? 13 : 17, kol = [];
    for (let p = 0; p < n; p++) { const h = t.splice(0, ile); kol.push(KOL[n].map(x => h.splice(0, x))); }
    const atu = n === 4 ? S(kol[d][0][0]) : S(t[0]);
    return { n, o: m.o, kol, atu, atuK: n === 4 ? kol[d][0][0] : t[0], reszta: t, rozd: d, lewa: [], ost: null, lewy: Array(n).fill(0), zeszlo: [], tura: (d + 1) % n, pauza: 0, koniec: false }; },
  ruchy: s => s.koniec ? [] : legalne(s),
  graj(s, k) { const p = s.tura; for (const c of s.kol[p]) if (c[c.length - 1] === k) { c.pop(); break; } s.zeszlo.push(k); if (!s.lewa.length) s.ost = null; s.lewa.push({ p, k });
    if (s.lewa.length < s.n) { s.tura = (p + 1) % s.n; return; } const w = bierze(s).p; s.ost = { lewa: s.lewa, bierze: w }; s.lewa = []; s.lewy[w]++; s.tura = w; s.pauza++;
    if (s.kol.every(x => x.every(c => !c.length))) s.koniec = true; },
  steruje: (s, p) => s.o.tryb === 'solo' || s.o.tryb === '2' ? (p % 2 ? (s.o.tryb === '2' ? 1 : p) : 0) : p,
  automat: s => s.o.tryb === 'solo' && s.tura % 2 && !s.koniec ? ruchAutomy(s) : null,
  pary: s => [s.lewy[0] + s.lewy[2], s.lewy[1] + s.lewy[3]],
  wynik(s) { if (s.n === 3) { const p = s.lewy.map(x => Math.max(0, x - 5)); return { punkty: p, opis: `lewy ${s.lewy.join(' : ')}; punkty za lewy ponad 5: ${p.join(' : ')}` }; }
    const [a, b] = G.pary(s); if (s.o.tryb === 'solo') { const c = CEL[s.o.cel]; return { punkty: [a >= c ? 1 : 0, 0, 0, 0], opis: `<strong>${a >= c ? 'Cel osiągnięty' : 'Za mało'}</strong>: ${a} lew (cel ${c})` }; }
    const pa = Math.max(0, a - 6), pb = Math.max(0, b - 6); return { punkty: [pa, pb, pa, pb], opis: `lewy ${a} : ${b}; punkty ${pa} : ${pb}` }; },
  koniecMeczu: m => { if (m.o.tryb === 'solo') return m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Cel osiągnięty' : 'Cel nieosiągnięty' } : null;
    const p = m.n === 4 ? m.punkty.slice(0, 2) : m.punkty, naj = Math.max(...p); if (naj < 7) return null; const ja = p[0] === naj, rem = ja && p.filter(x => x === naj).length > 1; return { wygrana: rem ? null : ja, tekst: `${rem ? 'Remis' : ja ? 'Wygrana' : 'Przegrana'} ${p.join(' : ')}` }; },
  losuj: s => kopia(s), jawna: true,
  ocena(s) { if (s.n === 3) { const l = s.lewy; return l.map((x, i) => x - (l.reduce((a, b) => a + b, 0) - x) / 2); } const [a, b] = G.pary(s);
    if (s.o.tryb === 'solo') { const c = CEL[s.o.cel], v = (a >= c ? 10 : 0) + a; return [v, -v, v, -v]; } const v = a - b; return [v, -v, v, -v]; },
  szybki(s, L, l) { if (l() < .15) return L[Math.floor(l() * L.length)]; if (!s.lewa.length) return L.reduce((a, b) => sila(s, b) > sila(s, a) ? b : a); const w = bierze(s); if (para(w.p) === para(s.tura) && s.n === 4) return L.reduce((a, b) => sila(s, b) < sila(s, a) ? b : a);
    const c = S(s.lewa[0].k), bij = L.filter(k => bije(s, k, w.k, c)); const z = bij.length ? bij : L; return z.reduce((a, b) => sila(s, b) < sila(s, a) ? b : a); },
  bezDziennika: true, etap: s => 'gra', jednostka: 'lewy', tytul: (m) => m.o.tryb === 'solo' ? 'Open Whist solo' : `Rozdanie ${m.nr + 1}`, testM: 6,
  widok(s, ja, U, m) {
    const N = G.nazwy(m || { n: s.n, o: s.o }), moje = p => G.steruje(s, p) === ja && s.tura === p && U.gram, kol = p => `<div class="ow">${s.kol[p].map(c => `<div>${c.map((k, i) => i === c.length - 1 && moje(p) ? U.kz(k) : `<span class="karta${i === c.length - 1 ? ' wz' : ''}">${karta(k)}</span>`).join('') || '<span class="karta pusta">·</span>'}</div>`).join('')}</div>`;
    const gr = {}; for (let p = 0; p < s.n; p++) if (p !== ja) gr[p] = { info: `${lewT(s.lewy[p])}${p === s.rozd ? ', rozdaje' : ''}`, karty: kol(p) };
    const [a, b] = s.n === 4 ? G.pary(s) : [0, 0];
    return { info: [`atu ${kolor(s.atu)} (${karta(s.atuK)})`, s.n === 4 ? `lewy <b>${a}</b> : <b>${b}</b>${s.o.tryb === 'solo' ? `, cel ${CEL[s.o.cel]}` : ''}` : `lewy ${s.lewy.join(' : ')}`], gracze: gr,
      srodek: srodekLewy(s, U, s.n, ja), reka: `<div class="opis">${lewT(s.lewy[ja])}${ja === s.rozd ? ', rozdajesz' : ''}</div>${kol(ja)}`,
      pytanie: s.koniec ? '' : G.steruje(s, s.tura) === ja ? `Zagraj ${s.tura === ja ? '' : `za ${N[s.tura]} `}wierzchnią kartę kolumny${s.lewa.length ? ' (do koloru, jeśli masz go na wierzchu)' : ''}.` : '' };
  },
  wyjasnij: s => ['Wszystkie ręce leżą odkryte w kolumnach. Grasz tylko kartą z wierzchu kolumny; zagrana odsłania następną.', 'Do koloru trzeba dołożyć, jeśli ma się go na wierzchu. Atu: kolor pojedynczej karty rozdającego (we troje: karty, która nie gra).', ...(s && s.n === 3 ? ['Punkt za każdą lewę ponad 5, gra do 7.'] : s && s.o.tryb === 'solo' ? ['Prowadzisz N i S. Automa (E, W) wychodzi najniższą kartą, której nie pobijesz; dokłada najniższą bijącą.'] : ['Para N-S przeciw E-W: punkt za każdą lewę ponad 6, gra do 7.'])],
  karty: s => [...s.kol.flat(2), ...s.zeszlo, ...s.reszta], talia: talia(),
};
export default G;
