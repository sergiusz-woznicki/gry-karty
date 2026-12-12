// Pasjanse otwarte (solo): FreeCell, Bisley, Beleaguered Castle, Black Hole. Zasady: gry/wybrane/solo-pasjanse-otwarte.txt, sim/pasj2.js.
import { S, R, K, talia, karta, kart } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const czer = k => S(k) === 1 || S(k) === 2, gora = c => c[c.length - 1], NAZ = { freecell: 'FreeCell', bisley: 'Bisley', zamek: 'Beleaguered Castle', dziura: 'Black Hole' };
const PUSTE = 14, BEZ = 120; // BEZ: tyle ruchów bez nowej karty na bazie kończy rozdanie (żeby nie krążyć w kółko) // Bisley: baza od króla jeszcze nie założona
// FreeCell: od którego miejsca wierzch kolumny to poprawny ciąg (w dół, barwy na przemian)
const ciagOd = c => { let i = c.length - 1; while (i > 0 && R(c[i - 1]) === R(c[i]) + 1 && czer(c[i - 1]) !== czer(c[i])) i--; return i; };
function ruchyO(s, solver = false) { const L = [], g = s.o.wersja, C = s.k;
  if (g === 'dziura') { for (const c of C) if (c.length) { const d = Math.abs(R(gora(c)) - R(gora(s.dz))); if (d === 1 || d === 12) L.push({ k: gora(c), d: 'h' }); } return L; }
  const naBaze = k => g === 'bisley' ? [...(R(k) === s.up[S(k)] + 1 ? ['u' + S(k)] : []), ...((s.dn[S(k)] === PUSTE ? R(k) === 13 : R(k) === s.dn[S(k)] - 1) ? ['d' + S(k)] : [])] : R(k) === s.b[S(k)] + 1 ? ['b' + S(k)] : [];
  const zrodla = [...C.map(c => c.length ? gora(c) : null), ...(s.f || [])].filter(k => k !== null && k !== undefined);
  for (const k of zrodla) for (const d of naBaze(k)) L.push({ k, d });
  const puste = C.map((c, i) => c.length ? -1 : i).filter(i => i >= 0);
  if (g === 'freecell') { const wolne = s.f.filter(x => x === null).length;
    for (let i = 0; i < C.length; i++) { const c = C[i]; if (!c.length) continue; for (let a = ciagOd(c); a < c.length; a++) { const k = c[a], n = c.length - a;
      for (let j = 0; j < C.length; j++) { if (j === i) continue; const t = gora(C[j]); if (t !== undefined) { if (R(t) === R(k) + 1 && czer(t) !== czer(k) && n <= (wolne + 1) * 2 ** puste.length) L.push({ k, d: 'c' + j }); } }
      if (puste.length && n <= (wolne + 1) * 2 ** (puste.length - 1) && !(a === 0)) for (const j of solver ? puste.slice(0, 1) : puste) L.push({ k, d: 'c' + j }); }
      if (wolne) L.push({ k: gora(c), d: 'f' }); }
    for (const k of s.f) if (k !== null) for (let j = 0; j < C.length; j++) { const t = gora(C[j]); if (t === undefined ? true : R(t) === R(k) + 1 && czer(t) !== czer(k)) { if (t === undefined && solver && j !== puste[0]) continue; L.push({ k, d: 'c' + j }); } }
    return L; }
  for (let i = 0; i < C.length; i++) { const c = C[i]; if (!c.length) continue; const k = gora(c);
    for (let j = 0; j < C.length; j++) { if (j === i) continue; const t = gora(C[j]);
      if (g === 'zamek') { if (t === undefined ? c.length > 1 && (!solver || j === puste[0]) : R(t) === R(k) + 1) L.push({ k, d: 'c' + j }); }
      else if (t !== undefined && S(t) === S(k) && Math.abs(R(t) - R(k)) === 1) L.push({ k, d: 'c' + j }); } }
  return L; }
function skad(s, k) { for (const c of s.k) { const i = c.indexOf(k); if (i >= 0) return c.splice(i); } const i = s.f.indexOf(k); s.f[i] = null; return [k]; }
function grajO(s, m) { const t = skad(s, m.k), d = m.d;
  if (d === 'h') s.dz.push(t[0]); else if (d === 'f') s.f[s.f.indexOf(null)] = t[0]; else if (d[0] === 'c') s.k[+d.slice(1)].push(...t);
  else if (d[0] === 'b') s.b[S(t[0])]++; else if (d[0] === 'u') s.up[S(t[0])]++; else s.dn[S(t[0])] = R(t[0]);
  if (d[0] === 'b' || d[0] === 'u' || d[0] === 'd') s.baza.push(t[0]); }
const naBazach = s => s.o.wersja === 'dziura' ? s.dz.length - 1 : s.baza.length + (s.o.wersja === 'freecell' ? 0 : 4);
const wygrana = s => naBazach(s) === (s.o.wersja === 'dziura' ? 51 : 52);
const klucz = (s, sort) => { const c = s.k.map(x => x.join('.')); return (sort ? c.sort() : c).join('|') + '/' + (s.f ? s.f.filter(x => x !== null).sort().join('.') : '') + '/' + (s.dz ? gora(s.dz) : [s.b, s.up, s.dn].join(';')); };
// ile kart nad najbliższą potrzebną na bazę w kolumnie, z której bierzemy (mniej = lepiej)
const kop = (s, k) => { const c = s.k.find(x => x.includes(k)); if (!c || s.o.wersja === 'dziura') return 50; const i = c.indexOf(k); let b = 50; for (let j = 0; j < i; j++) { const x = c[j], pot = s.b ? R(x) - s.b[S(x)] : Math.min(R(x) - s.up[S(x)], s.dn[S(x)] === PUSTE ? 99 : s.dn[S(x)] - R(x)); if (pot <= 2) b = Math.min(b, i - j); } return b; };
// bezpieczne ruchy na bazę (karta nikomu już nie posłuży): solver robi je od razu
const bezpieczny = (s, m) => { const k = m.k, r = R(k); if (s.o.wersja === 'bisley') return true; if (s.o.wersja === 'zamek') return r <= Math.min(...s.b) + 1; return r <= 2 || [0, 1, 2, 3].filter(x => czer(K(x, 1)) !== czer(k)).every(x => s.b[x] >= r - 1); };
function auto(s) { const z = []; if (s.o.wersja === 'dziura') return z; for (;;) { const m = ruchyO(s, true).find(m => 'bud'.includes(m.d[0]) && bezpieczny(s, m)); if (!m) return z; grajO(s, m); z.push(m); } }
// solver: DFS z pamięcią, najpierw ruchy na bazę; zapamiętuje drogę, żeby podpowiedź nie liczyła od nowa co ruch
const DROGA = new Map();
function rozwiaz(s, LIM = 400000) { const k0 = klucz(s); if (DROGA.has(k0)) return DROGA.get(k0); const seen = new Set(); let n = 0;
  const rec = (st, gl) => { if (wygrana(st)) return []; if (++n > LIM) return null; if (gl > 1200) return false; const k = klucz(st, true); if (seen.has(k)) return false; seen.add(k);
    const M = ruchyO(st, true), pr = m => m.d === 'h' ? -st.k.find(c => gora(c) === m.k).length : 'bud'.includes(m.d[0]) ? 0 : (m.d === 'f' ? 100 : 0) + kop(st, m.k); M.sort((a, b) => pr(a) - pr(b));
    for (const m of M) { const d = kopia(st); grajO(d, m); const a = auto(d), r = rec(d, gl + 1); if (r) return [m, ...a, ...r]; if (r === null) return null; } return false; };
  const s0 = kopia(s), a0 = auto(s0), p0 = rec(s0, 0), p = p0 ? [...a0, ...p0] : p0; if (!p) return null; let st = kopia(s); for (const m of p) { DROGA.set(klucz(st), m); grajO(st, m); } if (DROGA.size > 5000) DROGA.clear(); return p[0] || null; }
const G = {
  dwaKolory: o => o.wersja === 'freecell', id: 'otwarte', nazwa: 'Pasjanse otwarte', krotko: 'Solo: FreeCell, Bisley, Beleaguered Castle, Black Hole; wszystko na widoku', plik: 'wybrane/solo-pasjanse-otwarte.txt',
  wersja: 'cztery pasjanse, pełne zasady. Podpowiedź szuka rozwiązania do końca (gdy zdąży). 120 ruchów bez nowej karty na bazie kończy rozdanie.',
  opcje: [{ id: 'wersja', nazwa: 'Pasjans', lista: [['freecell', 'FreeCell'], ['zamek', 'Beleaguered Castle (Oblężony zamek)'], ['bisley', 'Bisley'], ['dziura', 'Black Hole (Czarna dziura)']] },
    { id: 'pola', nazwa: 'Wolne pola (FreeCell)', lista: [['4', '4'], ['6', '6 (z dzieckiem)'], ['3', '3 (trudniej)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const g = m.o.wersja, s = { n: 1, o: m.o, k: [], baza: [], tura: 0, pauza: 0, koniec: false, wygrana: false, ost: null, bez: 0 };
    if (g === 'freecell') { const t = tasuj(talia(1, 13), l); s.k = [7, 7, 7, 7, 6, 6, 6, 6].map(n => t.splice(0, n)); s.f = Array(+m.o.pola).fill(null); s.b = [0, 0, 0, 0]; }
    else if (g === 'dziura') { const t = tasuj(talia(1, 13).filter(k => k !== K(3, 1)), l); s.dz = [K(3, 1)]; s.k = Array.from({ length: 17 }, () => t.splice(0, 3)); }
    else { const t = tasuj(talia(2, 13), l); s.asy = [0, 1, 2, 3].map(x => K(x, 1));
      if (g === 'zamek') { s.k = Array.from({ length: 8 }, () => t.splice(0, 6)); s.b = [1, 1, 1, 1]; }
      else { s.k = [3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4].map(n => t.splice(0, n)); s.up = [1, 1, 1, 1]; s.dn = [PUSTE, PUSTE, PUSTE, PUSTE]; } }
    if (!ruchyO(s).length) s.koniec = true; return s; },
  ruchy: s => s.koniec ? [] : ruchyO(s),
  graj(s, m) { const b0 = naBazach(s); grajO(s, m); s.ost = m; s.bez = naBazach(s) > b0 ? 0 : s.bez + 1; if (s.bez >= BEZ) s.koniec = true; if (wygrana(s)) { s.koniec = true; s.wygrana = true; } else if (!ruchyO(s).length) s.koniec = true; },
  wynik(s) { const z = (s.o.wersja === 'dziura' ? 51 : 52) - naBazach(s); return { punkty: [-z], opis: s.wygrana ? '<strong>Wygrana</strong>' : `<strong>Koniec</strong>: ${s.bez >= BEZ ? `${BEZ} ruchów bez postępu` : 'brak ruchów'}, zostało ${kart(z)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Zostało ${kart(-m.punkty[0])}` } : null,
  losuj: s => kopia(s), jawna: true,
  rada: s => rozwiaz(s),
  ocena: s => [s.wygrana ? 100 : naBazach(s)],
  szybki(s, L, l) { const b = L.filter(m => m.d === 'h' || 'bud'.includes(m.d[0])); if (b.length) return b[Math.floor(l() * b.length)]; const n = L.filter(m => m.d !== 'f'); const z = n.length && l() < .85 ? n : L; return z[Math.floor(l() * z.length)]; },
  kandydaci: (s, L) => { return L.length <= 30 ? L : L.filter(m => m.d !== 'f').slice(0, 30); },
  tokeny: (s, m) => s.o.wersja === 'dziura' ? ['k' + m.k] : ['k' + m.k, m.d],
  etykieta: (s, m) => `${karta(m.k)}${m.d === 'h' ? ' do dziury' : m.d === 'f' ? ' na wolne pole' : m.d[0] === 'c' ? ` na kolumnę ${+m.d.slice(1) + 1}` : m.d[0] === 'd' ? ' na bazę od króla' : ' na bazę'}`, opis: (s, m) => G.etykieta(s, m),
  etap: s => s.o.wersja, bezPunktow: true, bezDziennika: true, jednostka: 'karty, które zostały (minus)', tytul: (m) => NAZ[m.o.wersja], testM: 4,
  widok(s, ja, U) {
    const g = s.o.wersja, L = U.gram ? ruchyO(s) : [], src = new Set(L.map(m => m.k)), dst = new Set(L.map(m => m.d)), kk = k => src.has(k) ? U.kz(k) : `<span class="karta odk">${karta(k)}</span>`;
    const baza = (t, k, opis) => U.cel(t, k ? karta(k) : `<small>${opis}</small>`, 'stos');
    let gora = '', srodek = '';
    if (g === 'dziura') { gora = `<div class="opis">dziura (${s.dz.length})</div><div class="karty"><span class="karta odk duza">${karta(gora_(s.dz))}</span></div>`; srodek = `<div class="wachl">${s.k.map(c => `<span class="wach">${c.map((k, i) => i === c.length - 1 ? kk(k) : `<span class="karta odk">${karta(k)}</span>`).join('') || '·'}</span>`).join('')}</div>`; }
    else {
      const bazy = g === 'bisley' ? [0, 1, 2, 3].map(x => baza('u' + x, K(x, s.up[x]), '')).join('') + [0, 1, 2, 3].map(x => baza('d' + x, s.dn[x] === PUSTE ? null : K(x, s.dn[x]), 'K↓')).join('') : [0, 1, 2, 3].map(x => baza('b' + x, s.b[x] ? K(x, s.b[x]) : null, 'baza')).join('');
      const pola = g === 'freecell' ? s.f.map(k => k === null ? U.cel('f', '<small>pole</small>', 'stos') : src.has(k) ? U.kz(k) : `<span class="karta pole">${karta(k)}</span>`).join('') : '';
      gora = `<div class="karty">${pola}${pola ? '<span class="przerwa"></span>' : ''}${bazy}</div>`;
      const kol = s.k.map((c, i) => { const ci = g === 'freecell' ? ciagOd(c) : c.length - 1; return `<div class="otk">${c.map((k, j) => j >= ci && src.has(k) ? U.kz(k) : `<span class="karta odk">${karta(k)}</span>`).join('')}${dst.has('c' + i) ? U.cel('c' + i, '<small>' + (c.length ? '▼' : 'pusta') + '</small>', 'dol') : c.length ? '' : '<span class="karta pusta">·</span>'}</div>`; }).join('');
      srodek = `<div class="${g === 'bisley' ? 'otr' : 'ot'}">${kol}</div>`; }
    return { info: [`${g === "dziura" ? "w dziurze" : "na bazach"} <b>${naBazach(s)}</b>`, `zostało <b>${(g === 'dziura' ? 51 : 52) - naBazach(s)}</b>`, ...(s.bez >= 60 ? [`bez postępu <b>${s.bez}</b>/${BEZ}`] : [])], srodek: gora + srodek,
      pytanie: s.koniec ? '' : g === 'dziura' ? 'Kliknij wierzchnią kartę wachlarza o jeden wyższą albo niższą od dziury (K i A sąsiadują).' : 'Kliknij kartę, potem miejsce: bazę, kolumnę (▼)' + (g === 'freecell' ? ' albo wolne pole.' : '.') };
  },
  wyjasnij: s => { const g = s ? s.o.wersja : 'freecell'; return {
    freecell: ['Przenosisz wierzchnią kartę (albo poprawny ciąg: w dół, barwy na przemian) na kolumnę o jeden wyższą przeciwnej barwy, na wolne pole, na bazę (w kolorze od asa) albo na pustą kolumnę.', 'Ciąg wolno przenieść, jeśli dałoby się go przełożyć po jednej: (wolne pola + 1), razy 2 za każdą pustą kolumnę (na pustą kolumnę liczysz bez niej).', 'Kliknij pierwszą kartę ciągu, potem ▼ pod kolumną docelową.'],
    zamek: ['Asy leżą na bazach. Przenosisz po jednej wierzchniej karcie: na bazę (w kolorze w górę) albo na wierzch innej kolumny o jeden niżej, kolor obojętny. Na pustą kolumnę dowolną kartę.'],
    bisley: ['Asy leżą na bazach (w górę). Wierzchnia karta: na bazę albo na wierzch innej kolumny w tym samym kolorze, o jeden wyżej lub niżej. Puste kolumny zostają puste.', 'Król z wierzchu może założyć drugą bazę swojego koloru (K↓, w dół). Bazy mogą się spotkać gdziekolwiek.'],
    dziura: ['Wierzchnią kartę wachlarza wrzucasz do dziury, jeśli jest o jeden wyższa albo niższa od ostatniej w dziurze (kolor obojętny; K i A sąsiadują). Nic innego nie wolno.'] }[g]; },
  karty: s => [...s.k.flat(), ...(s.f || []).filter(k => k !== null), ...s.baza, ...(s.asy || []), ...(s.dz || [])], talia: talia(1, 13),
};
const gora_ = c => c[c.length - 1];
export default G;
