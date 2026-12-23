// Sąsiedzi: draft w trzech epokach, kolumny w kolorach, brakujący stopień kupujesz od sąsiada. Zasady: gry/wybrane/inne-sasiedzi.txt, symulator sim/sasiedzi.js.
import { S, R, K, usun, ZNAK, ranga } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const RECE = { 3: [6, 6, 4], 4: [5, 5, 3] }, EPOKI = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10], [11, 12, 13]], PKT = [1, 2, 3], nazwa = k => ranga(R(k)) + ZNAK[S(k)];
const sasiedzi = (s, p) => [(p + 1) % s.n, (p + s.n - 1) % s.n], wierzch = (s, p, c) => s.kol[p][c].at(-1) || 0;
// -1 nie da się, 0 bez kupowania, q+1 kupno od sąsiada q
export function moze(s, p, k) { const c = S(k), r = R(k), t = wierzch(s, p, c); if (r <= t) return -1; if (r <= 3 && !t || t >= r - 3) return 0; if (s.mon[p] < 1) return -1; for (const q of sasiedzi(s, p)) if (s.kol[q][c].some(x => x >= r - 3 && x < r)) return q + 1; return -1; }
function rozdajEpoke(s, l) { const t = tasuj([0, 1, 2, 3].flatMap(c => EPOKI[s.e].map(r => K(c, r))), l); s.rece = Array.from({ length: s.n }, () => t.splice(0, RECE[s.n][s.e])); s.reszta = t; }
function rozlicz(s) {
  const n = s.n, dec = s.wyb.map((x, p) => ({ ...x, a: x.z ? -1 : moze(s, p, x.k) })); s.ost = dec.map((x, p) => ({ p, k: x.k, a: x.a }));
  dec.forEach((x, p) => { usun(s.rece[p], x.k); if (x.a < 0) s.mon[p] += 2; else { if (x.a > 0) { s.mon[p]--; s.mon[x.a - 1]++; } s.kol[p][S(x.k)].push(R(x.k)); } });
  const o = s.e === 1 ? n - 1 : 1; s.rece = s.rece.map((_, p) => s.rece[(p + o) % n]); s.wyb = Array(n).fill(null); s.tura = 0; s.pauza++; s.konEp = !s.rece[0].length;
  if (s.konEp) { s.epokaPkt = Array(n).fill(0); for (let p = 0; p < n; p++) for (let c = 0; c < 4; c++) for (const q of sasiedzi(s, p)) if (s.kol[p][c].length > s.kol[q][c].length) s.epokaPkt[p] += PKT[s.e]; s.epokaPkt.forEach((x, p) => { s.pkt[p] += x; }); s.e++; if (s.e < 3) rozdajEpoke(s, () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; }); else s.koniec = true; }
  if (!s.koniec && s.wloczega >= 0 && s.tura === s.wloczega) s.tura = 0;
}
const wynikKonc = s => s.pkt.map((x, p) => x + s.kol[p].reduce((a, y) => a + y.length, 0) + Math.floor(s.mon[p] / 2));
function chciwy(s, p, L, l) { let b = L[0], bv = -99; for (const r of L) { const a = r.z ? -1 : moze(s, p, r.k), c = S(r.k); let v; if (a < 0) v = -1 + l() * .1; else { v = 2 - (a > 0 ? .8 : 0) - (R(r.k) - wierzch(s, p, c) - 1) * .15 + l() * .2; const dl = s.kol[p][c].length + 1; for (const q of sasiedzi(s, p)) { const x = s.kol[q][c].length; v += (dl === x + 1 ? .9 : dl === x ? .4 : .1) * (s.e + 1) * .4; } } if (v > bv) { bv = v; b = r; } } return b; }
const G = {
  id: 'sasiedzi', nazwa: 'Sąsiedzi', krotko: 'Draft w trzech epokach: kolumny w kolorach, brakujący stopień kupujesz od sąsiada (w stronę 7 Cudów)', plik: 'wybrane/inne-sasiedzi.txt',
  wersja: 'z botami, 3 albo 4 osoby; we dwoje z Włóczęgą (gra losowo, jak w zasadach). Kupujesz od sąsiada z lewej, a jeśli on nie ma, z prawej. Liczy aplikacja.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['4', '4 osoby'], ['3', '3 osoby'], ['2', '2 osoby z Włóczęgą']] }],
  mecz: (o, l) => ({ n: o.osob === '2' ? 3 : +o.osob }), nazwy: m => m.o && m.o.osob === '2' ? ['Ty', 'Bot', 'Włóczęga'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  rozdaj(m, l) { const n = m.n, s = { n, e: 0, kol: Array.from({ length: n }, () => [[], [], [], []]), mon: Array(n).fill(2), pkt: Array(n).fill(0), wyb: Array(n).fill(null), rece: [], reszta: [], ost: null, epokaPkt: null, wloczega: m.o.osob === '2' ? 2 : -1, ziarno: Math.floor(l() * 1e9), tura: 0, pauza: 0, koniec: false }; rozdajEpoke(s, l); return s; },
  ruchy(s) { if (s.koniec) return []; const p = s.tura, L = []; for (const k of s.rece[p]) { if (moze(s, p, k) >= 0) L.push({ k, z: 0 }); L.push({ k, z: 1 }); } return L; },
  graj(s, r) { const p = s.tura; s.wyb[p] = r; if (p < s.n - 1) { s.tura = p + 1; return; } rozlicz(s); },
  automat: (s, l) => s.tura === s.wloczega && !s.koniec ? (() => { const k = s.rece[s.tura][Math.floor(l() * s.rece[s.tura].length)]; return { k, z: moze(s, s.tura, k) >= 0 ? 0 : 1 }; })() : null,
  wynik(s) { const w = wynikKonc(s), N = G.nazwy({ n: s.n, o: { osob: s.wloczega >= 0 ? '2' : String(s.n) } }); return { punkty: w, opis: `<strong>${w.map((x, p) => `${N[p]} ${x}`).join(', ')}</strong><br>(epoki ${s.pkt.join(' : ')}, karty, monety po 2)` }; },
  koniecMeczu: m => { if (!m.nr) return null; const p = m.punkty, naj = Math.max(...p), ja = p[0] === naj, remis = ja && p.filter(x => x === naj).length > 1; return { wygrana: remis ? null : ja, tekst: `${remis ? 'Remis' : ja ? 'Wygrałeś' : 'Przegrałeś'} ${p.join(' : ')}` }; },
  losuj(s, kto, l) { const d = kopia(s), pula = tasuj([...s.reszta, ...s.rece.flatMap((h, p) => p === kto ? [] : h)], l); for (let p = 0; p < s.n; p++) if (p !== kto) d.rece[p] = pula.splice(0, s.rece[p].length); d.reszta = pula; for (let p = 0; p < s.n; p++) if (p !== kto && s.wyb[p]) { const L = G.ruchy({ ...d, tura: p }); d.wyb[p] = p === s.wloczega ? L[Math.floor(l() * L.length)] : chciwy(d, p, L, l); } d.ziarno = Math.floor(l() * 1e9); return d; },
  naraz: () => true, szybki: (s, L, l) => chciwy(s, s.tura, L, l),
  tokeny: (s, r) => r.z && moze(s, s.tura, r.k) >= 0 ? ['k' + r.k, 'kosz'] : ['k' + r.k], etap: s => 'epoka' + (s.e + 1), bezDziennika: true, jednostka: 'punkty', testM: 40, bezPunktow: true,
  etykieta(s, r) { const a = moze(s, s.tura, r.k); return r.z ? `Odrzuć ${nazwa(r.k)} (+2 monety)` : `Buduj ${nazwa(r.k)}${a > 0 ? ` (kupno od: ${G.nazwy({ n: s.n, o: { osob: s.wloczega >= 0 ? '2' : String(s.n) } })[a - 1]})` : ''}`; },
  zdarzenia(s, r, przed) { const N = G.nazwy({ n: s.n, o: { osob: s.wloczega >= 0 ? '2' : String(s.n) } }); return !s.ost || s.ost === przed ? [] : [...s.ost.map(x => `${N[x.p]}: <span class="k${S(x.k)}">${nazwa(x.k)}</span>${x.a < 0 ? ' odrzucona (+2 monety)' : x.a > 0 ? ` (kupno, moneta dla: ${N[x.a - 1]})` : ''}`), ...(s.konEp ? [`<b>koniec epoki</b>: ${s.epokaPkt.map((x, p) => `${N[p]} +${x}`).join(', ')}`] : [])]; },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['Kartę n kładziesz na kolumnie jej koloru, jeśli wierzch to n-3, n-2 albo n-1. A, 2 i 3 zawsze na pustą.', 'Za wysoko? Jeśli w tej kolumnie u sąsiada leży gdziekolwiek n-3..n-1, płacisz mu monetę i budujesz. Albo odrzucasz kartę za 2 monety.', `Wybieracie naraz, reszta ręki idzie do sąsiada (epoka I w lewo, II w prawo, III w lewo).`, 'Koniec epoki: w każdym kolorze, z każdym sąsiadem, dłuższa kolumna bierze 1, 2, 3 punkty (epoki I, II, III). Na koniec 1 za kartę w kolumnach i 1 za dwie monety.', 'Klikanie: karta = buduj; karta i kosz = odrzuć.'],
  widok(s, ja, U, m) {
    const kolumny = p => `<div class="kolumny">${[0, 1, 2, 3].map(c => `<span><b class="k${c}">${ZNAK[c]}</b> ${s.kol[p][c].map(ranga).join(' ') || '·'}</span>`).join('')}</div>`;
    const g = {}; for (let p = 0; p < s.n; p++) g[p] = { info: `monety ${s.mon[p]} · punkty epok ${s.pkt[p]}${s.wyb[p] && p !== ja ? ' · wybrał' : ''}${kolumny(p)}` };
    const reka = s.koniec ? '' : `<div class="karty">${s.rece[ja].slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => { const a = moze(s, ja, k); return U.cel('k' + k, `${nazwa(k)}<small>${a < 0 ? 'odrzuć' : a > 0 ? 'kup' : 'buduj'}</small>`, `karta k${S(k)}`); }).join('')}${s.wyb[ja] || s.tura !== ja ? '' : U.cel('kosz', 'Odrzuć', 'kosz')}</div>`;
    return { info: [`epoka ${['I', 'II', 'III'][Math.min(2, s.e)]}, ręka ${s.rece[ja].length}`], gracze: g, srodek: '', reka, pytanie: s.koniec || s.tura !== ja ? '' : 'Wybierz kartę (z koszem: odrzuć).' };
  },
};
const p2 = (N, p, ja) => p === ja ? 'Ty' : N[p];
export default G;
