// Porównawczy: boczne stoły. Te same rozdania grają same boty; wynik gracza porównuje się ze średnią tych stołów w IMP. Bez ekranu.
import { KOLORY, MIEJSCA, rozdaj, stanGry, stanLicytacji, strona, zapis, zapisReki } from './gra.js'; import { kod, zKodu, zalTekst } from './tutor.js';

export const STOLOW = 3, LOSOWAN = 16; // stoły, rozkłady na kartę

/** Gra rozdanie r = { ziarno, dealer, zal, system } przy STOLOW stołach: { o, stoly: [{ z, lew, w }] }. Licytacja jest jedna (bot licytuje zawsze tak samo), różni się wist i gra. Ziarno ustala wszystko. */
export async function grajStoly(r, { licyt, gra }, { stolow = STOLOW, ile = LOSOWAN } = {}) {
  const rece = rozdaj(r.ziarno), d = MIEJSCA[r.dealer], zal = zalTekst(r.zal), o = []; let l;
  while (!(l = stanLicytacji(o, r.dealer)).koniec) o.push((await licyt('licytuj', r.system, zapisReki(rece[l.tura], [0, 1, 2, 3]), o, d, zal)).w.o);
  if (l.pas) return { o, stoly: Array.from({ length: stolow }, () => ({ z: '', lew: 0, w: 0 })) };
  const s = strona(l.rozgrywajacy), zakresy = (await licyt('zakresy', r.system, o, d, zal)).w.zakresy, kontrakt = { wysokosc: l.wysokosc, miano: l.miano, kontra: l.kontra, rozgrywajacy: l.rozgrywajacy }, w0 = (l.rozgrywajacy + 1) & 3, stoly = [];
  for (let n = 0; n < stolow; n++) {
    const zagrania = n ? [] : [zKodu((await licyt('wist', r.system, zapisReki(rece[w0], [3, 2, 1, 0]), o, d, zal, MIEJSCA[w0], KOLORY[l.miano])).w.karta)]; // pierwszy stół wistuje z podręcznika, reszta z losowań
    while (zagrania.length < 52) zagrania.push((await gra('zagraj', { rece, zagrania, kontrakt, poPartii: r.zal[s], zakresy }, { ms: 5000, ile, ziarno: r.ziarno + 1000 * (n + 1) + zagrania.length })).w.k);
    const lew = stanGry(rece, l.rozgrywajacy, l.miano, zagrania).lewy[s]; stoly.push({ z: zagrania.map(kod).join(''), lew, w: zapis(kontrakt, lew, r.zal[s]) * (s ? -1 : 1) });
  }
  return { o, stoly };
}
