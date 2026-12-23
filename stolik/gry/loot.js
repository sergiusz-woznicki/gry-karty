// Loot the Loop (Wil Su), solo: talia to świątynia w kształcie pętli, chodzisz po niej, przekładając karty na spód. Zasady: gry/wybrane/solo-loot-the-loop.txt, sim/loot.mjs.
import { K, S, R, talia, karta, ile_, kart } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
// d: talia od wierzchu (d[0] = tu stoisz), z: równolegle, czy karta zakryta; not: ścieżki (do 3 kart); lup: zdobyte
const JOKER = K(4, 1), TALIA = [...talia(1, 13), JOKER], liczba = k => S(k) < 4 && R(k) > 1 && R(k) < 11, as = k => S(k) < 4 && R(k) === 1, figura = k => S(k) < 4 && R(k) > 10, asy = s => s.lup.filter(as).length, WYJSCIE = 'joker (wyjście)';
export const kroki = s => [...new Set([0, 1].filter(i => !s.z[i] && liczba(s.d[i])).map(i => R(s.d[i])))]; // dozwolone długości marszu
function ruchy(s) { if (s.koniec) return []; const L = kroki(s).map(v => ({ v })); if (s.z[0]) L.push('patrz'); else if (liczba(s.d[0]) && s.not.length < 3) L.push('odloz'); for (const k of s.not) L.push('w' + k); return L; }
const przegrana = (s, p) => { s.koniec = true; s.czemu = p; };
function graj(s, r) { s.ost = null; if (r === 'patrz') { s.z[0] = s.z[1] = false; } else if (r === 'odloz') { s.not.push(s.d.shift()); s.z.shift(); } else if (typeof r === 'string') { const k = +r.slice(1); s.not.splice(s.not.indexOf(k), 1); s.d.unshift(k); s.z.unshift(false); }
  else { s.d.push(...s.d.splice(0, r.v)); s.z.push(...s.z.splice(0, r.v)); s.marsz++; const k = s.d[0]; if (!s.z[0]) { if (figura(k)) return przegrana(s, 'pulapka'); if (k === JOKER) { if (asy(s) === 4) { s.koniec = s.wygrana = true; return; } } else { s.lup.push(s.d.shift()); s.z.shift(); s.ost = k; } } }
  if (!ruchy(s).length) przegrana(s, 'ruch'); }
// --- podpowiedź: kod karty: 0 wyjście, 1 as, 2-10 liczba, 11 figura, +16 zakryta ---
const kod = (k, z) => (k === JOKER ? 0 : Math.min(R(k), 11)) + (z ? 16 : 0), licz = c => c > 1 && c < 11, lekki = s => ({ d: s.d.map((k, i) => kod(k, s.z[i])), n: s.not.map(R).sort((a, b) => a - b), as: asy(s), k: null });
// układy wierzchu i notatek osiągalne odkładaniem i przywracaniem (p: droga do nich), a z każdego marsz albo rozejrzenie się
function plany(s) { const L = [], byl = new Set(), kol = [{ g: [], i: 0, n: s.n, p: [] }]; for (let q = 0; q < kol.length; q++) { const x = kol[q], key = x.n + '|' + [...x.g, ...s.d.slice(x.i, x.i + 9 - x.g.length)]; /* ten sam wygląd talii i notatek */ if (byl.has(key)) continue; byl.add(key); const T = [...x.g, ...s.d.slice(x.i, x.i + 2)], n = x.g.length;
    if (T[0] > 15) L.push({ ...x, v: 0, cel: 99, kl: key }); for (const v of new Set([T[0], T[1]])) if (licz(v)) L.push({ ...x, v, kl: key, cel: v < n ? x.g[v] : s.d[x.i + v - n] ?? T[0] });
    if (licz(T[0]) && x.n.length < 3) kol.push({ g: x.g.slice(1), i: n ? x.i : x.i + 1, n: [...x.n, T[0]].sort((a, b) => a - b), p: [...x.p, 'odloz'] }); x.n.forEach((c, j) => { if (n < 3 && x.n.indexOf(c) === j) kol.push({ g: [c, ...x.g], i: x.i, n: x.n.filter((_, q) => q !== j), p: [...x.p, c] }); }); } return L; }
function wykonaj(s, m) { let d = [...m.g, ...s.d.slice(m.i)]; const e = { d, n: m.n, as: s.as, k: null }, odkryj = () => { if (d[0] > 15) { d[0] -= 16; if (d[1] > 15) d[1] -= 16; } }; if (m.cel !== 99) { d = [...d.slice(m.v), ...d.slice(0, m.v)]; const c = d[0]; if (c === 11) e.k = 0; else if (!c) { if (s.as === 4) e.k = 1; } else if (c < 11) { d.shift(); if (c === 1) e.as++; } } if (e.k === null) odkryj(); e.d = d; return e; }
const wart = (s, m) => (m.cel === 0 ? (s.as === 4 ? 100 : 1) : m.cel === 1 ? 20 : m.cel === 99 ? 1 + 1.2 * (3 - m.n.length) : (m.cel > 15 ? 2 : .5) + .3 * m.n.length);
// najlepsze na oko plany z tego miejsca, zawsze w tej samej kolejności, niezależnie od tego, co akurat jest w notatkach, a co na wierzchu (inaczej podpowiedź krąży)
function czolo(s, ile) { const L = plany(s).filter(m => m.cel !== 11); for (const m of L) { m.o = wart(s, m); m.kl = `${m.cel} ${m.v} ${m.kl}`; } return L.sort((a, b) => b.o - a.o || (a.kl < b.kl ? -1 : 1)).slice(0, ile); }
function dalej(s, m, g) { if (m.cel === 0 && m.o > 90) return m.o; const e = wykonaj(s, m); return m.o + (g > 1 && e.k === null ? .85 * plan(e, g - 1) : 0); }
function plan(s, g) { let v = -8; for (const m of czolo(s, 5)) v = Math.max(v, dalej(s, m, g)); return v; }
/** Podpowiedź: plan na G marszów, uśredniony po PR losowych rozkładach zakrytych kart (prawdziwych nie zna). */
export function rada(s, G = 3, PR = 10) { const e = lekki(s), C = czolo(e, 10); if (!C.length) return ruchy(s)[0] ?? null; for (const m of C) m.w = -.001 * m.p.length; // przy równych krótsza droga
  if (C.length > 1) { const zak = e.d.filter(c => c > 15).sort((a, b) => a - b), l = los(s.marsz * 97 + zak.length); for (let q = 0; q < PR; q++) { const u = tasuj(zak.slice(), l); let j = 0; const d = { ...e, d: e.d.map(c => c > 15 ? u[j++] : c) }; for (const m of C) m.w += dalej(d, m, G); } }
  const m = C.reduce((a, b) => b.w > a.w + 1e-9 ? b : a), p = m.p[0]; return p === 'odloz' ? p : p ? 'w' + s.not.find(k => R(k) === p) : m.cel === 99 ? 'patrz' : ruchy(s).find(r => r.v === m.v); }
const co = (s, i) => s.z[i] ? 'zakryta karta' : s.d[i] === JOKER ? WYJSCIE : karta(s.d[i]);
const G = {
  id: 'loot', nazwa: 'Loot the Loop', krotko: 'Złodziej w okrągłej świątyni: zbierz cztery asy, omiń pułapki i wyjdź, zanim zostaną same pułapki', plik: 'wybrane/solo-loot-the-loop.txt',
  wersja: 'pełne zasady. Talia leży cała na ekranie jako pętla, a aplikacja sama liczy kroki: klikasz miejsce, do którego idziesz.',
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { return { n: 1, o: m.o, d: tasuj(TALIA.slice(), l), z: Array(53).fill(true), not: [], lup: [], marsz: 0, ost: null, tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: null }; },
  ruchy, graj,
  wynik(s) { const a = asy(s); return { punkty: [s.wygrana ? s.lup.length : a - 5], opis: s.wygrana ? '<strong>Wyjście!</strong> Cztery klejnoty są twoje' : `<strong>Koniec</strong>: ${s.czemu === 'pulapka' ? `pułapka ${karta(s.d[0])}` : 'nie ma dokąd iść'}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? `Łup: ${kart(m.punkty[0])}` : `Klejnoty: ${m.punkty[0] + 5} z 4` } : null,
  losuj(s, kto, l) { const d = kopia(s), u = tasuj(d.d.filter((_, i) => d.z[i]), l); let j = 0; d.d = d.d.map((k, i) => d.z[i] ? u[j++] : k); return d; }, rada: s => rada(s), ocena: s => [s.wygrana ? 10 + s.lup.length : asy(s) - (s.koniec ? 5 : 0)],
  szybki(s, L) { const r = rada(s, 1, 1); return L.find(x => x === r) ?? L[0]; },
  tokeny: (s, r) => typeof r === 'string' ? null : ['x' + r.v],
  etykieta: (s, r) => r === 'patrz' ? 'Rozejrzyj się' : r === 'odloz' ? `Odłóż ${karta(s.d[0])}` : typeof r === 'string' ? `Wróć ${karta(+r.slice(1))}` : `marsz o ${r.v}: ${co(s, r.v % s.d.length)}`, opis: (s, r) => G.etykieta(s, r),
  bezPunktow: true, bezDziennika: true, jednostka: 'karty łupu albo brakujące klejnoty i wyjście (minus)', testM: 6,
  widok(s, ja, U) {
    const v = new Set(s.koniec ? [] : kroki(s)), a = asy(s), mo = i => s.z[i] ? '' : U.moc(s.d[i]), f = k => s.z[k] ? '·' : s.d[k] === JOKER ? '★' : karta(s.d[k]);
    return { info: [`klejnoty <b>${a}</b> z 4`, `łup <b>${s.lup.length}</b>`, `zakryte <b>${s.z.filter(x => x).length}</b>`],
      srodek: `<div class="petla">${s.d.map((k, i) => { const kl = `pp${i < 2 ? ' tu' : ''}${s.z[i] ? ' zak' : figura(k) ? ' pul' : ''}`; return v.has(i) ? U.cel('x' + i, f(i) + mo(i), kl + ' dokad') : `<span class="${kl}">${f(i)}${mo(i)}</span>`; }).join('')}</div><div class="opis">notatki: ${s.not.length ? s.not.map(karta).join(' ') : 'puste'} (${s.not.length} z 3)${s.ost ? `, właśnie zdobyta ${karta(s.ost)}` : ''}</div>`, reka: '',
      pytanie: s.koniec ? '' : v.size ? 'Kliknij pole w grubej ramce, żeby tam pójść.' : s.z[0] ? 'Stoisz na zakrytej karcie.' : 'Stąd nie ma marszu: przywróć notatkę na wierzch.' }; },
  wyjasnij: () => ['Plansza to cała talia od wierzchu, rzędami. Pierwsza karta to miejsce, w którym stoisz, za ostatnią znowu jest pierwsza. Kropka to karta zakryta.', '<b>Marsz</b>: liczba na pierwszej albo drugiej karcie mówi, o ile kart idziesz. Aplikacja odlicza sama: możliwe cele mają grubą ramkę. Karty, które mijasz, idą na koniec.', 'Lądujesz na odkrytej liczbie albo asie: zabierasz kartę. Na figurze: przegrywasz. Na zakrytej: nic się nie dzieje, nawet jeśli to figura.', '<b>Rozejrzyj się</b>: gdy stoisz na zakrytej, odkrywasz ją i następną. Karty odkrytej w ten sposób nie zabierasz, trzeba na niej wylądować.', '<b>Odłóż</b>: liczbę, na której stoisz, bierzesz do notatek (najwyżej trzy). <b>Wróć</b>: kładziesz ją z powrotem na wierzch. Jedno i drugie przesuwa wszystkie odległości o jeden.', '★ to wyjście. Wygrywasz, gdy na nim wylądujesz z czterema asami. Wynik to liczba zdobytych kart, więc wolno jeszcze zostać i zbierać.'],
  karty: s => [...s.d, ...s.not, ...s.lup], talia: TALIA,
};
export default G;
