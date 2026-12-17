// Tajne reguły (Delfy, Eleusis): biblioteka reguł „czy karta k pasuje na kartę na” i wnioskowanie z historii. Symulator: sim/regula.mjs.
// Reguła w stanie gry to samo id; wnioskowanie zna bibliotekę i historię, nigdy id tajnej reguły.
import { S, R, talia, karta } from './karty.js'; import { los } from './los.js';
export const wart = k => R(k) === 14 ? 1 : R(k); // as 1, W 11, D 12, K 13
const T52 = talia(), NR = new Map(T52.map((k, i) => [k, i]));
const CE = { cz: { f: k => S(k) === 1 || S(k) === 2, n: ['czarną', 'czerwoną'], m: ['czarne', 'czerwone'] }, np: { f: k => wart(k) % 2 === 1, n: ['parzystą', 'nieparzystą'], m: ['parzyste', 'nieparzyste'] }, wy: { f: k => wart(k) >= 8, n: ['niską (A-7)', 'wysoką (8-K)'], m: ['niskie (A-7)', 'wysokie (8-K)'] }, fi: { f: k => wart(k) >= 11, n: ['kartę A-10', 'figurę'], m: ['karty A-10', 'figury'] } };
const cecha = (c, k) => +CE[c].f(k), kolo = (a, b) => ((wart(b) - wart(a)) % 13 + 13) % 13, KOL = ['trefl', 'karo', 'kier', 'pik'], KOLB = ['trefle', 'kara', 'kiery', 'piki'];
const B = []; const dod = (id, poz, opis, f, stala = false) => B.push({ id, poz, opis, f, stala });
const C3 = ['cz', 'np', 'wy'], C4 = [...C3, 'fi'], pary = C4.flatMap((a, i) => C4.slice(i + 1).map(b => [a, b])).filter(([a, b]) => !(a === 'wy' && b === 'fi'));
// stałe: pasuje albo nie, niezależnie od poprzedniej karty
for (const c of C3) for (const w of [0, 1]) dod(`s-${c}${w}`, 1, `tylko ${CE[c].m[w]}`, (_, k) => cecha(c, k) === w, true);
dod('s-fi0', 1, 'wszystko oprócz figur', (_, k) => !cecha('fi', k), true);
for (let c = 0; c < 4; c++) dod(`s-bez${c}`, 1, `wszystko oprócz kart ${['treflowych', 'karowych', 'kierowych', 'pikowych'][c]}`, (_, k) => S(k) !== c, true);
for (const [a, b] of [['cz', 'np'], ['cz', 'wy'], ['np', 'wy']]) for (const w of [0, 1]) { const o = `${CE[a].m[0]} ${CE[b].m[w]} i ${CE[a].m[1]} ${CE[b].m[1 - w]}`; dod(`x-${a}${b}${w}`, 2, o, (_, k) => cecha(a, k) ? cecha(b, k) === 1 - w : cecha(b, k) === w, true); if (b === 'np') dod(`y-${a}${b}${w}`, 3, `${o}, bez figur`, (_, k) => !cecha('fi', k) && (cecha(a, k) ? cecha(b, k) === 1 - w : cecha(b, k) === w), true); }
for (const [a, b] of [[3, 8], [4, 9], [5, 10], [6, 11]]) { dod(`z-${a}`, 2, `wartość od ${a} do ${b > 10 ? 'waleta' : b}`, (_, k) => wart(k) >= a && wart(k) <= b, true); dod(`q-${a}`, 2, `wszystko oprócz wartości od ${a} do ${b > 10 ? 'waleta' : b}`, (_, k) => wart(k) < a || wart(k) > b, true); }
// zależne od poprzedniej dobrej karty
for (const c of C4) { const p = c === 'fi' ? 2 : 1, [x, y] = CE[c].n; dod(`n-${c}`, p, `na zmianę: na ${x} ${y}, na ${y} ${x}`, (a, k) => cecha(c, a) !== cecha(c, k)); if (c !== 'fi') dod(`t-${c}`, p, `na ${x} ${x}, na ${y} ${y}`, (a, k) => cecha(c, a) === cecha(c, k)); }
dod('k-inny', 1, 'inny kolor niż poprzednia', (a, k) => S(a) !== S(k)); 
for (const [i, o] of [[0, 2, 1, 3], [0, 1, 2, 3]].entries()) for (const kier of [1, 3]) dod(`c-${i}${kier}`, 2, `kolory w kółko: ${[0, 1, 2, 3, 4].map(j => KOL[o[j * kier % 4]]).join(', ')}`, (a, k) => o.indexOf(S(k)) === (o.indexOf(S(a)) + kier) % 4);
for (const d of [3, 4, 6]) { dod(`g-${d}`, 2, `starsza o 1 do ${d} (w kółko: po królu as)`, (a, k) => { const x = kolo(a, k); return x >= 1 && x <= d; }); dod(`d-${d}`, 2, `młodsza o 1 do ${d} (w kółko: po asie król)`, (a, k) => { const x = kolo(k, a); return x >= 1 && x <= d; }); }
for (const d of [2, 3]) { dod(`b-${d}`, 2, `wartość bliska: różnica najwyżej ${d} (w kółko)`, (a, k) => { const x = kolo(a, k); return Math.min(x, 13 - x) <= d; }); dod(`o-${d}`, 2, `wartość daleka: różnica większa niż ${d} (w kółko)`, (a, k) => { const x = kolo(a, k); return Math.min(x, 13 - x) > d; }); }
for (const [a, b] of [...pary, ...pary.map(([x, y]) => [y, x])]) for (const w of [0, 1]) { if (b === 'fi') continue; dod(`p-${a}${b}${w}`, 2, `na ${CE[a].n[0]} ${CE[b].n[w]}, na ${CE[a].n[1]} ${CE[b].n[1 - w]}`, (p, k) => cecha(b, k) === (cecha(a, p) ? 1 - w : w)); }
for (const a of C4) for (const b of C3) for (const c of C3) if (b !== c) for (const v of [0, 1]) for (const w of [0, 1]) dod(`r-${a}${b}${v}${c}${w}`, 3, `na ${CE[a].n[0]} ${CE[b].n[v]}, na ${CE[a].n[1]} ${CE[c].n[w]}`, (p, k) => cecha(a, p) ? cecha(c, k) === w : cecha(b, k) === v);
for (const [a, b] of [['cz', 'np'], ['cz', 'wy'], ['np', 'wy']]) { const n = { cz: 'barwa', np: 'parzystość', wy: 'połowa (A-7, 8-K)' }; dod(`e-${a}${b}`, 3, `zgadza się dokładnie jedno: ${n[a]} albo ${n[b]}`, (p, k) => (cecha(a, p) === cecha(a, k)) !== (cecha(b, p) === cecha(b, k))); dod(`a-${a}${b}`, 3, `zgadza się co najmniej jedno: ${n[a]} albo ${n[b]}`, (p, k) => cecha(a, p) === cecha(a, k) || cecha(b, p) === cecha(b, k)); }
for (const d of [1, 2]) dod(`m-${d}`, 3, `ten sam kolor albo wartość o najwyżej ${d} obok (w kółko)`, (a, k) => { const x = kolo(a, k); return S(a) === S(k) || Math.min(x, 13 - x) <= d; });
for (const kol of [[0, 1, 2, 3], [3, 2, 1, 0]]) dod(`w-${kol[0]}`, 3, `wartość poprzedniej dzielona przez 4: bez reszty ${KOLB[kol[0]]}, reszta 1 ${KOLB[kol[1]]}, 2 ${KOLB[kol[2]]}, 3 ${KOLB[kol[3]]}`, (a, k) => S(k) === kol[wart(a) % 4]);
// tabele i porządek: co najmniej 10 pasujących kart z talii na każdą kartę (warunek Abbotta), bez powtórek
export const REGULY = [], WG = new Map(); { const byly = new Set(); for (const r of B) { r.t = new Uint8Array(2704); let zle = false; for (let i = 0; i < 52; i++) { let n = 0; for (let j = 0; j < 52; j++) if (i !== j && r.f(T52[i], T52[j])) { r.t[i * 52 + j] = 1; n++; } if (n < 10) zle = true; } const z = r.t.join(''); if (zle || byly.has(z)) continue; byly.add(z); REGULY.push(r); WG.set(r.id, r); } }
export const pasuje = (id, na, k) => WG.get(id).t[NR.get(na) * 52 + NR.get(k)] === 1;
export const opisReguly = id => WG.get(id).opis;
/** Reguły dostępne na poziomie: '1', '2', '3' albo 'mix'; stale: czy także niezależne od poprzedniej karty. */
export const pula = (poz, stale) => REGULY.filter(r => (stale || !r.stala) && (poz === 'mix' || r.poz === +poz));
// najpierw rodzaj reguły, potem reguła: inaczej liczna rodzina (r-) wypierałaby resztę
export function losujRegule(poz, stale, l, hist = []) { let P = pula(poz, stale).filter(r => hist.every(h => (r.t[NR.get(h.na) * 52 + NR.get(h.k)] === 1) === h.ok)); if (poz === 'mix') { const q = [...new Set(P.map(r => r.poz))], x = q[Math.floor(l() * q.length)]; P = P.filter(r => r.poz === x); } const rodz = [...new Set(P.map(r => r.id[0]))], x = rodz[Math.floor(l() * rodz.length)]; P = P.filter(r => r.id[0] === x); return P[Math.floor(l() * P.length)].id; }
// bot: słabszy nie wpada na część reguł (stałe w rozdaniu) i traktuje zapisy mniej ostro
export const SILA = { slaby: { zna: .3, eps: .35 }, sredni: { zna: .6, eps: .15 }, mocny: { zna: 1, eps: 1e-4 } };
/** Wagi reguł po historii [{ na, k, ok }]: [[reguła, waga]] znormalizowane, od najbardziej prawdopodobnej. */
export function wnioski(hist, { poz, stale, sila = 'mocny', ziarno = 1 }) {
  const { zna, eps } = SILA[sila], l = los(ziarno), P = pula(poz, stale), ile = {}; for (const r of P) { const x = r.poz + r.id[0]; ile[x] = (ile[x] || 0) + 1; }
  const w = []; let z = 0; for (const r of P) { if (l() > zna) continue; let v = 1 / ile[r.poz + r.id[0]]; for (const h of hist) if ((r.t[NR.get(h.na) * 52 + NR.get(h.k)] === 1) !== h.ok) v *= eps; w.push([r, v]); z += v; }
  if (!w.length) { w.push([P[ziarno % P.length], 1]); z = 1; }
  for (const x of w) x[1] /= z; return w.sort((a, b) => b[1] - a[1]);
}
export const szansa = (w, na, k) => { const i = NR.get(na) * 52 + NR.get(k); let p = 0; for (const [r, v] of w) if (r.t[i]) p += v; return p; };
/** Eleusis: która karta z t na kartę na. Szansa, że pasuje, plus ile pozostałych pasowałoby potem na nią; pudło najlepiej kartą, która i tak mało gdzie pasuje. */
export function wybierzKarte(w, t, na) {
  const top = w.slice(0, 12), P = (a, b) => szansa(top, a, b); let b = t[0], bv = -1; 
  for (const k of t) { const p = szansa(w, na, k); let po = 0, gdzie = 0; for (const x of t) if (x !== k) { po += P(k, x); gdzie += P(x, k); } const m = Math.max(1, t.length - 1), v = p * (1 + WK.po * po / m) + WK.trudna * (1 - gdzie / m); if (v > bv) { bv = v; b = k; } }
  return b;
}
export const WK = { po: .3, trudna: .15 };
// --- stół: linia = [{ k, zle: [karty, które na nią nie pasowały] }], jak u Kruskala: dobre w rzędzie, złe pod spodem ---
export const historia = linia => linia.flatMap((x, i) => [...x.zle.map(k => ({ na: x.k, k, ok: false })), ...(linia[i + 1] ? [{ na: x.k, k: linia[i + 1].k, ok: true }] : [])]);
export const dopisz = (linia, k, ok) => { ok ? linia.push({ k, zle: [] }) : linia.at(-1).zle.push(k); };
export const liniaHTML = linia => `<div class="regula">${linia.map((x, i) => `<div><span class="d${i === linia.length - 1 ? ' top' : ''}">${karta(x.k)}</span>${x.zle.map(k => `<span class="z">${karta(k)}</span>`).join('')}</div>`).join('')}</div>`;
export const POZIOMY = [['1', 'łatwe'], ['2', 'średnie'], ['3', 'trudne'], ['mix', 'mieszane (nie wiadomo, jak trudna)']], BOTY = [['sredni', 'średni'], ['slaby', 'słaby'], ['mocny', 'mocny']];
/** Jakie reguły bywają na tym poziomie (do okna „?”). */
export function rodzaje(poz, stale) {
  const R1 = [...(stale ? ['tylko jedna cecha, np. tylko czerwone, wszystko oprócz figur'] : []), 'na zmianę albo to samo: barwa, parzystość, niska (A-7) i wysoka (8-K); inny kolor niż poprzednia'], R2 = [...(stale ? ['dwie cechy naraz, np. czarne parzyste i czerwone nieparzyste; przedział wartości'] : []), 'kolory w stałej kolejności; wartość starsza, młodsza, bliska albo daleka; figura i A-10', 'cecha poprzedniej wskazuje inną cechę następnej, np. na parzystą czarną, na nieparzystą czerwoną'], R3 = ['cecha poprzedniej decyduje, na co w ogóle patrzeć, np. na czarną parzystą, na czerwoną wysoką', 'zgadza się jedno z dwojga; ten sam kolor albo sąsiednia wartość; reszta z dzielenia przez 4 wskazuje kolor'];
  return poz === '1' ? R1 : poz === '2' ? R2 : poz === '3' ? R3 : [...R1, ...R2, ...R3];
}
