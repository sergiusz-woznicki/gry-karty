// Patroni: siedmiu patronów (rangi 2-8), cztery akcje na rundę: schowaj, odrzuć, dar, spór. Zasady: gry/wybrane/inne-patroni.txt (na podst. Hanamikoji), symulator sim/patroni.js.
import { S, R, K, karta, usun, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const ILE = { 2: 2, 3: 2, 4: 3, 5: 3, 6: 3, 7: 4, 8: 4 }, PAT = [2, 3, 4, 5, 6, 7, 8], AKCJE = { S: 'Schowaj', O: 'Odrzuć', D: 'Dar', P: 'Spór' }, ILEK = { S: 1, O: 2, D: 3, P: 4 }; const PRZYCISK = { S: 'Schowaj 1', O: 'Odrzuć 2', D: 'Dar 3 (2+1)', P: 'Spór 4 (2+2)' };
const TALIA = PAT.flatMap(r => Array.from({ length: ILE[r] }, (_, s) => K(s, r))), nazwa = k => R(k) + ZNAK[S(k)];
const PARY = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
function podzbiory(t, n) { const o = [], a = []; const f = i => { if (a.length === n) { o.push(a.slice()); return; } for (let j = i; j < t.length; j++) { a.push(t[j]); f(j + 1); a.pop(); } }; f(0); return o; }
const strony = (s, p, ukryte) => { const c = {}; for (const r of PAT) c[r] = 0; for (const k of s.strona[p]) c[R(k)]++; if (ukryte) for (const k of s.schowane[p]) c[R(k)]++; return c; };
function tura(s, p) { s.tura = p; s.faza = 'gra'; if (s.talia.length) s.reka[p].push(s.talia.pop()); }
function dalej(s, p) { s.ruch++; s.pauza++; if (s.ruch < 8) return tura(s, 1 - p); // koniec rundy: schowane na wierzch, patroni przechodzą
  const a = strony(s, 0, true), b = strony(s, 1, true); s.przed = s.pat.slice(); PAT.forEach((r, i) => { if (a[r] > b[r]) s.pat[i] = 0; else if (b[r] > a[r]) s.pat[i] = 1; }); s.koniec = true; }
const ilu = (pat, p) => pat.filter(x => x === p).length;
const G = {
  id: 'patroni', nazwa: 'Patroni', krotko: 'Siedmiu patronów, cztery akcje: schowaj, odrzuć, dar, spór (w stronę Hanamikoji)', plik: 'wybrane/inne-patroni.txt',
  wersja: 'we dwoje z botem, bez punktów: wygrywa czterech patronów. Runda to jedno rozdanie; patroni zostają tam, gdzie są.',
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2), pat: Array(7).fill(-1) }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), s = { n: 2, odl: t.pop(), reka: [t.splice(0, 6), t.splice(0, 6)], talia: t, strona: [[], []], schowane: [[], []], odrzucone: [[], []], uzyte: [[], []], pat: m.pat.slice(), przed: null, pokaz: null, ruch: 0, faza: 'gra', pauza: 0, koniec: false, ost: null, tura: 0 }; tura(s, (m.start + m.nr) & 1); return s; },
  ruchy(s) { if (s.koniec) return [];
    const p = s.tura;
    if (s.faza === 'wybor') return s.pokaz.a === 'D' ? ['w0', 'w1', 'w2'] : ['w0', 'w1'];
    if (s.faza === 'podzial') return ['p0', 'p1', 'p2'];
    const L = []; for (const a of 'SODP') if (!s.uzyte[p].includes(a)) for (const k of podzbiory(s.reka[p], ILEK[a])) L.push({ a, k }); return L;
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p;
    if (s.faza === 'podzial') { const t = s.pokaz.k; s.pokaz.pary = PARY[+r[1]].map(x => x.map(i => t[i])); s.faza = 'wybor'; s.tura = q; return; }
    if (s.faza === 'wybor') { const P = s.pokaz, i = +r[1], gr = P.a === 'D' ? [[P.k[i]], P.k.filter((_, j) => j !== i)] : [P.pary[i], P.pary[1 - i]]; s.strona[p].push(...gr[0]); s.strona[P.p].push(...gr[1]); s.ost = { ...P, wzial: gr[0] }; s.pokaz = null; s.faza = 'gra'; return dalej(s, P.p); }
    for (const k of r.k) usun(s.reka[p], k); s.uzyte[p].push(r.a); s.ost = { a: r.a, p };
    if (r.a === 'S') { s.schowane[p].push(...r.k); return dalej(s, p); }
    if (r.a === 'O') { s.odrzucone[p].push(...r.k); return dalej(s, p); }
    s.pokaz = { a: r.a, p, k: r.k }; if (r.a === 'D') { s.faza = 'wybor'; s.tura = q; } else s.faza = 'podzial';
  },
  wynik(s) { const d = ilu(s.pat, 0) - ilu(s.pat, 1), w = ilu(s.pat, 0) >= 4 ? 4 : ilu(s.pat, 1) >= 4 ? -4 : 0; return { punkty: [d + w, -d - w], opis: `<strong>Patroni: ty ${ilu(s.pat, 0)}, bot ${ilu(s.pat, 1)}</strong>${s.przed ? '<br>' + PAT.filter((_, i) => s.przed[i] !== s.pat[i]).map(r => `${r} → ${s.pat[PAT.indexOf(r)] ? 'bot' : 'ty'}`).join(', ') : ''}` }; },
  zamknij(m, s) { m.pat = s.pat.slice(); },
  koniecMeczu(m) { if (!m.nr) return null; const a = ilu(m.pat, 0), b = ilu(m.pat, 1); if (a < 4 && b < 4 && m.nr < 12) return null; return { wygrana: a === b ? null : a > b, tekst: `${a > b ? 'Wygrałeś' : a < b ? 'Przegrałeś' : 'Remis'}: patroni ${a} : ${b}` }; },
  losuj(s, kto, l) { const d = kopia(s), q = 1 - kto, pula = tasuj([...s.reka[q], ...s.talia, s.odl, ...s.schowane[q], ...s.odrzucone[q]], l); d.reka[q] = pula.splice(0, s.reka[q].length); d.talia = pula.splice(0, s.talia.length); d.odl = pula.pop(); d.schowane[q] = pula.splice(0, s.schowane[q].length); d.odrzucone[q] = pula.splice(0, s.odrzucone[q].length); return d; },
  szybki(s, L, l) {
    if (s.faza !== 'gra') { if (s.faza === 'podzial') return L[Math.floor(l() * 3)]; const P = s.pokaz, cen = t => t.reduce((a, k) => a + 1 / ILE[R(k)], 0); if (P.a === 'D') return 'w' + [0, 1, 2].reduce((a, b) => cen([P.k[b]]) > cen([P.k[a]]) ? b : a); return cen(P.pary[0]) >= cen(P.pary[1]) ? 'w0' : 'w1'; }
    return L[Math.floor(l() * L.length)];
  },
  kandydaci(s, L) { if (s.faza !== 'gra') return L; const w = new Set(); return L.filter(r => { const k = r.a + r.k.map(R).sort().join(''); if (w.has(k)) return false; w.add(k); return true; }); },
  tokeny: (s, r) => typeof r === 'object' ? ['a' + r.a, ...r.k.map(k => 'k' + k)] : null, etap: s => s.faza, bezDziennika: true, jednostka: 'patroni', testM: 60, bezPunktow: true,
  opis(s, r) { const P = s.pokaz, t = x => x.map(karta).join(' '); if (r[0] === 'p') return `podział ${PARY[+r[1]].map(x => t(x.map(i => P.k[i]))).join(' | ')}`; if (r[0] === 'w') { const w = P.a === 'D' ? [P.k[+r[1]]] : P.pary[+r[1]]; return `bierze ${t(w)}, reszta (${t(P.k.filter(k => !w.includes(k)))}) dla: ${P.p ? 'Bot' : 'Ty'}`; }
    return `${AKCJE[r.a].toLowerCase()}: ${(r.a === 'S' || r.a === 'O') && s.tura ? `zakryte karty, ${r.k.length}` : t(r.k)}`; },
  etykieta(s, r) { const P = s.pokaz; if (r[0] === 'p') return PARY[+r[1]].map(x => x.map(i => nazwa(P.k[i])).join(' ')).join('  |  '); if (r[0] === 'w') return `Biorę ${(P.a === 'D' ? [P.k[+r[1]]] : P.pary[+r[1]]).map(nazwa).join(' ')}`; return `${AKCJE[r.a]}: ${r.k.map(nazwa).join(' ')}`; },
  potwierdz: (s, r) => `${AKCJE[r.a]}: ${r.k.map(nazwa).join(' ')}`,
  wyjasnij: () => ['Patron (ranga 2-8) przechodzi na stronę tego, kto ma przy nim więcej jego kart z tej rundy. Remis: zostaje, gdzie był. Wygrywa, kto ma czterech.', 'Na turę: dobierasz kartę i robisz jedną z czterech akcji, każdą raz na rundę.', 'Schowaj: 1 karta zakryta, liczy się na koniec rundy. Odrzuć: 2 karty poza grę. Dar: pokazujesz 3, przeciwnik bierze 1, dwie twoje. Spór: pokazujesz 4 w dwóch parach (ty dzielisz), przeciwnik bierze parę.', 'Klikanie: akcja (przycisk przy ręce), potem karty. Przy sporze po kartach wybierasz podział.', 'Kolumna patrona: kreski u góry to liczba jego kart w grze; liczba nad rangą to karty bota, pod rangą twoje (+ schowane), ◆ patron po tej stronie.'],
  widok(s, ja, U) {
    const q = 1 - ja, ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, a = strony(s, ja, false), b = strony(s, q, false), moje = strony(s, ja, true);
    const kol = PAT.map((r, i) => `<div class="pat"><small>${'▮'.repeat(ILE[r])}</small><b>${s.pat[i] === q ? '◆' : ''}</b><span>${b[r] || ''}</span><b class="ranga">${r}</b><span>${a[r] || ''}${moje[r] > a[r] ? `<small>+${moje[r] - a[r]}</small>` : ''}</span><b>${s.pat[i] === ja ? '◆' : ''}</b></div>`).join('');
    const P = s.pokaz;
    const pok = P ? `<div class="wynik"><b>${P.pary ? P.pary.map(x => x.map(ka).join(' ')).join(' | ') : P.k.map(ka).join(' ')}</b></div>` : '';
    const g = { [q]: { info: `ręka ${s.reka[q].length} · akcje: ${'SODP'.split('').filter(x => !s.uzyte[q].includes(x)).map(x => AKCJE[x].toLowerCase()).join(', ') || 'brak'}${s.koniec ? `<br>schował ${s.schowane[q].map(ka).join(' ')}` : ''}` }, [ja]: { info: `patroni ${ilu(s.pat, ja)}, bot ${ilu(s.pat, q)}${s.schowane[ja].length ? ` · schowane ${s.schowane[ja].map(ka).join(' ')}` : ''}${s.odrzucone[ja].length ? ` · odrzucone ${s.odrzucone[ja].map(ka).join(' ')}` : ''}` } };
    const gram = U.gram && s.faza === 'gra', akcje = gram ? '<div class="rzad">' + 'SODP'.split('').filter(x => !s.uzyte[ja].includes(x)).map(x => U.cel('a' + x, PRZYCISK[x])).join('') + '</div>' : '';
    const reka = s.koniec ? '' : `${akcje}<div class="karty">${s.reka[ja].slice().sort((x, y) => R(x) - R(y) || S(x) - S(y)).map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>`;
    const pyt = s.koniec || s.tura !== ja ? '' : s.faza === 'gra' ? 'Wybierz akcję i karty.' : s.faza === 'podzial' ? 'Podziel cztery karty na dwie pary.' : `Bot ${P.a === 'D' ? 'daje do wyboru trzy karty' : 'dzieli na pary'}: co bierzesz?`;
    return { info: [`runda: tura ${Math.min(8, s.ruch + 1)}/8`], gracze: g, srodek: `<div class="patroni">${kol}</div>${pok}`, reka, pytanie: pyt };
  },
};
export default G;
