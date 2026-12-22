// Court & Crown (Dustin Gray, 2025): plansza 6 x 6, zdobyć twierdze (asy) rywala; karta z ręki = akcja w swoim kolorze, a w walce liczy się jej wartość. Zasady: gry/wybrane/inne-court-crown.txt, symulator sim/court.mjs.
// s.pl[0-35]: figura albo as na polu (-1 puste), rzędami od góry; gracz 0 ma czarne (dół), gracz 1 czerwone (góra). s.rez: figury poza planszą, s.ul: karty do ulepszania, s.zdob[p]: asy zdobyte przez p.
// s.czyja = czyja tura, s.tura = kto teraz decyduje. Fazy: akcja, walka (obaj wybierają kartę w ciemno, zawsze najpierw gracz 0: s.wyb; 0 = bez karty).
import { S, R, K, karta, ranga, usun, talia, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const KOL = [[3, 0], [2, 1]], CZYJ = [0, 1, 1, 0], ASY = [[25, 28], [7, 10]], MAXT = 100, N = ['Ty', 'Bot'];
const SAS = Array.from({ length: 36 }, (_, i) => { const L = [], w = Math.floor(i / 6), k = i % 6; if (w) L.push(i - 6); if (w < 5) L.push(i + 6); if (k) L.push(i - 1); if (k < 5) L.push(i + 1); return L; });
const odl = (a, b) => Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) + Math.abs(a % 6 - b % 6), wl = k => CZYJ[S(k)], asP = k => R(k) === 14;
const nazwa = k => ranga(R(k)) + ZNAK[S(k)], pole = i => 'ABCDEF'[i % 6] + (Math.floor(i / 6) + 1), twierdze = (s, p) => { const L = []; for (let i = 0; i < 36; i++) if (s.pl[i] >= 0 && asP(s.pl[i]) && wl(s.pl[i]) === p) L.push(i); return L; };
const najm = (t, c) => { let b = 0; for (const k of t) if (S(k) === c && (!b || k < b)) b = k; return b; }; // najniższa karta koloru, 0 = brak
const wart = k => k ? R(k) : 0, akcje = n => n === 1 ? 'Została 1 akcja' : `Masz ${n} akcje`;
function dobierz(s, p) { while (s.rece[p].length < 5) { if (!s.talie[p].length) { if (!s.stosy[p].length) return; s.talie[p] = tasuj(s.stosy[p], losS(s)); s.stosy[p] = []; s.tas = p; } s.rece[p].push(s.talie[p].pop()); } }
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const wyrzuc = (s, p, k) => { usun(s.rece[p], k); s.stosy[p].push(k); };
// po akcji albo walce: następna akcja, a po dwóch dobranie do 5 i tura rywala
function dalej(s) { s.faza = 'akcja'; s.tura = s.czyja; if (s.koniec || s.akcji > 0) return; dobierz(s, s.czyja); if (s.czyja) s.pauza++; s.czyja = s.tura = 1 - s.czyja; s.akcji = 2; if (++s.nr >= 2 * MAXT) { s.koniec = true; s.win = -1; } }
function rozstrzyg(s) {
  const { x, z } = s.walka, p = s.czyja, q = 1 - p, u = s.pl[x], w = s.pl[z], [a, b] = [s.wyb[p], s.wyb[q]], k = wart(a) - wart(b) || R(u) - R(w); if (a) wyrzuc(s, p, a); if (b) wyrzuc(s, q, b);
  const wroc = f => { s.rez[wl(f)].push(f); s.rez[wl(f)].sort((m, n) => m - n); };
  s.ost = { x, z, u, w, a, b, p, k }; s.walka = null; s.wyb = [null, null]; s.pauza++;
  if (k > 0) { if (asP(w)) { s.zdob[p].push(w); if (s.zdob[p].length >= s.cel) { s.koniec = true; s.win = p; } } else wroc(w); s.pl[z] = u; s.pl[x] = -1; } else if (k < 0) { s.pl[x] = -1; wroc(u); }
  dalej(s);
}
// ocena pozycji i szybki gracz do dogrywania prób: jak w sim/court.mjs
const srednia = (s, p) => { let v = 0, n = 0; for (const t of [s.rece[p], s.talie[p], s.stosy[p]]) for (const k of t) { v += R(k); n++; } return v / Math.max(1, n); };
function sila(s, p) { const T = twierdze(s, 1 - p); let v = (2 - s.zdob[1 - p].length) * 5 + srednia(s, p) * .8, naj = 9; for (let i = 0; i < 36; i++) { const u = s.pl[i]; if (u < 0 || asP(u) || wl(u) !== p) continue; let d = 9; for (const a of T) d = Math.min(d, odl(i, a)); v += .5 + (R(u) - 10) * .15 + (6 - d) * .15; if (d < naj) naj = d; } let r = 0; for (const k of s.rece[p]) r += R(k); return v + (8 - naj) * .3 + r * .06; }
function waga(s, r) {
  if (typeof r === 'number') { const v = R(r); return asP(s.pl[s.walka.z]) ? v * v : v * 3; } if (typeof r === 'string') return 1; const p = s.tura;
  if (r.a === 'ulepsz') return s.nr < 16 ? 3 : 1.5; if (r.a === 'wymien') return .6; const T = twierdze(s, 1 - p), dal = i => { let d = 9; for (const a of T) d = Math.min(d, odl(i, a)); return d; };
  if (r.a === 'wystaw') { let g = 9, na = 0; for (let i = 0; i < 36; i++) { const u = s.pl[i]; if (u < 0 || asP(u)) continue; if (wl(u) === p) na++; else g = Math.min(g, odl(i, r.z)); } return (na < 2 ? 5 : 1.5) + (g <= 1 ? 2 : 0) - dal(r.z) * .2 + 1; }
  let hi = 0; for (const k of s.rece[p]) if (k !== r.k && R(k) > hi) hi = R(k); const w = s.pl[r.z]; if (w >= 0) return asP(w) ? (hi >= 6 ? 9 : 4) : hi >= 5 ? 5 : 2; return dal(r.z) < dal(r.x) ? 4 : .4;
}
const zKart = (s, p) => { const T = [...s.rece[p], ...s.talie[p], ...s.stosy[p]]; return KOL[p].map(c => { const t = T.filter(k => S(k) === c).map(R); return `${ZNAK[c]} 2-${Math.max(...t)}`; }).join(', '); };

const G = {
  id: 'court', nazwa: 'Court & Crown', krotko: 'Zdobądź twierdze przeciwnika; karta wydana na ruch przepada dla walki, a talię po drodze ulepszasz', plik: 'wybrane/inne-court-crown.txt',
  wersja: 'we dwoje z botem; ty masz czarne, na dole. Po 100 turach na gracza remis.',
  opcje: [{ id: 'cel', nazwa: 'Gra', lista: [['1', 'krótka: do jednej twierdzy'], ['2', 'oryginał: do dwóch twierdz']] }, { id: 'talia', nazwa: 'Talia na start', lista: [['6', '2-6 (oryginał)'], ['7', '2-7 (późniejsza próba autora)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => N,
  rozdaj(m, l) {
    const lo = +m.o.talia, pl = Array(36).fill(-1); ASY.forEach((a, p) => a.forEach((i, j) => { pl[i] = K(KOL[p][j], 14); })); const zrob = (p, a, b) => KOL[p].flatMap(c => talia(a, b, [c]));
    const s = { n: 2, cel: +m.o.cel, pl, rece: [[], []], talie: [0, 1].map(p => tasuj(zrob(p, 2, lo), l)), stosy: [[], []], rez: [0, 1].map(p => zrob(p, 11, 13).sort((a, b) => a - b)), ul: [0, 1].map(p => zrob(p, lo + 1, 10)), zdob: [[], []], czyja: m.start, tura: m.start, faza: 'akcja', akcji: 2, walka: null, wyb: [null, null], ost: null, tas: -1, nr: 0, win: -1, pauza: 0, koniec: false, ziarno: Math.floor(l() * 1e9) };
    dobierz(s, 0); dobierz(s, 1); return s;
  },
  talia: () => talia(), karty: s => [...s.pl.filter(k => k >= 0), ...[s.rece, s.talie, s.stosy, s.rez, s.ul, s.zdob].flat(2)],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, H = s.rece[p]; if (s.faza === 'walka') return H.length ? H.slice() : ['bezkarty']; if (!H.length) return ['nic'];
    const L = [], T = twierdze(s, p), wolne = [...new Set(T.flatMap(a => SAS[a]))].filter(i => s.pl[i] < 0), cele = KOL[p].map(c => { const C = []; for (let x = 0; x < 36; x++) { const u = s.pl[x]; if (u >= 0 && S(u) === c && !asP(u)) for (const z of SAS[x]) if (s.pl[z] < 0 || wl(s.pl[z]) !== p) C.push([x, z]); } return C; });
    for (const k of H) { const c = S(k), j = KOL[p].indexOf(c); if (najm(s.rez[p], c)) for (const z of wolne) L.push({ a: 'wystaw', k, z }); for (const [x, z] of cele[j]) L.push({ a: 'rusz', k, x, z }); if (najm(s.ul[p], c)) L.push({ a: 'ulepsz', k }); }
    H.forEach((k, i) => { L.push({ a: 'wymien', k }); for (const d of H.slice(i + 1)) L.push({ a: 'wymien', k, d }); }); return L;
  },
  graj(s, r) {
    s.tas = -1; const p = s.tura; if (s.faza === 'walka') { s.wyb[p] = typeof r === 'number' ? r : 0; if (p === 0) s.tura = 1; else rozstrzyg(s); return; }
    s.akcji--; if (r === 'nic') return dalej(s); wyrzuc(s, p, r.k); const c = S(r.k);
    if (r.a === 'wystaw') s.pl[r.z] = usun(s.rez[p], najm(s.rez[p], c)); else if (r.a === 'ulepsz') s.stosy[p].push(usun(s.ul[p], najm(s.ul[p], c))); else if (r.a === 'wymien') { if (r.d) wyrzuc(s, p, r.d); }
    else if (s.pl[r.z] >= 0) { s.walka = { x: r.x, z: r.z }; s.faza = 'walka'; s.tura = 0; return; } else { s.pl[r.z] = s.pl[r.x]; s.pl[r.x] = -1; } dalej(s);
  },
  sam: s => typeof G.ruchy(s)[0] === 'string', naraz: s => s.faza === 'walka', jawny: s => s.faza === 'akcja', miesza: s => s.faza === 'walka',
  wynik(s) { const w = s.win; return { punkty: w < 0 ? [0, 0] : w ? [-1, 1] : [1, -1], opis: `<strong>${w < 0 ? `Remis: ${MAXT} tur bez rozstrzygnięcia` : `${w ? 'Bot zdobył' : 'Zdobywasz'} ${s.cel === 1 ? 'twierdzę' : 'obie twierdze'}`}</strong>` }; },
  koniecMeczu: m => { if (!m.nr) return null; const x = m.punkty[0]; return { wygrana: x > 0 ? true : x < 0 ? false : null, tekst: x > 0 ? 'Wygrana' : x < 0 ? 'Przegrana' : 'Remis' }; },
  // ukryte: ręka rywala i kolejność obu talii; wybór rywala w trwającej walce zgadywany jak w szybkiej grze
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, u = tasuj([...s.rece[q], ...s.talie[q]], l); d.rece[q] = u.splice(0, s.rece[q].length); d.talie[q] = u; tasuj(d.talie[ja], l); d.ziarno = Math.floor(l() * 1e9); if (d.wyb[q]) { d.tura = q; d.wyb[q] = G.szybki(d, d.rece[q], l); d.tura = s.tura; } return d; },
  horyzont: 30, ocena(s) { const v = s.koniec ? (s.win < 0 ? 0 : s.win ? -1 : 1) : Math.tanh((sila(s, 0) - sila(s, 1)) * .275) * .95; return [v, -v]; },
  // na akcję idzie najniższa karta koloru, na wymianę dwie najniższe (tylko dla bota)
  kandydaci(s, L) { if (s.faza !== 'akcja' || L.length < 2) return L; const H = s.rece[s.tura].slice().sort((a, b) => R(a) - R(b)), n = KOL[s.tura].map(c => najm(H, c)); return L.filter(r => r.a === 'wymien' ? r.k + (r.d || 0) === H[0] + (H[1] || 0) && (r.d || H.length < 2) : n.includes(r.k)); },
  szybki(s, L, l) { let T = G.kandydaci(s, L), suma = 0; if (!T.length) T = L; const W = T.map(r => { const w = waga(s, r), v = s.faza === 'walka' ? w : w * w; suma += v; return v; }); let x = l() * suma; for (let i = 0; i < T.length; i++) if ((x -= W[i]) <= 0) return T[i]; return T[T.length - 1]; },
  tokeny: (s, r) => r.a === 'wystaw' ? ['k' + r.k, 'f' + r.z] : r.a === 'rusz' ? ['k' + r.k, 'f' + r.x, 'f' + r.z] : ['k' + r.k, ...(r.d ? ['k' + r.d] : []), r.a],
  etap: s => s.faza, jednostka: 'wygrana 1, przegrana -1', testM: 32, bezPunktow: true, tytul: (m, s) => `tura ${Math.floor(s.nr / 2) + 1}`,
  opis(s, r) { if (s.faza === 'walka') return ''; if (r === 'nic') return 'brak kart, akcja przepada'; const p = s.tura, c = S(r.k), od = `odrzucone ${karta(r.k)}${r.d ? ` ${karta(r.d)}` : ''}`; return r.a === 'wystaw' ? `${od}: ${karta(najm(s.rez[p], c))} wchodzi na ${pole(r.z)}` : r.a === 'ulepsz' ? `${od}: do talii ${karta(najm(s.ul[p], c))}` : r.a === 'wymien' ? `${od} na wymianę` : `${od}: ${karta(s.pl[r.x])} z ${pole(r.x)} ${s.pl[r.z] >= 0 ? `atakuje ${karta(s.pl[r.z])} na` : 'na'} ${pole(r.z)}`; },
  zdarzenia(s, r, przed) { const o = s.ost, t = s.tas < 0 ? [] : [`${N[s.tas]}: talia wyczerpana, przetasowane odrzucone`]; if (!o || o === przed) return t; const kto = (f, k) => `${karta(f)} ${k ? `z kartą ${karta(k)}` : 'bez karty'}`, rowne = wart(o.a) === wart(o.b);
    return [`walka na ${pole(o.z)}: ${kto(o.u, o.a)}, ${kto(o.w, o.b)}. ${o.k > 0 ? `${rowne ? 'Równe karty, wyższa figura: ' : ''}${asP(o.w) ? `${N[o.p]}: twierdza ${karta(o.w)} zdobyta` : `${karta(o.w)} wraca do rezerwy, ${karta(o.u)} zajmuje pole`}` : o.k < 0 ? `${rowne ? `Równe karty, ${asP(o.w) ? 'twierdza się broni' : 'wyższa figura'}: ` : ''}${karta(o.u)} wraca do rezerwy` : 'Pełny remis: atakujący zostaje, gdzie był'}`, ...t]; },
  etykieta(s, r) { if (typeof r === 'number') return `Walcz kartą ${nazwa(r)}`; if (typeof r === 'string') return r === 'nic' ? 'Brak kart' : 'Walka bez karty'; const p = s.tura, c = S(r.k); return r.a === 'wystaw' ? `${nazwa(r.k)}: wystaw ${nazwa(najm(s.rez[p], c))} na ${pole(r.z)}` : r.a === 'ulepsz' ? `${nazwa(r.k)}: weź do talii ${nazwa(najm(s.ul[p], c))}` : r.a === 'wymien' ? `Wymień ${nazwa(r.k)}${r.d ? ` ${nazwa(r.d)}` : ''}` : `${nazwa(r.k)}: ${nazwa(s.pl[r.x])} ${s.pl[r.z] >= 0 ? `atakuje ${nazwa(s.pl[r.z])}` : `na ${pole(r.z)}`}`; },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => [`Cel: ${s.cel === 1 ? 'zdobyć jedną z dwóch twierdz' : 'zdobyć obie twierdze'} (asów) bota. Twoje są czarne, na dole.`, 'W turze dwie akcje. Każda kosztuje odrzucenie karty z ręki i działa w kolorze tej karty; jej wartość nie ma wtedy znaczenia. Po turze dobierasz do 5.',
    'Wystaw: karta, potem puste pole obok (nie po skosie) którejś z twoich twierdz. Wchodzi najniższa figura tego koloru z rezerwy: W, potem D, potem K.', 'Rusz: karta, potem figura tego koloru, potem sąsiednie pole. Wejście na pole bota to atak.', 'Ulepsz: karta, potem Ulepsz. Najniższa z odłożonych kart tego koloru trafia na twoje odrzucone, więc przyjdzie po przetasowaniu.', 'Wymień: jedna albo dwie dowolne karty, potem Wymień.',
    'Walka: obaj wybierają kartę z ręki w ciemno, wyższa wygrywa. Remis: wyższa figura (W, D, K, as). Pełny remis: atakujący zostaje na swoim polu. Pokonana figura wraca do rezerwy, zdobyta twierdza znika. Obie karty na odrzucone; obrońca dobiera dopiero po swojej turze.', 'Przy graczu: „karty” to zakres wartości w jego talii razem z ręką i odrzuconymi.'],
  widok(s, ja, U) {
    const q = 1 - ja, gra = U.gram && s.faza === 'akcja', wal = s.walka, zn = t => t.length ? t.map(karta).join(' ') : '—', stos = p => { const t = s.stosy[p]; return KOL[p].map(c => { const x = t.filter(k => S(k) === c).map(R).sort((a, b) => b - a); return x.length ? `<span class="k${c}">${ZNAK[c]}</span> ${x.join(' ')}` : ''; }).filter(Boolean).join(' · ') || '—'; };
    const inf = p => `${p === ja ? '' : `ręka ${s.rece[p].length} · `}talia ${s.talie[p].length} · karty ${zKart(s, p)}<br>rezerwa ${zn(s.rez[p])}<br>odrzucone ${stos(p)}`;
    const f = i => { const u = s.pl[i], kl = u < 0 ? '' : (wl(u) === ja ? ' moj' : ' jego') + (asP(u) ? ' tw' : ''); return U.cel('f' + i, u < 0 ? '·' : `<span class="k${S(u)}">${nazwa(u)}</span>`, `pole${kl}${wal && (wal.x === i || wal.z === i) ? ' bitwa' : ''}`); };
    const plansza = `<div class="court"><i></i>${[...'ABCDEF'].map(x => `<i>${x}</i>`).join('')}${[0, 1, 2, 3, 4, 5].map(w => `<i>${w + 1}</i>${[0, 1, 2, 3, 4, 5].map(k => f(w * 6 + k)).join('')}`).join('')}</div>`;
    const H = s.rece[ja].slice().sort((a, b) => S(b) - S(a) || R(a) - R(b)), nast = KOL[ja].map(c => najm(s.ul[ja], c)).filter(Boolean), reka = `<div class="karty">${H.map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}${gra ? (nast.length ? U.cel('ulepsz', `Ulepsz: ${nast.map(nazwa).join(' ')}`) : '') + U.cel('wymien', 'Wymień') : ''}</div>`;
    const pyt = !U.gram ? '' : s.faza === 'walka' ? (() => { const at = s.czyja === ja, moja = s.pl[at ? wal.x : wal.z], jego = s.pl[at ? wal.z : wal.x], d = R(moja) - R(jego); return `${at ? 'Atakujesz' : 'Bot atakuje'}: twoja figura ${karta(moja)}, bota ${karta(jego)}. Którą kartą walczysz? Równe karty: ${d > 0 ? 'wygrywasz' : d < 0 ? 'przegrywasz' : 'nic się nie dzieje'}.`; })() : `${akcje(s.akcji)}: wskaż kartę, potem pole, Ulepsz albo Wymień.`;
    return { info: [`twierdze: ty ${twierdze(s, ja).length}, bot ${twierdze(s, q).length}`], gracze: { [q]: { info: inf(q) }, [ja]: { info: inf(ja) } }, srodek: plansza, reka, pytanie: pyt };
  },
};
export default G;
