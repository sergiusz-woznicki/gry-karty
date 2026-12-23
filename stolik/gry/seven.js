// Seven Waters (Kevin Privalle, 2021): dwa parki wodne, karty z piramidy; zjeżdżalnie (suma liny), rzeka (ciąg), basen (kolor), motyw. Zasady: gry/wybrane/inne-seven-waters.txt.
// s.pir[0-27]: piramida (rząd r od góry zaczyna się od r(r+1)/2), -1 = wzięta; rzędy parzyste odkryte, nieparzyste zakryte, dopóki leży coś na karcie.
// s.liny[p]: 4 liny (1, 2, 3, 4 karty), s.zj[p][i]: karty zbudowanej zjeżdżalni albo null, s.rz[p]: { od: liczba pierwszej karty, t: karty po kolei }, s.ba[p]: basen, s.mo[p]: motyw (zakryty) albo -1, s.od[p]: odrzucone (zakryte).
// s.wz[p]: karty wzięte jawnie z piramidy i nie wyłożone (mogą być na ręce, w motywie albo wśród odrzuconych). s.dod: trwa dodatkowa akcja, s.fin: ile zostało ostatnich tur (-1: jeszcze nie koniec).
// Solo: s.auto; automa to gracz 1: s.at jej talia, s.ao odkryte z niej karty, jej zjeżdżalnie to pojedyncze karty w s.zj[1], rzeka bez kolejności w s.rz[1].t.
import { S, R, K, karta, ranga, talia, usun, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const JOK = [K(4, 1), K(4, 2)]; const jok = k => S(k) === 4, nazwa = k => jok(k) ? '★' : ranga(R(k)) + ZNAK[S(k)], N1 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10], rosn = t => t.sort((a, b) => a - b);
const mow = (s, f) => { if (s.op) s.op.push(f()); }, zn = t => t.map(karta).join(' '), imiona = s => ['Ty', s.auto ? 'Automa' : 'Bot'];
export const wart = k => jok(k) ? 10 : N1[R(k)], sumaLiny = t => t.reduce((a, k) => a + wart(k), 0);
const RZAD = [], KOL = []; for (let r = 0; r < 7; r++) for (let i = 0; i <= r; i++) { RZAD.push(r); KOL.push(i); }
export const dostepna = (s, x) => { if (s.pir[x] < 0) return false; const r = RZAD[x]; return r === 6 || (s.pir[x + r + 1] < 0 && s.pir[x + r + 2] < 0); }, widoczna = (s, x) => RZAD[x] % 2 === 0 || dostepna(s, x);
const wolne = s => { const L = []; for (let x = 0; x < 28; x++) if (dostepna(s, x)) L.push(x); return L; }, zostalo = s => { let n = 0; for (const k of s.pir) if (k >= 0) n++; return n; };
const zbud = s => { let n = 0; for (const z of s.zj) for (const x of z) if (x) n++; return n; };
// karty t razem dają sumę: joker z ręki to dowolna liczba 1-10
export const trafia = (t, cel) => { let x = 0, j = 0; for (const k of t) jok(k) ? j++ : x += N1[R(k)]; return x + j <= cel && x + 10 * j >= cel; };
// rzeka: strona 'g' (dokładanie od góry) albo 'd' (od dołu); zwraca { od, t } dokładanych kart po kolei albo null. Pusta rzeka: jokery zapełniają luki, reszta idzie w wybraną stronę.
export function ciag(rz, t, st) {
  const z = [], J = []; for (const k of t) jok(k) ? J.push(k) : z.push(k); z.sort((a, b) => R(a) - R(b)); for (let i = 1; i < z.length; i++) if (R(z[i]) === R(z[i - 1])) return null; const n = t.length; let od;
  if (!rz.t.length) { if (!z.length) return null; const wys = R(z[z.length - 1]) - R(z[0]) + 1, res = n - wys; if (res < 0 || (st === 'd' && !res)) return null; od = st === 'g' ? R(z[0]) : R(z[0]) - res; } else od = st === 'g' ? rz.od + rz.t.length : rz.od - n;
  if (od < 1 || od + n > 14) return null; const w = []; let i = 0, j = 0; for (let v = od; v < od + n; v++) { if (i < z.length && R(z[i]) === v) w.push(z[i++]); else if (j < J.length) w.push(J[j++]); else return null; } return i === z.length ? { od, t: w } : null;
}
export const kolorBasenu = s => p => { for (const k of s.ba[p]) if (!jok(k)) return S(k); return -1; };
const doBasenu = (s, p, t) => { let c = kolorBasenu(s)(p); for (const k of t) if (!jok(k)) { if (c < 0) c = S(k); else if (S(k) !== c) return false; } return c >= 0; };
const wKolorze = (s, p, c) => { let n = 0; const f = t => { for (const k of t) if (S(k) === c) n++; }; for (let i = 0; i < 4; i++) if (s.zj[p][i]) { f(s.zj[p][i]); f(s.liny[p][i]); } f(s.rz[p].t); f(s.ba[p]); return n; };
export function rozbicie(s, p) {
  const bas = s.ba[p].length > s.ba[1 - p].length ? 5 : 0; if (s.auto && p === 1) { const z = 3 * s.zj[1].length; return { baza: s.baza, zj: z, rzeka: s.rz[1].t.length, basen: bas, motyw: 0, reka: 0, odrz: 0, suma: s.baza + z + s.rz[1].t.length + bas }; }
  let zj = 0; for (const z of s.zj[p]) if (z) zj += 2 * z.length; const rzeka = s.rz[p].t.length, motyw = s.mo[p] < 0 ? 0 : 1 + wKolorze(s, p, S(s.mo[p])), reka = -s.rece[p].length, odrz = -2 * s.od[p].length; return { baza: 0, zj, rzeka, basen: bas, motyw, reka, odrz, suma: zj + rzeka + bas + motyw + reka + odrz };
}
const zwyciezca = s => { const a = rozbicie(s, 0).suma, b = rozbicie(s, 1).suma, x = s.ba[0].length, y = s.ba[1].length; return a !== b ? (a > b ? 0 : 1) : x !== y ? (x > y ? 0 : 1) : -1; };

function koniecTury(s) { const p = s.tura; s.dod = false; if (s.fin > 0) s.fin--; else if (s.fin < 0 && !zostalo(s)) s.fin = s.auto ? 1 : 2; if (p === 1) s.pauza++; if (!s.fin) { s.koniec = true; return; } s.tura = s.auto && s.fin > 0 ? 0 : 1 - p; }
const wezZ = (s, x) => { const k = s.pir[x], przed = wolne(s); s.pir[x] = -1; for (const y of wolne(s)) if (!przed.includes(y) && RZAD[y] % 2) mow(s, () => `odsłonięta ${karta(s.pir[y])}`); return k; };
// automa: którą kartę weźmie (najdalej z lewej: kolor odkrytej karty, potem barwa, potem pierwsza z brzegu); joker pasuje do wszystkiego
export function wyborAutomy(s, kt) { const x = i => 2 * KOL[i] - RZAD[i], L = wolne(s).sort((a, b) => x(a) - x(b)), cz = c => c === 1 || c === 2; if (kt < 0 || jok(kt)) return L[0]; const c = S(kt), a = L.find(i => jok(s.pir[i]) || S(s.pir[i]) === c); if (a !== undefined) return a; const b = L.find(i => cz(S(s.pir[i])) === cz(c)); return b !== undefined ? b : L[0]; }
function turaAutomy(s) {
  const kt = s.at.length ? s.at.pop() : -1; if (kt >= 0) { s.ao.push(kt); mow(s, () => `odkryta ${karta(kt)}`); } else mow(s, () => 'jej talia pusta'); const x = wyborAutomy(s, kt), k = s.pir[x]; mow(s, () => `bierze ${karta(k)}`); wezZ(s, x);
  if (kt >= 0 && !jok(kt) && !jok(k) && R(k) === R(kt)) { s.zj[1].push([k]); mow(s, () => 'ta sama wartość: zjeżdżalnia'); } else if (jok(k) || S(k) === kolorBasenu(s)(1)) { s.ba[1].push(k); mow(s, () => 'do basenu'); } else { s.rz[1].t.push(k); mow(s, () => 'do rzeki'); } koniecTury(s);
}

// ---- bot: zamiast wszystkich zestawów (do kilkuset) tylko sensowne, z oceną na oko
const cena = (s, p, c, k) => jok(k) ? 1.8 : (S(k) === c ? .5 : 0) - (s.mo[p] >= 0 && S(k) === S(s.mo[p]) ? 1 : 0);
function sensowne(s) {
  const p = s.tura, H = rosn(s.rece[p].slice()), n = H.length, L = [], c = kolorBasenu(s)(p), rz = s.rz[p], pelno = n >= 6 ? 2 : 0, ostatnia = s.fin >= 0, dod = (r, v) => L.push({ r, v }), mot = s.mo[p] >= 0 ? S(s.mo[p]) : -1, ile = [0, 0, 0, 0]; for (const k of H) if (!jok(k)) ile[S(k)]++;
  if (n < 7) for (let x = 0; x < 28; x++) if (dostepna(s, x)) { const k = s.pir[x]; let v = 2.2; if (jok(k)) v += 3; else { const w = R(k); if (S(k) === c) v += .8; else if (c < 0) v += .25 * ile[S(k)]; if (S(k) === mot) v += 1; else if (mot < 0) v += .1 * wKolorze(s, p, S(k)); if (rz.t.length) { const d = Math.min(Math.abs(w - rz.od + 1), Math.abs(w - rz.od - rz.t.length)); if (w < rz.od || w >= rz.od + rz.t.length) v += d === 0 ? 1 : d === 1 ? .5 : 0; } v += w < 5 ? .5 : 0; } dod({ a: 'wez', i: x }, v); }
  // zjeżdżalnie: dwa najlepsze zestawy na linę
  if (s.auto || zbud(s) < 7) { const M = 1 << n, su = new Array(M).fill(0), jo = new Array(M).fill(0), ce = new Array(M).fill(0), le = new Array(M).fill(0); for (let m = 1; m < M; m++) { const b = 31 - Math.clz32(m), q = m ^ (1 << b), k = H[b]; su[m] = su[q] + (jok(k) ? 0 : N1[R(k)]); jo[m] = jo[q] + (jok(k) ? 1 : 0); ce[m] = ce[q] + cena(s, p, c, k); le[m] = le[q] + 1; }
    for (let i = 0; i < 4; i++) if (!s.zj[p][i]) { const cel = s.sum[p][i]; let a = 0, av = -99, b = 0, bv = -99; for (let m = 1; m < M; m++) if (su[m] + jo[m] <= cel && su[m] + 10 * jo[m] >= cel) { const v = 2 * le[m] - ce[m]; if (v > av) { b = a; bv = av; a = m; av = v; } else if (v > bv) { b = m; bv = v; } } let pr = 0; for (const k of s.liny[p][i]) if (S(k) === mot) pr++; for (const [m, v] of [[a, av], [b, bv]]) if (m) dod({ a: 'lina', i, t: H.filter((_, j) => m >> j & 1) }, 2.5 + v + pr); } }
  // rzeka: najdłuższe dołożenie z każdej strony, bez jokera i z jokerem
  const J = H.filter(jok), po = Array.from({ length: 15 }, () => -1); for (const k of H) if (!jok(k)) { const o = po[R(k)]; if (o < 0 || cena(s, p, c, k) < cena(s, p, c, o)) po[R(k)] = k; }
  const rzeka = (t, st) => { if (t.length && ciag(rz, t, st)) { let v = -.6 + pelno; for (const k of t) v += 1.5 - cena(s, p, c, k); dod({ a: 'rzeka', st, t: rosn(t.slice()) }, v); } };
  if (rz.t.length) for (const [st, v0, kr] of [['g', rz.od + rz.t.length, 1], ['d', rz.od - 1, -1]]) { const t = []; let v = v0; while (v > 0 && v < 14 && po[v] >= 0) { t.push(po[v]); v += kr; } rzeka(t, st); if (J.length && v > 0 && v < 14) { const u = [...t, J[0]]; v += kr; while (v > 0 && v < 14 && po[v] >= 0) { u.push(po[v]); v += kr; } if (u.length > t.length + 1 || ostatnia) rzeka(u, st); } }
  else { let naj = []; for (let v = 1; v < 14; v++) { const t = []; let w = v; while (w < 14 && po[w] >= 0) t.push(po[w++]); if (t.length > naj.length) naj = t; } if (naj.length > 1 || n >= 6 || ostatnia) rzeka(naj, 'g'); }
  // basen: wszystkie w kolorze; nowy: dwa najliczniejsze kolory
  const basen = (cc, zJ) => { const t = H.filter(k => S(k) === cc || (zJ && jok(k))); if (!t.length || !t.some(k => c >= 0 || !jok(k))) return; let v = -.9 + pelno; for (const k of t) v += jok(k) ? .2 : 1.1; if (ostatnia) v += 2; dod({ a: 'basen', t }, v); };
  if (c >= 0) { basen(c, false); if (J.length && ostatnia) basen(c, true); } else { const kk = [0, 1, 2, 3].filter(x => ile[x]).sort((a, b) => ile[b] - ile[a]); for (const x of kk.slice(0, 2)) if (ile[x] > 1 || n >= 6 || ostatnia) basen(x, false); if (J.length && ostatnia && kk.length) basen(kk[0], true); }
  // motyw: dwa kolory, których mam najwięcej; karta najmniej potrzebna
  if (s.mo[p] < 0) { const w = [0, 1, 2, 3].filter(x => ile[x]).map(x => [x, wKolorze(s, p, x) + .6 * (ile[x] - 1)]).sort((a, b) => b[1] - a[1]); for (const [x, v] of w.slice(0, 2)) { let k = -1; for (const y of H) if (S(y) === x && (k < 0 || (N1[R(y)] > N1[R(k)]))) k = y; dod({ a: 'motyw', k }, v * .8 + pelno - .5 + (ostatnia ? 2 : 0)); } }
  if (n === 7 && !ostatnia) { const z = H.filter(k => !jok(k)).sort((a, b) => (S(a) === c) - (S(b) === c) || N1[R(b)] - N1[R(a)]); dod({ a: 'odrzuc', t: [z[0]] }, -1); dod({ a: 'odrzuc', t: rosn(z.slice(0, 2)) }, -2); }
  if (s.dod || ostatnia) dod('dosc', ostatnia ? -5 : -1); const byly = new Set(); return L.filter(x => { const q = JSON.stringify(x.r); if (byly.has(q)) return false; byly.add(q); return true; });
}

const G = {
  id: 'seven', nazwa: 'Seven Waters', krotko: 'Dwa parki wodne: karty z piramidy na zjeżdżalnie, rzekę, basen i motyw (w stronę 7 Cudów Świata: Pojedynek)', plik: 'wybrane/inne-seven-waters.txt',
  wersja: 'we dwoje z botem albo solo z automą. Aplikacja liczy sumy: dotknij liny, a podświetlą się karty, z których da się ją złożyć.',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['2', 'we dwoje z botem'], ['a14', 'solo z automą, łatwo'], ['a17', 'solo z automą, normalnie'], ['a20', 'solo z automą, trudno (oryginał)']] }],
  mecz: (o, l) => ({ n: 2, start: o.tryb[0] === 'a' ? 0 : Math.floor(l() * 2) }), nazwy: m => imiona({ auto: m.o && m.o.tryb[0] === 'a' }),
  rozdaj(m, l) {
    const auto = m.o.tryb[0] === 'a', t = tasuj([...talia(1, 13), ...JOK], l), pir = t.splice(0, 28), liny = [[], []], rece = [[], []]; for (const p of auto ? [0] : [0, 1]) { for (let i = 1; i <= 4; i++) liny[p].push(t.splice(0, i)); rece[p] = t.splice(0, 3); }
    const s = { n: 2, auto, baza: auto ? +m.o.tryb.slice(1) : 0, pir, liny, sum: liny.map(x => x.map(sumaLiny)), rece, zj: [[null, null, null, null], auto ? [] : [null, null, null, null]], rz: [{ od: 0, t: [] }, { od: 0, t: [] }], ba: [[], []], mo: [-1, -1], od: [[], []], wz: [[], []], at: auto ? t : [], ao: [], tura: m.start, dod: false, fin: -1, pauza: 0, koniec: false, op: null };
    if (auto) { let j = s.at.length - 1; while (jok(s.at[j])) j--; const k = s.at.splice(j, 1)[0]; s.ba[1].push(k); for (let x = 21; x < 28; x++) if (S(s.pir[x]) === S(k)) { s.ba[1].push(s.pir[x]); s.pir[x] = -1; } }
    return s;
  },
  talia: () => [...talia(1, 13), ...JOK], karty: s => [...s.pir.filter(k => k >= 0), ...s.liny.flat(2), ...s.rece.flat(), ...s.zj.flat(2).filter(k => k !== null), ...s.rz.flatMap(x => x.t), ...s.ba.flat(), ...s.mo.filter(k => k >= 0), ...s.od.flat(), ...s.at, ...s.ao],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura; if (s.auto && p === 1) return ['automa']; const H = rosn(s.rece[p].slice()), n = H.length, L = [], wolnoZj = s.auto || zbud(s) < 7, maJ = H.some(jok); if (n < 7) for (const i of wolne(s)) L.push({ a: 'wez', i });
    for (let m = 1; m < 1 << n; m++) { const t = H.filter((_, j) => m >> j & 1); if (wolnoZj) for (let i = 0; i < 4; i++) if (!s.zj[p][i] && trafia(t, s.sum[p][i])) L.push({ a: 'lina', i, t }); if (ciag(s.rz[p], t, 'g')) L.push({ a: 'rzeka', st: 'g', t }); if ((s.rz[p].t.length || maJ) && ciag(s.rz[p], t, 'd')) L.push({ a: 'rzeka', st: 'd', t }); if (doBasenu(s, p, t)) L.push({ a: 'basen', t }); if (s.fin < 0) L.push({ a: 'odrzuc', t }); }
    if (s.mo[p] < 0) for (const k of H) if (!jok(k)) L.push({ a: 'motyw', k }); if (s.dod || s.fin >= 0) L.push('dosc'); return L;
  },
  graj(s, r) {
    const p = s.tura; if (r === 'automa') return turaAutomy(s); if (r === 'dosc') { mow(s, () => s.fin >= 0 ? 'nic więcej nie buduje' : 'bez dodatkowej akcji'); return koniecTury(s); }
    if (r.a === 'wez') { const k = s.pir[r.i]; mow(s, () => `bierze ${karta(k)}`); wezZ(s, r.i); s.rece[p].push(k); s.wz[p].push(k); return koniecTury(s); }
    if (r.a === 'motyw') { usun(s.rece[p], r.k); s.mo[p] = r.k; mow(s, () => 'motyw: jedna zakryta karta'); return koniecTury(s); } for (const k of r.t) usun(s.rece[p], k);
    if (r.a === 'odrzuc') { s.od[p].push(...r.t); mow(s, () => `odrzuca zakryte: ${r.t.length}`); return koniecTury(s); } s.wz[p] = s.wz[p].filter(k => !r.t.includes(k));
    if (r.a === 'lina') { s.zj[p][r.i] = r.t; s.dod = true; mow(s, () => `zjeżdżalnia za ${s.sum[p][r.i]}: ${zn(r.t)}, dodatkowa akcja`); if (!G.ruchy(s).some(x => x !== 'dosc')) koniecTury(s); return; }
    if (r.a === 'rzeka') { const c = ciag(s.rz[p], r.t, r.st), z = s.rz[p]; mow(s, () => `rzeka: ${zn(c.t)}`); if (!z.t.length) s.rz[p] = c; else if (r.st === 'g') z.t.push(...c.t); else { z.t.unshift(...c.t); z.od = c.od; } } else { s.ba[p].push(...r.t); mow(s, () => `basen: ${zn(r.t)}`); }
    koniecTury(s);
  },
  sam: s => s.fin >= 0 && G.ruchy(s).length === 1, automat: s => s.auto && s.tura === 1 && !s.koniec ? 'automa' : null,
  wynik(s) { const X = [0, 1].map(p => rozbicie(s, p)), kto = zwyciezca(s), N = imiona(s), w = (n, f) => `<tr><td>${n}</td><td>${f(X[0]) || '·'}</td><td>${f(X[1]) || '·'}</td></tr>`; return { punkty: X.map(x => x.suma), kto, opis: `<strong>${kto < 0 ? 'Remis' : kto ? `${N[1]} wygrywa` : 'Wygrywasz'} ${X[0].suma} : ${X[1].suma}</strong>${X[0].suma === X[1].suma && kto >= 0 ? '<br>rozstrzyga większy basen' : ''}<table class="tab"><tr><th></th><th>${N[0]}</th><th>${N[1]}</th></tr>${s.auto ? w('na start', x => x.baza) : ''}${w('zjeżdżalnie', x => x.zj)}${w('rzeka', x => x.rzeka)}${w('basen', x => x.basen)}${w('motyw', x => x.motyw)}${w('na ręce', x => x.reka)}${w('odrzucone', x => x.odrz)}</table>` }; },
  zamknij(m, s, w) { m.kto = w.kto; }, koniecMeczu: m => m.nr ? { wygrana: m.kto < 0 ? null : m.kto === 0, tekst: `${m.kto < 0 ? 'Remis' : m.kto ? 'Przegrana' : 'Wygrana'} ${m.punkty.join(' : ')}` } : null,
  // ukryte: zakryte karty piramidy, u przeciwnika trzy karty z początku, motyw i odrzucone; wzięte z piramidy pamiętam, ale nie wiem, która z nich poszła zakryta. Motyw raczej w kolorze, który przeciwnik zbiera
  losuj(s, ja, l) {
    const d = kopia(s), q = 1 - ja, zak = []; for (let x = 0; x < 28; x++) if (s.pir[x] >= 0 && !widoczna(s, x)) zak.push(x); if (s.auto) { const u = tasuj([...zak.map(x => s.pir[x]), ...s.at], l); for (const x of zak) d.pir[x] = u.pop(); d.at = u; return d; }
    const X = [...s.rece[q], ...(s.mo[q] >= 0 ? [s.mo[q]] : []), ...s.od[q]], u = tasuj([...X.filter(k => !s.wz[q].includes(k)), ...zak.map(x => s.pir[x])], l), w = [...s.wz[q], ...u.splice(0, X.length - s.wz[q].length)];
    if (s.mo[q] >= 0) { if (w.every(jok)) { const j = u.findIndex(k => !jok(k)), i = w.findIndex(k => !s.wz[q].includes(k)); [w[i], u[j]] = [u[j], w[i]]; } let suma = 0; const wa = w.map(k => { const x = jok(k) ? 0 : 1 + wKolorze(s, q, S(k)); suma += x; return x; }); let t = l() * suma, i = wa.findIndex(x => x && (t -= x) <= 0); if (i < 0) i = wa.findIndex(x => x); d.mo[q] = w.splice(i, 1)[0]; }
    tasuj(w, l); d.od[q] = w.splice(0, s.od[q].length); d.rece[q] = w; for (const x of zak) d.pir[x] = u.pop(); return d;
  },
  ocena(s) { const a = rozbicie(s, 0).suma - rozbicie(s, 1).suma, k = s.koniec ? zwyciezca(s) : -1, v = a + (k < 0 ? 0 : k ? -5 : 5); return [v, -v]; },
  szybki(s, L, l) { if (typeof L[0] === 'string') return L[0]; let b = null, bv = -99; for (const { r, v } of sensowne(s)) { const w = v + l() * 1.5; if (w > bv) { bv = w; b = r; } } return b || L[L.length - 1]; },
  tokeny: (s, r) => r.a === 'wez' ? ['p' + r.i] : r.a === 'motyw' ? ['mo', 'k' + r.k] : [r.a === 'lina' ? 'l' + r.i : r.a === 'rzeka' ? 'r' + r.st : r.a === 'basen' ? 'ba' : 'od', ...r.t.map(k => 'k' + k)],
  jednostka: 'punkty', testM: 32, bezPunktow: true, tytul: (m, s) => s.fin >= 0 ? 'ostatnia tura' : `w piramidzie ${zostalo(s)}`, etap: s => s.fin >= 0 ? 'koniec' : s.dod ? 'dodatkowa' : 'tura', jawny: (s, r) => !(r.a === 'motyw' || r.a === 'odrzuc'),
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta(s, r) { const p = s.tura; if (typeof r === 'string') return r === 'automa' ? 'Tura automy' : s.fin >= 0 ? 'Koniec' : 'Bez dodatkowej akcji'; if (r.a === 'wez') return `Weź ${nazwa(s.pir[r.i])}`; if (r.a === 'motyw') return `Motyw: ${nazwa(r.k)}`; const t = r.t.map(nazwa).join(' '); return r.a === 'lina' ? `Zjeżdżalnia ${s.sum[p][r.i]}: ${t}` : r.a === 'rzeka' ? `Rzeka: ${ciag(s.rz[p], r.t, r.st).t.map(nazwa).join(' ')}` : r.a === 'basen' ? `Basen: ${t}` : `Odrzuć ${t}`; },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['W turze jedno z trzech: weź kartę z piramidy, buduj w jednym miejscu dowolnie wieloma kartami albo odrzuć dowolnie wiele kart. Na ręce najwyżej 7.', 'Zjeżdżalnia: karty o sumie dokładnie takiej jak lina (A 1, W D K 10, ★ dowolna 1-10). Dotknij liny: podświetlą się karty, z których da się ją złożyć. Po zbudowaniu masz dodatkową akcję.', s.auto ? 'Automa odkrywa kartę ze swojej talii i bierze z piramidy pierwszą z lewej w tym kolorze, potem w tej barwie, potem jakąkolwiek. Ta sama wartość: zjeżdżalnia. Kolor basenu: basen. Reszta: rzeka, bez kolejności.' : 'We dwoje w całej grze powstanie najwyżej 7 zjeżdżalni: kto się spóźni, zostanie z jedną liną.', 'Rzeka: kolejne liczby, kolory bez znaczenia, A na dole, K na górze. W turze dokładasz z jednej strony.', 'Basen: karty jednego koloru, ★ też się liczy. 5 punktów dostaje tylko ten, kto ma ich więcej.', 'Motyw: raz w grze jedna zakryta karta. Na koniec 1 punkt za nią i za każdą kartę w jej kolorze w twoim parku, także na linach zbudowanych zjeżdżalni.', `Punkty: 2 za kartę w zjeżdżalni, 1 za kartę w rzece, 5 za większy basen, motyw; -1 za kartę na ręce, -2 za odrzuconą. Remis: większy basen.${s.auto ? ' Automa: ${s.baza} na start, 3 za zjeżdżalnię, 1 za kartę w rzece, 5 za większy basen.' : ''}`, 'Koniec: ktoś wziął ostatnią kartę piramidy, każdy gracz ma jeszcze jedną turę.'],
  widok(s, ja, U) {
    const q = 1 - ja, kon = s.koniec, pole = (p, t, h, kl = '') => p === ja && !kon ? U.cel(t, h, kl) : `<span class="pole ${kl}">${h}</span>`, H = rosn(s.rece[ja].slice()).sort((a, b) => (jok(a) - jok(b)) || R(a) - R(b) || a - b), maJ = H.some(jok);
    const lina = (p, i) => { const z = s.zj[p][i], t = `${zn(s.liny[p][i])}<b>${z ? '✓' : s.sum[p][i]}</b>`; return z ? `<span class="pole ok">${t}<small>${zn(z)}</small></span>` : pole(p, 'l' + i, t); };
    const rzeka = p => { const z = s.rz[p].t; if (p !== ja || kon) return `<span class="pole szer">rzeka ${zn(z) || '·'}</span>`; return z.length ? `<div class="rzeka">${U.cel('rd', '+')}<span>rzeka ${zn(z)}</span>${U.cel('rg', '+')}</div>` : `<div class="rzeka"><span></span>${U.cel('rg', 'rzeka')}${maJ ? U.cel('rd', 'rzeka, ★ na dole') : ''}</div>`; };
    const mot = p => s.mo[p] < 0 ? '·' : p === ja || kon ? karta(s.mo[p]) : 'zakryty', park = p => `<div class="park">${[0, 1, 2, 3].map(i => lina(p, i)).join('')}</div>${rzeka(p)}<div class="park3">${pole(p, 'ba', `basen ${s.ba[p].length ? `${s.ba[p].length}<small>${zn(s.ba[p])}</small>` : '·'}`)}${s.mo[p] < 0 ? pole(p, 'mo', 'motyw ·') : `<span class="pole">motyw ${mot(p)}</span>`}${p === ja && !kon ? U.cel('od', `odrzuć${s.od[p].length ? `<small>odrzucone ${s.od[p].length}</small>` : ''}`) : `<span class="pole">odrzucone ${s.od[p].length}</span>`}</div>`;
    const automa = `<div class="park3"><span class="pole">zjeżdżalnie ${s.zj[1].length}<small>${zn(s.zj[1].flat())}</small></span><span class="pole">basen ${s.ba[1].length}<small>${zn(s.ba[1])}</small></span><span class="pole">rzeka ${s.rz[1].t.length}<small>${zn(s.rz[1].t)}</small></span></div>`;
    const pir = `<div class="pira">${s.pir.map((k, x) => { const st = `style="grid-row:${RZAD[x] + 1};grid-column:${7 - RZAD[x] + 2 * KOL[x]} / span 2"`; return k < 0 ? '' : `<i ${st}>${dostepna(s, x) ? U.cel('p' + x, nazwa(k), `karta k${jok(k) ? 3 : S(k)}`) : widoczna(s, x) ? `<span class="lezy">${karta(k)}</span>` : '<span class="lezy tyl"></span>'}</i>`; }).join('')}</div>`;
    const inf = s.auto ? `${rozbicie(s, 1).suma} pkt · jej talia ${s.at.length}` : `ręka ${s.rece[q].length}${kon ? `: ${zn(s.rece[q])}` : ''}${!kon && s.wz[q].length ? ` · wzięte jawnie ${zn(s.wz[q])}` : ''}`, Z = (U.zazn || []).filter(t => t[0] === 'k').map(t => +t.slice(1)), sz = Z.reduce((a, k) => a + (jok(k) ? 0 : N1[R(k)]), 0), js = Z.filter(jok).length;
    return { info: s.auto ? [] : [`zjeżdżalnie ${zbud(s)}/7`], gracze: { [q]: { info: inf, karty: s.auto && q === 1 ? automa : park(q) }, [ja]: { info: `${rozbicie(s, ja).suma} pkt · ręka ${H.length}/7` } }, srodek: kon ? '' : pir, reka: `${s.auto && ja === 1 ? automa : park(ja)}<div class="karty">${H.map(k => kon ? karta(k) : U.cel('k' + k, nazwa(k), `karta k${jok(k) ? 3 : S(k)}`)).join('')}</div>`, pytanie: !U.gram ? '' : Z.length ? `Zaznaczone razem ${sz}${js ? ` + ${'★'.repeat(js)}` : ''}. Wskaż miejsce.` : s.fin >= 0 ? 'Ostatnia tura: buduj albo Koniec.' : `${s.dod ? 'Dodatkowa akcja' : 'Twoja tura'}: ${H.length < 7 ? 'weź kartę z piramidy, buduj albo odrzuć' : 'ręka pełna, buduj albo odrzuć'}.` };
  },
};
G.bot = { ...G, ruchy: s => s.koniec ? [] : s.auto && s.tura === 1 ? ['automa'] : sensowne(s).map(x => x.r) };
export default G;
