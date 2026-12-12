// Zapis całej gry: rober, chicago, porównawczy (IMP ze średnią bocznych stołów) albo rozdania pojedyncze (turniejowo). Wszystko liczone od nowa z listy rozdań.
// Rozdanie: { pas } albo { wysokosc, miano, kontra, strona (0 my, 1 oni), lew }; w porównawczym także imp (brak: boczne stoły jeszcze grają). Zasady jak w gry/wybrane/solo-brydz-z-automa.txt.
import { zalozenia, zapis } from './gra.js';

export const RODZAJE = { rober: 'Rober', chicago: 'Chicago', porownawczy: 'Porównawczy', pojedyncze: 'Rozdania pojedyncze' };

// porównawczy: mecz ROZDAN rozdań, w każdym różnica między własnym wynikiem a średnią bocznych stołów (boczne.js) w IMP
export const ROZDAN = 8;
const PROGI = [20, 50, 90, 130, 170, 220, 270, 320, 370, 430, 500, 600, 750, 900, 1100, 1300, 1500, 1750, 2000, 2250, 2500, 3000, 3500, 4000];
export const imp = roznica => { const n = PROGI.filter(p => Math.abs(roznica) >= p).length; return roznica < 0 && n ? -n : n; };
/** Porównanie: { srednia, imp } wyniku w (dla NS) ze stołami. */
export function porownaj(w, boczne) { const srednia = Math.round(boczne.stoly.reduce((a, x) => a + x.w, 0) / boczne.stoly.length / 10) * 10; return { srednia, imp: imp(w - srednia) }; }


// punkty jednego rozdania: pod kreską (lewy kontraktu), nad kreską dla grających, wpadka dla przeciwników
export function punkty({ wysokosc, miano, kontra, lew }, poPartii) {
  const brak = wysokosc + 6 - lew, m = [1, 2, 4][kontra], za = miano >= 2 ? 30 : 20;
  if (brak > 0) return { pod: 0, nad: [], wpadka: -zapis({ wysokosc, miano, kontra }, lew, poPartii) };
  const nad = [];
  if (brak < 0) nad.push([-brak * (kontra ? (poPartii ? 100 : 50) * m : za), 'nadróbki']);
  if (wysokosc >= 6) nad.push([(wysokosc === 6 ? 500 : 1000) * (poPartii ? 1.5 : 1), wysokosc === 6 ? 'szlemik' : 'szlem']);
  if (kontra) nad.push([25 * m, 'wygrana z kontrą']);
  return { pod: (za * wysokosc + (miano === 4 ? 10 : 0)) * m, nad, wpadka: 0 };
}

export function stanZapisu(rodzaj, rozdania, dealer0 = 0) {
  const st = { rodzaj, suma: [0, 0], pod: [0, 0], partie: [0, 0], wiersze: [], koniec: false, rozdan: 0, czeka: 0 }; // wiersze: { nr, strona, ile, opis, pod } albo { kreska }
  const dopisz = (nr, strona, ile, opis, pod = false) => { if (ile) { st.suma[strona] += ile; st.wiersze.push({ nr, strona, ile, opis, pod }); } };
  let dealer = dealer0;
  rozdania.forEach((r, i) => {
    const nr = i + 1; if (st.koniec) return;
    if (rodzaj === 'porownawczy') {
      st.rozdan++; dealer = (dealer + 1) & 3; st.koniec = st.rozdan === ROZDAN;
      if (r.imp === undefined) st.czeka++; else dopisz(nr, r.imp > 0 ? 0 : 1, Math.abs(r.imp), r.pas ? 'pasy' : `${r.wysokosc}${'CDHSN'[r.miano]}`); return;
    }
    if (r.pas) { if (rodzaj !== 'chicago') dealer = (dealer + 1) & 3; if (rodzaj === 'pojedyncze') st.rozdan++; return; } // chicago: cztery pasy rozdaje się jeszcze raz
    const zal = zalozeniaDla(st, rodzaj, nr), po = zal[r.strona], opis = `${r.wysokosc}${'CDHSN'[r.miano]}`;
    st.rozdan++; dealer = (dealer + 1) & 3;
    if (rodzaj === 'pojedyncze') { const w = zapis(r, r.lew, po); dopisz(nr, w > 0 ? r.strona : 1 - r.strona, Math.abs(w), opis); return; }
    const p = punkty(r, po);
    if (p.wpadka) dopisz(nr, 1 - r.strona, p.wpadka, 'wpadka ' + opis);
    for (const [ile, co] of p.nad) dopisz(nr, r.strona, ile, co);
    if (p.pod) {
      dopisz(nr, r.strona, p.pod, opis, true); st.pod[r.strona] += p.pod;
      if (st.pod[r.strona] >= 100) {
        st.pod = [0, 0]; st.partie[r.strona]++; st.wiersze.push({ kreska: true });
        if (rodzaj === 'chicago') dopisz(nr, r.strona, po ? 500 : 300, 'dograna');
        else if (st.partie[r.strona] === 2) { dopisz(nr, r.strona, st.partie[1 - r.strona] ? 500 : 700, 'rober'); st.koniec = true; }
      }
    }
    if (rodzaj === 'chicago' && st.rozdan === 4) { for (const s of [0, 1]) if (st.pod[s]) dopisz(nr, s, 100, 'częściówka na koniec'); st.koniec = true; }
  });
  st.dealer = dealer; st.zal = zalozeniaDla(st, rodzaj, rozdania.length + 1); return st;
}
function zalozeniaDla(st, rodzaj, nr) {
  if (rodzaj === 'rober') return [st.partie[0] > 0, st.partie[1] > 0];
  if (rodzaj === 'chicago') return [[false, false], [false, true], [true, false], [true, true]][Math.min(3, st.rozdan)];
  return zalozenia(nr);
}
