// Spandauer (Niko Lepka, 2026), 2 os: wspinaczka, w której ręki nie wolno układać; przestawiasz jedną kartę, gdy pasujesz. Zasady: gry/wybrane/wsp-spandauer.txt, pomiary: sim/spandauer.mjs.
// s.rece[p]: karty w kolejności, w jakiej je trzyma. s.zn[p]: karty z ręki p, które zna rywal (oddana na początku, wzięte ze stołu), a miejsce każdej widać. s.prz[p]: karty przestawione przez p (miejsce jawne, karta nie), s.now[p]: ostatnio wstawiona albo przestawiona.
// s.stol: { m: układ na stole, kto }, s.zdob: ile kart zdobyli, s.zebr: wszystkie zdobyte, s.kot: 4 zakryte z boku, s.kostka: za ile gracie, s.ma: czyja kostka (-1 niczyja), s.pyt: podwojenie właśnie przyjęte.
// Fazy: daj i wstaw (naraz), gra, kostka (odpowiedź na podwojenie). Ruch: { o: karta } oddanie, { v: za } wstawienie, { g: [karty] } zagranie, { d: karta } dołożenie, { w: karta ze stołu, za } i { p: karta z ręki, za } pas, 'pas' bez zmian, 'x2' 'tak' 'nie'; za = karta, po której prawej stronie ląduje, -1 = początek.
import { R, S, ZNAK, karta, karty, kart, ranga, sortuj } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], RG = [3, 4, 5, 6, 7, 10, 11, 12, 13, 14], TALIA = [0, 1, 2, 3].flatMap(c => RG.map(r => c * 16 + r)), hi = m => Math.max(...m.map(R)), LIMIT = 600, NACH = +globalThis.process?.env?.NACH || .2, PROGX = +globalThis.process?.env?.PROGX || .68, nazwa = k => ranga(R(k)) + ZNAK[S(k)], los1 = (T, l) => T[Math.floor(l() * T.length)];
/** 0 nie układ, 1 pojedyncza, 2 ciąg w kolorze (w górę albo w dół), 3 równe */
export function typ(m) { const n = m.length; if (n === 1) return 1; let c = n > 1 && n < 6, r = n > 1 && n < 5; for (let i = 1; i < n; i++) { if (R(m[i]) !== R(m[0])) r = false; if (S(m[i]) !== S(m[0]) || m[i] - m[i - 1] !== m[1] - m[0]) c = false; } return r ? 3 : c && Math.abs(m[1] - m[0]) === 1 ? 2 : 0; }
export const poDod = (m, k) => { const t = [...m, k].sort((a, b) => a - b); return typ(t) ? t : null; };
const wstaw = (h, k, za) => { const j = za < 0 ? 0 : h.indexOf(za) + 1; return [...h.slice(0, j), k, ...h.slice(j)]; }, przenies = (h, k, za) => wstaw(h.filter(x => x !== k), k, za), opis_ = m => { const n = m.length; return n === 1 ? 'jedna' : typ(m) === 2 ? `ciąg ${n}` : ['', '', 'para', 'trójka', 'czwórka'][n]; };
/** Ile zagrań na opróżnienie ręki, bez liczenia na to, że zagranie coś zbliży; niskie pojedyncze trochę droższe. */
export function koszt(h) { const n = h.length, D = [0]; for (let i = 1; i <= n; i++) { let b = D[i - 1] + 1.12 - R(h[i - 1]) * .012; for (let d = 2; d < 6 && d <= i; d++) { if (D[i - d] + .8 >= b) continue; if (typ(h.slice(i - d, i))) b = Math.min(b, D[i - d] + 1); } D.push(b); } return D[n]; }
export const premia = n => (n >= 25) + (n >= 30);
/** Szansa gracza 0 na wygranie meczu do D przy wyniku a : b (rozdania po równo, zwykle za 1 albo 2). */
const SZ = new Map(); export function szansa(a, b, D) { if (a >= D) return 1; if (b >= D) return 0; const k = a * 100 + b + D * 1e4; let v = SZ.get(k); if (v === undefined) { v = 0; for (const [x, p] of [[1, .5], [2, .35], [4, .15]]) v += p * (szansa(a + x, b, D) + szansa(a, b + x, D)) / 2; SZ.set(k, v); } return v; }
const zdobyl = (s, p, m) => { s.zdob[p] += m.length; s.zebr.push(...m); };
function wyszedl(s, p) { if (s.rece[p].length) return; s.koniec = true; s.wyg = p; zdobyl(s, p, s.stol.m); s.zdob[p] += 4; s.stol = null; }
const wez = (s, p, k) => { s.rece[p] = s.rece[p].filter(x => x !== k); for (const z of [s.zn, s.prz]) z[p] = z[p].filter(x => x !== k); }, zaL = (h, k) => { const i = h.indexOf(k); return i > 0 ? h[i - 1] : -1; };
const zbiera = (s, bez) => { const n = s.stol.m.length - bez; return s.stol.kto ? `bot zbiera ${kart(n)}` : `ty zbierasz ${kart(n)}`; };
const G = {
  id: 'spandauer', nazwa: 'Spandauer', krotko: 'Wspinaczka we dwoje, w której nie wolno układać kart na ręce: zagraniami zbliżasz do siebie pozostałe, a pasem przestawiasz jedną', plik: 'wybrane/wsp-spandauer.txt',
  wersja: 'we dwoje z botem. Stolik pokazuje rękę bota rewersami, a na wierzchu karty, które widziałeś, tam gdzie je trzyma.',
  opcje: [{ id: 'do', nazwa: 'Mecz', lista: [['5', 'do 5 punktów'], ['3', 'do 3 punktów']] }, { id: 'kostka', nazwa: 'Podwajanie stawki', lista: [['tak', 'z kostką'], ['nie', 'bez kostki']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2), wyg: -1 }), nazwy: () => N,
  rozdaj(m, l) {
    const t = tasuj(TALIA.slice(), l), [a, b] = m.punkty, z = !m.nr || (a === b && m.wyg < 0) ? m.start : a !== b ? (a < b ? 0 : 1) : 1 - m.wyg;
    return { n: 2, rece: [t.splice(0, 18), t.splice(0, 18)], kot: t, zdob: [0, 0], zebr: [], zn: [[], []], prz: [[], []], now: [-1, -1], stol: null, faza: 'daj', wyb: [null, null], otrz: [null, null], start: z, tura: 0, kostka: 1, ma: -1, pyt: false, zk: m.o.kostka !== 'nie', pkt: m.punkty.slice(), cel: +m.o.do, nt: 0, wyg: -1, odd: false, zd: [], pauza: 0, koniec: false };
  },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.kot, ...s.zebr, ...(s.stol ? s.stol.m : []), ...s.otrz.filter(k => k !== null)],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p], L = []; if (s.faza === 'daj') return h.map(o => ({ o })); if (s.faza === 'wstaw') return [-1, ...h].map(v => ({ v })); if (s.faza === 'kostka') return ['tak', 'nie'];
    if (!s.stol) { for (let i = 0; i < h.length; i++) for (let n = 1; n < 6 && i + n <= h.length; n++) { const g = h.slice(i, i + n); if (typ(g)) L.push({ g }); } if (s.zk && !s.pyt && s.ma !== 1 - p && s.kostka < 8) L.push('x2'); return L; }
    const m = s.stol.m, n = m.length, t = typ(m); for (let i = 0; i + n <= h.length; i++) { const g = h.slice(i, i + n); if (typ(g) === t && hi(g) > hi(m)) L.push({ g }); } for (const k of h) if (poDod(m, k)) L.push({ d: k });
    for (const w of m) for (const za of [-1, ...h]) L.push({ w, za }); for (const k of h) { const z = zaL(h, k); for (const za of [-1, ...h]) if (za !== k && za !== z) L.push({ p: k, za }); } L.push('pas'); return L;
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p; s.zd = [];
    if (s.faza === 'daj') { s.wyb[p] = r.o; if (!p) { s.tura = 1; return; } s.wyb.forEach((k, g) => { wez(s, g, k); s.otrz[1 - g] = k; }); s.zd.push(`Oddajesz ${karta(s.otrz[1])}, dostajesz ${karta(s.otrz[0])}`); s.wyb = [null, null]; s.faza = 'wstaw'; s.tura = 0; s.pauza++; return; }
    if (s.faza === 'wstaw') { const k = s.otrz[p]; s.rece[p] = wstaw(s.rece[p], k, r.v); s.zn[p].push(k); s.now[p] = k; s.otrz[p] = null; if (!p) { s.tura = 1; return; } s.faza = 'gra'; s.tura = s.start; s.pauza++; s.zd.push(`${N[1]} wstawia ${karta(k)} na ${s.rece[1].indexOf(k) + 1}. miejsce. ${s.start ? 'Zaczyna bot' : 'Zaczynasz ty'}`); return; }
    if (r === 'x2') { s.faza = 'kostka'; s.tura = q; s.pauza++; return; }
    if (s.faza === 'kostka') { s.tura = q; s.faza = 'gra'; if (r === 'nie') { s.koniec = true; s.wyg = q; s.odd = true; return; } s.kostka *= 2; s.ma = p; s.pyt = true; return; }
    s.pyt = false; s.nt++;
    if (r.g || r.d !== undefined) { let m = r.g; if (r.g) { if (s.stol) zdobyl(s, p, s.stol.m); } else m = poDod(s.stol.m, r.d); for (const k of r.g || [r.d]) wez(s, p, k); s.stol = { m: m.slice(), kto: p }; s.tura = q; wyszedl(s, p); }
    else { if (r.w !== undefined) { s.stol.m = s.stol.m.filter(x => x !== r.w); s.rece[p] = wstaw(s.rece[p], r.w, r.za); s.zn[p].push(r.w); s.now[p] = r.w; } else if (r !== 'pas') { s.rece[p] = przenies(s.rece[p], r.p, r.za); if (!s.prz[p].includes(r.p)) s.prz[p].push(r.p); s.now[p] = r.p; } zdobyl(s, s.stol.kto, s.stol.m); s.stol = null; s.tura = q; s.pauza++; }
    if (!s.koniec && s.nt >= LIMIT) s.koniec = true;
  },
  naraz: s => s.faza === 'daj' || s.faza === 'wstaw', horyzont: 160, zdarzenia: s => s.zd,
  punkty: s => s.wyg < 0 ? 0 : s.kostka * (s.odd ? 1 : 1 + premia(s.zdob[s.wyg])),
  wynik(s) {
    const w = s.wyg, v = G.punkty(s), z = s.zdob[w]; if (w < 0) return { punkty: [0, 0], opis: `<strong>Bez rozstrzygnięcia</strong><br>${LIMIT} ruchów i nikt nie wyszedł.` };
    return { punkty: w ? [0, v] : [v, 0], opis: `<strong>${s.odd ? (w ? 'Oddajesz rozdanie' : 'Bot oddaje rozdanie') : w ? 'Bot pozbył się kart' : 'Pozbyłeś się kart'}: ${w ? 'bot' : 'ty'} +${v}</strong>${s.odd ? '' : `<br>za wyjście 1${premia(z) ? `, za ${premia(z) > 1 ? 30 : 25} zdobytych kart ${premia(z)}` : ''}${s.kostka > 1 ? `, razy ${s.kostka}` : ''} (zdobyte: ${z}, razem z czterema z boku)`}<br>Z boku leżały: ${karty(sortuj(s.kot))}` };
  },
  zamknij(m, s) { m.wyg = s.wyg; }, koniecMeczu(m) { const [a, b] = m.punkty; if (Math.max(a, b) < +m.o.do) return null; return { wygrana: a > b, tekst: `${a > b ? 'Wygrana' : 'Przegrana'} ${a} : ${b}` }; },
  // Skład ręki rywala jest prawie znany (nieznane tylko, które cztery karty leżą z boku), nieznana jest kolejność. Karty jawne zostają na miejscach, a obok nich i obok kart przestawionych pasują sąsiedzi: rywal po to je tam położył.
  losuj(s, ja, l) {
    const d = kopia(s), q = 1 - ja, h = s.rece[q], zn = new Set(s.zn[q]), u = tasuj([...h.filter(k => !zn.has(k)), ...s.kot], l), b = h.map(k => zn.has(k) ? k : u.pop()), wolne = []; h.forEach((k, i) => { if (!zn.has(k)) wolne.push(i); });
    if (wolne.length) { let c = koszt(b); h.forEach((k, i) => { if (!zn.has(k) && !s.prz[q].includes(k)) return; if (l() < .25) return; for (let t = 0; t < 10; t++) { const x = i + Math.floor(l() * 3) - 1; if (x < 0 || x >= h.length || zn.has(h[x])) continue; const y = Math.floor(l() * (wolne.length + u.length)), T = y < wolne.length ? b : u, j = y < wolne.length ? wolne[y] : y - wolne.length; if (T === b && j === x) continue; const z = b[x]; b[x] = T[j]; T[j] = z; const v = koszt(b); if (v <= c) c = v; else { T[j] = b[x]; b[x] = z; } } }); }
    const na = k => { const i = h.indexOf(k); return i < 0 ? k : b[i]; }; d.rece[q] = b; d.kot = u; d.prz[q] = s.prz[q].map(na); d.now[q] = na(s.now[q]); if (s.wyb[q] !== null) d.wyb[q] = los1(G.kandydaci({ ...d, tura: q }, b.map(o => ({ o }))), l).o; return d;
  },
  /** Szansa gracza 0 na wygranie rozdania, na oko z obu rąk. */
  szansaR: s => 1 / (1 + Math.exp(-(koszt(s.rece[1]) - koszt(s.rece[0]) + (s.tura ? -1 : 1)) * NACH)),
  ocena(s) { const [a, b] = s.pkt, D = s.cel; let v; if (s.koniec) { const x = G.punkty(s); v = s.wyg < 0 ? szansa(a, b, D) : s.wyg ? szansa(a, b + x, D) : szansa(a + x, b, D); } else { const p = G.szansaR(s), k = s.kostka; v = p * (szansa(a + k, b, D) + szansa(a + 2 * k, b, D)) / 2 + (1 - p) * (szansa(a, b + k, D) + szansa(a, b + 2 * k, D)) / 2; } v = 2 * v - 1; return [v, -v]; },
  /** Dogrywki z rąk wylosowanych z miejsca p: { p: szansa na rozdanie, raz: średnia ocena przy obecnej stawce, dwa: przy podwojonej }. */
  dogrywki(s, p, n, l) { let w = 0, raz = 0, dwa = 0; for (let i = 0; i < n; i++) { const d = G.losuj(s, p, l); d.zk = false; if (d.faza === 'kostka') { d.faza = 'gra'; d.tura = 1 - d.tura; } while (!d.koniec) G.graj(d, G.szybki(d, G.ruchy(d), l)); if (d.wyg === p) w++; raz += G.ocena(d)[p]; d.kostka *= 2; dwa += G.ocena(d)[p]; } return { p: w / n, raz: raz / n, dwa: dwa / n }; },
  // Kostkę rozstrzyga nie drzewo, tylko dogrywki: w drzewie obie odpowiedzi miały za mało prób i bot oddawał rozdania, które wygrałby w 46%.
  rada(s, l) {
    const p = s.tura, q = 1 - p, teraz = (d, x) => 2 * szansa(d[p] + (x > 0 ? x : 0), d[q] + (x < 0 ? -x : 0), s.cel) - 1; if (s.faza === 'kostka') return G.dogrywki(s, p, 120, l).dwa >= teraz(s.pkt, -s.kostka) ? 'tak' : 'nie';
    if (s.faza !== 'gra' || s.stol || !s.zk || s.pyt || s.ma === q || s.kostka > 7 || s.pkt[p] + s.kostka >= s.cel || G.dogrywki(s, p, 20, l).p < .5) return null;
    const x = G.dogrywki(s, p, 100, l), biore = teraz(s.pkt, s.kostka), musi = s.pkt[q] + s.kostka >= s.cel; return x.raz < biore && Math.min(x.dwa, biore) > x.raz && x.p >= (musi ? .5 : PROGX) ? 'x2' : null;
  },
  // przestawienia i miejsca wzięcia: tylko te, które najbardziej skracają rękę
  kandydaci(s, L) {
    const p = s.tura, h = s.rece[p], naj = (T, f, n) => T.map(r => [r, f(r)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]); if (s.faza === 'wstaw') return naj(L, r => koszt(wstaw(h, s.otrz[p], r.v)), 4); if (s.faza === 'daj') return naj(L, r => koszt(h.filter(k => k !== r.o)) + R(r.o) * .02, 7); if (s.faza !== 'gra') return L; if (!s.stol) return L.filter(r => r !== 'x2');
    return [...L.filter(r => r.g || r.d !== undefined), ...naj(L.filter(r => r.w !== undefined), r => koszt(wstaw(h, r.w, r.za)), 2), ...naj(L.filter(r => r.p !== undefined || r === 'pas'), r => r === 'pas' ? koszt(h) : koszt(przenies(h, r.p, r.za)), 3)];
  },
  szybki(s, L, l) {
    const p = s.tura, h = s.rece[p]; if (L.length === 1) return L[0]; if (s.faza === 'kostka') { const x = G.szansaR({ ...s, tura: 1 - p }); return (p ? 1 - x : x) < .22 && s.pkt[1 - p] + s.kostka < s.cel ? 'nie' : 'tak'; } if (s.faza !== 'gra') return los1(G.kandydaci(s, L), l); const t0 = koszt(h); let b = null, bv = -99;
    for (const r of L) { if (!r.g && r.d === undefined) continue; const g = r.g || [r.d], v = t0 - koszt(h.filter(k => !g.includes(k))) + g.length * .12 - (r.g ? R(g[0]) * .02 : 0) + l() * .3; if (v > bv) { bv = v; b = r; } } if (b && (!s.stol || bv > .5)) return b;
    // pas: kilka losowych prób poprawy zamiast pełnego przeglądu (szybkość)
    const miejsce = bez => los1([-1, ...h.filter(k => k !== bez)], l); let q = 'pas', qv = t0; for (let i = 0; i < 8; i++) { let r, v; if (i < 2) { r = { w: los1(s.stol.m, l), za: miejsce() }; v = koszt(wstaw(h, r.w, r.za)); } else { r = { p: los1(h, l) }; r.za = miejsce(r.p); if (r.za === zaL(h, r.p)) continue; v = koszt(przenies(h, r.p, r.za)); } if (v < qv) { qv = v; q = r; } } return q;
  },
  tokeny: (s, r) => typeof r === 'string' ? null : r.g ? r.g.map(k => 'k' + k) : r.o !== undefined ? ['k' + r.o] : r.v !== undefined ? ['m' + r.v] : r.d !== undefined ? ['k' + r.d, 'stol'] : ['k' + (r.w ?? r.p), 'm' + r.za],
  etap: s => s.faza, jednostka: 'rozdania', testM: 40, jawny: () => true, potwierdz: (s, r) => G.etykieta(s, r),
  etykieta(s, r) {
    const g = za => za < 0 ? 'na początek' : `za ${nazwa(za)}`; if (typeof r === 'string') return { pas: 'Pas bez zmian', x2: `Podwajam: gramy za ${2 * s.kostka}`, tak: `Przyjmuję, gramy za ${2 * s.kostka}`, nie: `Oddaję rozdanie za ${s.kostka}` }[r];
    if (r.o !== undefined) return `Oddaj ${nazwa(r.o)}`; if (r.v !== undefined) return `Wstaw ${nazwa(s.otrz[s.tura])} ${g(r.v)}`; if (r.g) return `Zagraj ${r.g.map(nazwa).join(' ')}`; if (r.d !== undefined) return `Dołóż ${nazwa(r.d)}`; return r.w !== undefined ? `Pas, weź ${nazwa(r.w)} ${g(r.za)}` : `Pas, przestaw ${nazwa(r.p)} ${g(r.za)}`;
  },
  opis(s, r) {
    const p = s.tura, h = s.rece[p]; if (r.o !== undefined || r.v !== undefined) return ''; if (typeof r === 'string') return { pas: `pas, bez zmian na ręce; ${s.stol ? zbiera(s, 0) : ''}`, x2: `<b>podwaja</b>: gramy za ${2 * s.kostka}?`, tak: `przyjmuje, gracie za ${2 * s.kostka}`, nie: 'oddaje rozdanie' }[r];
    const co = s.stol && s.stol.m; if (r.g) return `${co ? 'przebija' : 'wychodzi'}, ${opis_(r.g)}: ${karty(r.g)}${co ? `, zbiera ${kart(co.length)}` : ''}`; if (r.d !== undefined) return `dokłada ${karta(r.d)}, ${opis_(poDod(co, r.d))}: ${karty(poDod(co, r.d))}`;
    if (r.w !== undefined) return `pas, bierze ${karta(r.w)} na ${wstaw(h, r.w, r.za).indexOf(r.w) + 1}. miejsce; ${zbiera(s, 1)}`; return `pas, przestawia ${!p || s.zn[p].includes(r.p) ? karta(r.p) : 'zakrytą kartę'} z ${h.indexOf(r.p) + 1}. na ${przenies(h, r.p, r.za).indexOf(r.p) + 1}. miejsce; ${zbiera(s, 0)}`;
  },
  uklady: () => [['Jedna', '7♥', ''], ['Ciąg', '5♣ 6♣ 7♣', 'od 2 do 5 kolejnych w jednym kolorze, rosnąco albo malejąco; 7 i 10 nie sąsiadują'], ['Równe', 'Q♦ Q♠', 'od 2 do 4 kart tej samej wartości']],
  wyjasnij: s => ['Cel: pozbyć się kart jako pierwszy. Układ to karty, które leżą na ręce obok siebie.', 'Przebijasz tym samym rodzajem i tą samą liczbą kart, z wyższą najwyższą kartą. Zbierasz przebity układ.', 'Dokładasz: jedna karta z dowolnego miejsca ręki, jeśli z tym, co leży, tworzy ciąg albo równe. Dotknij karty, potem „dołóż”.', 'Pas: bierzesz jedną kartę ze stołu i wstawiasz ją, gdzie chcesz, albo przestawiasz jedną swoją. Dotknij karty, potem miejsca +. Resztę układu zbiera rywal i on wychodzi.', 'Górny rząd to ręka bota w takiej kolejności, w jakiej ją trzyma: odkryte są karty, które widziałeś. „Niewidziane” to pozostałe karty bota i cztery z boku.', `Punkty: 1 za wyjście, 2, gdy zebrałeś co najmniej 25 kart, 3 od 30. Cztery z boku liczą się wychodzącemu.${s.zk ? ' Razy stawka.' : ''}`, ...(s.zk ? ['Podwajanie: przed swoim wyjściem możesz zaproponować dwa razy większą stawkę. Rywal przyjmuje i tylko on może podwoić następnym razem, albo oddaje rozdanie za dotychczasową stawkę.'] : [])],
  widok(s, ja, U) {
    const q = 1 - ja, h = s.rece[ja], gra = s.faza === 'gra' && !s.koniec, luki = U.gram && (s.faza === 'wstaw' || (gra && s.stol)), wst = luki && (s.faza === 'wstaw' || (U.zazn.length === 1 && /^k/.test(U.zazn[0]))), luka = za => luki ? U.cel('m' + za, '+', 'luka') : '', m = s.stol && s.stol.m, moj = U.gram && gra && m;
    const niew = sortuj([...s.rece[q].filter(k => !s.zn[q].includes(k)), ...s.kot]), rewers = s.rece[q].map(k => { const w = s.koniec || s.zn[q].includes(k); return `<span class="${w ? `k${S(k)}` : 'tyl'}${s.now[q] === k ? ' to' : ''}">${w ? nazwa(k) : ''}</span>`; }).join('');
    const stol = m ? `<div class="karty">${m.map(k => moj ? U.cel('k' + k, nazwa(k), `karta k${S(k)}`) : `<span class="duza">${karta(k)}</span>`).join('')}${moj ? U.cel('stol', 'dołóż', 'dokl') : ''}</div>` : '', info = p => `zebrane ${s.zdob[p]}${s.ma === p ? ', <b>ma kostkę</b>' : ''}`, zna = s.zn[ja].filter(k => h.includes(k));
    return {
      info: s.zk ? [`stawka ${s.kostka}`] : [], gracze: { [q]: { info: `${kart(s.rece[q].length)}, ${info(q)}`, karty: `<div class="rewersy">${rewers}</div>` }, [ja]: { info: info(ja) } },
      srodek: `${stol}${s.koniec ? '' : `<div class="opis">niewidziane, w tym 4 z boku: ${karty(niew)}</div>`}`,
      reka: h.length ? `<div class="karty nieukladane${wst ? ' wst' : ''}">${luka(-1)}${h.map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`) + luka(k)).join('')}</div>${zna.length && !s.koniec ? `<div class="opis">bot zna u ciebie: ${karty(zna)}</div>` : ''}` : '',
      pytanie: !U.gram ? '' : s.faza === 'daj' ? 'Wybierz kartę, którą oddajesz botowi. Wymieniacie się naraz.' : s.faza === 'wstaw' ? `Dostajesz ${karta(s.otrz[ja])}. Wybierz dla niej miejsce.` : s.faza === 'kostka' ? `Bot podwaja. Gracie dalej za ${2 * s.kostka} albo oddajesz rozdanie za ${s.kostka}.` : !m ? 'Wychodzisz: jedna karta albo układ z kart leżących obok siebie.' : `Przebij (${opis_(m)}), dołóż jedną kartę albo pas: weź kartę ze stołu lub przestaw swoją.`,
    };
  },
};
export default G;
