// Przyjęcie w ogrodzie (Muminki, talia z roślinami): koop dwojga, Gridcannon z ręką po dwie karty na zmianę. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-przyjecie.txt, sim/ratunek.js (gridcannon: mum, two, pl, rk).
// Ogród 3x3 (pola 0-8), dwunastu gości dookoła (miejsca 0-2 góra, 3-5 dół, 6-8 lewo, 9-11 prawo). Ręce zakryte; partner to bot.
import { S, R, K, talia, karta, usun, ile_ } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { ROSLINY } from '../talie.js';
const JOKERY = [K(4, 1), K(4, 2)], PELNA = [...talia(2, 14), ...JOKERY], ROSL = new Set(Object.keys(ROSLINY).map(Number)), IMIONA = { 11: 'Tatuś', 12: 'Panna Migotka', 13: 'Muminek' };
const joker = k => S(k) === 4, as_ = k => !joker(k) && R(k) === 14, figura = k => !joker(k) && R(k) >= 11 && R(k) <= 13, barwa = k => (S(k) === 1 || S(k) === 2 ? 1 : 0), wart = k => R(k) * (ROSL.has(k) ? 2 : 1);
// miejsca gości: [pole przy gościu, środkowe, dalekie (tu kładziona karta ich zachwyca)]
export const MIEJSCA = [...[0, 1, 2].map(c => [c, 3 + c, 6 + c]), ...[0, 1, 2].map(c => [6 + c, 3 + c, c]), ...[0, 1, 2].map(r => [3 * r, 3 * r + 1, 3 * r + 2]), ...[0, 1, 2].map(r => [3 * r + 2, 3 * r + 1, 3 * r])];
const gora = (s, c) => s.siatka[c].at(-1), prog = 20;
const PRZYJECIA = [
  { n: 'Sierpniowy wieczór', Q: 'wszystko', rk: 1, opis: 'Migotka lubi każdy kwiat', t: 'Lato się kończyło, a Mamusia postanowiła, że trzeba to uczcić. W ogrodzie rozwieszono lampiony, na stołach stały konfitury i naleśniki, a każdy, kto przyszedł, przynosił kwiaty. Panna Migotka powiedziała, że dziś podobają jej się wszystkie.' },
  { n: 'Goście z całej Doliny', Q: 'barwa', rk: 1, opis: 'zasady pełne', t: 'Przyszli wszyscy: Paszczak z zielnikiem, Hemul w sukni po ciotce, Ryjek w nowym kapeluszu, i dwoje małych z walizką, w której było coś czerwonego i świecącego. Każdy chciał, żeby było pięknie po jego myśli.' },
  { n: 'Czarodziej', Q: 'barwa', rk: 0, opis: 'zachwyceni goście nie pomagają', t: 'O północy przyleciał na czarnej panterze Czarodziej, który przez całe lato szukał swojego rubinu. Usiadł przy stole i powiedział, że każdy może sobie czegoś życzyć. Tylko zachwyceni goście nie byli już skorzy do pomocy, bo bawili się zbyt dobrze.' }];
const EPILOG = 'Czarodziej życzył sobie dla siebie rubinu, który był tak piękny jak ten z walizki, a rano ogród Mamusi kwitł bardziej niż kiedykolwiek. Lato się skończyło, ale nikt nie był smutny.';
const lubi = (s, f, x) => R(f) === 11 || (R(f) === 12 && (s.qAll || barwa(x) === barwa(f))) || (R(f) === 13 && S(x) === S(f));
const sila = (s, f, t) => t.filter(x => x !== undefined && lubi(s, f, x)).reduce((a, x) => a + wart(x), 0);
export const zycie = f => R(f.k) + f.pancerz.reduce((a, k) => a + R(k), 0);
const zywi = s => s.figury.filter(f => f && !f.martwa), moze = (s, k, c) => { const t = gora(s, c); return t === undefined || R(t) <= R(k); };
// kto padnie, gdy na polu c wierzchem będzie karta k (bez zmian stanu)
export function zabija(s, c, k) { const top = i => i === c ? k : gora(s, i), L = []; for (let m = 0; m < 12; m++) { const f = s.figury[m]; if (f && !f.martwa && MIEJSCA[m][2] === c && sila(s, f.k, [top(MIEJSCA[m][1]), top(MIEJSCA[m][0])]) >= zycie(f)) L.push(m); } return L; }
export function miejscaFigury(s, k) { let naj = -Infinity, L = []; for (let m = 0; m < 12; m++) { if (s.figury[m]) continue; const t = gora(s, MIEJSCA[m][0]), v = t === undefined ? -1 : (S(t) === S(k) ? 200 : barwa(t) === barwa(k) ? 100 : 0) + R(t); if (v > naj) { naj = v; L = [m]; } else if (v === naj) L.push(m); } return L; }
const opisMiejsca = c => `rząd ${Math.floor(c / 3) + 1}, kolumna ${c % 3 + 1}`;
function strzel(s, c) { for (const m of zabija(s, c, gora(s, c))) { const f = s.figury[m]; f.martwa = true; s.dead++; s.zd.push(`Gość ${karta(f.k)} jest zachwycony${s.rk ? ' i będzie pomagał' : ''}`); s.kill++; if (s.rk) s.pom.push({ t: 'g', k: f.k }); } }
function umiesc(s, k, m) { s.figury[m] = { k, pancerz: [], martwa: false }; s.zd.push(`${IMIONA[R(k)]} (${karta(k)}) staje ${m < 3 ? 'u góry' : m < 6 ? 'na dole' : m < 9 ? 'z lewej' : 'z prawej'}, przy polu ${opisMiejsca(MIEJSCA[m][0])}`); }
function kon(s, w, powod) { s.koniec = true; s.wygrana = w; s.powod = powod; }
// kolejka rzeczy do ustawienia i dobrania: figury na miejsca (jeśli remis, pyta), potem ręce do dwóch kart; po dobraniu zmiana tury
function bieg(s) {
  for (;;) {
    if (s.koniec) return; if (s.dead >= 12) return kon(s, true, 'wszyscy goście zachwyceni');
    if (s.kolejka.length) { const k = s.kolejka[0], L = miejscaFigury(s, k); if (L.length === 1) { umiesc(s, k, L[0]); s.kolejka.shift(); continue; } s.faza = 'figura'; return; }
    if (s.dobor.length) { const p = s.dobor[0]; if (s.rece[p].length >= 2 || !s.talia.length) { s.dobor.shift(); continue; } const c = s.talia.shift(); s.dno = Math.min(s.dno, s.talia.length);
      if (joker(c) || as_(c)) { s.pom.push({ t: joker(c) ? 'j' : 'a', k: c }); s.zd.push(`${p === 0 ? 'Ty dobierasz' : 'Partner dobiera'} pomocnika: ${joker(c) ? 'Włóczykij albo Ryjek' : 'Mała Mi'}`); } else if (figura(c)) { s.kolejka.push(c); s.zd.push(`${p === 0 ? 'Ty dobierasz' : 'Partner dobiera'} gościa: ${karta(c)}`); } else s.rece[p].push(c); continue; }
    break;
  }
  s.faza = 'ruch'; if (s.zmiana) { s.zmiana = false; if (s.tura === 1) s.pauza++; s.tura = 1 - s.tura; }
  if (!s.rece[s.tura].length) return kon(s, false, 'talia się skończyła, a ręka jest pusta');
}
function pancerz(s, k) {
  const sp = f => (S(f.k) === S(k) ? 0 : barwa(f.k) === barwa(k) ? 100 : 200) + R(f.k) + f.pancerz.reduce((a, x) => a + R(x), 0), cele = zywi(s).sort((a, b) => sp(a) - sp(b)), f = cele[0];
  if (!f) { s.talia.push(k); s.dno++; s.pan++; s.zd.push(`${karta(k)}: nie ma jeszcze gości, karta idzie pod spód talii`); return; }
  f.pancerz.push(k); s.pan++; s.zd.push(`${karta(k)} idzie do gościa ${karta(f.k)} jako humor (potrzebuje teraz ${zycie(f)})`); s.f = s.figury.indexOf(f);
  if (zycie(f) > prog) { if (!s.pom.length) return kon(s, false, `gość ${karta(f.k)} potrzebuje ${zycie(f)}, a nie ma pomocnika`); s.faza = 'zdejmij'; }
}
const typy = s => [...new Set(s.pom.map(h => h.t))];
function zuzyj(s, t) { const i = s.pom.findIndex(h => h.t === t), h = s.pom.splice(i, 1)[0]; if (t !== 'g') s.zuz.push(h.k); }
function zdejmij(s, t) { zuzyj(s, t); const f = s.figury[s.f]; s.zuz.push(...f.pancerz); f.pancerz = []; s.zd.push(`${NAZ_P[t]} zdejmuje humor gościa ${karta(f.k)}`); s.faza = 'ruch'; s.zdj++; }
const NAZ_P = { a: 'Mała Mi', j: 'Włóczykij albo Ryjek', g: 'Zachwycony gość' };
function koniecRuchu(s) { s.dobor = [s.tura]; s.zmiana = true; bieg(s); }
const G = {
  id: 'przyjecie', nazwa: 'Przyjęcie w ogrodzie', krotko: 'Koop dwojga: kwiaty na rabatach zachwycają dwunastu gości, trzy przyjęcia (w stronę Gridcannon)', plik: 'spec-coop-klimat/coop-klimat-muminki-przyjecie.txt', talia: 'rosliny', v: 1,
  wersja: 'Ty i bot-partner na zmianę, ręce po dwie karty, zakryte. Pomocnicy (asy, jokery, zachwyceni goście) są wspólni, używa ich ten, czyja tura, w dowolnej chwili swojego ruchu. Wspólne decyzje (miejsce gościa przy remisie albo rogu, który pomocnik zdejmuje humor) podejmujesz ty. Ruch „nie ma gdzie położyć” dopuszczony tylko, gdy żadna karta z ręki nie pasuje; wtedy wybierasz, która karta idzie do gościa jako humor (do najbardziej podobnego; remis rozstrzyga aplikacja: najniższy, potem pierwszy z lewej). Humor ponad 20 zdejmuje pomocnik. Przegrana też wtedy, gdy ręka gracza, którego kolej, jest pusta, a talii nie ma (tak w symulatorze). Rośliny liczą się podwójnie tylko przy strzale, nie jako humor.',
  opcje: [{ id: 'czesc', nazwa: 'Część', lista: [['1', 'Przyjęcie 1: Sierpniowy wieczór'], ['2', 'Przyjęcie 2: Goście z całej Doliny'], ['3', 'Przyjęcie 3: Czarodziej'], ['k', 'Cała kampania (trzy przyjęcia)']], dom: '1' }],
  mecz: o => ({ n: 2, kamp: o.czesc === 'k', cz: o.czesc === 'k' ? 1 : +o.czesc, wygrane: [], ok: null, razem: 0 }), nazwy: () => ['Ty', 'Partner'],
  rozdaj(m, los) {
    const P = PRZYJECIA[m.cz - 1], t = tasuj(PELNA.slice(), los), siatka = [], kolejka = [], pom = [];
    while (siatka.length < 9) { const k = t.shift(); if (figura(k)) kolejka.push(k); else if (joker(k)) pom.push({ t: 'j', k }); else if (as_(k)) pom.push({ t: 'a', k }); else siatka.push([k]); }
    const s = { siatka, figury: Array(12).fill(null), kolejka, pom, zuz: [], talia: t, dno: 0, rece: [[], []], dobor: [0, 1], zmiana: false, faza: 'ruch', tryb: null, zr: null, joker: null, f: -1, cz: m.cz, qAll: P.Q === 'wszystko', rk: P.rk, dead: 0, kill: 0, pan: 0, zdj: 0, miA: 0, miG: 0, joJ: 0, joG: 0, tura: 0, pauza: 0, koniec: false, wygrana: null, powod: '', zd: [], ost: null };
    bieg(s); s.zd = []; return s;
  },
  steruje: (s, p) => s.faza === 'figura' || s.faza === 'zdejmij' ? 0 : p,
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'figura') return miejscaFigury(s, s.kolejka[0]).map(m => ({ f: m }));
    if (s.faza === 'zdejmij') return typy(s).map(t => 'zdejmij: ' + NAZ_P[t]);
    if (s.faza === 'mi') return [...s.siatka.map((x, c) => x.length ? { as: c } : null).filter(x => x), 'anuluj'];
    if (s.faza === 'jz') return [...s.siatka.map((x, c) => x.length && s.siatka.some((_, d) => d !== c && moze(s, gora(s, c), d)) ? { jz: c } : null).filter(x => x), 'anuluj'];
    if (s.faza === 'jn') return [...s.siatka.map((_, d) => d !== s.joker && moze(s, gora(s, s.joker), d) ? { jn: d } : null).filter(x => x), 'anuluj'];
    const L = []; for (const k of s.rece[p]) for (let c = 0; c < 9; c++) if (moze(s, k, c)) L.push({ c, k });
    if (!L.length) for (const k of s.rece[p]) L.push({ p: k });
    const ma = t => s.pom.some(h => h.t === t), uzyteczne = s.siatka.some(x => x.length), jok = s.siatka.some((x, c) => x.length && s.siatka.some((_, d) => d !== c && moze(s, gora(s, c), d)));
    if (uzyteczne && ma('a')) L.push('Mała Mi'); if (uzyteczne && ma('g')) L.push('Mała Mi (gość)'); if (jok && ma('j')) L.push('Joker'); if (jok && ma('g')) L.push('Joker (gość)'); return L;
  },
  automat: () => null,
  graj(s, r) {
    s.zd = []; s.ost = r; const p = s.tura;
    if (typeof r === 'string') {
      if (r.startsWith('zdejmij')) { zdejmij(s, Object.keys(NAZ_P).find(t => r === 'zdejmij: ' + NAZ_P[t])); if (!s.koniec) koniecRuchu(s); return; }
      if (r === 'anuluj') { s.faza = 'ruch'; s.joker = null; s.zr = null; return; }
      s.zr = r.includes('gość') ? 'g' : r.startsWith('Mała') ? 'a' : 'j'; s.faza = r.startsWith('Mała') ? 'mi' : 'jz'; return;
    }
    if (r.f !== undefined) { umiesc(s, s.kolejka.shift(), r.f); bieg(s); return; }
    if (r.as !== undefined) { zuzyj(s, s.zr); s.talia.push(...s.siatka[r.as]); s.zd.push(`${NAZ_P[s.zr]} (jako Mała Mi) wyrywa rabatę: ${s.siatka[r.as].length === 1 ? 'jedna karta' : s.siatka[r.as].length + ' karty'} pod spód talii`); s.siatka[r.as] = []; s.faza = 'ruch'; s.zr === 'g' ? s.miG++ : s.miA++; return; }
    if (r.jz !== undefined) { s.joker = r.jz; s.faza = 'jn'; return; }
    if (r.jn !== undefined) { zuzyj(s, s.zr); const k = s.siatka[s.joker].pop(); s.siatka[r.jn].push(k); s.zd.push(`${NAZ_P[s.zr]} (jako joker) przenosi ${karta(k)} na pole: ${opisMiejsca(r.jn)}`); s.zr === 'g' ? s.joG++ : s.joJ++; s.joker = null; s.faza = 'ruch'; strzel(s, r.jn); bieg(s); return; }
    if (r.p !== undefined) { usun(s.rece[p], r.p); pancerz(s, r.p); if (!s.koniec && s.faza !== 'zdejmij') koniecRuchu(s); return; }
    usun(s.rece[p], r.k); s.siatka[r.c].push(r.k); strzel(s, r.c); koniecRuchu(s);
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { return { punkty: [s.wygrana ? 1 : 0, s.wygrana ? 1 : 0], opis: `<strong>${s.wygrana ? 'Przyjęcie udane!' : 'Przyjęcie się nie udało'}</strong><br>${s.powod}; zachwyconych gości ${s.dead} z 12` }; },
  zamknij(m, s) { m.ok = s.wygrana; m.razem++; m.ost = m.cz; if (m.kamp) { if (s.wygrana) m.wygrane.push(m.cz); m.cz++; } },
  koniecMeczu(m) { if (!m.kamp) return m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? 'Przyjęcie udane' : 'Przyjęcie nieudane' }; if (m.cz <= 3) return null; return { wygrana: m.wygrane.length >= 3 || null, tekst: `Udane przyjęcia: ${m.wygrane.length} z 3` }; },
  tytul: (m, s) => `Przyjęcie ${s ? s.cz : m.cz}: ${PRZYJECIA[(s ? s.cz : m.cz) - 1].n}`, bezPunktow: true, bezKonca: true, jednostka: 'wygrana', testM: 16, horyzont: 90,
  zapisHTML: m => m.kamp ? `<p>Kampania: udane przyjęcia ${m.wygrane.join(', ') || 'jeszcze żadne'}; rozegrane ${m.razem}.</p>` : `<p>Przyjęcie ${m.cz}${m.nr ? (m.ok ? ': udane' : ': nieudane') : ''}.</p>`,
  ocena(s) { const v = (s.wygrana ? 40 : 0) + s.dead * 2 + s.pom.length * .5 - (s.koniec && !s.wygrana ? 6 : 0) - zywi(s).reduce((a, f) => a + Math.max(0, zycie(f) - R(f.k)) * .05, 0); return [v, v]; },
  losuj(s, kto, los) { const d = kopia(s), inny = 1 - kto, n = s.talia.length - s.dno, pula = [...s.talia.slice(0, n), ...s.rece[inny]]; tasuj(pula, los); d.rece[inny] = pula.splice(0, s.rece[inny].length); d.talia = [...pula, ...s.talia.slice(n)]; return d; },
  kandydaci(s, L) {
    if (s.faza !== 'ruch') return L; const P = L.filter(r => r.c !== undefined);
    if (!P.length) return L; // nie ma gdzie położyć: pomocnik albo humor
    return P.map(r => [sc(s, r), r]).sort((a, b) => b[0] - a[0]).slice(0, 5).map(x => x[1]);
  },
  szybki(s, L, los) {
    if (s.faza === 'figura') return L[Math.floor(los() * L.length)];
    if (s.faza === 'zdejmij') return L.find(r => r.endsWith('Włóczykij albo Ryjek')) || L.find(r => r.endsWith('Mała Mi')) || L[0];
    if (s.faza === 'mi') { const P = L.filter(r => r.as !== undefined); return P.length ? P.reduce((a, b) => R(gora(s, b.as)) >= R(gora(s, a.as)) ? b : a) : L[0]; }
    if (s.faza === 'jz') { const P = L.filter(r => r.jz !== undefined); return P.length ? P.reduce((a, b) => R(gora(s, b.jz)) >= R(gora(s, a.jz)) ? b : a) : L[0]; }
    if (s.faza === 'jn') { const P = L.filter(r => r.jn !== undefined), k = gora(s, s.joker); return P.length ? P.reduce((a, b) => zabija(s, b.jn, k).length * 50 - R(gora(s, b.jn) ?? 0) * 0 + los() * .1 > zabija(s, a.jn, k).length * 50 + los() * .1 ? b : a) : L[0]; }
    const P = L.filter(r => r.c !== undefined); if (P.length) { if (los() < .1) return P[Math.floor(los() * P.length)]; let b = P[0], bv = -1e9; for (const r of P) { const v = sc(s, r) + los() * .05; if (v > bv) { bv = v; b = r; } } return b; }
    const H = L.filter(r => typeof r === 'string'); if (H.length) return H.find(r => r === 'Mała Mi') || H.find(r => r === 'Joker') || H[0];
    return L.reduce((a, b) => R(b.p) < R(a.p) ? b : a);
  },
  sam: s => !s.koniec && G.ruchy(s).length === 1, jawny: () => true, etap: s => s.faza,
  tokeny: (s, r) => r.c !== undefined ? ['k' + r.k, 'c' + r.c] : r.f !== undefined ? ['f' + r.f] : r.p !== undefined ? ['k' + r.p] : r.as !== undefined ? ['c' + r.as] : r.jz !== undefined ? ['c' + r.jz] : ['c' + r.jn],
  etykieta: (s, r) => typeof r === 'string' ? r : r.c !== undefined ? `${karta(r.k)} na pole ${r.c + 1}` : r.p !== undefined ? `${karta(r.p)} jako humor` : r.f !== undefined ? `miejsce ${r.f + 1}` : `pole ${(r.as ?? r.jz ?? r.jn) + 1}`,
  opis(s, r) { if (typeof r === 'string') return r === 'anuluj' ? '' : r.startsWith('zdejmij') ? `wybiera pomocnika do zdjęcia humoru: ${r.slice(9)}` : `wzywa pomocnika: ${r}`; if (r.c !== undefined) return `kładzie ${karta(r.k)} na pole: ${opisMiejsca(r.c)}`; if (r.p !== undefined) return `nie ma gdzie położyć: ${karta(r.p)} idzie jako humor`; if (r.f !== undefined) return `ustawia gościa na miejscu ${r.f + 1}`; return r.as !== undefined ? `wyrywa rabatę: ${opisMiejsca(r.as)}` : r.jz !== undefined ? `przenosi wierzch pola: ${opisMiejsca(r.jz)}` : `przenosi na pole: ${opisMiejsca(r.jn)}`; },
  widok(s, ja, U) {
    const gram = U.gram, tryb = s.faza, k0 = s.kolejka[0], fig = tryb === 'figura', P = PRZYJECIA[s.cz - 1], inny = 1 - ja;
    const spot = m => { const f = s.figury[m]; if (!f) return fig && gram && miejscaFigury(s, k0).includes(m) ? U.cel('f' + m, '+', 'pole') : '<span class="pole pusty"></span>'; const need = zycie(f);
      return `<span class="pole fig${f.martwa ? ' martwa' : ''}" title="${IMIONA[R(f.k)]}${f.martwa ? ' zachwycony' : ', potrzebuje ' + need}">${U.zk({ 11: 'ta', 12: 'mg', 13: 'mu' }[R(f.k)])}${karta(f.k)}${f.martwa ? '<small>✓</small>' : f.pancerz.length ? `<small>≥${need}</small>` : ''}</span>`; };
    const wsk = tryb === 'mi' || tryb === 'jz' || tryb === 'jn', pole = c => { const t = gora(s, c), tresc = t === undefined ? '·' : karta(t) + (s.siatka[c].length > 1 ? `<small>${s.siatka[c].length}</small>` : ''); return gram && !fig && tryb !== 'zdejmij' && !s.koniec ? U.cel('c' + c, tresc, 'pole srodek') : `<span class="pole srodek">${tresc}</span>`; };
    const Pp = '<span></span>', w = [Pp, spot(0), spot(1), spot(2), Pp]; for (let r = 0; r < 3; r++) w.push(spot(6 + r), pole(3 * r), pole(3 * r + 1), pole(3 * r + 2), spot(9 + r)); w.push(Pp, spot(3), spot(4), spot(5), Pp);
    const pom = ['a', 'j', 'g'].map(t => [t, s.pom.filter(h => h.t === t).length]).filter(x => x[1]).map(([t, n]) => `${U.zk({ a: 'mi', j: 'j', g: 'g' }[t])} ${NAZ_P[t].replace('Włóczykij albo Ryjek', 'joker')}${n > 1 ? ' ×' + n : ''}`).join(', ') || '—';
    const op = `<details class="pk-op"><summary>Przyjęcie ${s.cz}: ${P.n} (${P.opis})</summary><p style="font-size:13px;margin:2px 0">${P.t}</p>${s.koniec && s.wygrana && s.cz === 3 ? `<p style="font-size:13px;margin:2px 0"><i>${EPILOG}</i></p>` : ''}</details>`;
    const L = gram ? G.ruchy(s) : [];
    const pyt = !gram ? '' : ({ ruch: L.some(r => r.p !== undefined) ? 'Nic nie pasuje: dotknij karty, która pójdzie jako humor do gościa, albo użyj pomocnika.' : 'Dotknij karty z ręki, potem pola ogrodu: wolno na równą lub niższą. Brzeg zachwyca gościa po drugiej stronie.', figura: `Gość ${karta(k0 ?? 0)} szuka miejsca: dotknij +, gdzie ma stanąć (remis wybierasz ty).`, zdejmij: 'Gość potrzebuje ponad 20: wybierz pomocnika, który zdejmie jego humor.', mi: 'Mała Mi: dotknij pola, z którego wszystkie karty idą pod spód talii.', jz: 'Joker: dotknij pola, z którego przeniesiesz wierzchnią kartę.', jn: 'Joker: dotknij pola, na które ją przeniesiesz.' })[tryb] || '';
    return { info: [`${U.zk('zach')} zachwyceni <b>${s.dead}</b> : 12`, `talia ${s.talia.length}`, `pomocnicy: ${pom}`], gracze: { [inny]: { nazwa: 'Partner', info: `${ile_(s.rece[inny].length, 'karta', 'karty', 'kart')} na ręce (zakryte)` } },
      srodek: `<div class="gc">${w.join('')}</div>${op}`, reka: (gram && fig && k0 !== undefined ? `<div class="karty"><span class="duza">${karta(k0)}</span></div>` : '') + U.rzad(s.rece[ja]), pytanie: pyt };
  },
  wyjasnij: () => ['Dziewięć rabat 3x3 i dwunastu gości dookoła. Zagraj kartę z ręki na pole z kwiatem równym albo niższym. Karta na brzegu patrzy na gościa po drugiej stronie rzędu lub kolumny: liczą się dwa kwiaty między nimi, które gość lubi.', 'Tatuś (W) potrzebuje 11 i lubi każdy kwiat. Panna Migotka (D) potrzebuje 12 i lubi swoją barwę (w przyjęciu 1 wszystko). Muminek (K) potrzebuje 13 i lubi tylko swój kolor. Rośliny (❀) liczą się podwójnie.', 'Nie masz gdzie położyć: użyj pomocnika albo karta z ręki idzie do najbardziej podobnego gościa jako humor. Gdy gość potrzebuje ponad 20, pomocnik zdejmuje humor. Bez pomocnika: przegrana.', 'Pomocnicy: Mała Mi (as) wyrywa rabatę, joker przenosi wierzch pola. Zachwycony gość też pomaga raz (przyjęcie 3: nie). O ręce nie mówicie.'],
  karty: s => [...s.siatka.flat(), ...s.figury.filter(f => f).flatMap(f => [f.k, ...f.pancerz]), ...s.kolejka, ...s.pom.filter(h => h.t !== 'g').map(h => h.k), ...s.zuz, ...s.talia, ...s.rece.flat()], zbior: PELNA,
};
function sc(s, r) { const t = gora(s, r.c), z = zabija(s, r.c, r.k); return z.length * 100 - (R(r.k) - (t === undefined ? 0 : R(t))) * 2 - (r.c === 4 ? 0 : 1) + R(r.k) * .3; }
export default G;
