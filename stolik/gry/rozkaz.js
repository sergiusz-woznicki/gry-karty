// Rozkaz: bitewniak bez planszy na siatce 4x3; karta to oddział albo rozkaz. Zasady: gry/wybrane/inne-rozkaz.txt, symulator sim/rozkaz.js.
import { S, R, K, usun, ZNAK, ile_, DRUGA } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const ARMIE = { mur: [1, 4, 2, 6], artyleria: [1, 5, 2, 5], jazda: [6, 2, 2, 3] }, NAZWA_A = { mur: 'Mur', artyleria: 'Artyleria', jazda: 'Jazda' };
// klimat: te same zasady, inne nazwy oddziałów (♣ ♦ ♥ ♠)
const KLIMAT = { sredniowiecze: ['konnica', 'kusznicy', 'zapał', 'pikinierzy'], nowsze: ['pojazdy', 'działa', 'zapał', 'saperzy'] }, HARC = { sredniowiecze: 'harcownicy', nowsze: 'zwiad' }, KOLOR = (s, c) => `${'♣♦♥♠'[c]} ${c === 2 && s.skos ? HARC[s.klimat || 'sredniowiecze'] : KLIMAT[s.klimat || 'sredniowiecze'][c]}`;
const RZ = [2, 4, 6, 8, 10, 3, 5, 7, 9];
// własna armia: ♣ ♦ ♥ z opcji (po kolei przycięte, by razem nie przekroczyć 13), ♠ dopełnia do 13
export const wlasna = o => { let z = 13; const f = [0, 1, 2].map(c => { const x = Math.max(0, Math.min(z, +(o['w' + c] ?? [1, 4, 2][c]) || 0)); z -= x; return x; }); return [...f, z]; };
const nazwaArmii = (s, p) => s.armie[p] === 'wlasna' ? `własna ${[3, 1, 0, 2].filter(c => s.sklady[p][c]).map(c => s.sklady[p][c] + ZNAK[c]).join(' ')}` : NAZWA_A[s.armie[p]];
// armia: liczba kart w kolorach ♣ ♦ ♥ ♠; w najdłuższym kolorze pierwsza karta to figura (K)
export function armia(f, p) { const t = [], L = Math.max(...f), ls = f.indexOf(L); for (let s = 0; s < 4; s++) for (let i = 0; i < f[s]; i++) t.push(K(s, s === ls && i === 0 ? 13 : RZ[(i - (s === ls ? 1 : 0)) % 9]) + (p ? DRUGA : 0)); return t; }
const sas = (a, b) => Math.abs((a >> 2) - (b >> 2)) + Math.abs((a & 3) - (b & 3)) === 1, wLinii2 = (a, b) => ((a >> 2) === (b >> 2) && Math.abs(a - b) === 2) || ((a & 3) === (b & 3) && Math.abs(a - b) === 8);
const SKOS = []; for (let a = 0; a < 12; a++) SKOS.push([...Array(12).keys()].filter(b => Math.abs((a >> 2) - (b >> 2)) === 1 && Math.abs((a & 3) - (b & 3)) === 1)); // wariant: ♥ oddział po skosie
const SAS = [], L2 = []; for (let a = 0; a < 12; a++) { SAS.push([]); L2.push([]); for (let b = 0; b < 12; b++) { if (sas(a, b)) SAS[a].push(b); if (wLinii2(a, b)) L2[a].push(b); } }
const naRece = (s, p) => s.reka[p]; const cele = (s, p) => { let g = 0; for (let k = 4; k < 8; k++) if (s.b[k] && s.b[k].p === p) g++; return g; };
const dowodzi = c => S(c) === 2 || R(c) >= 11, sila = c => R(c);
function dobierz(s, p) { while (s.reka[p].length < s.H[p]) { if (!s.talia[p].length) { if (!s.zuz[p].length) return; s.talia[p] = tasuj(s.zuz[p], los(s.ziarno++)); s.zuz[p] = []; } s.reka[p].push(s.talia[p].pop()); } }
function traf(s, k) { const u = s.b[k], c = u.c.pop(); s.zuz[u.p].push(c); if (!u.c.length) s.b[k] = null; return c; }
function nowaTura(s) { s.tura = 1 - s.tura; s.ruchow++; if (cele(s, s.tura) >= 3) { s.koniec = true; s.wygral = s.tura; } else if (s.ruchow >= 240) { s.koniec = true; s.wygral = -1; } }
const nazwaK = c => (R(c) === 13 ? 'K' : String(R(c))) + ZNAK[S(c)];
// ruch: { a: 'r' rozstaw | 'w' wzmocnij | 'm' rozkaz (k: skąd, t: dokąd, x: w kogo albo -1) | 'o' odrzuć, c: karta }
function ruchyGry(s) {
  const p = s.tura, dom = p ? 8 : 0, L = [];
  for (const c of s.reka[p]) {
    const kol = S(c); if (kol !== 2 || s.skos) for (let k = dom; k < dom + 4; k++) if (!s.b[k]) L.push({ a: 'r', c, k });
    for (let k = 0; k < 12; k++) { const u = s.b[k]; if (!u || u.p !== p) continue; if (u.s === kol && u.c.length < 3) L.push({ a: 'w', c, k }); if (u.s !== kol && !dowodzi(c)) continue;
      const wrog = t => s.b[t] && s.b[t].p !== p;
      if (u.s === 1) { for (const t of SAS[k]) if (!s.b[t]) L.push({ a: 'm', c, k, t, x: -1 }); for (const x of L2[k]) if (wrog(x)) L.push({ a: 'm', c, k, t: k, x }); }
      else if (u.s === 2) { for (const t of SKOS[k]) if (!s.b[t]) L.push({ a: 'm', c, k, t, x: -1 }); else if (wrog(t)) L.push({ a: 'm', c, k, t: k, x: t }); }
      else if (u.s === 3) { for (const t of SAS[k]) if (!s.b[t]) L.push({ a: 'm', c, k, t, x: -1 }); else if (wrog(t)) L.push({ a: 'm', c, k, t: k, x: t }); }
      else { const d = new Map([[k, 0]]); for (const t of SAS[k]) if (!s.b[t]) { d.set(t, 1); for (const q of SAS[t]) if (!s.b[q] && !d.has(q)) d.set(q, 2); } for (const [t, dd] of d) { if (dd) L.push({ a: 'm', c, k, t, x: -1 }); for (const x of SAS[t]) if (wrog(x)) L.push({ a: 'm', c, k, t, x }); } }
    }
    L.push({ a: 'o', c });
  }
  return L;
}
const odpory = (s, q) => { const a = s.atak, u = s.b[a.x]; return s.reka[q].filter(k => S(k) === u.s && sila(k) > sila(a.c)); };
function ocenaPola(s, p) { let v = 0; for (let k = 0; k < 12; k++) { const u = s.b[k]; if (!u) continue; const z = u.p === p ? 1 : -1; v += z * (1 + .55 * (u.c.length - 1)); if ((k >> 2) === 1) v += z * 1.1; } const g = cele(s, p), q = cele(s, 1 - p); if (g >= 3) v += 3; if (q >= 3) v -= 4; const kart = x => s.reka[x].length + s.talia[x].length + s.zuz[x].length; return v + .18 * (kart(p) - kart(1 - p)); }
const G = {
  id: 'rozkaz', nazwa: 'Rozkaz', krotko: 'Bitewniak na siatce 4×3: karta to oddział albo rozkaz (w stronę War Chest i Nieustraszonych)', plik: 'wybrane/inne-rozkaz.txt',
  wersja: 'we dwoje z botem, gotowe armie (Mur, Artyleria, Jazda), klimat do wyboru (same nazwy, zasady te same). Gdy bot cię atakuje, sam decydujesz, czy odpierasz. Remis po 120 turach każdego. Armia gotowa albo własna (ile kart w kolorach; ♠ dopełnia do 13), wariant ♥ po skosie. Bez wariantu 2 na 2.',
  opcje: [{ id: 'klimat', nazwa: 'Klimat', lista: [['sredniowiecze', 'średniowiecze: pikinierzy, kusznicy, konnica'], ['nowsze', 'nowsze czasy: saperzy, działa, pojazdy']] }, { id: 'ty', nazwa: 'Twoja armia', lista: [['mur', 'Mur: 6♠ 4♦ 1♣ 2♥'], ['artyleria', 'Artyleria: 5♠ 5♦ 1♣ 2♥'], ['jazda', 'Jazda: 3♠ 2♦ 6♣ 2♥'], ['wlasna', 'własna: ile ♣ ♦ ♥ niżej, ♠ reszta do 13']] },
    ...[[0, '♣', 1], [1, '♦', 4], [2, '♥', 2]].map(([c, z, d]) => ({ id: 'w' + c, nazwa: `Własna armia: ${z}`, dom: String(d), lista: Array.from({ length: 14 }, (_, i) => [String(i), `${i}${z}`]) })),
    { id: 'serca', nazwa: '♥', lista: [['joker', '♥ tylko rozkazuje (zwykle)'], ['skos', 'wariant: ♥ też oddział, ruch i uderzenie po skosie']] },
    { id: 'bot', nazwa: 'Armia bota', lista: [['los', 'losowa'], ['mur', 'Mur'], ['artyleria', 'Artyleria'], ['jazda', 'Jazda']] },
    { id: 'fory', nazwa: 'Fory', lista: [['nie', 'bez forów'], ['ty', 'ty dobierasz do 5'], ['bot', 'bot dobiera do 5']] }],
  mecz: (o, l) => { const armie = [o.ty, o.bot === 'los' ? ['mur', 'artyleria', 'jazda'][Math.floor(l() * 3)] : o.bot]; return { n: 2, start: Math.floor(l() * 2), armie, sklady: armie.map(a => a === 'wlasna' ? wlasna(o) : ARMIE[a]) }; }, nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) {
    const s = { n: 2, b: Array(12).fill(null), reka: [[], []], talia: [0, 1].map(p => tasuj(armia(m.sklady ? m.sklady[p] : ARMIE[m.armie[p]], p), l)), zuz: [[], []], H: [m.o.fory === 'ty' ? 5 : 4, m.o.fory === 'bot' ? 5 : 4], ziarno: Math.floor(l() * 1e9), tura: m.start, faza: 'gra', atak: null, ost: null, ruchow: 0, wygral: null, pauza: 0, koniec: false, armie: m.armie, sklady: m.sklady || m.armie.map(a => ARMIE[a]), klimat: m.o.klimat, skos: m.o.serca === 'skos' };
    dobierz(s, 0); dobierz(s, 1); return s;
  },
  ruchy(s) { if (s.faza === 'odparcie') return [...odpory(s, s.tura), 'nie']; const L = ruchyGry(s); return L.length ? L : ['pas']; }, // pusta ręka (wszystkie karty w oddziałach): pas
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'odparcie') { const a = s.atak, u = s.b[a.x], pik = u.s === 3, at = s.b[a.t]; if (r !== 'nie') { usun(s.reka[p], r); s.zuz[p].push(r); dobierz(s, p); a.odparl = r; } else a.trafiony = traf(s, a.x); if (pik && at.s !== 1 && sas(a.t, a.x)) a.pik = traf(s, a.t); s.ost = a; s.faza = 'gra'; s.atak = null; s.tura = a.p; dobierz(s, a.p); s.pauza++; return nowaTura(s); }
    if (r === 'pas') { s.ost = null; dobierz(s, p); return nowaTura(s); }
    usun(s.reka[p], r.c); s.ost = { ...r, p };
    if (r.a === 'r') s.b[r.k] = { p, s: S(r.c), c: [r.c] }; else if (r.a === 'w') s.b[r.k].c.push(r.c); else if (r.a === 'o') s.zuz[p].push(r.c);
    else { s.zuz[p].push(r.c); if (r.t !== r.k) { s.b[r.t] = s.b[r.k]; s.b[r.k] = null; } if (r.x >= 0) { s.atak = { ...r, p }; s.faza = 'odparcie'; s.tura = 1 - p; return; } }
    dobierz(s, p); nowaTura(s);
  },
  sam: s => s.faza === 'odparcie' && !odpory(s, s.tura).length,
  automat: s => s.faza === 'odparcie' && !odpory(s, s.tura).length ? 'nie' : null,
  wynik(s) { const w = s.wygral; return { punkty: w < 0 ? [0, 0] : [w ? -1 : 1, w ? 1 : -1], opis: `<strong>${w < 0 ? 'Remis: 120 tur bez rozstrzygnięcia' : w ? 'Bot zajął trzy cele' : 'Zająłeś trzy cele'}</strong>` }; },
  koniecMeczu: m => { if (!m.nr) return null; const [a, b] = m.punkty; return { wygrana: a === b ? null : a > b, tekst: a === b ? 'Remis' : a > b ? 'Wygrałeś' : 'Przegrałeś' }; },
  losuj(s, kto, l) { const d = kopia(s), q = 1 - kto, pula = tasuj([...s.reka[q], ...s.talia[q]], l); d.reka[q] = pula.slice(0, s.reka[q].length); d.talia[q] = pula.slice(s.reka[q].length); d.talia[kto] = tasuj(s.talia[kto].slice(), l); d.ziarno = Math.floor(l() * 1e9); return d; },
  horyzont: 14,
  ocena(s) { if (s.koniec) return s.wygral < 0 ? [0, 0] : [s.wygral ? -1 : 1, s.wygral ? 1 : -1]; const v = Math.tanh(ocenaPola(s, 0) / 6) * .9; return [v, -v]; },
  szybki(s, L, l) {
    if (s.faza === 'odparcie') { const o = L.filter(x => x !== 'nie'); return o.length && (s.b[s.atak.x].c.length <= 2 || o.length > 1) ? o.reduce((a, b) => R(a) < R(b) ? a : b) : 'nie'; }
    let b = L[0], bv = -1e9; for (let i = 0; i < 5; i++) { const r = L[Math.floor(l() * L.length)], d = kopia(s); G.graj(d, r); if (d.faza === 'odparcie') G.graj(d, G.szybki(d, G.ruchy(d), l)); const v = ocenaPola(d, s.tura) + l() * .25; if (v > bv) { bv = v; b = r; } } return b;
  },
  kandydaci(s, L) { if (s.faza !== 'gra' || L.length <= 16) return L; const v = L.map(r => { const d = kopia(s); G.graj(d, r); if (d.faza === 'odparcie') G.graj(d, 'nie'); return [r, ocenaPola(d, s.tura)]; }).sort((a, b) => b[1] - a[1]); return v.slice(0, 16).map(x => x[0]); },
  tokeny: (s, r) => typeof r !== 'object' ? null : r.a === 'o' ? ['k' + r.c, 'kosz'] : r.a !== 'm' ? ['k' + r.c, 'f' + r.k] : ['k' + r.c, 'f' + r.k, ...(r.t !== r.k ? ['f' + r.t] : []), ...(r.x >= 0 ? ['f' + r.x] : [])],
  etap: s => s.faza, bezDziennika: true, jednostka: 'punkty', testM: 24, bezPunktow: true, bezKonca: false,
  opis: (s, r) => s.faza === 'odparcie' ? '' : r === 'pas' ? 'pas' : opisRuchu(r), jawny: () => true,
  zdarzenia(s, r, przed) { const o = s.ost; return !o || o === przed || (o.odparl === undefined && o.trafiony === undefined) ? [] : [`${o.odparl !== undefined ? `atak odparty (${nazwaK(o.odparl)})` : `atak trafia, ginie ${nazwaK(o.trafiony)}`}${o.pik !== undefined ? `; piechota: atakujący traci ${nazwaK(o.pik)}` : ''}`]; },
  etykieta(s, r) { if (typeof r === 'number') return `Odpieram: ${nazwaK(r)}`; if (r === 'nie') return 'Nie odpieram'; if (r === 'pas') return 'Pas (pusta ręka: wszystkie karty w oddziałach)'; return opisRuchu(r); },
  potwierdz: (s, r) => opisRuchu(r),
  wyjasnij(s, ja) {
    const o = ['Tura: zagrywasz jedną kartę i dobierasz do 4. Karta może stanąć jako oddział (pusty pole twojego rzędu, nie ♥), wzmocnić oddział swojego koloru (najwyżej 3 karty = 3 życia), wydać rozkaz oddziałowi swojego koloru albo pójść do odrzuconych.',
      '♥ i K rozkazują oddziałowi dowolnego koloru. Rozkaz: ruch albo atak, zależnie od rodzaju.', `${KOLOR(s, 3)}: ruch o pole albo uderzenie w sąsiada. Kto uderzy w nich z sąsiedztwa (poza ${KOLOR(s, 1).slice(2)}), sam traci kartę.`, `${KOLOR(s, 1)}: ruch o pole albo strzał dokładnie o dwa pola w linii, nad czymkolwiek.`, `${KOLOR(s, 0)}: ruch do dwóch pól (przez puste), potem może uderzyć w sąsiada.`, ...(s.skos ? [`${KOLOR(s, 2)} (wariant): ♥ może też stanąć jako oddział; ruch o pole po skosie albo uderzenie w pole po skosie. Piechota nie oddaje uderzenia po skosie. ♥ dalej rozkazuje każdemu oddziałowi.`] : []),
      'Trafiony oddział traci kartę (wraca do zużytych właściciela). Odparcie: obrońca odrzuca z ręki kartę koloru zaatakowanego oddziału, wyższą od karty rozkazu (K = 13).', 'Wygrywa, kto na początku swojej tury stoi na trzech z czterech celów (środkowy rząd).', 'Klikanie: karta z ręki, potem pole oddziału, potem pole docelowe i pole celu ataku. „Odrzuć”: karta, potem kosz.'];
    if (s.faza === 'odparcie' && s.tura === ja) o.unshift(`Bot atakuje twój oddział kartą ${nazwaK(s.atak.c)}: możesz odeprzeć wyższą kartą koloru ${KOLOR(s, s.b[s.atak.x].s)}.`);
    return o;
  },
  widok(s, ja, U) {
    const q = 1 - ja, rzedy = ja ? [0, 1, 2] : [2, 1, 0], a = s.atak || (s.ost && s.ost.a === 'm' ? s.ost : null);
    const pole = k => { const u = s.b[k], cel = (k >> 2) === 1; const tresc = u ? `<span class="k${u.s}">${ZNAK[u.s]}</span><small>${u.c.map(c => R(c) === 13 ? 'K' : R(c)).join(' ')}</small>` : cel ? '◇' : '·'; return U.cel('f' + k, `<span class="${u ? (u.p === ja ? 'moj' : 'jego') : ''}">${tresc}</span>`, `pole${cel ? ' celp' : ''}${u ? (u.p === ja ? ' moj' : ' jego') : ''}${a && (a.x === k) ? ' traf' : ''}`); };
    const siatka = `<div class="rozkaz">${rzedy.map(w => [0, 1, 2, 3].map(c => pole(w * 4 + c)).join('')).join('')}</div>`;
    const reka = s.reka[ja].slice().sort((x, y) => S(x) - S(y) || R(x) - R(y)).map(c => U.cel('k' + c, nazwaK(c), `karta k${S(c)}`)).join('') + (s.faza === 'gra' && s.tura === ja ? U.cel('kosz', 'Odrzuć', 'kosz') : '');
    const g = { [q]: { info: `${nazwaArmii(s, q)} · cele ${cele(s, q)}/4 · ręka ${s.reka[q].length}, talia ${s.talia[q].length}, zużyte ${s.zuz[q].length}` }, [ja]: { info: `${nazwaArmii(s, ja)} · cele ${cele(s, ja)}/4 · talia ${s.talia[ja].length}, zużyte ${s.zuz[ja].length}` } };
    const pyt = s.koniec ? '' : s.tura !== ja ? '' : s.faza === 'odparcie' ? `Bot atakuje kartą ${nazwaK(s.atak.c)} twój oddział ${KOLOR(s, s.b[s.atak.x].s)}: odpierasz?` : 'Zaznacz kartę, potem pola (oddział, dokąd, w kogo) albo kosz.';
    return { info: [`tura ${Math.floor(s.ruchow / 2) + 1}`], gracze: g, srodek: `${siatka}<div class="opis"><small>${(s.skos ? [3, 1, 0, 2] : [3, 1, 0]).map(c => `<span class="nagl">${KOLOR(s, c)}${U.mocKol(c)}</span>`).join(' · ')}</small></div>`, reka: s.koniec ? '' : `<div class="karty">${reka}</div>`, pytanie: pyt };
  },
};
function opisRuchu(r) { const pole = k => `${'ABCD'[k & 3]}${(k >> 2) + 1}`; if (r.a === 'o') return `odrzuca ${nazwaK(r.c)}`; if (r.a === 'r') return `${nazwaK(r.c)}: nowy oddział na ${pole(r.k)}`; if (r.a === 'w') return `${nazwaK(r.c)}: wzmacnia ${pole(r.k)}`; return `${nazwaK(r.c)}: rozkaz ${pole(r.k)}${r.t !== r.k ? ` → ${pole(r.t)}` : ''}${r.x >= 0 ? `, atak na ${pole(r.x)}` : ''}`; }
export default G;
