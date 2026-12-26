// Audyt dziennika: node test/audyt.mjs [id...]  (N=partii na wariant, SPEC=mumin|allin). Szuka w ruchach nie-gracza: „ruch zakryty”, ruchów bez wpisu
// i wpisów powtórzonych na ekranie (środek, pola graczy). Część npm test: podejrzenie spoza listy WOLNO = błąd. Do WOLNO tylko z powodem:
// stan stołu (karta, zapowiedź, która obowiązuje), naprawdę zakryta karta, ruch bez treści; nigdy po to, żeby test przeszedł.
import { LISTA } from './lista.mjs'; import { los } from '../wspolne/los.js'; import { kto } from '../wspolne/bot.js'; import { nazwy, nowyMecz, obraz, przedRuchem, wpis } from '../wspolne/stol.js';
const ZAKRYTE = /^zakryty /, STAN = /^powtórzone|^środek opisuje/; // karty odkładane w ciemno; zapowiedzi i stan na stole
const WOLNO = {
  dwoje: [ZAKRYTE], slim: [ZAKRYTE], ninety: [ZAKRYTE], trzy58: [ZAKRYTE], skat: [ZAKRYTE], piecset: [ZAKRYTE], zamki: [ZAKRYTE], hex: [ZAKRYTE], // hex: czar wiedźmy leży zakryty
  openwhist: [STAN], cross: [STAN], crew: [STAN], himilo: [/^bez wpisu podaj/], poker: [STAN], tichu: [STAN], crisps: [STAN], dibble: [STAN], less3: [STAN], concerto: [STAN], kanasta: [STAN, /^bez wpisu wyklad/], gin: [STAN], melodia: [STAN], maszyna: [STAN], sen: [STAN], wyrocznia: [STAN], przepowiednie: [STAN],
  emissary: [STAN], zielnik: [STAN], buka: [STAN], perly: [STAN], // wynik poprzedniej lewy stoi tylko w środku, dziennik go nie powtarza
  duel52: [/^bez wpisu/], deprived: [/^bez wpisu dama/], machiavelli: [/^bez wpisu/], machlewy: [/^bez wpisu/], mahjongk: [/^bez wpisu porwanie/], across: [/^bez wpisu bomba/], // himilo: dwa pierwsze zakryte wybory, trzeci daje wpis „podaje 3 karty”; „koniec” po opisanych ruchach; bot nie zdradza, że mógł porwać (tak samo dama w Deprived i niepodłożona bomba w Across)
};
let zle = 0; const tylko = process.argv.slice(2), N = +process.env.N || 2, t = h => String(h).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const warianty = G => { const W = (G.opcje || []).reduce((a, o) => a.flatMap(x => (o.dom !== undefined ? [[o.dom]] : o.lista).map(([v]) => ({ ...x, [o.id]: v }))), [{}]); return W.length > 12 ? W.filter((_, i) => i % Math.ceil(W.length / 12) === 0) : W; };
for (const { id, sciezka } of LISTA) {
  if (tylko.length && !tylko.includes(id)) continue; const G = (await import(sciezka)).default, w = new Map(), dod = (k, x) => { const a = w.get(k) || w.set(k, [0, x]).get(k); a[0]++; }; let cudze = 0;
  for (const [io, o] of warianty(G).entries()) for (let i = 0; i < N; i++) { const z = i * 17 + io + 3, rnd = los(z), m = nowyMecz(G, o, z), s = G.rozdaj(m, los(z * 7)), imiona = nazwy(G, m); let n = 0;
    try { while (!s.koniec && n++ < 1500) {
      const moj = kto(G, s) === 0, p = s.tura, faza = s.faza || '', a = G.automat && (!moj || !G.szybki) ? G.automat(s, rnd) : null, L = G.ruchy(s), r = a !== null && a !== undefined && a !== false ? a : G.szybki ? G.szybki(s, L, rnd) : L[Math.floor(rnd() * L.length)];
      const op = G.opis && G.opis(s, r), przed = s.ost, pre = przedRuchem(G, s, r); G.graj(s, r); const x = (wpis(G, s, m, r, p, przed, op, moj, pre) || []).map(y => t(y.replace(/^@/, (imiona[p] || 'dziadek') + ': '))); if (moj) continue; cudze++;
      if (!x.length && !pre.naraz) dod('bez wpisu ' + faza, t(pre.e)); const ob = obraz(G, s, m, 0, {}), ekran = [['środek', t(ob.srodek)], ...Object.entries(ob.gracze).map(([k, y]) => [k, t(y)])];
      for (const y of x) { if (/zakryty/.test(y)) dod('zakryty ' + faza, t(pre.e)); if (/undefined|NaN|null/.test(y)) dod('BŁĄD', y); const c = y.replace(/^[^:]*: /, ''); if (c.length >= 7) for (const [k, e] of ekran) if (e.includes(c)) dod('powtórzone: ' + k, y); }
      const st = ob.srodek && t(ob.srodek).match(/(ostatni|poprzedni)[^ ]* .{0,60}|(Bot|Lewy|Prawy|Górny|Partner): .{0,60}/); if (st) dod('środek opisuje ruch', st[0]);
    } } catch (e) { dod('WYJĄTEK', e.stack.slice(0, 200)); } }
  const nowe = [...w].filter(([k]) => !(WOLNO[id] || []).some(x => x.test(k))); zle += nowe.length;
  if (!process.env.TEST || nowe.length) console.log(`${id}: ruchów nie-gracza ${cudze}${(process.env.TEST ? nowe : [...w]).map(([k, [c, x]]) => `\n   ${nowe.some(y => y[0] === k) ? 'BŁĄD ' : ''}${k} ×${c}, np. ${x}`).join('')}`);
}
console.log(zle ? `audyt dziennika: ${zle} podejrzeń spoza listy` : 'audyt dziennika OK'); if (zle) process.exitCode = 1;
