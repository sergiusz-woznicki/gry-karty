// Bot w rozgrywce: losuje rozkłady zgodne z tym, co widać i co powiedziała licytacja, każdy rozwiązuje w otwarte karty (DDS)
// i gra kartę o najlepszym średnim zapisie. Zna tylko swoje karty, dziadka, zagrane karty i licytację (funkcja widok).
import { PH, dozwolone, los, stanGry, strona, taSama, zapis, zapisPBN } from './gra.js';

export function ocenKarty(dds, rece, lewa, tura, atu) { // lewy strony gracza na posunięciu (z bieżącą włącznie) dla każdej dozwolonej karty
  const first = lewa.length ? lewa[0].p : tura;
  const w = dds.SolveBoardPBN({ trump: atu === 4 ? 4 : 3 - atu, first, currentTrickSuit: [0, 1, 2].map(i => lewa[i] ? 3 - lewa[i].k.s : 0), currentTrickRank: [0, 1, 2].map(i => lewa[i] ? lewa[i].k.r : 0), remainCards: zapisPBN(rece) }, -1, 3, 1);
  const o = [];
  for (let i = 0; i < w.cards; i++) {
    const s = 3 - w.suit[i]; o.push({ k: { s, r: w.rank[i] }, lewy: w.score[i], z: w.rank[i] });
    for (let r = 2; r < 15; r++) if (w.equals[i] >> r & 1) o.push({ k: { s, r }, lewy: w.score[i], z: w.rank[i] }); // z: karta, której ta jest równa
  }
  return o;
}

// co widzi gracz p (gdy gra dziadek: co widzi rozgrywający)
export function widok(rece, st, zagrania, p) {
  const ja = p === st.dziadek ? st.rozgrywajacy : p, znane = [ja];
  if (st.dziadekWidoczny && st.dziadek !== ja) znane.push(st.dziadek);
  const zagrane = [[], [], [], []], brak = [0, 1, 2, 3].map(() => [false, false, false, false]);
  for (const l of [...st.historia.map(h => h.lewa), st.lewa]) l.forEach((x, i) => { zagrane[x.p].push(x.k); if (i && x.k.s !== l[0].k.s) brak[x.p][l[0].k.s] = true; });
  const ukryte = [0, 1, 2, 3].filter(q => !znane.includes(q));
  return { ja, znane: Object.fromEntries(znane.map(q => [q, st.zostalo[q]])), ukryte, ile: st.zostalo.map(r => r.length), pula: ukryte.flatMap(q => st.zostalo[q]), zagrane, brak };
}

// jeden losowy układ ukrytych kart (null = ślepy zaułek)
function losuj(w, rnd) {
  const rece = [0, 1, 2, 3].map(p => w.znane[p] ? w.znane[p] : []), wolne = w.ile.slice();
  const pula = w.pula.map(k => [k, w.ukryte.filter(p => !w.brak[p][k.s]), rnd()]).sort((a, b) => a[1].length - b[1].length || a[2] - b[2]);
  for (const [k, kto] of pula) {
    let n = 0; for (const p of kto) n += wolne[p]; if (!n) return null;
    let x = rnd() * n; for (const p of kto) { x -= wolne[p]; if (x < 0) { rece[p].push(k); wolne[p]--; break; } }
  }
  return rece;
}
// o ile układ nie zgadza się z licytacją (0 = zgodny)
function kara(rece, w, zakresy) {
  let z = 0;
  for (const p of w.ukryte) {
    const q = zakresy[p], cala = rece[p].concat(w.zagrane[p]), ph = PH(cala), n = [0, 0, 0, 0]; for (const k of cala) n[k.s]++;
    z += Math.max(0, q.ph[0] - ph, ph - q.ph[1]);
    for (let s = 0; s < 4; s++) z += 2 * Math.max(0, q.dl[s][0] - n[s], n[s] - q.dl[s][1]);
  }
  return z;
}
export function probki(w, zakresy, ile, rnd, doKiedy) {
  const dobre = [], reszta = [];
  for (let i = 0; i < 40000 && dobre.length < ile; i++) {
    if ((i & 63) === 63 && performance.now() > doKiedy) break;
    const r = losuj(w, rnd); if (!r) continue;
    const z = kara(r, w, zakresy); if (!z) dobre.push(r); else if (dobre.length < ile) { reszta.push([z, r]); if (reszta.length > 4 * ile) { reszta.sort((a, b) => a[0] - b[0]); reszta.length = ile; } }
  }
  if (dobre.length < Math.min(8, ile)) { reszta.sort((a, b) => a[0] - b[0]); for (const [, r] of reszta.slice(0, Math.min(12, ile) - dobre.length)) dobre.push(r); }
  return dobre;
}

// srednie: dla każdej dozwolonej karty średni zapis i średnie lewy swojej strony, od najlepszej
export function srednie(dds, { rece, zagrania, kontrakt, poPartii, zakresy }, opcje = {}) {
  const { ms = 1200, ile = 48, rnd = Math.random } = opcje, t0 = performance.now();
  const st = stanGry(rece, kontrakt.rozgrywajacy, kontrakt.miano, zagrania), p = st.tura, w = widok(rece, st, zagrania, p);
  const legalne = dozwolone(st.zostalo[p], st.lewa), gra = strona(p) === strona(kontrakt.rozgrywajacy);
  const wziete = st.lewy[strona(p)], suma = legalne.map(k => ({ k, zapis: 0, lewy: 0, swoje: 0 }));
  let n = 0;
  const pr = w.pula.length ? probki(w, zakresy, ile, rnd, t0 + ms * 0.4) : [st.zostalo];
  for (const r of pr) {
    const o = ocenKarty(dds, r, st.lewa, p, kontrakt.miano);
    for (const x of suma) {
      const l = wziete + o.find(y => taSama(y.k, x.k)).lewy, z = zapis(kontrakt, gra ? l : 13 - l, poPartii);
      x.lewy += l; x.zapis += gra ? z : -z; if (gra ? z > 0 : z < 0) x.swoje++; // swoje: kontrakt wygrany albo położony
    }
    n++; if (n >= 6 && performance.now() - t0 > ms) break;
  }
  for (const x of suma) { x.zapis /= n; x.lewy /= n; x.swoje /= n; }
  suma.sort((a, b) => b.zapis - a.zapis || a.k.r - b.k.r);
  return { karty: suma, n, ms: performance.now() - t0, p };
}

export function zagraj(dds, dane, opcje = {}) {
  const st = stanGry(dane.rece, dane.kontrakt.rozgrywajacy, dane.kontrakt.miano, dane.zagrania), p = st.tura, reka = st.zostalo[p], legalne = dozwolone(reka, st.lewa);
  if (legalne.length === 1) return { k: legalne[0], n: 0, ms: 0 };
  const w = srednie(dds, dane, opcje), naj = w.karty[0].zapis, rowne = w.karty.filter(x => naj - x.zapis < 0.01).map(x => x.k);
  let k = rowne.reduce((a, b) => b.r < a.r ? b : a); // z równie dobrych najniższa...
  if (!st.lewa.length) while (k.r > 9) { const wyzsza = rowne.find(x => x.s === k.s && x.r === k.r + 1); if (!wyzsza) break; k = wyzsza; } // ...ale wychodząc z sekwensu honorów: najwyższa
  return { k, n: w.n, ms: w.ms };
}

// srednie + wartość każdej karty w otwarte karty; z ziarnem wynik da się powtórzyć
export function podpowiedz(dds, d, o = {}) {
  const w = srednie(dds, d, o.ziarno !== undefined ? { ...o, rnd: los(o.ziarno) } : o), st = stanGry(d.rece, d.kontrakt.rozgrywajacy, d.kontrakt.miano, d.zagrania), otw = ocenKarty(dds, st.zostalo, st.lewa, st.tura, st.atu), moje = st.lewy[strona(st.tura)];
  for (const x of w.karty) x.otwarte = moje + otw.find(y => taSama(y.k, x.k)).lewy; return w;
}
// lewy w otwarte karty [gracz][trefl karo kier pik BA]
export function tabela(dds, rece) { const t = dds.CalcDDTablePBN({ cards: zapisPBN(rece) }).resTable; return [0, 1, 2, 3].map(p => [3, 2, 1, 0, 4].map(m => t[m][p])); }
