// Clearing (Adam Boyd, 2021), solo: grupa figur rośnie na stole, karty wroga ją otaczają, liczbami robisz sobie miejsce. Zasady: gry/wybrane/solo-clearing.txt, pomiary: sim/clearing.mjs.
// Pole = y * 64 + x, środek SR. s.f: { pole: figura }, s.o: { pole: { k, v: suma zagranych, m: zagrane karty } } przeszkody (liczba, joker) i bariery (figura wroga). Ruch: 'd' (dobierz) albo { k, p }.
import { K, R, S, karta, karty, ranga, sortuj, talia, usun, ZNAK, kart } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const B = 64, JOK = [K(4, 1), K(4, 2)], OB = [1, B, -1, -B], TALIA = [...talia(1, 13), ...JOK], NAZ = k => S(k) === 4 ? '★' : ranga(R(k)) + ZNAK[S(k)];
export const SR = 32 * B + 32, jok = k => S(k) === 4, fig = k => !jok(k) && R(k) > 10;
/** Siła zagranej liczby i próg karty wroga: zbita, gdy suma jest większa. */
const sila = k => jok(k) || R(k) === 1 ? 11 : R(k), prog = k => jok(k) ? 10 : fig(k) ? 11 : R(k), brakuje = o => prog(o.k) - o.v + 1;
const wolne = (s, q) => s.f[q] === undefined && s.o[q] === undefined;
/** Wolne pola na zewnątrz grupy, boczne z jakąś figurą: tam wchodzą wrogowie. Dziura zamknięta samymi figurami się nie liczy. */
export function obrzeze(s) {
  let x0 = 99, x1 = 0, y0 = 99, y1 = 0; for (const p in s.f) { const x = p % B, y = (p - x) / B; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } x0--; y0--; x1++; y1++;
  const st = [y0 * B + x0], zew = new Set(st), W = []; while (st.length) { const q = st.pop(); let przy = false; for (const d of OB) { const n = q + d; if (s.f[n] !== undefined) { przy = true; continue; } const x = n % B, y = (n - x) / B; if (x < x0 || x > x1 || y < y0 || y > y1 || zew.has(n)) continue; zew.add(n); st.push(n); } if (przy && s.o[q] === undefined) W.push(q); } return W;
}
/** Z pól W najbliższe ostatniej karcie (kroki w pionie i poziomie), przy równych od prawej zgodnie z zegarem. */
export function najblizsze(ost, W) { const x0 = ost % B, y0 = (ost - x0) / B; let b = -1, bv = 1e9; for (const q of W) { const x = q % B, dx = x - x0, dy = (q - x) / B - y0, a = Math.atan2(dy, dx), v = (Math.abs(dx) + Math.abs(dy)) * 10 + (a < -1e-9 ? a + 2 * Math.PI : a); if (v < bv) { bv = v; b = q; } } return b; }
/** Gdzie wejdzie n następnych kart wroga, gdyby weszły teraz. */
export function wejda(s, n) { let W = obrzeze(s), ost = s.ost; const w = []; while (n-- > 0 && W.length) { ost = najblizsze(ost, W); w.push(ost); W = W.filter(q => q !== ost); } return w; }
const koniec = (s, w) => { s.koniec = true; s.wygrana = w; };
function wrog(s, ile) {
  while (ile-- > 0 && !s.koniec) { const W = obrzeze(s); if (!W.length) return koniec(s, false); const q = najblizsze(s.ost, W), k = s.t.pop(); s.o[q] = { k, v: 0, m: [] }; s.ost = q; s.nowe.push(q); if (W.length < 2) return koniec(s, false); if (!s.t.length) koniec(s, true); }
}
const linia = (s, q, d) => { let n = 0; while (s.f[q += d] !== undefined) n++; return n; };
/** Ile daje karta k zagrana na pole q i czy ma premię (obok figura w jej kolorze; joker zawsze). */
export function moc(s, q, k) { let kol = jok(k), a = 0; for (const d of OB) { const f = s.f[q + d]; if (f !== undefined) { a++; if (S(f) === S(k)) kol = true; } else if (s.o[q + d]?.m.length) a++; } return { v: sila(k) + (kol ? a : 0), premia: kol }; }
const poleFig = s => { const W = new Set(); for (const p in s.f) for (const d of OB) { const q = +p + d; if (wolne(s, q) && OB.every(e => linia(s, q, e) < 3)) W.add(q); } return [...W]; };
const ileDob = s => Math.min(s.t.length, Math.max(1, 3 - s.reka.length));
const USTAWIENIE = { '32': [[0, -1, 1], [-B, B]], '32a': [[0, -1, -B], [1, B]], '22': [[0, 1], [-1, 2]] }, TRUD = { trzy: [3, false], ostatnia: [2, true], oryg: [2, false] };
const skutek = (s, { k, p }) => { const o = s.o[p], m = moc(s, p, k); return { ...m, zbita: m.v >= brakuje(o), zost: brakuje(o) - m.v }; };
const G = {
  id: 'clearing', nazwa: 'Clearing', krotko: 'Twoja grupa figur rośnie na stole, a karty wroga ją otaczają: zbijaj je liczbami, żeby do końca talii zostało wolne miejsce', plik: 'wybrane/solo-clearing.txt',
  wersja: 'pełne zasady z trzema ustawieniami na start. Stolik sam kładzie karty wroga, z góry pokazuje, gdzie wejdą, i liczy, ile daje twoja karta.',
  opcje: [{ id: 'trud', nazwa: 'Wrogowie', lista: [['trzy', 'trzech po dobraniu'], ['ostatnia', 'dwóch po dobraniu, jeden także po ostatniej karcie z ręki'], ['oryg', 'oryginał (łatwo): dwóch po dobraniu']] }, { id: 'start', nazwa: 'Na start', lista: [['32', 'trzy figury w rzędzie'], ['32a', 'trudniej: trzy figury w kącie'], ['22', 'najtrudniej: dwie figury']] }],
  testOpcje: o => o.start === '32' || o.trud === 'trzy',
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) {
    const [pf, po] = USTAWIENIE[m.o.start], [wd, wz] = TRUD[m.o.trud], F = tasuj(TALIA.filter(fig), l).slice(0, pf.length), P = tasuj([0, 1, 2, 3], l).slice(0, 2).map((c, i) => K(c, i ? 8 : 4)), t = tasuj(TALIA.filter(k => !F.includes(k) && !P.includes(k)), l);
    const s = { wd, wz, f: {}, o: {}, t, reka: t.splice(-3), odrz: [], ost: SR, nowe: [], tura: 0, pauza: 0, koniec: false, wygrana: false, zd: [] }; pf.forEach((d, i) => { s.f[SR + d] = F[i]; }); po.forEach((d, i) => { s.o[SR + d] = { k: P[i], v: 0, m: [] }; }); return s;
  },
  talia: TALIA, karty: s => [...s.t, ...s.reka, ...s.odrz, ...Object.values(s.f), ...Object.values(s.o).flatMap(o => [o.k, ...o.m])],
  ruchy(s) { if (s.koniec) return []; const L = ['d']; let W = null; for (const k of s.reka) if (fig(k)) for (const p of W ??= poleFig(s)) L.push({ k, p }); else for (const q in s.o) if (!fig(s.o[q].k) || moc(s, +q, k).premia) L.push({ k, p: +q }); return L; },
  graj(s, r) {
    s.nowe = []; s.zd = [];
    if (r === 'd') { const n = ileDob(s), d = []; for (let i = 0; i < n; i++) d.push(s.t.pop()); s.reka.push(...d); s.zd.push(`dobierasz ${karty(d)}`); if (!s.t.length) koniec(s, obrzeze(s).length > 0); else wrog(s, s.wd); }
    else {
      const { k, p } = r; usun(s.reka, k); s.ost = p;
      if (fig(k)) { s.f[p] = k; s.zd.push(`${karta(k)} dołącza do grupy`); }
      else { const o = s.o[p], x = skutek(s, r); o.v += x.v; o.m.push(k); s.zd.push(`${karta(k)} na ${karta(o.k)}: +${x.v}${x.zbita ? fig(o.k) ? ', <b>przechodzi do ciebie</b>' : ', <b>zbita</b>' : `, brakuje ${x.zost}`}`); if (x.zbita) { delete s.o[p]; s.odrz.push(...o.m); if (fig(o.k)) s.f[p] = o.k; else s.odrz.push(o.k); } }
      if (s.reka.length === 1 || (s.wz && !s.reka.length)) wrog(s, 1);
    }
    if (s.nowe.length) s.zd.push(`wróg: ${karty(s.nowe.map(q => s.o[q].k))}`);
  },
  zdarzenia: s => s.zd, opis: () => '', etap: () => 'gra',
  wynik(s) { const n = obrzeze(s).length; return { punkty: [s.wygrana ? 1 : 0], opis: s.wygrana ? `<strong>Wygrana</strong>: talia się skończyła, wolnych miejsc: ${n}` : `<strong>Przegrana</strong>: grupa otoczona, w talii jeszcze ${kart(s.t.length)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, ja, l) { const d = kopia(s); tasuj(d.t, l); return d; }, ocena: s => [s.wygrana ? 100 : -s.t.length], horyzont: 400, testM: 16, jednostka: 'wygrana 100, przegrana: minus karty w talii', bezPunktow: true, bezDziennika: true,
  szybki(s, L, l) { const W = new Set(obrzeze(s)); let b = L[0], bv = -1e9; for (const r of L) { let v; if (r === 'd') v = [1.2, .2, -.4, -1.5][Math.min(3, s.reka.length)]; else if (fig(r.k)) { v = .3 + (W.has(r.p) ? -1 : 0); for (const d of OB) if (wolne(s, r.p + d) && !W.has(r.p + d)) v += .8; } else { const o = s.o[r.p], x = o.v + moc(s, r.p, r.k).v - prog(o.k); v = x > 0 ? (fig(o.k) ? 2.2 : 1.1) - x * .04 : .1 + (x + prog(o.k)) * .02; } v += l() * .6; if (v > bv) { bv = v; b = r; } } return b; },
  tokeny: (s, r) => ['k' + r.k, 'p' + r.p], potwierdz: () => 'Połóż',
  etykieta(s, r) {
    if (r === 'd') { const n = ileDob(s); return n === s.t.length ? `Dobierz ${kart(n)} i koniec` : `Dobierz ${n}, wrogów ${Math.min(s.wd, s.t.length - n)}`; }
    if (fig(r.k)) return `${NAZ(r.k)} ${obok(s, r.p)}`; const o = s.o[r.p], x = skutek(s, r); return `${NAZ(r.k)} na ${NAZ(o.k)} (+${x.v}${x.zbita ? fig(o.k) ? ', do ciebie' : ', zbita' : ''})`;
  },
  widok(s, ja, U) {
    const kon = s.koniec, W = new Set(obrzeze(s)), P = [...Object.keys(s.f), ...Object.keys(s.o), ...W].map(Number), xs = P.map(q => q % B), ys = P.map(q => Math.floor(q / B)), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), n = x1 - x0 + 1;
    const wyb = U.zazn.filter(t => t[0] === 'k').map(t => +t.slice(1))[0], cele = new Map(); if (U.gram) for (const r of G.ruchy(s)) if (r !== 'd') cele.set(r.p, (cele.get(r.p) || false) || fig(r.k)); const nast = kon ? [] : wejda(s, s.wd);
    const pole = q => {
      if (s.f[q] !== undefined) return `<span class="pole moja">${karta(s.f[q])}</span>`; const o = s.o[q], i = nast.indexOf(q);
      if (o) { const x = wyb !== undefined && !fig(wyb) && (!fig(o.k) || moc(s, q, wyb).premia) ? skutek(s, { k: wyb, p: q }) : null, h = `<b>${karta(o.k)}</b><i>${kon ? '' : x ? `+${x.v}${x.zbita ? ' ✓' : ''}` : `${o.m.length ? '●' : ''}≥${brakuje(o)}`}</i>`, kl = `pole wrog${fig(o.k) ? ' bariera' : ''}${s.nowe.includes(q) ? ' nowa' : ''}`; return cele.has(q) ? U.cel('p' + q, h, kl) : `<span class="${kl}">${h}</span>`; }
      const h = i < 0 ? '' : `<i>${i + 1}.</i>`, kl = `pole wolne${W.has(q) ? '' : ' srodek'}`; return cele.has(q) ? U.cel('p' + q, h, kl) : W.has(q) ? `<span class="${kl}">${h}</span>` : '<span></span>';
    };
    let h = ''; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) h += pole(y * B + x);
    return { info: [`w talii <b>${s.t.length}</b>`, `wolnych miejsc <b>${W.size}</b>`], gracze: {}, srodek: `<div class="polana${n > 8 || y1 - y0 > 7 ? ' gesto' : ''}" style="grid-template-columns:repeat(${n},minmax(0,calc(var(--pole) * var(--u))))">${h}</div>`,
      reka: s.reka.length ? U.rzad(sortuj(s.reka)) : '', pytanie: !U.gram ? '' : !s.reka.length ? 'Pusta ręka: dobierz.' : s.reka.length === 2 || (s.wz && s.reka.length === 1) ? 'Zagraj kartę albo dobierz. Po zagraniu wejdzie wróg.' : 'Zagraj kartę albo dobierz.' };
  },
  wyjasnij: s => [`Gruba ramka to twoja grupa figur, przerywana to wolne miejsce, pozostałe karty to wróg. Przegrywasz, gdy wokół grupy nie ma wolnego miejsca. Wygrywasz, gdy skończy się talia.`,
    `W turze albo zagrywasz kartę, albo dobierasz do trzech (z pełną ręką: jedną). Po dobraniu wchodzi ${s.wd} wrogów. Po zagraniu, gdy zostanie ci jedna karta${s.wz ? ' albo żadna' : ''}, wchodzi jeden.`,
    'Wróg wchodzi na wolne miejsce najbliżej ostatnio położonej karty. Liczby 1., 2. i dalsze na wolnych polach mówią, gdzie stanęliby wrogowie, gdybyś teraz dobrał. Po zagraniu karty to się zmienia.',
    'Figurę dokładasz bokiem do swojej, ale nie w linii, w której z tej strony stoją już trzy.',
    `Liczbę kładziesz na kartę wroga. „≥5” znaczy: brakuje co najmniej 5. Po wybraniu karty z ręki widać, ile da, ✓ to zbicie. As i ★ dają 11. As wroga ma 1, ★ wroga 10.`,
    'Premia: gdy obok pola stoi twoja figura w kolorze zagranej liczby, dostajesz +1 za każdą twoją kartę obok (figury i karty wroga z ●, na których leżą już twoje). ★ ma premię zawsze.',
    `Podwójna ramka to figura wroga. Bijesz ją tylko kartami z premią, trzeba 12. Zbita staje się twoją figurą.`],
};
function obok(s, p) { for (const [d, t] of [[-1, 'na prawo od'], [1, 'na lewo od'], [-B, 'pod'], [B, 'nad']]) if (s.f[p + d] !== undefined) return `${t} ${NAZ(s.f[p + d])}`; return ''; }
export default G;
