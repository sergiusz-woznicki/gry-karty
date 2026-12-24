// Poker równoległy (Quintet): obaj mają te same 25 kart i układają z nich pięć pakietów. Zasady: gry/wybrane/inne-poker-rownolegly.txt, symulator sim/rownolegly.mjs.
import { S, R, talia, usun, karta, ZNAK, ranga, wynikPartii } from '../wspolne/karty.js'; import { los as zZiarna, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { sila, kategoria } from './rzedy.js';
import { POKER5 } from '../wspolne/uklady.js';
export const WAGA = [3, 4, 5, 6, 7]; const NAZ = ['nic', 'para', 'dwie pary', 'trójka', 'strit', 'kolor', 'ful', 'czwórka', 'poker'], ZMIAN = 200;
// --- strategia: każdy układ to pakiety [5 kart] w kolejności pokazów; szuka mieszanki, której nie da się wyraźnie pobić (podwójna wyrocznia) ---
const pary = (a, b) => { let d = 0; for (let i = 0; i < 5; i++) d += WAGA[i] * Math.sign(a[i] - b[i]); return d; };
/** Równowaga gry macierzowej (dopasowanie żalu, średnia z dwóch identycznych graczy): wagi układów. */
function rownowaga(M, kroki) { const n = M.length, zal = Array(n).fill(0), suma = Array(n).fill(0); let p = Array(n).fill(1 / n); for (let t = 1; t <= kroki; t++) { let w = 0; const u = M.map(r => r.reduce((a, x, j) => a + x * p[j], 0)); u.forEach((x, i) => { w += x * p[i]; }); let z = 0; for (let i = 0; i < n; i++) { zal[i] = Math.max(0, zal[i] + u[i] - w); z += zal[i]; } p = z > 0 ? zal.map(x => x / z) : Array(n).fill(1 / n); for (let i = 0; i < n; i++) suma[i] += p[i] * t; } const z = suma.reduce((a, b) => a + b, 0); return suma.map(x => x / z); }
const PERM = (() => { const w = []; const f = (a, r) => { if (!r.length) w.push(a); r.forEach((x, i) => f([...a, x], r.filter((_, j) => j !== i))); }; f([], [0, 1, 2, 3, 4]); return w; })();
/** Silnik dla danych 25 kart: siły pakietów zapamiętane; ocena przeciw mieszance: cel 'punkty' (różnica) albo 'wygrana' (kto ma więcej). */
export function silnik(t, los, cel = 'punkty') {
  const ile = new Map(), idx = t.slice().sort((a, b) => a - b), nr = new Map(idx.map((k, i) => [k, i])); const maska = u => { let m = 0; for (const k of u) m |= 1 << nr.get(k); return m; };
  const moc = u => { const m = maska(u); let v = ile.get(m); if (v === undefined) ile.set(m, v = sila(u)); return v; }, u = x => cel === 'punkty' ? x / 25 : Math.sign(x);
  const wynik = (v, mix) => { let a = 0; for (const x of mix) a += x.p * u(pary(v, x.v)); return a; };
  // wszystkie 53130 pakietów od najmocniejszego (maska bitowa kart i siła); z nich losowane są układy na start szukania
  const WSZ = []; for (let a = 0; a < 25; a++) for (let b = a + 1; b < 25; b++) for (let c = b + 1; c < 25; c++) for (let d = c + 1; d < 25; d++) for (let e = d + 1; e < 25; e++) { const v = sila([idx[a], idx[b], idx[c], idx[d], idx[e]]); ile.set(1 << a | 1 << b | 1 << c | 1 << d | 1 << e, v); if (v >= 3 * 15 ** 5) WSZ.push([v, 1 << a | 1 << b | 1 << c | 1 << d | 1 << e]); } WSZ.sort((a, b) => b[0] - a[0]);
  const PEL = (1 << 25) - 1, zMaski = m => idx.filter((_, i) => m >> i & 1);
  // układ zachłanny z przypadkiem: bierze jeden z najmocniejszych pakietów, które jeszcze są (los: ile pomija), reszta kart na koniec
  function zPakietow(skok) { let w = PEL; const x = []; while (x.length < 4) { let pom = skok ? Math.floor(-Math.log(1 - los()) * skok) : 0, naj = 0; for (const [, m] of WSZ) if ((m & w) === m) { naj = m; if (pom-- <= 0) break; } if (!naj) { const r = tasuj(zMaski(w), los).slice(0, 5); naj = maska(r); } x.push(zMaski(naj)); w &= ~naj; } x.push(zMaski(w)); return x; }
  const PULA = Array.from({ length: 260 }, (_, i) => { const x = zPakietow(i ? [1, 4, 15, 60, 250][i % 5] : 0); return { x, v: x.map(moc) }; });
  // najlepsza znaleziona odpowiedź na mieszankę: najlepsze układy z puli we wszystkich kolejnościach, potem zamiany kart między pakietami
  function odpowiedz(mix, prob) {
    const start = PULA.map(o => { let b = -9, bp = PERM[0]; for (const p of PERM) { const g = wynik(p.map(i => o.v[i]), mix); if (g > b) { b = g; bp = p; } } return { x: bp.map(i => o.x[i]), v: bp.map(i => o.v[i]), w: b }; }).sort((a, b) => b.w - a.w).slice(0, prob); let naj = null;
    for (const o of start) { const x = o.x.map(y => y.slice()), v = o.v.slice(); let f = o.w, zm = true;
      while (zm) { zm = false; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 5; b++) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const A = x[a][i], B = x[b][j]; x[a][i] = B; x[b][j] = A; const va = v[a], vb = v[b]; v[a] = moc(x[a]); v[b] = moc(x[b]); const g = wynik(v, mix); if (g > f + 1e-9) { f = g; zm = true; } else { x[a][i] = A; x[b][j] = B; v[a] = va; v[b] = vb; } } }
      if (!naj || f > naj.w) naj = { x, v, w: f }; }
    return naj; }
  return { moc, wynik, odpowiedz, u, PULA };
}
export function strategia(t, { cel = 'punkty', los = zZiarna(t.reduce((a, k) => (a * 31 + k) >>> 0, 7)), rund = 40, prob = 3 } = {}) {
  const E = silnik(t, los, cel), zb = [], M = [], klucze = new Set(); let mix = [];
  const dodaj = o => { const k = o.v.join(); if (klucze.has(k)) return false; klucze.add(k); zb.push(o); M.forEach((r, i) => r.push(E.u(pary(zb[i].v, o.v)))); M.push(zb.map(y => E.u(pary(o.v, y.v)))); return true; };
  for (let i = 0; i < 12; i++) { const o = E.PULA[i], s = o.v.map((v, j) => j).sort((a, b) => o.v[a] - o.v[b]); dodaj({ x: s.map(j => o.x[j]), v: s.map(j => o.v[j]) }); dodaj({ x: s.slice().reverse().map(j => o.x[j]), v: s.slice().reverse().map(j => o.v[j]) }); }
  for (let r = 0; r < rund; r++) { const p = rownowaga(M, 300); mix = zb.map((x, i) => ({ ...x, p: p[i] })).filter(x => x.p > .004); if (!dodaj(E.odpowiedz(mix, prob))) break; }
  const p = rownowaga(M, 2500); mix = zb.map((x, i) => ({ x: x.x, v: x.v, p: p[i] })).filter(x => x.p > .01).sort((a, b) => b.p - a.p); const z = mix.reduce((a, x) => a + x.p, 0); mix.forEach(x => { x.p /= z; }); return mix;
}
// strategia dla tych kart liczona raz (karty wspólne, więc nic nie zdradza); pamięć ostatnich rozdań, bo podpowiedź pyta po każdej karcie
const PAM = new Map(); const mieszanka = s => { const k = s.t.join(); if (!PAM.has(k)) { if (PAM.size > 5) PAM.delete(PAM.keys().next().value); PAM.set(k, strategia(s.t, { cel: 'wygrana' })); } return PAM.get(k); };
const pelne = s => s.uk[0].every(x => x.length === 5), ka = k => `<span class="k${S(k)}">${ranga(R(k))}${ZNAK[S(k)]}</span>`, kat = x => NAZ[kategoria(x)];
// karty pakietu w kolejności czytania: najpierw te, które tworzą układ
const wgUkladu = t => t.slice().sort((a, b) => t.filter(x => R(x) === R(b)).length - t.filter(x => R(x) === R(a)).length || R(b) - R(a) || S(b) - S(a));
const pokazy = s => WAGA.map((w, i) => ({ w, z: Math.sign(sila(s.uk[0][i]) - sila(s.uk[1][i])) })), suma = (s, z) => pokazy(s).reduce((a, x) => a + (x.z === z ? x.w : 0), 0);
const G = {
  id: 'rownolegly', nazwa: 'Poker równoległy', krotko: 'Te same 25 kart u obu: kto lepiej ułoży z nich pięć rąk pokerowych', plik: 'wybrane/inne-poker-rownolegly.txt',
  wersja: 'z botem. Bot układa w ciemno, nie zna twoich pakietów; miesza kilkanaście dobrych układów, więc nie powtarza się. Siłę układów i punkty liczy aplikacja.',
  opcje: [{ id: 'partia', nazwa: 'Partia', lista: [['1', 'jedno rozdanie'], ['3', 'do 3 wygranych rozdań']] }],
  mecz: () => ({ n: 2 }), naraz: () => true, jawna: true,
  rozdaj(m, los) { const t = tasuj(talia(7), los), odp = t.splice(0, 7); t.sort((a, b) => a - b); return { t, odp, reka: t.slice(), uk: [[[], [], [], [], []], null], akt: 0, jedno: m.o.partia === '1', zmian: 0, tura: 0, pauza: 0, koniec: false }; },
  ruchy(s) {
    if (s.koniec) return []; if (s.tura === 1) return mieszanka(s).map(x => ({ u: x.x }));
    const L = s.reka.map(k => ({ k })), u = s.uk[0]; // karta idzie do aktywnego pakietu
    if (s.zmian < ZMIAN) { for (const x of u) for (const z of x) L.push({ z }); for (let r = 0; r < 5; r++) if (r !== s.akt && u[r].length < 5) L.push({ akt: r }); for (let g = 1; g < 5; g++) if (u[g].length || u[g - 1].length) L.push({ g }); } // limit zmian tylko po to, żeby rozdanie zawsze się kończyło
    if (pelne(s)) L.push('gotowe'); return L;
  },
  graj(s, x) {
    if (x === 'gotowe') { s.tura = 1; return; } if (x.u) { s.uk[1] = kopia(x.u); s.koniec = true; return; } const u = s.uk[0];
    const wolny = () => { if (u[s.akt].length === 5) { const i = u.findIndex(y => y.length < 5); if (i >= 0) s.akt = i; } };
    if (x.k !== undefined) { usun(s.reka, x.k); u[s.akt].push(x.k); return wolny(); } s.zmian++; if (x.akt !== undefined) { s.akt = x.akt; return; }
    if (x.z !== undefined) { const i = u.findIndex(y => y.includes(x.z)); usun(u[i], x.z); s.akt = i; s.reka.push(x.z); s.reka.sort((a, b) => a - b); return; }
    const { g } = x; [u[g], u[g - 1]] = [u[g - 1], u[g]]; if (s.akt === g) s.akt = g - 1; else if (s.akt === g - 1) s.akt = g; wolny();
  },
  wynik(s) { const a = suma(s, 1), b = suma(s, -1); return { punkty: [a > b ? 1 : 0, b > a ? 1 : 0], opis: s.jedno ? `punkty ${a} : ${b}` : `<strong>${a > b ? 'Wygrane rozdanie' : a < b ? 'Przegrane rozdanie' : 'Remis'} ${a} : ${b}</strong>` }; },
  koniecMeczu: m => +m.o.partia === 1 ? m.nr ? (w => ({ wygrana: w, tekst: w === null ? 'Remis' : w ? 'Wygrana' : 'Przegrana' }))(wynikPartii(m).wygrana) : null : Math.max(...m.punkty) >= 3 ? wynikPartii(m) : null,
  losuj(s, kto, los) { const d = kopia(s); if (kto === 1 && !s.koniec) { const t = tasuj(s.t.slice(), los); d.uk[0] = [0, 1, 2, 3, 4].map(i => t.slice(i * 5, i * 5 + 5)); d.reka = []; d.akt = 0; } return d; },
  ocena(s) { const d = suma(s, 1) - suma(s, -1); return [d, -d]; },
  szybki(s, L, los) { if (s.tura === 1 || los() < .06) return L[Math.floor(los() * L.length)]; if (L.includes('gotowe')) return 'gotowe'; const D = L.filter(x => x.k !== undefined); return D[Math.floor(los() * D.length)]; },
  bezSlabszego: true, // pomyłki tego bota nie osłabiają (sim/slabszy.mjs)
  rada(s, los) {
    const M = mieszanka(s); if (s.tura === 1) { let x = los(); for (const y of M) if ((x -= y.p) <= 0) return { u: y.x }; return { u: M[0].x }; }
    // podpowiedź: układ z mieszanki najbliższy temu, co już leży; po kolei doprowadza do niego
    const u = s.uk[0], zg = y => u.reduce((a, t, i) => a + t.filter(k => y.x[i].includes(k)).length, 0); let P = M[0]; for (const y of M) if (zg(y) > zg(P)) P = y; const gdzie = k => P.x.findIndex(t => t.includes(k));
    if (s.zmian < ZMIAN) for (let i = 0; i < 5; i++) for (const z of u[i]) if (gdzie(z) !== i) return { z };
    if (!s.reka.length) return 'gotowe'; const k = s.reka.find(q => gdzie(q) === s.akt); if (k !== undefined || s.zmian >= ZMIAN) return { k: k ?? s.reka[0] }; return { akt: u.findIndex(y => y.length < 5) };
  },
  tokeny: (s, x) => x.u ? [] : x.k !== undefined ? ['k' + x.k] : x.z !== undefined ? ['k' + x.z] : x.akt !== undefined ? ['r' + x.akt] : ['g' + x.g],
  etykieta: (s, x) => x === 'gotowe' ? 'Gotowe, odkrywamy' : x.u ? 'układ bota' : x.k !== undefined ? `${karta(x.k)} do ${s.akt + 1}. pakietu` : x.z !== undefined ? `${karta(x.z)} z powrotem` : x.akt !== undefined ? `układam ${x.akt + 1}. pakiet` : `zamiana pakietów ${x.g} i ${x.g + 1}`,
  potwierdz: (s, x) => String(G.etykieta(s, x)).replace(/<[^>]*>/g, ''), opis: (s, x) => x.u ? 'odkrywa pakiety' : '',
  etap: s => s.reka.length ? 'układanie' : 'gotowe', bezDziennika: true, bezOcen: true, punktyNazwa: (m, i) => m.o.partia === '1' ? '' : `${['Ty', 'Bot'][i]} <b>${m.punkty[i]}</b>`, jednostka: 'punkty', testM: 10,
  karty: s => [...s.odp, ...s.reka, ...s.uk[0].flat()], talia: talia(7),
  uklady: () => POKER5.map(([n, p, u]) => [n === 'Kareta' ? 'Czwórka' : n, p, n === 'Strit' ? 'pięć kolejnych; as tylko najwyższy' : u]),
  wyjasnij: () => ['Obaj macie te same 25 kart (siedem odkrytych odpadło na początku). Każdy układa z nich w ciemno pięć pakietów po pięć kart.', 'Potem porównujecie pierwszy z pierwszym, drugi z drugim i tak dalej. Pokazy są warte 3, 4, 5, 6 i 7 punktów. Remis pokazu: nikt nic nie dostaje. Kto ma więcej punktów, wygrywa rozdanie.', 'Klikanie: karta idzie do aktywnego pakietu (gruba ramka numeru), pełny pakiet ustępuje następnemu. Numer pakietu: układasz teraz ten. Karta z pakietu wraca po kliknięciu. ↑ zamienia pakiet z poprzednim.', 'Do wygranej starczy 13 z 25 punktów: często warto oddać jeden albo dwa pokazy i wygrać pozostałe.'],
  widok(s, ja, U) {
    const u = s.uk[0], moje = ja === 0 && !s.koniec;
    const siatka = t => `<div class="rowno">${[3, 2, 1, 0].flatMap(c => [14, 13, 12, 11, 10, 9, 8, 7].map(r => { const k = c * 16 + r; return t.includes(k) ? U.kz(k) : `<span class="${s.odp.includes(k) ? 'brak' : 'zabr'}">${s.odp.includes(k) ? '×' : '·'}</span>`; })).join('')}</div>`;
    const rzedy = `<div class="pakiety">${u.map((t, i) => `<div>${U.cel('r' + i, `${i + 1}.<small>${WAGA[i]} pkt</small>`, 'nr' + (i === s.akt && s.reka.length ? ' akt' : ''))}${i ? U.cel('g' + i, '↑', 'nr gora') : '<span class="nr gora"></span>'}<span class="pk">${wgUkladu(t).map(k => U.kz(k)).join('')}${'<span class="zabr">·</span>'.repeat(5 - t.length)}</span><small class="ukl">${t.length === 5 ? kat(t) : ''}</small></div>`).join('')}</div>`;
    const kon = s.koniec ? `<table class="pokazy"><tr><th></th><th>Ty</th><th>Bot</th></tr>${pokazy(s).map((x, i) => `<tr><th>${i + 1}.<br><small>${x.w} pkt</small></th>${[0, 1].map(p => `<td class="${x.z === (p ? -1 : 1) ? 'wygr' : ''}">${wgUkladu(s.uk[p][i]).map(ka).join(' ')}<br><small>${kat(s.uk[p][i])}${x.z === (p ? -1 : 1) ? ` <b>+${x.w}</b>` : x.z === 0 ? ', remis' : ''}</small></td>`).join('')}</tr>`).join('')}</table>` : '';
    return { info: [s.koniec ? `odpadły ${s.odp.slice().sort((a, b) => b - a).map(ka).join(' ')}` : 'pokazy za 3, 4, 5, 6 i 7 pkt'], gracze: {}, srodek: s.koniec ? kon : moje ? rzedy : '', reka: s.koniec ? '' : moje ? (s.reka.length ? siatka(s.reka) : '') : siatka(s.t),
      pytanie: !moje ? '' : s.reka.length ? `Kliknij kartę do ${s.akt + 1}. pakietu. Zostało ${s.reka.length}.` : 'Wszystko ułożone. Możesz jeszcze zmieniać.' };
  },
};
export default G;
