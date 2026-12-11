// Wspólny rdzeń gier lewowych. Stan: rece[p], lewa [{ p, k }], ost { lewa, bierze } | null, tura, lewy[p], atu (0-3, 4 bez atu), braki[p][kolor], zeszlo[].
// Gra może zmienić: G.kolorKarty(s, k) (walety jako atu), G.silaKarty(s, k), G.wLewie(s) (ile kart w lewie), G.nastepny(s, p).
import { S, R, usun, bez, ile, maxPo, minPo, sortuj } from './karty.js'; import { kopia } from './bot.js'; import { tasuj } from './los.js';
export const kolorK = (G, s, k) => G.kolorKarty ? G.kolorKarty(s, k) : S(k), silaK = (G, s, k) => G.silaKarty ? G.silaKarty(s, k) : R(k);
export const nowaGraLewowa = (rece, atu, tura) => ({ rece, lewa: [], ost: null, tura, lewy: rece.map(() => 0), atu, braki: rece.map(() => [0, 0, 0, 0, 0]), zeszlo: [], pauza: 0, koniec: false });
export function bije(G, s, a, b) { const x = kolorK(G, s, a), y = kolorK(G, s, b); return x === y ? silaK(G, s, a) > silaK(G, s, b) : x === s.atu; }
export function bierze(G, s, lewa = s.lewa) { let w = lewa[0]; for (const x of lewa) if (x !== w && bije(G, s, x.k, w.k)) w = x; return w; }
export function doKoloru(G, s, reka = s.rece[s.tura]) { if (!s.lewa.length) return reka; const c = kolorK(G, s, s.lewa[0].k), f = reka.filter(k => kolorK(G, s, k) === c); return f.length ? f : reka; }
/** Kładzie kartę; po pełnej lewie ustala, kto bierze, i zwraca jego numer (inaczej -1). Dalszy ciąg (punkty, koniec) należy do gry. */
export function poloz(G, s, k) {
  const p = s.tura, n = G.wLewie ? G.wLewie(s) : s.rece.length; usun(s.rece[p], k); s.zeszlo.push(k); if (s.wie) zapomnij(s, p, k);
  if (s.lewa.length) { const c = kolorK(G, s, s.lewa[0].k); if (kolorK(G, s, k) !== c && !(G.bezObowiazku && G.bezObowiazku(s))) s.braki[p][c] = 1; } else s.ost = null;
  s.lewa.push({ p, k });
  if (s.lewa.length < n) { s.tura = G.nastepny ? G.nastepny(s, p) : (p + 1) % s.rece.length; return -1; }
  const w = bierze(G, s).p; s.ost = { lewa: s.lewa, bierze: w }; s.lewa = []; s.lewy[w]++; s.tura = w; s.pauza++; return w;
}
// wiedza o pojedynczych kartach w cudzej ręce: s.wie[kto wie] = [{ p, k }]
export function dowiedz(s, kto, p, k) { (s.wie ||= s.rece.map(() => []))[kto].push({ p, k }); }
function zapomnij(s, p, k) { for (const w of s.wie) { const i = w.findIndex(x => x.p === p && x.k === k); if (i >= 0) w.splice(i, 1); } }
/** Rozdziela pulę nieznanych kart do miejsc [{ ile, moze(k), daj(karty) }]; reszta zwracana. Najpierw miejsca z ograniczeniami. */
export function rozdziel(pula, miejsca, los) {
  for (let proba = 0; proba < 30; proba++) {
    tasuj(pula, los); const uz = new Uint8Array(pula.length), w = miejsca.map(() => []), kol = miejsca.map((m, i) => [i, m.moze ? ile(pula, m.moze) - m.ile : 1e6]).sort((a, b) => a[1] - b[1]); let ok = true;
    for (const [i] of kol) { const m = miejsca[i], a = w[i]; for (let j = 0; j < pula.length && a.length < m.ile; j++) if (!uz[j] && (!m.moze || m.moze(pula[j]))) { uz[j] = 1; a.push(pula[j]); } if (a.length < m.ile) { ok = false; break; } }
    if (ok) { miejsca.forEach((m, i) => m.daj(w[i])); return pula.filter((_, j) => !uz[j]); }
  }
  let q = 0; tasuj(pula, los); for (const m of miejsca) { m.daj(pula.slice(q, q + m.ile)); q += m.ile; } return pula.slice(q); // sprzeczna wiedza (nie powinno się zdarzyć): bez ograniczeń
}
/** Kopia stanu z rękami innych graczy wylosowanymi od nowa. widoczne: miejsca, których ręce gracz widzi; dodatkowe: inne zakryte miejsca [{ ile, daj }]. */
export function losujRece(G, s, kto, los, { widoczne = [], dodatkowe = [], moze } = {}) {
  const d = kopia(s), miejsca = [], pula = []; const wiem = s.wie ? s.wie[kto] : [];
  d.rece.forEach((r, p) => { if (p === kto || widoczne.includes(p)) return; const zn = wiem.filter(x => x.p === p).map(x => x.k); pula.push(...bez(r, zn)); const br = s.braki[p], ogr = moze ? moze(p) : null; miejsca.push({ ile: r.length - zn.length, moze: ogr || br.some(x => x) ? k => !br[kolorK(G, s, k)] && (!ogr || ogr(k)) : null, daj: t => { d.rece[p] = zn.concat(t); } }); });
  for (const x of dodatkowe) { pula.push(...x.karty); miejsca.push({ ile: x.karty.length, moze: x.moze || null, daj: t => x.daj(d, t) }); }
  rozdziel(pula, miejsca, los); return d;
}
// prosta, rozsądna gra do dogrywania: chce(p) czy chce lewę; razem(a, b) czy grają razem
export function szybkaKarta(G, s, L, los, { chce = true, razem = (a, b) => a === b, losowosc = .12 } = {}) {
  if (L.length === 1) return L[0]; if (los() < losowosc) return L[Math.floor(los() * L.length)];
  const p = s.tura, v = k => silaK(G, s, k) + (kolorK(G, s, k) === s.atu ? 30 : 0);
  if (!s.lewa.length) {
    if (!chce) return minPo(L, v);
    const inne = s.rece.flatMap((r, q) => q === p ? [] : r), szef = L.filter(k => kolorK(G, s, k) !== s.atu && !inne.some(x => kolorK(G, s, x) === kolorK(G, s, k) && silaK(G, s, x) > silaK(G, s, k)));
    if (szef.length && los() < .7) return maxPo(szef, v);
    const nie = L.filter(k => kolorK(G, s, k) !== s.atu), A = nie.length && los() < .75 ? nie : L, dl = [0, 0, 0, 0, 0]; for (const k of A) dl[kolorK(G, s, k)]++; return maxPo(A, k => dl[kolorK(G, s, k)] * 20 - v(k));
  }
  const w = bierze(G, s), bijace = L.filter(k => bije(G, s, k, w.k)), n = G.wLewie ? G.wLewie(s) : s.rece.length, ostatni = s.lewa.length === n - 1;
  if (chce) { if (razem(w.p, p) && (ostatni || los() < .7)) return minPo(L, v); if (bijace.length) return ostatni || los() < .5 ? minPo(bijace, v) : maxPo(bijace, v); return minPo(L, v); }
  const nizej = L.filter(k => !bije(G, s, k, w.k)); return nizej.length ? maxPo(nizej, v) : ostatni ? maxPo(L, v) : minPo(L, v);
}
// to samo dla gier na oczka: pełne karty do pewnej lewy swoich, tanio bić, nie wyrzucać dobrych kart
export function szybkaNaOczka(G, s, L, los, { wart, razem = (a, b) => a === b } = {}) {
  if (L.length === 1) return L[0]; if (los() < .12) return L[Math.floor(los() * L.length)];
  const p = s.tura, atut = k => kolorK(G, s, k) === s.atu, v = k => wart(k) * 3 + silaK(G, s, k) + (atut(k) ? 30 : 0);
  if (!s.lewa.length) { const inne = s.rece.flatMap((r, q) => q === p ? [] : r), szef = L.filter(k => !inne.some(x => kolorK(G, s, x) === kolorK(G, s, k) && silaK(G, s, x) > silaK(G, s, k))); return szef.length && los() < .7 ? maxPo(szef, v) : minPo(L, v); }
  const w = bierze(G, s), n = G.wLewie ? G.wLewie(s) : s.rece.length, ostatni = s.lewa.length === n - 1, b = L.filter(k => bije(G, s, k, w.k)), nie = L.filter(k => !bije(G, s, k, w.k)), lezy = s.lewa.reduce((a, x) => a + wart(x.k), 0);
  if (razem(w.p, p) && nie.length && (ostatni || los() < .6)) return maxPo(nie, k => wart(k) * 3 - (atut(k) ? 30 : 0));
  if (b.length && (ostatni || lezy >= wart(b[0]) || los() < .5)) return ostatni ? maxPo(b, k => wart(k) * 3 - (atut(k) ? 20 : 0)) : los() < .5 ? minPo(b, v) : maxPo(b, v); return minPo(L, v);
}
/** Środek stołu: bieżąca albo ostatnia lewa. */
export function srodekLewy(s, U, n, ja = 0) { const o = !s.lewa.length && s.ost, t = (o ? o.lewa : s.lewa).map(x => ({ ...x, p: (x.p - ja + n) % n })); return U.lewa(n, t, { bierze: o ? (o.bierze - ja + n) % n : -1, tura: s.koniec || o ? -1 : (s.tura - ja + n) % n }); }
export { sortuj };
