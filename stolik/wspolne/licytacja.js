// Licytacja jak w półbrydżu (liczba lew i miano) i jego punktacja; wspólna dla Półbrydża, 500, Skata, Skata oficerskiego, Slim Tricks.
// Odzywka: 'pas' albo lewy + litera miana: C D H S N (trefl, karo, kier, pik, BA); w skacie N = Grand.
import { kolor } from './karty.js';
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
