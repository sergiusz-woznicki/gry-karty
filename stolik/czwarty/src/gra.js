// Zasady brydża: karty, licytacja, lewy, zapis. Bez botów i bez ekranu.
// Gracze: 0 N, 1 E, 2 S, 3 W. Kolory: 0 trefl, 1 karo, 2 kier, 3 pik, 4 BA. Karta: { s, r }, r 2-14.
// Odzywki jak w silniku licytacji: 'P', 'X', 'XX', '1C' ... '7N'.

export const MIEJSCA = 'NESW', KOLORY = 'CDHSN';
export const strona = p => p & 1; // 0 NS, 1 EW
export const partner = p => (p + 2) & 3;
export const taSama = (a, b) => a.s === b.s && a.r === b.r;

// --- los z ziarna (rozdanie da się odtworzyć z numeru) ---
export function los(ziarno) {
  let a = ziarno >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function talia() { const t = []; for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) t.push({ s, r }); return t; }
export function tasuj(t, rnd) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
export function rozdaj(ziarno) {
  const t = tasuj(talia(), los(ziarno));
  return [0, 1, 2, 3].map(p => t.slice(p * 13, p * 13 + 13).sort((a, b) => b.s - a.s || b.r - a.r));
}
export const PH = reka => reka.reduce((a, k) => a + Math.max(0, k.r - 10), 0);
const ZNAKI = '..23456789TJQKA';
// "AK4.Q53..." w podanej kolejności kolorów
export const zapisReki = (reka, kolejnosc) => kolejnosc.map(s => reka.filter(k => k.s === s).sort((a, b) => b.r - a.r).map(k => ZNAKI[k.r]).join('')).join('.');
// PBN solvera: od N, kolory S.H.D.C
export const zapisPBN = rece => 'N:' + rece.map(r => zapisReki(r, [3, 2, 1, 0])).join(' ');

// Rozdający i założenia jak na turnieju (16 rozdań): nr od 1
const ZAL = ['', 'N', 'E', 'O', 'N', 'E', 'O', '', 'E', 'O', '', 'N', 'O', '', 'N', 'E'];
export const rozdajacy = nr => (nr - 1) & 3;
export const zalozenia = nr => { const z = ZAL[(nr - 1) % 16]; return [z === 'N' || z === 'O', z === 'E' || z === 'O']; }; // [NS, EW] po partii

// --- licytacja ---
export function stanLicytacji(odzywki, dealer) {
  let kontrakt = null, kto = -1, kontra = 0, ostatni = -1;
  odzywki.forEach((o, i) => {
    const p = (dealer + i) & 3;
    if (o === 'X') kontra = 1; else if (o === 'XX') kontra = 2;
    else if (o !== 'P') { kontrakt = o; kto = p; kontra = 0; }
    if (o !== 'P') ostatni = i;
  });
  const pasy = odzywki.length - 1 - ostatni;
  const koniec = kontrakt ? pasy >= 3 : odzywki.length >= 4;
  const w = { koniec, pas: koniec && !kontrakt, tura: (dealer + odzywki.length) & 3 };
  if (!kontrakt) return w;
  const miano = KOLORY.indexOf(kontrakt[1]);
  // rozgrywa ten z pary, kto pierwszy zgłosił miano
  const i = odzywki.findIndex((o, i) => o[1] === kontrakt[1] && o.length === 2 && o !== 'XX' && strona(dealer + i) === strona(kto));
  return { ...w, kontrakt, wysokosc: +kontrakt[0], miano, kontra, kto, rozgrywajacy: (dealer + i) & 3 };
}
export function wolno(odzywki, dealer, o) {
  const st = stanLicytacji(odzywki, dealer); if (st.koniec) return false;
  if (o === 'P') return true;
  if (o === 'X') return !!st.kontrakt && st.kontra === 0 && strona(st.kto) !== strona(st.tura);
  if (o === 'XX') return !!st.kontrakt && st.kontra === 1 && strona(st.kto) === strona(st.tura);
  if (!st.kontrakt) return true;
  return +o[0] * 5 + KOLORY.indexOf(o[1]) > st.wysokosc * 5 + st.miano;
}

// --- rozgrywka ---
// lewa: [{ p, k }]; zwraca numer gracza, który ją bierze
export function bierze(lewa, atu) {
  let w = lewa[0];
  for (const x of lewa) if (x.k.s === w.k.s ? x.k.r > w.k.r : x.k.s === atu) w = x;
  return w.p;
}
export function dozwolone(reka, lewa) {
  if (!lewa.length) return reka;
  const f = reka.filter(k => k.s === lewa[0].k.s); return f.length ? f : reka;
}
// Stan odtwarzany z listy zagrań: jedno źródło prawdy.
export function stanGry(rece, rozgrywajacy, atu, zagrania) {
  const zostalo = rece.map(r => r.slice()), lewy = [0, 0], historia = [];
  let lewa = [], tura = (rozgrywajacy + 1) & 3;
  for (const k of zagrania) {
    zostalo[tura] = zostalo[tura].filter(x => !taSama(x, k)); lewa.push({ p: tura, k });
    if (lewa.length === 4) { tura = bierze(lewa, atu); lewy[strona(tura)]++; historia.push({ lewa, bierze: tura }); lewa = []; }
    else tura = (tura + 1) & 3;
  }
  return { zostalo, lewy, historia, lewa, tura, koniec: zagrania.length === 52, atu, rozgrywajacy, dziadek: partner(rozgrywajacy), dziadekWidoczny: zagrania.length > 0 };
}

// --- zapis (porównawczy / na rozdanie), z punktu widzenia rozgrywającego ---
export function zapis({ wysokosc, miano, kontra }, lew, poPartii) {
  const brak = wysokosc + 6 - lew, m = [1, 2, 4][kontra];
  if (brak > 0) {
    if (!kontra) return -brak * (poPartii ? 100 : 50);
    const p = poPartii ? 200 + 300 * (brak - 1) : brak <= 3 ? 100 + 200 * (brak - 1) : 500 + 300 * (brak - 3);
    return -p * (m / 2);
  }
  const za = miano >= 2 ? 30 : 20, lewy = (za * wysokosc + (miano === 4 ? 10 : 0)) * m, nad = -brak;
  let w = lewy + (lewy >= 100 ? (poPartii ? 500 : 300) : 50);
  if (wysokosc === 6) w += poPartii ? 750 : 500;
  if (wysokosc === 7) w += poPartii ? 1500 : 1000;
  w += kontra ? 25 * m + nad * (poPartii ? 100 : 50) * m : nad * za;
  return w;
}
