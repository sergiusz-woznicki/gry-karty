// Machiavelli: remik, w którym wolno przebudować cały stół. Przebudowę liczy aplikacja: zaznaczasz karty z ręki, a ona sprawdza, czy stół da się ułożyć. Zasady: gry/wybrane/uk-machiavelli.txt.
import { S, R, K, karta, karty, usun, bez, ile, ile_, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { rozdziel } from '../wspolne/lewy.js';
const T52 = [1, ...Array.from({ length: 12 }, (_, i) => i + 2)].flatMap(r => [0, 1, 2, 3].map(c => K(c, r === 1 ? 14 : r))), rg = k => R(k) === 14 ? 1 : R(k); // as: 1 (może być też wysoko)
const LIMIT = { solo: [17, 15, 13], 2: [14, 13, 12], 3: [13, 12, 11] }, kart = n => ile_(n, 'karta', 'karty', 'kart');
// Grupy z resztek jednej rangi: każda 3-4 karty w różnych kolorach. Zwraca listę grup (kolory) albo null.
function grupy(l) { const T = l.reduce((a, b) => a + b, 0); if (!T) return []; if (T < 3) return null; const g = []; const idz = x => { const s = x.map((v, i) => [v, i]).filter(y => y[0] > 0); if (!s.length) return true; if (s.length < 3) return false; s.sort((a, b) => b[0] - a[0]);
  for (const ile of [4, 3]) { if (s.length < ile) continue; const w = s.slice(0, ile).map(y => y[1]); for (const k of w) x[k]--; g.push(w); if (idz(x)) return true; g.pop(); for (const k of w) x[k]++; if (ile === 4 && s.length >= 4) { /* inne trójki z czterech */ for (let o = 0; o < 4; o++) { const w3 = s.slice(0, 4).map(y => y[1]).filter((_, q) => q !== o); for (const k of w3) x[k]--; g.push(w3); if (idz(x)) return true; g.pop(); for (const k of w3) x[k]++; } } } return false; };
  return idz(l.slice()) ? g : null; }
/** Układa karty w poprawne układy (trójki i czwórki tej samej rangi, ciągi od 3 w kolorze, as nisko albo wysoko). Zwraca listę układów albo null.
 *  Rachunek ranga po randze: dla każdego koloru otwarte ciągi długości 1, 2 i 3+; krótkie muszą rosnąć dalej. */
export function uloz(t) {
  const c = Array.from({ length: 4 }, () => Array(15).fill(0)); for (const k of t) c[S(k)][rg(k)]++;
  const wybory = [], zle = new Set();
  // st[s] = [x1, x2, x3]; ranga 14 to as wysoko (tylko przedłużenia)
  const idz = (r, st, h) => { if (r === 15) return st.every(x => !x[0] && !x[1]); const klucz = r + st.flat().join('') + h.join(''); if (zle.has(klucz)) return false;
    const n = [0, 1, 2, 3].map(s => r === 1 ? c[s][1] - h[s] : r === 14 ? h[s] : c[s][r]), opcje = n.map((v, s) => { const [x1, x2, x3] = st[s], o = [], baz = v - x1 - x2; if (baz < 0) return o; for (let e3 = Math.min(x3, baz); e3 >= 0; e3--) for (let nw = r >= 14 ? 0 : baz - e3; nw >= 0; nw--) o.push({ e3, nw, l: baz - e3 - nw, st: [nw, x1, e3 + x2] }); return o; });
    if (opcje.some(o => !o.length)) { zle.add(klucz); return false; }
    const wyb = [], rek = s => { if (s === 4) { const l = wyb.map(x => x.l); if (r === 14 && l.some(x => x)) return false; const g = grupy(l); if (!g) return false; wybory.push({ r, wyb: wyb.slice(), g }); if (idz(r + 1, wyb.map(x => x.st), h)) return true; wybory.pop(); return false; } for (const o of opcje[s]) { wyb.push(o); if (rek(s + 1)) return true; wyb.pop(); } return false; };
    if (rek(0)) return true; zle.add(klucz); return false; };
  let ok = false; const hs = [0, 1, 2, 3].map(s => c[s][1]); for (let m = 0; m < 3 ** 4 && !ok; m++) { const h = [0, 1, 2, 3].map(s => Math.floor(m / 3 ** s) % 3); if (h.some((x, s) => x > hs[s])) continue; wybory.length = 0; zle.clear(); ok = idz(1, [0, 1, 2, 3].map(() => [0, 0, 0]), h); }
  if (!ok) return null;
  // odtworzenie: ciągi jako listy kart
  const pula = t.slice(), wez = (s, r) => { const rr = r === 14 ? 1 : r, k = pula.find(y => S(y) === s && rg(y) === rr); pula.splice(pula.indexOf(k), 1); return k; }, otw = [0, 1, 2, 3].map(() => [[], [], []]), w = [];
  for (const { r, wyb, g } of wybory) { wyb.forEach((o, s) => { const [r1, r2, r3] = otw[s], dl = r3.splice(0, o.e3), zam = r3; for (const u of zam) w.push(u); const n3 = [...r2, ...dl].map(u => (u.push(wez(s, r)), u)), n2 = r1.map(u => (u.push(wez(s, r)), u)), n1 = Array.from({ length: o.nw }, () => [wez(s, r)]); otw[s] = [n1, n2, n3]; }); for (const gr of g) w.push(gr.map(s => wez(s, r))); }
  for (const o of otw) w.push(...o[2]); return w;
}
/** Najwięcej kart z ręki, które da się dołożyć do stołu: zachłannie pojedynczo, parami i trójkami. */
export function najwiecej(stol, reka) { let wy = [], zm = true; const proba = t => uloz([...stol, ...wy, ...t]) !== null; while (zm) { zm = false; const r = bez(reka, wy); for (const k of r) if (proba([k])) { wy.push(k); zm = true; break; } if (zm) continue; for (let i = 0; i < r.length && !zm; i++) for (let j = i + 1; j < r.length && !zm; j++) if (proba([r[i], r[j]])) { wy.push(r[i], r[j]); zm = true; } if (zm) continue; for (let i = 0; i < r.length && !zm; i++) for (let j = i + 1; j < r.length && !zm; j++) for (let l = j + 1; l < r.length && !zm; l++) if (proba([r[i], r[j], r[l]])) { wy.push(r[i], r[j], r[l]); zm = true; } } return wy; }
const tryb = s => s.tryb, wspolna = s => s.tryb !== 'gra';
function koniecTury(s, p) { if (wspolna(s)) { if (s.rece[p].length > s.limit) { s.koniec = true; s.wynik = 'limit'; s.kto = p; return; } if (!s.talia.length && s.rece.every(r => !r.length)) { s.koniec = true; s.wynik = 'stol'; return; } if (!s.talia.length && s.pasy >= s.n) { s.koniec = true; s.wynik = 'utknal'; return; } }
  else { if (!s.rece[p].length) { s.koniec = true; s.wynik = 'pusta'; s.kto = p; return; } if (!s.talia.length && s.pasy >= s.n) { s.koniec = true; s.wynik = 'pasy'; return; } }
  s.tura = (p + 1) % s.n; s.zazn = []; s.dobral = false; if (wspolna(s) && s.talia.length) { s.rece[s.tura].push(s.talia.pop()); s.dobral = true; } }
const G = {
  id: 'machiavelli', nazwa: 'Machiavelli', krotko: 'Remik, w którym wolno przebudować cały stół', plik: 'wybrane/uk-machiavelli.txt',
  wersja: 'we dwoje do pięciorga z botami (dwie talie, po 13 kart) albo solo i koop z botem (jedna talia, po 5, limit ręki). Przebudowę stołu liczy aplikacja: zaznaczasz karty, a ona sprawdza, czy wszystko da się ułożyć, i układa. Gra kończy się też, gdy talia pusta i nikt nie może wyłożyć: wygrywa najmniej kart.',
  opcje: [{ id: 'tryb', nazwa: 'Gra', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby'], ['solo', 'solo'], ['koop2', 'koop z botem'], ['koop3', 'koop z dwoma botami']] }, { id: 'poziom', nazwa: 'Limit ręki (solo, koop)', lista: [['1', 'normalny'], ['0', 'łatwy'], ['2', 'trudny']] }],
  mecz(o) { const t = o.tryb, n = t === 'solo' ? 1 : t === 'koop2' ? 2 : t === 'koop3' ? 3 : +t; return { n, tryb: /^\d$/.test(t) ? 'gra' : 'wspolna', limit: t === 'solo' ? LIMIT.solo[+o.poziom] : t.startsWith('koop') ? LIMIT[n][+o.poziom] : 0 }; },
  nazwy: m => m.n === 1 ? ['Ty'] : m.n === 2 ? ['Ty', m.tryb === 'gra' ? 'Bot' : 'Partner'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  rozdaj(m, los) { const gra = m.tryb === 'gra', t = tasuj(gra ? [...T52, ...T52.map(k => k + DRUGA)] : T52.slice(), los), il = gra ? 13 : 5, s = { n: m.n, tryb: m.tryb, limit: m.limit, rece: Array.from({ length: m.n }, () => t.splice(0, il)), talia: t, stol: [], uklady: [], zazn: [], pasy: 0, ost: null, tura: 0, pauza: 0, koniec: false, dobral: false, wynik: null, kto: null };
    if (!gra && s.talia.length) { s.rece[0].push(s.talia.pop()); s.dobral = true; } return s; },
  ruchy(s) { const r = s.rece[s.tura], L = r.filter(k => !s.zazn.includes(k)).map(k => ({ t: k })).concat(s.zazn.map(k => ({ t: k }))); if (s.zazn.length) { if (uloz([...s.stol, ...s.zazn])) L.push('wyłóż'); L.push('odznacz'); } else L.push(wspolna(s) ? 'koniec' : s.talia.length ? 'dobierz' : 'pas'); return L.filter((x, i) => typeof x === 'string' || L.findIndex(y => typeof y === 'object' && y.t === x.t) === i); },
  // boty (i dogrywki): wykładają najwięcej, ile się da
  automat(s) { if (s.koniec) return null; const w = najwiecej(s.stol, s.rece[s.tura]); return w.length ? { lay: w } : wspolna(s) ? 'koniec' : s.talia.length ? 'dobierz' : 'pas'; },
  rada(s) { if (!s.zazn.length) return G.automat(s); if (G.ruchy(s).includes('wyłóż')) return 'wyłóż'; const w = najwiecej(s.stol, s.rece[s.tura]), brak = bez(w, s.zazn); return bez(s.zazn, w).length || !brak.length ? 'odznacz' : { t: brak[0] }; },
  graj(s, r) {
    const p = s.tura;
    if (typeof r === 'object' && r.t !== undefined) { const i = s.zazn.indexOf(r.t); if (i >= 0) s.zazn.splice(i, 1); else s.zazn.push(r.t); return; }
    if (r === 'wyłóż' || (typeof r === 'object' && r.lay)) { const t = r === 'wyłóż' ? s.zazn : r.lay; for (const k of t) usun(s.rece[p], k); s.stol.push(...t); s.uklady = uloz(s.stol); s.ost = { p, k: t.slice() }; s.pasy = 0; s.zazn = []; if (!wspolna(s)) return koniecTury(s, p); if (!s.rece[p].length && s.talia.length === 0) return koniecTury(s, p); return; }
    if (r === 'odznacz') { s.zazn = []; return; }
    if (r === 'dobierz') { s.rece[p].push(s.talia.pop()); s.ost = { p, dobral: true }; s.pasy++; return koniecTury(s, p); }
    if (r === 'pas') { s.pasy++; s.ost = { p, pas: true }; return koniecTury(s, p); }
    if (r === 'koniec') { if (!s.ost || s.ost.p !== p || !s.ost.k) s.pasy++; else s.pasy = 0; s.ost = s.ost && s.ost.p === p ? s.ost : { p, pas: true }; return koniecTury(s, p); }
  },
  wynik(s) { const N = G.nazwy(s), il = s.rece.map(r => r.length); if (wspolna(s)) { const ok = s.wynik === 'stol'; return { punkty: Array(s.n).fill(ok ? 1 : 0), opis: ok ? 'Cała talia na stole.' : s.wynik === 'limit' ? `${N[s.kto]}: na ręce ${kart(il[s.kto])}, limit ${s.limit}.` : 'Nic się już nie da wyłożyć.' }; }
    const naj = Math.min(...il), w = s.wynik === 'pusta' ? [s.kto] : il.map((x, p) => x === naj ? p : -1).filter(p => p >= 0); return { punkty: il.map((_, p) => w.includes(p) ? 1 : 0), opis: `${s.wynik === 'pusta' ? `${N[s.kto]}: pusta ręka` : 'talia pusta, nikt nie wykłada'}<br>na rękach ${N.map((x, p) => `${x} ${il[p]}`).join(', ')}` }; },
  ocena(s) { const il = s.rece.map(r => r.length); if (wspolna(s)) return Array(s.n).fill(s.wynik === 'stol' ? 10 : -Math.max(...il) * .1); return il.map((x, p) => (G.wynik(s).punkty[p] ? 10 : 0) - x * .2); },
  koniecMeczu(m) { if (!m.nr) return null; const w = m.punkty[0] > 0; return { wygrana: w, tekst: w ? 'Wygrana' : 'Przegrana' }; },
  losuj(s, kto, los) { const d = kopia(s), pula = [...s.talia], M = []; s.rece.forEach((r, p) => { if (p !== kto) { pula.push(...r); M.push({ ile: r.length, daj: t => { d.rece[p] = t; } }); } }); M.push({ ile: s.talia.length, daj: t => { d.talia = t; } }); rozdziel(pula, M, los); d.zazn = d.zazn.filter(k => d.rece[s.tura].includes(k)); return d; },
  tokeny: (s, r) => r.t !== undefined ? ['k' + r.t] : r.lay ? r.lay.map(k => 'k' + k) : null, bezTestuSily: true, bezPunktow: true, bezOcen: true, bezDziennika: true, etap: s => s.zazn.length ? 'zazn' : 'gra',
  opis: (s, r) => r === 'wyłóż' || r.lay ? `wyłożone ${karty(r.lay || s.zazn)}` : r === 'dobierz' ? 'dobrana karta' : r === 'pas' ? 'pas' : '', cichy: (s, r) => r === 'odznacz' || r.t !== undefined,
  etykieta: (s, r) => r === 'wyłóż' ? `Wyłóż zaznaczone (${s.zazn.length})` : r === 'dobierz' ? 'Dobierz i koniec' : r === 'pas' ? 'Pas' : r === 'koniec' ? 'Koniec tury' : r === 'odznacz' ? 'Odznacz wszystkie' : r.lay ? `wyłóż ${karty(r.lay)}` : karta(r.t),
  wyjasnij: () => ['Zaznacz karty z ręki, które chcesz wyłożyć. Aplikacja sprawdza, czy razem z całym stołem da się wszystko ułożyć w poprawne układy, i sama przebudowuje stół.', 'Układy: 3-4 karty tej samej rangi w różnych kolorach albo co najmniej 3 kolejne w jednym kolorze (as nisko A-2-3 albo wysoko D-K-A).', 'Podpowiedź pokazuje, ile kart da się teraz wyłożyć.'],
  widok(s, ja, U) {
    const N = G.nazwy(s), g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: kart(s.rece[p].length) + (s.koniec && s.rece[p].length ? `: ${karty(s.rece[p])}` : '') };
    const uk = s.uklady.map(u => `<span class="uklad">${u.map(k => karta(k)).join('')}</span>`).join('');
    const reka = s.rece[ja].slice().sort((a, b) => S(a) - S(b) || rg(a) - rg(b)).map(k => U.kz(k, s.zazn.includes(k) ? 'zazn wyb' : ''));
    return { info: [`talia ${s.talia.length}`, ...(s.limit ? [`limit ręki ${s.limit}`] : [])], gracze: g, srodek: `<div class="stolik">${uk || '<span class="opis">stół pusty</span>'}</div>`,
      reka: `<div class="karty">${reka.join('')}</div>`, pytanie: s.koniec ? '' : s.zazn.length ? (G.ruchy(s).includes('wyłóż') ? 'Da się ułożyć. Wykładasz?' : 'Tych kart nie da się jeszcze wcisnąć na stół. Zaznacz więcej albo odznacz.') : wspolna(s) ? `Zaznacz karty do wyłożenia${s.dobral ? ' (karta już dobrana)' : ''}.` : 'Zaznacz karty do wyłożenia albo dobierz.' };
  },
};
export default G;
