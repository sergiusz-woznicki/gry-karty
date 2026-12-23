// Korale Mamusi (Muminki, talia fioletowa): Black Hole we dwoje, na zmianę, w ciszy. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-perly.txt, sim/perly.js.
// Silnik osobny (wspolne/otwarte.js zostaje bez zmian): 17 kępek po 3 odkryte, as pik na sznurze, ruch = wierzch własnej albo wspólnej kępki o jeden wyżej lub niżej.
import { S, R, K, talia, karta, kart } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const AS = K(3, 1), SKRAJ = 8, WSP = 16, POZ = { latwo: 'łatwo (z kieszeniami)', normalnie: 'normalnie', trudno: 'trudno (bez mocy postaci)' };
const wlasc = i => i < SKRAJ ? 0 : i < 2 * SKRAJ ? 1 : WSP, gora = (s, i) => s.f[i][s.h[i] - 1];
const sasiad = (a, b, dwa) => { const d = Math.abs(R(a) - R(b)); return d === 1 || d === 12 || (dwa && (d === 2 || d === 11)); };
const dostep = (s, p, i) => { const o = wlasc(i); return o === WSP || o === p || (s.mig && o === 1 - p); };
const moce = s => s.o.poziom !== 'trudno', kieszen = s => s.o.poziom === 'latwo';
function ruchyO(s) {
  if (s.koniec) return []; const p = s.tura, L = [];
  for (let i = 0; i <= WSP; i++) if (s.h[i] && dostep(s, p, i) && sasiad(gora(s, i), s.top, s.mi)) L.push(gora(s, i));
  if (s.kie[p] !== null && sasiad(s.kie[p], s.top, s.mi)) L.push(s.kie[p]);
  if (kieszen(s) && !s.ku[p] && s.kie[p] === null) for (let i = 0; i < 2 * SKRAJ; i++) if (wlasc(i) === p && s.h[i] >= 2) L.push({ a: 'kie', k: gora(s, i) });
  if (!L.some(r => typeof r === 'number')) L.push('pas'); return L; }
function grajO(s, r) {
  const p = s.tura, ja = 1 - p; s.ost = r;
  if (r === 'pas') { s.pasy++; s.mig = 0; s.mi = 0; s.tura = ja; if (s.pasy >= 2) s.koniec = true; }
  else if (typeof r === 'object') { const i = s.f.findIndex((f, j) => wlasc(j) === p && j < 2 * SKRAJ && s.h[j] && gora(s, j) === r.k); s.h[i]--; s.kie[p] = r.k; s.ku[p] = 1; s.pasy = 0; s.mig = 0; s.tura = ja; }
  else { if (s.kie[p] === r) s.kie[p] = null; else { const i = s.f.findIndex((f, j) => s.h[j] && gora(s, j) === r); s.h[i]--; } s.sz.push(r); s.top = r; s.pasy = 0; const m = moce(s), rr = R(r);
    s.mig = m && rr === 12 ? 1 : 0; s.mi = m && rr === 11 ? 1 : 0; if (m && rr === 13) s.tura = p; else s.tura = ja;
    if (s.sz.length === 52) { s.koniec = true; s.wygrana = true; } }
  if (p === 1) s.pauza++; }
const lekka = s => ({ ...s, h: s.h.slice(), kie: s.kie.slice(), ku: s.ku.slice(), sz: s.sz.slice() });
// solver: DFS na zmianę dla obojga (zakłada, że oboje grają najlepiej); gotowa droga trafia do pamięci, żeby kolejne ruchy nie liczyły od nowa
const klucz = s => `${s.top}:${s.h.join('')}:${s.kie}:${s.ku}:${s.tura}${s.mig}${s.mi}${s.pasy}`, pelny = s => `${s.o.poziom}:${s.f}:${klucz(s)}`, DROGA = new Map(); // pelny: z całym rozdaniem, żeby pamięć nie mieszała gier
function rozwiaz(s, LIM = 120000) {
  const k0 = pelny(s); if (DROGA.has(k0)) return DROGA.get(k0); const widziane = new Set(); let n = 0;
  const rec = st => { if (st.wygrana) return []; if (st.koniec) return false; if (++n > LIM) return null; const k = klucz(st); if (widziane.has(k)) return false; widziane.add(k);
    const L = ruchyO(st).sort((a, b) => (typeof b === 'number' ? 1 : 0) - (typeof a === 'number' ? 1 : 0) || wys(st, b) - wys(st, a));
    for (const r of L) { const d = lekka(st); grajO(d, r); const w = rec(d); if (w) return [r, ...w]; if (w === null) return null; } return false; };
  const wys = (st, r) => { const k = typeof r === 'number' ? r : r.k, i = st.f.findIndex((f, j) => st.h[j] && gora(st, j) === k); return i < 0 ? 0 : st.h[i]; };
  const d = rec(lekka(s)); if (!d) return null; let st = lekka(s); for (const r of d) { DROGA.set(pelny(st), r); grajO(st, r); } if (DROGA.size > 4000) DROGA.clear(); return d[0]; }
const G = {
  id: 'perly', nazwa: 'Korale Mamusi', krotko: 'Pasjans otwarty we dwoje, na zmianę i w ciszy: nawlecz sznur korali (w stronę Black Hole)', plik: 'spec-coop-klimat/coop-klimat-muminki-perly.txt', talia: 'fiolet',
  wersja: 'Ty i bot na zmianę (ty zaczynasz); jokery to kieszenie (poziom łatwy). Bot gra w ciszy, jego ruchy są w dzienniku. Oboje spasowaliście po kolei: koniec.',
  opcje: [{ id: 'poziom', nazwa: 'Poziom', lista: [['normalnie', POZ.normalnie], ['latwo', POZ.latwo], ['trudno', POZ.trudno]] }],
  mecz: () => ({ n: 2 }), jawna: true,
  rozdaj(m, l) { const t = tasuj(talia(1, 13).filter(k => k !== AS), l), f = Array.from({ length: 17 }, () => t.splice(0, 3)), s = { n: 2, o: m.o, f, h: f.map(x => x.length), top: AS, sz: [AS], kie: [null, null], ku: [0, 0], tura: 0, mig: 0, mi: 0, pasy: 0, pauza: 0, koniec: false, wygrana: false, ost: null }; return s; },
  ruchy: ruchyO, graj: grajO,
  wynik(s) { const z = 52 - s.sz.length; return { punkty: [-z, -z], opis: s.wygrana ? '<strong>Wszystkie korale nawleczone</strong>' : `<strong>Koniec</strong>: ${kart(z)} przepadło` }; },
  zamknij: (m, s) => { m.ok = s.wygrana; m.zostalo = 52 - s.sz.length; }, koniecMeczu: m => m.nr ? { wygrana: !!m.ok, tekst: m.ok ? 'Wygrana: sznur kompletny' : `Przepadło ${kart(m.zostalo)}` } : null,
  losuj: s => kopia(s), rada: s => rozwiaz(s), ocena: s => { const x = s.wygrana ? 100 : s.sz.length * 100 / 52; return [x, x]; },
  szybki(s, L, l) { const g = L.filter(r => typeof r === 'number'); if (g.length) { let b = g[0], v = -1; for (const r of g) { const i = s.f.findIndex((f, j) => s.h[j] && gora(s, j) === r), w = (i < 0 ? 1 : s.h[i]) + (R(r) === 13 ? 1.5 : 0) + l() * .5; if (w > v) { v = w; b = r; } } return b; } return L.includes('pas') && l() < .9 ? 'pas' : L[Math.floor(l() * L.length)]; },
  tokeny: (s, r) => ['k' + r.k, 'kie'], etykieta: (s, r) => r === 'pas' ? 'Pas (nie mam ruchu)' : typeof r === 'number' ? karta(r) : `Do kieszeni: ${karta(r.k)}`,
  opis(s, r) { if (r === 'pas') return 'pas'; if (typeof r === 'object') return `chowa do kieszeni ${karta(r.k)}`; const p = s.tura, i = s.f.findIndex((f, j) => s.h[j] && gora(s, j) === r), skad = i < 0 ? 'z kieszeni' : wlasc(i) === WSP ? 'ze wspólnej kępki' : wlasc(i) === p ? 'ze swojej kępki' : 'z kępki drugiej osoby'; return `nawleka ${karta(r)} ${skad}${R(r) === 13 && moce(s) ? ', gra jeszcze raz' : R(r) === 12 && moce(s) ? ', otwiera swoje kępki' : R(r) === 11 && moce(s) ? ', następny koral może różnić się o dwa' : ''}`; },
  tytul: m => POZ[m.o.poziom].replace(/ \(.*/, ''), bezPunktow: true, jednostka: 'korale nawleczone (w procentach)', testM: 100, etap: s => s.o.poziom,
  widok(s, ja, U) {
    const L = U.gram ? ruchyO(s) : [], graj = new Set(L.map(r => typeof r === 'number' ? r : r.k)), wKie = L.some(r => typeof r === 'object'), zy = k => graj.has(k) ? U.kz(k) : `<span class="karta odk">${karta(k)}${U.moc(k)}</span>`;
    const wach = i => `<span class="wach">${s.f[i].slice(0, s.h[i]).map((k, j, a) => j === a.length - 1 ? zy(k) : `<span class="karta odk">${karta(k)}</span>`).join('') || '<span class="karta pusta">·</span>'}</span>`;
    const blok = (od, doo) => `<div class="wachl">${Array.from({ length: doo - od }, (_, j) => wach(od + j)).join('')}</div>`;
    const kie = p => { const k = s.kie[p]; return !kieszen(s) ? '' : k !== null ? `<div class="opis">${U.zk('kie')} kieszeń: ${p === 0 && graj.has(k) ? U.kz(k) : `<span class="karta odk">${karta(k)}</span>`}</div>` : `<div class="opis">${U.zk('kie')} kieszeń: ${s.ku[p] ? 'zużyta' : p === 0 && wKie ? U.cel('kie', 'wsuń tu wierzch kępki', 'stos') : 'pusta'}</div>`; };
    const ost = s.sz.slice(-5), dwa = s.mi ? ' · następny koral może różnić się o dwa' : '', otw = s.mig ? ` · ${s.tura === 0 ? 'możesz brać także z kępek bota' : 'bot może brać także z twoich kępek'}` : '';
    return { info: [`${U.zk('sz')} sznur <b>${s.sz.length}</b> z 52`, ...(s.pasy ? [`pas <b>${s.pasy}</b> (dwa z rzędu kończą)`] : [])],
      gracze: { 1: { nazwa: 'Bot', rola: 'kępki 9-16', info: kie(1), karty: blok(SKRAJ, 2 * SKRAJ) } },
      srodek: `<div class="karty">${ost.map((k, i) => `<span class="karta${i === ost.length - 1 ? ' duza' : ''} odk">${karta(k)}</span>`).join('')}</div><div class="opis">${U.zk('sz')} ostatni koral: ${karta(s.top)}${dwa}${otw}</div><div class="opis">${U.zk('kep')} wspólna kępka</div>${blok(WSP, WSP + 1)}`,
      reka: `${blok(0, SKRAJ)}${kie(0)}`,
      pytanie: s.koniec ? '' : `Dotknij wierzchniej karty kępki o jeden wyższej albo niższej niż ${karta(s.top)}${s.mi ? ' (albo o dwa)' : ''}; K i A sąsiadują.${L.includes('pas') ? ' Nie masz ruchu: pas.' : ''}`, stop: '' }; },
  wyjasnij: s => ['Sznur zaczyna As pik. Każdy następny koral to wierzch kępki o jeden wyższy albo niższy od ostatniego (kolor obojętny; K i A sąsiadują). Ruszasz swoje kępki (u dołu) i wspólną (pod sznurem); kępki bota na górze.',
    'Ruchy idą na zmianę. Musisz nawlec, jeśli możesz; jeśli nie, pas. Dwa pasy po kolei kończą grę: ile kart zostało, tyle korali przepadło.', ...(s && !moce(s) ? [] : ['Muminek (K): zagrywasz jeszcze raz. Panna Migotka (D): następny ruch drugiej osoby może być także z twoich kępek. Mała Mi (W): następny koral może różnić się o dwa.']), ...(s && kieszen(s) ? ['Kieszeń: raz w grze zamiast nawlekać wsuwasz do niej wierzch swojej kępki (zostaje w niej jeszcze karta). Kartę z kieszeni nawlekasz potem jak z kępki. Dotknij karty, potem „wsuń tu wierzch kępki”.'] : [])],
  karty: s => [...s.f.flatMap((f, i) => f.slice(0, s.h[i])), ...s.sz, ...s.kie.filter(k => k !== null)], zbior: talia(1, 13),
};
export default G;
