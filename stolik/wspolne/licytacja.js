// Licytacja jak w półbrydżu (liczba lew i miano) i jego punktacja; wspólna dla Półbrydża, 500, Skata, Skata oficerskiego, Slim Tricks.
// Odzywka: 'pas' albo lewy + litera miana: C D H S N (trefl, karo, kier, pik, BA); w skacie N = Grand.
import { kolor, S, R, BA } from './karty.js';
export const MIANA = 'CDHSN', odz = (o, ba = 'BA') => o === 'pas' ? 'pas' : /^\d+[CDHSN]$/.test(o) ? o.slice(0, -1) + (o.at(-1) === 'N' ? ba : kolor(MIANA.indexOf(o.at(-1)))) : o;
export const zOdz = o => ({ w: parseInt(o), m: MIANA.indexOf(o.at(-1)) });
export const nowaLicytacja = () => ({ odz: [], ost: null, pasy: 0, wyszli: [] });
/** Odzywki wyższe od ostatniej; kolejnosc: starszeństwo mian (domyślnie trefl, karo, kier, pik, BA). */
export function wyzsze(lic, od, doo, kolejnosc = [0, 1, 2, 3, 4]) { const L = [], o = lic.ost && zOdz(lic.ost.o); for (let w = od; w <= doo; w++) for (const m of kolejnosc) if (!o || w > o.w || (w === o.w && kolejnosc.indexOf(m) > kolejnosc.indexOf(o.m))) L.push(w + MIANA[m]); return L; }
/** Zapisuje odzywkę; zwraca null (trwa), 'pasy' albo 'kontrakt'. Ustawia s.tura na następnego. ostateczny: kto spasował, już nie wraca. */
export function licytuj(s, o, n, ostateczny = false) {
  const l = s.lic, p = s.tura; l.odz.push({ p, o }); if (o === 'pas') { l.pasy++; if (ostateczny) l.wyszli.push(p); } else { l.ost = { p, o }; l.pasy = 0; }
  const zostali = n - l.wyszli.length; if (ostateczny ? (l.ost ? zostali === 1 : zostali === 0) : l.pasy >= (l.ost ? n - 1 : n)) return l.ost ? 'kontrakt' : 'pasy';
  do s.tura = (s.tura + 1) % n; while (ostateczny && l.wyszli.includes(s.tura)); return null;
}
export const ostatnieOdzywki = (s, p, ba) => s.lic.odz.filter(x => x.p === p).map(x => odz(x.o, ba)).join(', ');
/** Punkty [rozgrywający, obrońca] za kontrakt K i lw wziętych lew. por: porównawczy (nadróbki nie szkodzą, dograna od 6). */
export function punktyPB(K, lw, por = false) { if (lw < K) return [0, 4 * (K - lw)]; if (por) return [2 * K + (lw - K) + (K >= 6 ? 5 : 0), 0]; return lw === K ? [2 * K, 0] : [K, 2 * (lw - K)]; }
export const opisKontraktu = (K, lw) => lw === K ? 'dokładnie' : lw > K ? `${lw - K} ponad` : `bez ${K - lw}`;
// --- wnioski z licytacji dla bota: z kilku losowych układów wybiera ten, który najlepiej pasuje do odzywek ---
/** Jak bardzo ręka pasuje do odzywki w mianie m (0-3 kolor, 4 BA); m null: sam pas. */
export function pasujeReka(r, m, skat = false) { const moc = k => skat ? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 0, 1, 3][R(k)] : Math.max(0, R(k) - 11); let a = 0, h = 0; for (const k of r) { if (m !== null && (S(k) === m || (skat && R(k) === 11))) a += 2 + moc(k) * .5; else h += moc(k); } return m === null ? -h * .5 : m === BA ? a + h * 1.2 : a + h * .5; }
/** losuj() wołane ile razy; odzywki: [{ p, m }] innych graczy; reka(d, p). */
export function zgodnyUklad(losuj, odzywki, reka, skat = false, ile = 8) { let naj = null, nw = -Infinity; if (!odzywki.length) return losuj(); for (let i = 0; i < ile; i++) { const d = losuj(); let v = 0; for (const x of odzywki) v += pasujeReka(reka(d, x.p), x.m, skat); if (v > nw) { nw = v; naj = d; } } return naj; }
/** Ostatnie słowo każdego z pozostałych: miano albo sam pas. */
export function slowa(lic, kto, n) { const w = []; for (let p = 0; p < n; p++) { if (p === kto) continue; const x = lic.odz.filter(y => y.p === p), o = x.filter(y => /^\d+[CDHSN]$/.test(y.o)).at(-1); if (o) w.push({ p, m: zOdz(o.o).m }); else if (x.length) w.push({ p, m: null }); } return w; }
/** Przewidywane lewy rozgrywającego: wagi [stała, atut, figury atu, as z boku, król, dama] (regresja z szybkich dogrywek, osobno kolor i BA). */
export function wycena(r, m, [W, WB], skat = false) {
  const w = m === BA ? WB : W; let e = w[0]; for (const k of r) { const x = R(k), J = skat && x === 11; if (J || S(k) === m) e += w[1] + w[2] * (skat ? (J ? 3 : x === 14 ? 2 : x === 10 ? 1.5 : x === 13 ? 1 : 0) : Math.max(0, x - 10)); else if (x === 14) e += w[3]; else if (x === (skat ? 10 : 13)) e += w[4]; else if (x === (skat ? 13 : 12)) e += w[5]; }
  return e;
}
/** Odzywki warte rozważenia: pas i te, które wycena(m) dopuszcza z zapasem; inne: odzywki specjalne gry. */
export const rozsadne = (L, wyc, zapas = 1, inne = () => true) => { const v = [0, 1, 2, 3, 4].map(wyc); return L.filter(o => o === 'pas' || (/^\d+[CDHSN]$/.test(o) ? zOdz(o).w <= v[zOdz(o).m] + zapas : inne(o))); };
/** Odzywka do szybkich dogrywek: najniższa w najlepszym mianie, jeśli wycena na nią starcza. */
export function szybkaOdzywka(L, wyc, los, zapas = 0) { let b = 'pas', nv = -9; for (let m = 0; m < 5; m++) { const o = L.find(x => /^\d+[CDHSN]$/.test(x) && zOdz(x).m === m); if (!o) continue; const v = wyc(m) + zapas + los() * .6 - .3 - zOdz(o).w; if (v >= 0 && v > nv) { nv = v; b = o; } } return b; }
