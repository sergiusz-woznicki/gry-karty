// Lampart (Robert Abbott, 1956/1963): dwa kwadraty 3x3, trójki jednej barwy albo koloru. Zasady: gry/wybrane/inne-lampart.txt, symulator sim/lampart.mjs.
import { S, R, talia, usun, karta, wynikPartii, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const LINIE = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], T104 = [...talia(), ...talia().map(k => k + DRUGA)], czerw = k => S(k) === 1 || S(k) === 2, num = k => R(k) === 14 ? 1 : R(k);
const gora = st => st.length && !st.at(-1).z ? st.at(-1).k : null; // odkryty wierzch; puste albo zakryte pole jest wolne
/** Wartość kwadratu: trójka w kolorze kol punktów, trójka w barwie 1. */
export function wartosc(kw, kol) { let v = 0; for (const [a, b, c] of LINIE) { const x = gora(kw[a]), y = gora(kw[b]), z = gora(kw[c]); if (x === null || y === null || z === null) continue; if (S(x) === S(y) && S(y) === S(z)) v += kol; else if (czerw(x) === czerw(y) && czerw(y) === czerw(z)) v += 1; } return v; }
export const zPremia = (v, prog) => v + Math.max(0, v - prog);
const WERSJE = { nowa: { kol: 3, prog: 7 }, stara: { kol: 2, prog: 5 } };
function dobierz(s) { s.dob = null; if (s.stos && s.zrz.length && s.talia.length) { s.faza = 'dobor'; return; } if (s.talia.length) { s.dob = s.talia.pop(); s.rece[s.tura].push(s.dob); } }
function nastepny(s) { s.tura = 1 - s.tura; if (!s.talia.length && !s.rece[0].length && !s.rece[1].length) { s.koniec = true; return; } if (!s.talia.length && !s.rece[s.tura].length) { s.tura = 1 - s.tura; return; } dobierz(s); }
const punkty = s => s.kw.map((x, p) => zPremia(wartosc(x, s.kol), s.prog) - (s.konczy === p ? 1 : 0));
// --- ocena pozycji: każda linia warta tyle, ile ma szans domknąć się w kolorze albo barwie ---
function potencjal(s, p) {
  let v = 0; const kw = s.kw[p]; for (const l of LINIE) { const t = l.map(i => gora(kw[i])).filter(x => x !== null), n = t.length; if (!n) continue; const jk = t.every(k => S(k) === S(t[0])), jb = t.every(k => czerw(k) === czerw(t[0])); if (n === 3) v += jk ? s.kol : jb ? 1 : 0; else if (n === 2) v += (jk ? s.kol * W.k2 : 0) + (jb ? W.b2 : 0); else v += W.j; }
  return v;
}
export const W = { k2: .16, b2: .22, j: .07, reka: .35 }; // strojone na partiach szybkich botów (sim/lampart.mjs)
const wReku = (s, p) => { const t = s.rece[p]; let v = 0; for (const k of t) { const r = R(k); v += r === 13 ? 3 : r === 11 ? 2.2 : r === 12 ? 1.2 : r === 10 ? 2 : .6; } return v * W.reka; };
export const ocenaPoz = s => { if (s.koniec) { const [a, b] = punkty(s); return a - b; } const a = potencjal(s, 0), b = potencjal(s, 1); return zPremia(a, s.prog) - zPremia(b, s.prog) + wReku(s, 0) - wReku(s, 1); };
// ocena ruchu x dla gracza na ruchu, bez kopiowania stanu (kładzie kartę i zdejmuje)
function ocenaRuchu(s, x) {
  const p = s.tura, kartaW = k => { const r = R(k); return (r === 13 ? 3 : r === 11 ? 2.2 : r === 12 ? 1.2 : r === 10 ? 2 : .6) * W.reka; }; if (x.o) return -kartaW(x.k);
  const st = s.kw[x.q][x.i], przed = zPremia(potencjal(s, x.q), s.prog); st.push({ k: x.k, z: R(x.k) === 11 || R(x.k) === 12 }); const po = zPremia(potencjal(s, x.q), s.prog); st.pop(); return (x.q === p ? po - przed : przed - po) - kartaW(x.k);
}
const roznica = s => { const [a, b] = s.kw.map(x => zPremia(wartosc(x, s.kol), s.prog)); return s.tura ? b - a : a - b; };
// wariant z odrzuconymi: bierze wierzch, gdy da się go zaraz dobrze położyć (szybka ocena jak przy ruchu)
const wezStos = s => { const k = s.zrz.at(-1), d = kopia(s); d.faza = 'gra'; d.rece[d.tura].push(k); return G.ruchy(d).some(x => x !== 'koniec' && !x.o && x.k === k && ocenaRuchu(d, x) > 0); };
const G = {
  id: 'lampart', nazwa: 'Lampart', krotko: 'Dwa kwadraty 3×3: zbieraj trójki w kolorze i psuj trójki przeciwnika', plik: 'wybrane/inne-lampart.txt',
  wersja: 'we dwoje z botem (bez gry parami). Wolno wziąć wierzch odrzuconych zamiast karty z talii (zmiana; oryginał w opcji). Punkty, premię i kto kończy liczy aplikacja.',
  opcje: [{ id: 'wersja', nazwa: 'Wersja', lista: [['nowa', 'poprawiona przez autora: kolor 3, koniec od 7'], ['stara', 'pierwotna z 1963: kolor 2, koniec od 5']] }, { id: 'partia', nazwa: 'Partia', lista: [['4', '4 rozdania'], ['2', '2 rozdania']] }, { id: 'dobor', nazwa: 'Dobieranie', lista: [['stos', 'z talii albo wierzch odrzuconych'], ['talia', 'tylko z talii (oryginał)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }),
  rozdaj(m, l) { const t = tasuj(T104.slice(), l), s = { ...WERSJE[m.o.wersja], talia: t, rece: [t.splice(0, 8), t.splice(0, 8)], kw: [0, 1].map(() => Array.from({ length: 9 }, () => [])), zrz: [], tura: (m.start + m.nr) % 2, dob: null, ost: null, konczy: null, ruch: 0, pauza: 0, koniec: false, stos: m.o.dobor === 'stos', faza: 'gra', zn: [[], []] }; dobierz(s); return s; },
  ruchy(s) {
    if (s.koniec) return []; if (s.faza === 'dobor') return ['talia', 'stos']; const p = s.tura, L = []; if (wartosc(s.kw[p], s.kol) >= s.prog) L.push('koniec');
    for (const k of s.rece[p]) { const r = R(k), n = num(k); 
      if (r === 14 || r < 10) { for (const q of [p, 1 - p]) if (gora(s.kw[q][n - 1]) === null) L.push({ k, q, i: n - 1 }); }
      else if (r === 10) { for (let i = 0; i < 9; i++) if (gora(s.kw[p][i]) === null) L.push({ k, q: p, i }); }
      else if (r === 13) for (let i = 0; i < 9; i++) L.push({ k, q: p, i });
      else for (const q of r === 11 ? [p, 1 - p] : [p]) for (let i = 0; i < 9; i++) if (gora(s.kw[q][i]) !== null) L.push({ k, q, i });
      L.push({ k, o: 1 }); }
    return L;
  },
  graj(s, x) {
    const p = s.tura; if (s.faza === 'dobor') { s.faza = 'gra'; if (x === 'stos') { s.dob = s.zrz.pop(); s.rece[p].push(s.dob); s.zn[p].push(s.dob); s.ost = { p, stos: s.dob }; } else { s.dob = s.talia.pop(); s.rece[p].push(s.dob); } return; } s.ruch++; if (x.k !== undefined && s.zn[p].includes(x.k)) usun(s.zn[p], x.k); if (x === 'koniec') { s.konczy = p; s.koniec = true; s.ost = { p, koniec: true }; return; }
    usun(s.rece[p], x.k); if (x.o) { s.zrz.push(x.k); s.ost = { p, k: x.k, o: 1 }; } else { const z = R(x.k) === 11 || R(x.k) === 12, st = s.kw[x.q][x.i]; s.ost = { p, k: x.k, q: x.q, i: x.i, na: gora(st) }; st.push({ k: x.k, z }); }
    if (p === 1) s.pauza++; nastepny(s);
  },
  wynik(s) { const v = s.kw.map(x => wartosc(x, s.kol)), q = punkty(s); return { punkty: q, opis: `<strong>${q[0]} : ${q[1]}</strong><br>${['ty', 'bot'].map((n, p) => `${n}: ${v[p]}${v[p] > s.prog ? ` + premia ${v[p] - s.prog}` : ''}${s.konczy === p ? ' − 1 za koniec' : ''}`).join('; ')}${s.konczy === null ? '<br>talia i ręce się skończyły' : ''}` }; },
  koniecMeczu: m => m.nr >= +m.o.partia ? wynikPartii(m) : null,
  losuj(s, kto, l) { const d = kopia(s), q = 1 - kto, zn = s.zn ? s.zn[q] : [], pula = tasuj([...d.talia, ...d.rece[q].filter(k => !zn.includes(k))], l); d.rece[q] = [...zn, ...pula.splice(0, d.rece[q].length - zn.length)]; d.talia = pula; if (s.tura === q) d.dob = null; return d; },
  ocena: s => { const v = ocenaPoz(s); return [v, -v]; }, horyzont: 8,
  szybki(s, L, l) { if (s.faza === 'dobor') return wezStos(s) ? 'stos' : 'talia'; if (L[0] === 'koniec' && roznica(s) >= 2) return 'koniec'; let b = null, bv = -1e9; for (const x of L) if (x !== 'koniec') { const v = ocenaRuchu(s, x) + l() * .15; if (v > bv) { bv = v; b = x; } } return b ?? L[0]; },
  kandydaci(s, L) { if (s.faza === 'dobor') return L; const jest = k => s.rece[s.tura].includes(k - DRUGA), w = L.filter(x => x !== 'koniec' && !(x.k >= DRUGA && jest(x.k))) /* druga taka sama karta: ten sam ruch */.map(x => [ocenaRuchu(s, x), x]).sort((a, b) => b[0] - a[0]).slice(0, 9).map(x => x[1]); return L[0] === 'koniec' ? ['koniec', ...w] : w; },
  tokeny: (s, x) => typeof x === 'string' ? null : x.o ? ['k' + x.k, 'o'] : ['k' + x.k, `${x.q ? 'b' : 'm'}${x.i}`],
  etykieta: (s, x) => x === 'talia' ? 'Dobierz z talii' : x === 'stos' ? `Weź ${karta(s.zrz.at(-1))} z odrzuconych` : x === 'koniec' ? `Kończę rozdanie (${wartosc(s.kw[s.tura], s.kol)} pkt)` : x.o ? `odrzuca ${karta(x.k)}` : `${karta(x.k)} na pole ${x.i + 1} ${x.q === s.tura ? 'u siebie' : 'u przeciwnika'}`,
  potwierdz: (s, x) => typeof x === 'string' && x !== 'koniec' ? G.etykieta(s, x) : x.o ? 'Odrzuć' : 'Połóż', jawny: () => true, bezDziennika: true, etap: s => s.faza || 'gra', jednostka: 'punkty', testM: 16,
  opis(s, x) { if (x === 'talia') return 'dobiera z talii'; if (x === 'stos') return `bierze ${karta(s.zrz.at(-1))} z odrzuconych`; if (x === 'koniec') return 'kończy rozdanie'; if (x.o) return `odrzuca ${karta(x.k)}`; const z = R(x.k) === 11 || R(x.k) === 12, na = gora(s.kw[x.q][x.i]); return `${karta(x.k)} ${x.q === s.tura ? 'u siebie' : s.tura ? 'u ciebie' : 'u bota'}, pole ${x.i + 1}${na === null ? '' : z ? `: zakrywa ${karta(na)}` : `: na ${karta(na)}`}`; },
  karty: s => [...s.talia, ...s.rece.flat(), ...s.zrz, ...s.kw.flat(2).map(x => x.k)], talia: T104,
  wyjasnij: s => [`Każdy ma kwadrat 3×3. Trójka w jednym kolorze (rząd, kolumna, przekątna) daje ${s.kol} pkt, trójka w jednej barwie (czarne albo czerwone) 1 pkt.`, 'Tura: dobierasz kartę, potem jedną kładziesz albo odrzucasz.', 'As-9: tylko na pole o swoim numerze, jeśli jest wolne, u siebie albo u przeciwnika. 10: wolne pole u siebie. Król: dowolne pole u siebie, także na innej karcie.', 'Walet i dama idą zakryte na odkrytą kartę i zwalniają jej pole: walet u siebie albo u przeciwnika, dama tylko u siebie. Znak ▪ przy numerze: leży tam zakryta karta, pole jest wolne.', `Koniec: na początku swojej tury, gdy twój kwadrat jest wart co najmniej ${s.prog}. Każdy punkt powyżej ${s.prog} liczy się podwójnie, kończący traci 1.`, 'Klikanie: karta, potem pole (numer na wolnym polu) albo „Odrzuć”.'],
  widok(s, ja, U) {
    const dr = 1 - ja, pole = (q, i) => { const st = s.kw[q][i], g = gora(st); return U.cel(`${q ? 'b' : 'm'}${i}`, g === null ? `<span class="nrp">${i + 1}${st.length ? ' ▪' : ''}</span>` : karta(g), `pole${g === null ? ' wolne' : ''}`); };
    const kw = q => `<div class="lam"><div class="opis">${q === ja ? 'twój' : 'bota'}: <b>${wartosc(s.kw[q], s.kol)}</b></div><div class="lk">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => pole(q, i)).join('')}</div></div>`;
    return { info: [`w talii ${s.talia.length}`, `koniec od ${s.prog}`, s.stos && s.zrz.length ? `odrzucone: ${karta(s.zrz.at(-1))}` : ''].filter(Boolean), gracze: { [dr]: { info: `kart ${s.rece[dr].length}` } }, srodek: `<div class="lampart">${kw(ja)}${kw(dr)}</div>`,
      reka: s.koniec ? '' : U.reka(s.rece[ja]) + (s.tura === ja ? `<div class="rzad">${U.cel('o', 'Odrzuć')}</div>` : ''), pytanie: s.tura !== ja || s.koniec ? '' : s.faza === 'dobor' ? 'Skąd dobierasz?' : `${s.dob !== null ? `Dobrana: ${karta(s.dob)}. ` : 'Talia pusta. '}Karta, potem pole albo Odrzuć.` };
  },
};
export default G;
