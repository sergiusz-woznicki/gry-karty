// Pary do tańca (Muminki, talia fioletowa): Mahjong pasjans we dwoje, na zmianę i w ciszy. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-pary.txt, sim/pary.js.
// 13 kolejek po 4 odkryte: 0-5 twoje, 6 wspólna, 7-12 bota. s.k się nie zmienia, zmieniają się wysokości s.h. Silnik osobny (gry/mahjong.js zostaje bez zmian).
import { R, talia, karta, kart } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const WSP = 6, N = 13, SCH = { normalnie: 1, latwo: 2, trudno: 0 }, POZ = { normalnie: 'normalnie (schowek na 1 kartę)', latwo: 'łatwo (schowek na 2 karty)', trudno: 'trudno (bez schowków, nie każde rozdanie da się rozwiązać)' };
const wlasc = c => c < WSP ? 0 : c > WSP ? 1 : 2, gora = (s, c) => s.k[c][s.h[c] - 1], gdzie = (s, k) => s.h.findIndex((h, c) => h && gora(s, c) === k);
const wolna = (h, c) => h[c] > 0 && (c === 0 || c === N - 1 || h[c - 1] <= h[c] || h[c + 1] <= h[c]);
const zostalo = s => s.h.reduce((a, x) => a + x, 0) + s.sch[0].length + s.sch[1].length;
// ruchy: p para z kolejek, c para ze schowkiem (b: karta ze schowka), s do schowka, 'pas' tylko bez innego ruchu
function ruchyP(s) {
  if (s.koniec) return []; const p = s.tura, L = [], moja = c => s.sala || wlasc(c) === 2 || wlasc(c) === p, w = s.h.map((_, c) => wolna(s.h, c));
  for (let i = 0; i < N; i++) { if (!s.h[i] || (!w[i] && !s.mi)) continue; const a = gora(s, i);
    for (let j = i + 1; j < N; j++) if (s.h[j] && (w[i] ? w[j] || s.mi : w[j]) && R(gora(s, j)) === R(a) && (moja(i) || moja(j))) L.push({ t: 'p', a, b: gora(s, j) });
    for (const b of s.sch[p]) if (R(b) === R(a)) L.push({ t: 'c', a, b });
    if (w[i] && moja(i) && s.sch[p].length < s.C) L.push({ t: 's', a }); }
  return L.length ? L : ['pas']; }
function grajP(s, r) {
  const p = s.tura, zdejmij = k => { s.h[gdzie(s, k)]--; }; s.ost = r; s.tura = 1 - p; s.sala = 0;
  if (r === 'pas') { if (++s.pasy >= 2) s.koniec = true; }
  else { s.pasy = 0; zdejmij(r.a); if (r.t === 's') s.sch[p].push(r.a);
    else { if (r.t === 'p') zdejmij(r.b); else s.sch[p].splice(s.sch[p].indexOf(r.b), 1); s.zdj.push(r.a, r.b); const x = R(r.a); s.mi = x === 11 ? 1 : 0; if (x === 13 || x === 1) s.tura = p; else if (x === 12) s.sala = 1; if (!zostalo(s)) { s.koniec = true; s.wygrana = true; } } }
  if (p === 1) s.pauza++; }
const lekka = s => ({ ...s, h: s.h.slice(), sch: s.sch.map(x => x.slice()), zdj: s.zdj.slice() });
// solver: DFS za oboje; gotowa droga trafia do pamięci (klucz z całym rozdaniem, żeby nie mieszać gier). null: nie ma rozwiązania albo za długo, wtedy myśli zwykły bot
const stan = s => `${s.h}|${s.sch.map(x => x.map(R).sort())}|${s.sch[0].length}${s.tura}${s.sala}${s.mi}${s.pasy}`, klucz = s => `${s.C}|${s.k}|${s.sch}|${stan(s)}`, DROGA = new Map();
export function rozwiaz(s, LIM = 300000) {
  const k0 = klucz(s); if (DROGA.has(k0)) return DROGA.get(k0); const widziane = new Set(); let n = 0;
  const rec = st => { if (st.wygrana) return []; if (st.koniec) return false; if (++n > LIM) return null; const k = stan(st); if (widziane.has(k)) return false; widziane.add(k);
    for (const r of ruchyP(st).sort((a, b) => (a.t === 's') - (b.t === 's'))) { const d = lekka(st); grajP(d, r); const w = rec(d); if (w) return [r, ...w]; if (w === null) return null; } return false; };
  if (DROGA.size > 4000) DROGA.clear(); const d = rec(lekka(s)); if (!d || !d.length) { DROGA.set(k0, null); return null; } const st = lekka(s); for (const r of d) { DROGA.set(klucz(st), r); grajP(st, r); } return d[0]; }
const moc = r => r === 'pas' || r.t === 's' ? '' : { 13: 'K', 1: 'A', 12: 'Q', 11: 'J' }[R(r.a)] || '';
const G = {
  id: 'pary', nazwa: 'Pary do tańca', krotko: 'Pasjans otwarty we dwoje, na zmianę i w ciszy: zdejmujcie pary tej samej rangi, każde ze swojej strony (w stronę Mahjong pasjansa)', plik: 'spec-coop-klimat/coop-klimat-muminki-pary.txt', talia: 'fiolet', v: 1,
  wersja: 'Ty i bot na zmianę (ty zaczynasz). Bot szuka rozwiązania do końca, jakbyście oboje grali najlepiej, i gra w ciszy; zdania „tę kolejkę zostawiam” nie ma. Podpowiedź korzysta z tego samego.',
  opcje: [{ id: 'poziom', nazwa: 'Poziom', lista: Object.entries(POZ) }],
  mecz: () => ({ n: 2 }), jawna: true,
  rozdaj(m, l) { const t = tasuj(talia(1, 13), l); return { n: 2, C: SCH[m.o.poziom], k: Array.from({ length: N }, (_, i) => t.slice(i * 4, i * 4 + 4)), h: Array(N).fill(4), sch: [[], []], zdj: [], tura: 0, sala: 0, mi: 0, pasy: 0, pauza: 0, koniec: false, wygrana: false, ost: null }; },
  ruchy: ruchyP, graj: grajP,
  wynik(s) { const z = zostalo(s); return { punkty: [-z, -z], opis: s.wygrana ? '<strong>Wszyscy tańczą</strong>: sala i schowki puste' : `<strong>Koniec</strong>: bez pary ${kart(z)}` }; },
  zamknij: (m, s) => { m.ok = s.wygrana; m.zostalo = zostalo(s); }, koniecMeczu: m => m.nr ? { wygrana: !!m.ok, tekst: m.ok ? 'Wygrana: wszyscy mają parę' : `Bez pary: ${kart(m.zostalo)}` } : null,
  losuj: s => kopia(s), rada: s => rozwiaz(s), ocena: s => { const x = s.wygrana ? 70 : s.zdj.length; return [x, x]; },
  // rozsądny gracz z symulatora: patrzy ruch naprzód (ile par ma potem druga osoba i ile kart jest wolnych)
  szybki(s, L, l) { let b = L[0], bv = -1e9; for (const r of L) { const d = lekka(s); grajP(d, r); const v = ruchyP(d).filter(x => x !== 'pas' && x.t !== 's').length * 2 + d.h.filter((_, c) => wolna(d.h, c)).length - (d.sch[0].length + d.sch[1].length) * 3 + (r.t === 's' ? -6 : r.t === 'c' ? 4 : 0) + l(); if (v > bv) { bv = v; b = r; } } return b; },
  tokeny: (s, r) => r.t === 's' ? ['k' + r.a, 'schowek'] : ['k' + r.a, 'k' + r.b],
  etykieta: (s, r) => r === 'pas' ? 'Pas (nie mam ruchu)' : r.t === 's' ? `${karta(r.a)} do schowka` : `para ${karta(r.a)} ${karta(r.b)}${r.t === 'c' ? ' (ze schowka)' : ''}`,
  opis(s, r) { if (r === 'pas') return 'pas, nie ma ruchu'; if (r.t === 's') return `chowa ${karta(r.a)} do schowka`; const bot = s.tura === 1, zle = [r.a, ...(r.t === 'p' ? [r.b] : [])].find(k => !wolna(s.h, gdzie(s, k)));
    return `para ${karta(r.a)} ${karta(r.b)}${r.t === 'c' ? ' ze schowka' : ''}${zle !== undefined ? ` (z Małą Mi, ${karta(zle)} nie było wolne)` : ''}${{ K: ', gra jeszcze raz', A: ', gra jeszcze raz', Q: `, ${bot ? 'twój' : 'jego'} następny ruch może być z całej sali`, J: ', w następnej parze jedna karta może być niewolna' }[moc(r)] || ''}`; },
  potwierdz: (s, r) => r.t === 's' ? 'Do schowka' : 'Zdejmij parę',
  tytul: m => POZ[m.o.poziom].replace(/ \(.*/, ''), bezPunktow: true, jednostka: 'zdjęte karty', testM: 100, etap: () => 'gra',
  widok(s, ja, U) {
    const L = U.gram ? ruchyP(s) : [], graj = new Set(L.flatMap(r => r === 'pas' ? [] : r.t === 's' ? [r.a] : [r.a, r.b])), odk = k => `<span class="karta odk">${karta(k)}</span>`, czyja = ['ty', 'bot', 'wsp.'];
    // od góry (na szerokim ekranie od lewej): strona bota, wspólna, twoja; sąsiedzi leżą obok siebie
    const kol = Array.from({ length: N }, (_, i) => N - 1 - i).map(c => `<div class="mjk"><small class="opis" style="min-width:2.4em;align-self:center;text-align:center">${czyja[wlasc(c)]}</small>${s.k[c].slice(0, s.h[c]).map((k, j) => j === s.h[c] - 1 && (wolna(s.h, c) || graj.has(k)) ? U.kz(k) : odk(k)).join('') || '<span class="karta pusta">·</span>'}</div>`).join('');
    const opisS = p => `${U.zk('sch')} schowek ${s.sch[p].length}/${s.C}`, moce = [...(s.sala ? [`${U.zk('mg')} <b>Panna Migotka:</b> ${s.tura === ja ? 'twój' : 'jego'} ruch może być z całej sali`] : []), ...(s.mi ? [U.zk('mi') + ' <b>Mała Mi:</b> w następnej parze jedna karta może być niewolna'] : [])];
    return { info: [`${U.zk('sala')} zostało <b>${zostalo(s)}</b>`, ...(s.pasy ? [`pas <b>${s.pasy}</b> (dwa z rzędu kończą)`] : [])],
      gracze: { 1: { nazwa: 'Bot', rola: s.C ? opisS(1) : '', karty: s.sch[1].length ? `<div class="karty">${s.sch[1].map(odk).join('')}</div>` : '' }, 0: { rola: s.C ? opisS(0) : 'bez schowka' } },
      srodek: `<div class="mj">${kol}</div>${s.koniec ? '' : moce.map(x => `<div class="opis">${x}</div>`).join('')}`,
      reka: s.C ? `<div class="karty">${s.sch[0].map(k => graj.has(k) ? U.kz(k) : odk(k)).join('')}${L.some(r => r.t === 's') ? U.cel('schowek', 'do schowka', 'kosz') : ''}</div>` : '',
      pytanie: s.koniec ? '' : L.includes('pas') ? 'Nie masz ruchu: pas.' : `Zdejmij parę tej samej rangi${s.sala ? ' (tym razem z całej sali)' : ', co najmniej jedna karta z twojej strony, ze wspólnej kolejki albo ze schowka'}${s.mi ? '; jedna może być niewolna' : ''}.${L.some(r => r.t === 's') ? ' Albo schowaj wolną kartę.' : ''}` }; },
  wyjasnij: s => ['Trzynaście kolejek: sześć bota, wspólna, sześć twoich. Na wąskim ekranie każda kolejka to wiersz, a jej wierzch jest z prawej; na szerokim kolumna z wierzchem na dole.',
    '<b>Wolna</b> karta: wierzch kolejki skrajnej albo takiej, której choć jedna sąsiednia ma tyle samo kart lub mniej. Pusta kolejka ma 0.', 'Ruch: zdejmij dwie wolne karty tej samej rangi (kolor obojętny). Jedna z nich musi być z twojej strony, ze wspólnej kolejki albo z twojego schowka.',
    ...(s && s.C ? ['Schowek: zamiast pary odkładasz wolną kartę ze swojej strony (dotknij karty, potem „do schowka”). Zejdzie stamtąd tylko w parze z kartą z kolejki. Ze schowka bota nie korzystasz.'] : []),
    'Muminek (K) i Muminek z Migotką (A): po takiej parze grasz jeszcze raz. Panna Migotka (D): następny ruch drugiej osoby może być z całej sali. Mała Mi (W): w następnej parze, kogokolwiek, jedna karta może być wierzchem niewolnym.', 'Pas tylko bez ruchu. Dwa pasy po kolei kończą grę. Wygrana: sala i schowki puste.'],
  karty: s => [...s.k.flatMap((x, c) => x.slice(0, s.h[c])), ...s.sch.flat(), ...s.zdj], zbior: talia(1, 13),
};
export default G;
