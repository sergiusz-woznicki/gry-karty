// Lepidoptery (David Karesh, Srinivas Vasudevan), 2 os: wspinaczka, w której każdy układ wrzuca żeton do swojej kolumny; wygrywają cztery w linii albo zagranie całej talii. Zasady: gry/wybrane/wsp-lepidoptery.txt, pomiary: sim/lepidoptery.mjs.
// Rodzaj układu = kolumna t: 0 ciąg 3, 1 ciąg 2, 2 jedna, 3 para, 4 trójka. Ruch: 'pas' albo { t, r: najniższa wartość, j: wartość zastąpiona jokerem albo 0, k?: karty zaznaczone przez gracza }.
// Gracz zaznaczył jokera z kartami, które da się czytać na kilka sposobów: { cz: [ruchy], k }, faza 'jaki', potem wybór 'w0', 'w1'... Bot tego nie używa.
import { DRUGA, K, R, S, karta, karty, kart, ranga, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const NAZ = ['ciąg 3', 'ciąg 2', 'jedna', 'para', 'trójka'], ILE = [3, 2, 1, 2, 3], WYS = 6, REKA = 12, JOKER = K(4, 1), N = ['Ty', 'Bot'];
export const talia38 = p => { const t = []; for (let c = 0; c < 4; c++) for (let r = 1; r < 11; r++) if (c || (r > 1 && r < 10)) t.push(K(c, r) + p * DRUGA); return t; }; // bez A♣ i 10♣
const TALIA = [...talia38(0), ...talia38(1)], posort = t => t.slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)), licz = t => { const c = Array(12).fill(0); for (const k of t) c[R(k)]++; return c; };
const rangi = (t, r) => t === 0 ? [r, r + 1, r + 2] : t === 1 ? [r, r + 1] : Array(ILE[t]).fill(r), UKL = NAZ.flatMap((_, t) => Array.from({ length: t ? t === 1 ? 9 : 10 : 8 }, (_, i) => ({ t, r: i + 1, w: rangi(t, i + 1) })));
/** Linia co najmniej czterech żetonów gracza p przez pole (t, y): lista pól [t, y] albo null. Pole (t, y) może być jeszcze puste. */
export function czworka(b, p, t, y) { for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const L = [[t, y]]; for (const z of [1, -1]) for (let x = t + dx * z, w = y + dy * z; x >= 0 && x < 5 && w >= 0 && b[x][w] === p; x += dx * z, w += dy * z) L.push([x, w]); if (L.length > 3) return L; } return null; }
const bije = (m, top) => !top || m.r > top.r || (m.r === top.r && ILE[m.t] > ILE[top.t]);
/** Dlaczego gracz p nie może teraz wrzucić do kolumny t: 'pełna', 'powtórka' albo ''. */
export const zamknieta = (s, p, t) => s.b[t].length >= WYS ? 'pełna' : s.typ[p] === t ? 'powtórka' : '';
function uklady(s) {
  const p = s.tura, c = licz(s.rece[p]), L = []; for (const { t, r, w } of UKL) {
    if (zamknieta(s, p, t) || !bije({ t, r }, s.top)) continue; let brak = 0, j = 0; if (t < 2) { for (const x of w) if (!c[x]) { brak++; j = x; } } else { brak = Math.max(0, w.length - c[r]); j = r; }
    if (!brak) { L.push({ t, r, j: 0 }); if (s.jok[p] && t !== 2) for (const x of t < 2 ? w : [r]) L.push({ t, r, j: x }); } else if (brak === 1 && s.jok[p] && t !== 2) L.push({ t, r, j });
  } return L;
}
const zReki = m => { const w = rangi(m.t, m.r); if (m.j) w.splice(w.indexOf(m.j), 1); return w; };
const kartyRuchu = (s, m) => { if (m.k) return m.k; const H = posort(s.rece[s.tura]), o = []; for (const x of zReki(m)) o.push(H.find(k => R(k) === x && !o.includes(k))); return o; };
const napis = (m, k) => { if (!m.j) return karty(posort(k)); const x = posort(k).map(karta), i = k.filter(y => R(y) < m.j).length; x.splice(m.t < 2 ? i : x.length, 0, `${karta(JOKER)}${m.t < 2 ? `<small>(${ranga(m.j)})</small>` : ''}`); return x.join(' '); };
const tekst = m => { let j = m.j; const w = rangi(m.t, m.r); return `${NAZ[m.t]}: ${w.map((x, i) => x === j && (m.t < 2 || i === w.length - 1) ? (j = 0, m.t < 2 ? `★(${ranga(x)})` : '★') : ranga(x)).join(' ')}`; };
const zostalo = (s, p) => s.rece[p].length + s.t[p].length;

const G = {
  id: 'lepidoptery', nazwa: 'Lepidoptery', krotko: 'Wspinaczka we dwoje: każdy układ wrzuca żeton do swojej kolumny. Wygrywają cztery w linii albo zagranie całej talii', plik: 'wybrane/wsp-lepidoptery.txt',
  wersja: 'pełne zasady, we dwoje z botem. Stolik pilnuje kolumn i ostatnich układów, a wykrzyknikiem zaznacza pole, na którym ktoś skończyłby czwórkę.',
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => N,
  rozdaj(m, l) { const t = [0, 1].map(p => tasuj(talia38(p), l)), st = (m.start + m.nr) % 2; return { n: 2, rece: t.map(x => x.splice(-REKA)), t, zagr: [], jok: [st !== 0, st !== 1], /* [Z] zaczynający bez jokera do pierwszego pasa, inaczej wygrywał 62% */ b: [[], [], [], [], []], pelna: -1, top: null, kto: -1, typ: [-1, -1], gdzie: null, linia: null, faza: 'gra', wyb: null, zd: [], tura: st, tur: 0, pauza: 0, koniec: false, w: -1 }; },
  talia: TALIA, karty: s => [...s.rece.flat(), ...s.t.flat(), ...s.zagr],
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'jaki') return s.wyb.m.map((_, i) => 'w' + i); const L = uklady(s); if (s.top || !L.length) L.push('pas'); return L; },
  zaznaczalne: s => [...s.rece[s.tura], ...(s.jok[s.tura] ? [JOKER] : [])],
  zaznacz(s, t) {
    if (s.faza !== 'gra') return null; const jest = t.includes(JOKER), k = posort(t.filter(x => x !== JOKER)); if (!k.length || k.length > 3 || (jest && !s.jok[s.tura]) || !k.every(x => s.rece[s.tura].includes(x))) return null;
    const w = k.map(R).join(), M = uklady(s).filter(m => !!m.j === jest && zReki(m).join() === w); return !M.length ? null : M.length > 1 ? { cz: M, k } : { ...M[0], k };
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p; if (r.cz) { s.faza = 'jaki'; s.wyb = { m: r.cz, k: r.k }; return; } if (s.faza === 'jaki') { r = { ...s.wyb.m[+r.slice(1)], k: s.wyb.k }; s.faza = 'gra'; s.wyb = null; }
    const k = r === 'pas' ? [] : kartyRuchu(s, r); s.zd = []; s.tur++; s.tura = q;
    if (r === 'pas') {
      s.top = null; s.typ[p] = -1; s.jok[p] = true; s.pauza++; const d = [0, 1].map(g => { const o = []; let n = Math.max(1, REKA - s.rece[g].length); while (n-- && s.t[g].length) o.push(s.t[g].pop()); s.rece[g].push(...o); return o; });
      if (d[0].length || d[1].length) s.zd.push(`dobieracie: ty ${d[0].length ? karty(posort(d[0])) : 'nic'}, bot ${d[1].length ? kart(d[1].length) : 'nic'}`); return;
    }
    const { t } = r; for (const x of k) usun(s.rece[p], x); s.zagr.push(...k); if (r.j) s.jok[p] = false; s.top = { t, r: r.r, j: r.j, k }; s.kto = p; s.typ[p] = t; s.b[t].push(p); const y = s.b[t].length - 1; s.gdzie = [t, y];
    s.linia = czworka(s.b, p, t, y); if (s.linia || !zostalo(s, p)) { s.koniec = true; s.w = p; s.pauza++; return; }
    if (y === WYS - 1) { if (s.pelna >= 0 && s.pelna !== t) { s.b[s.pelna] = []; s.zd.push(`kolumna „${NAZ[t]}” pełna, więc „${NAZ[s.pelna]}” się opróżnia`); } s.pelna = t; }
  },
  zdarzenia: s => s.zd, cichy: (s, r) => !!r.cz, etap: s => s.faza, jawny: () => true,
  wynik(s) { return { punkty: [0, 1].map(p => +(s.w === p)), opis: `<strong>${s.w ? 'Wygrywa bot' : 'Wygrywasz'}</strong>: ${s.linia ? 'cztery w linii' : 'cała talia zagrana'}<br>${s.w ? 'Tobie' : 'Botowi'} zostało ${kart(zostalo(s, 1 - s.w))}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] ? 'Wygrana' : 'Przegrana' } : null,
  // ukryte: podział kart rywala na rękę i talię oraz kolejność obu talii
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, u = tasuj([...s.rece[q], ...s.t[q]], l); tasuj(d.t[ja], l); d.rece[q] = u.splice(0, s.rece[q].length); d.t[q] = u; return d; },
  ocena(s) { const v = s.koniec ? (s.w ? -1 : 1) : (zostalo(s, 1) - zostalo(s, 0)) / 80; return [v, -v]; }, horyzont: 300,
  szybki(s, L, l) {
    const p = s.tura; let b = L[0], bv = -1e9; for (const m of L) { let v = .35; if (m !== 'pas' && m.t !== undefined) { const y = s.b[m.t].length; v = czworka(s.b, p, m.t, y) ? 99 : czworka(s.b, 1 - p, m.t, y) ? 5 : ILE[m.t] * .3 - (s.top ? m.r - s.top.r : m.r) * .07 - (m.j ? .3 : 0) + (m.t > 0 && m.t < 4 ? .1 : 0); } v += l() * .4; if (v > bv) { bv = v; b = m; } } return b;
  },
  tokeny: (s, r) => typeof r === 'string' ? null : [...kartyRuchu(s, r), ...(r.j || r.cz ? [JOKER] : [])].map(k => 'k' + k),
  opis: (s, r) => r.cz ? '' : r === 'pas' ? `pas${s.jok[s.tura] ? '' : ', joker wraca'}` : typeof r === 'string' ? (m => `${NAZ[m.t]}: ${napis(m, s.wyb.k)}`)(s.wyb.m[+r.slice(1)]) : `${NAZ[r.t]}: ${napis(r, kartyRuchu(s, r))}`,
  etykieta: (s, r) => r === 'pas' ? 'Pas' : r.cz ? '★: wybierz układ' : tekst(typeof r === 'string' ? s.wyb.m[+r.slice(1)] : r), potwierdz: (s, r) => r.cz ? 'Dalej: co znaczy ★' : G.etykieta(s, r),
  jednostka: 'szansa: 1 wygrana, −1 przegrana', testM: 60, bezPunktow: true, tytul: (m, s) => s.koniec ? 'koniec' : `ruch ${s.tur + 1}`,
  uklady: () => [['Ciąg 3', '4♣ 5♥ 6♥', 'trzy kolejne, kolory dowolne'], ['Ciąg 2', '4♣ 5♥', 'dwie kolejne'], ['Jedna', '7♥', 'bez jokera'], ['Para', '7♥ 7♣', ''], ['Trójka', '7♥ 7♣ 7♠', '']],
  wyjasnij(s, ja = 0) {
    const q = 1 - ja, c = licz([...s.rece[q], ...s.t[q]]), ma = Array.from({ length: 10 }, (_, i) => i + 1).filter(r => c[r]).map(r => `${ranga(r)}${c[r] > 1 ? `×${c[r]}` : ''}`).join(' ');
    return ['Każdy układ wrzuca twój żeton (●) do kolumny swojego rodzaju, na najniższe wolne pole. Wygrywasz, gdy masz cztery w linii (pion, poziom, skos) albo gdy zagrasz całą swoją talię i rękę.',
      'Przebijasz dowolnym rodzajem układu. Liczy się najniższa karta: musi być wyższa niż najniższa karta układu na stole. Przy równej wystarczy, że kładziesz więcej kart. As to 1.',
      'Nie wolno dwa razy z rzędu zagrać tego samego rodzaju, chyba że w międzyczasie spasujesz. „ty” i „bot” pod nazwą kolumny pokazują, kto czego użył ostatnio. Powtórzyć rodzaj po rywalu wolno.',
      'Pas: stół się czyści, zaczyna rywal, wraca twój joker i możesz znów zagrać każdy rodzaj. Obaj dobieracie do 12 kart, a kto ma 12 lub więcej, dobiera jedną. Kto zaczyna, pasuje tylko wtedy, gdy nie ma co zagrać.',
      '★ zastępuje dowolną kartę w układzie, ale nie zagrasz go samego. Zużyty wraca po twoim pasie. Kto zaczyna partię, ma go na starcie zużytego. Nie liczy się do kart, których musisz się pozbyć.',
      `Kreskowane pole: tam spadnie następny żeton. ● i wykrzyknik: skończyłbyś tu czwórkę. ○ i wykrzyknik: skończyłby ją bot. Do pełnej kolumny (${WYS} żetonów) nie da się nic dołożyć. Gdy zapełni się druga, pierwsza się opróżnia.`,
      `Bot ma jeszcze w ręce i w talii razem: ${ma || 'nic'}.`];
  },
  widok(s, ja, U) {
    const q = 1 - ja, kon = s.koniec, zet = p => p === ja ? '●' : '○', wl = new Set((kon && s.linia || []).map(String)), kom = (t, y) => {
      const v = s.b[t][y], tu = s.gdzie && s.gdzie[0] === t && s.gdzie[1] === y; if (v !== undefined) return `<span class="pole${wl.has(`${t},${y}`) ? ' czworka' : tu ? ' ostatni' : ''}">${zet(v)}</span>`;
      if (kon || y !== s.b[t].length) return '<span class="pole"></span>'; const gr = [ja, q].filter(p => czworka(s.b, p, t, y)).map(p => zet(p)).join(''); return `<span class="pole nast">${gr ? `<b>${gr}!</b>` : ''}</span>`; };
    let h = ''; for (let y = WYS - 1; y >= 0; y--) for (let t = 0; t < 5; t++) h += kom(t, y);
    h += NAZ.map((n, t) => { const o = [s.typ[ja] === t ? 'ty' : '', s.typ[q] === t ? 'bot' : ''].filter(Boolean).join(', '); return `<span class="nazwa${U.gram && zamknieta(s, ja, t) ? ' nie' : ''}">${n}<small>${s.b[t].length >= WYS ? 'pełna' : o}</small></span>`; }).join('');
    const info = p => `${zet(p)} w ręce ${s.rece[p].length}, w talii ${s.t[p].length}, joker ${s.jok[p] ? 'jest' : 'zużyty'}`;
    return { info: [], gracze: { [q]: { info: info(q) }, [ja]: { info: info(ja) } },
      srodek: `<div class="motyle">${h}</div>${s.top ? `<div class="wynik">na stole <span class="duza">${napis(s.top, s.top.k)}</span></div>` : kon ? '' : '<div class="wynik">pusty stół</div>'}`,
      reka: `<div class="karty">${posort(s.rece[ja]).map(k => U.kz(k)).join('')}${s.jok[ja] && !kon ? U.kz(JOKER) : ''}</div>`,
      pytanie: !U.gram ? '' : s.faza === 'jaki' ? 'Co znaczy ★?' : !s.top ? (s.rece[ja].length ? 'Zaczynasz: zaznacz karty.' : 'Pusta ręka: pas, żeby dobrać.') : `Przebij: najniższa karta ponad ${ranga(s.top.r)}${ILE[s.top.t] < 3 ? ` albo ${ranga(s.top.r)} i więcej kart` : ''}. Albo pas.` };
  },
};
export default G;
