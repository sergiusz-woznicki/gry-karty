// Odzywka, gdy system nie zna odpowiedzi (ok. 0,5% odzywek, więcej po odzywkach człowieka spoza systemu):
// bilans z partnerem i uzgodniony kolor, zwykłe progi: dograna 25, szlemik 33.
import { KOLORY, MIEJSCA, partner, stanLicytacji, strona, wolno } from './gra.js';
export function awaryjna(reka, calls, dealer, zakresy, doDogranej = false) { // doDogranej: 2/1, bez pasa poniżej dogranej
  const d = MIEJSCA.indexOf(dealer), st = stanLicytacji(calls, d), ja = st.tura, z = zakresy[partner(ja)];
  const kolory = reka.split('.'), ph = [...reka].reduce((a, c) => a + ({ A: 4, K: 3, Q: 2, J: 1 }[c] || 0), 0);
  const jego = z.ph[1] - z.ph[0] <= 8 ? (z.ph[0] + z.ph[1]) / 2 : z.ph[0] + 2, razem = doDogranej ? Math.max(25, ph + jego) : ph + jego;
  const fit = kolory.map((k, s) => k.length + z.dl[s][0]);
  const nasz = st.kontrakt && strona(st.kto) === strona(ja);
  let miano = 4; for (const s of [3, 2]) if (fit[s] >= 8 && (miano === 4 || fit[s] > fit[miano])) miano = s;
  if (miano === 4 && razem < 25) for (const s of [1, 0]) if (fit[s] >= 8 && (miano === 4 || fit[s] > fit[miano])) miano = s;
  const dograna = w => w * (w && st.miano >= 2 ? 30 : 20) + (st.miano === 4 ? 10 : 0) >= 100;
  const cel = razem >= 33 ? 6 : razem >= 25 ? (miano === 4 ? 3 : miano >= 2 ? 4 : 5) : 0;
  const o = w => w + KOLORY[miano];
  if (cel && wolno(calls, d, o(cel))) { if (!(nasz && dograna(st.wysokosc) && cel < 6 && (st.miano === 4 || fit[st.miano] >= 7))) return o(cel); }
  if (nasz && !(st.miano === 4 ? true : fit[st.miano] >= 7) && st.wysokosc < 5) for (let w = st.wysokosc; w <= Math.min(5, st.wysokosc + 1); w++) if (wolno(calls, d, o(w))) return o(w); // ucieczka z koloru bez uzgodnienia
  if (doDogranej) for (const o of [`${{ 4: 3, 3: 4, 2: 4 }[miano] || 5}${KOLORY[miano]}`, '3N', '4H', '4S', '5C', '5D']) if (wolno(calls, d, o)) return o;
  return 'P';
}
