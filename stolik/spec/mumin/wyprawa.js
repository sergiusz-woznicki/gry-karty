// Wyprawa do obserwatorium (Muminki, talia z roślinami): Scoundrel koop we dwoje, kampania sześciu etapów. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-wyprawa.txt,
// sim/wyprawa.js (silnik i mocny gracz stamtąd; wzór ekranu: gry/scoundrel.js). Wszystko odkryte poza talią; decyduje ten, czyja kolej. Ty = Ryjek (0), bot = Włóczykij (1).
import { S, R, K, karta, karty, kart, usun } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const ZAGR = k => (S(k) === 0 || S(k) === 3) && R(k) <= 10, SPOS = k => S(k) === 1, KONF = k => S(k) === 2, PRZY = k => S(k) === 3 && R(k) >= 11;
const KTO = ['Ryjek', 'Włóczykij'], KOMU = ['Ryjkowi', 'Włóczykijowi'], PRZ = { 11: 'Tatuś', 12: 'Panna Migotka', 13: 'Muminek', 14: 'Mała Mi' };
const PIK = K(3, 0), TATUS = PIK + 11, MIGOTKA = PIK + 12, MUMINEK = PIK + 13, MI = PIK + 14;
const ETAPY = [
  { L: 5, nazwa: 'Tratwa', tekst: 'Wszystko w Dolinie zrobiło się szare, a na niebie pojawiła się gwiazda z ogonem. Muminek i Ryjek zbudowali tratwę, żeby popłynąć do obserwatorium w Samotnych Górach i zapytać profesorów, co to jest. Mamusia spakowała im kanapki i słoik konfitur.' },
  { L: 4, nazwa: 'Włóczykij', tekst: 'Nad rzeką stał namiot, a przed nim siedział ktoś w zielonym kapeluszu i grał na harmonijce. Włóczykij nie pytał, dokąd idą. Zwinął namiot i poszedł z nimi. Opowiadał o kometach tak spokojnie, że Ryjek bał się dwa razy bardziej.' },
  { L: 2, cap: 4, nazwa: 'Samotne Góry', tekst: 'Góry były wysokie i puste. Nad przepaścią krążył orzeł, a Ryjek znalazł w szczelinie fioletowy kamień i nie chciał go zostawić. Siły się kończyły, ale w plecaku było jeszcze miejsce.' },
  { L: 3, nazwa: 'Panna Migotka', tekst: 'W dolinie po drugiej stronie gór trujący krzak oplótł dziewczynkę z grzywką. Muminek odciął gałęzie scyzorykiem i uratował ją. To była Panna Migotka; podarowała mu swoją złotą bransoletkę, a jej brat narzekał na wszystko.' },
  { L: 4, bez: 1, nazwa: 'Morze bez wody', tekst: 'Kometa była coraz bliżej i coraz goręcej. Morze wyschło. Przeszli po dnie na szczudłach, między wrakami i ośmiornicą, która została w kałuży. Przyjaciele zostali w tyle.' },
  { L: 2, nazwa: 'Kometa', tekst: 'Obserwatorium było puste, a profesor powiedział tylko: w piątek, o 8.42 wieczorem. Wracali biegiem przez całą Dolinę. Mamusia czekała w jaskini z kocami. Kiedy kometa przeleciała, ogień zgasł, a jej ogon tylko musnął ziemię.' },
];
const TYTULY = { 3: 'doszliście do gór', 4: 'obserwatorium widać', 5: 'wiecie, kiedy uderzy', 6: 'zdążyliście do domu' };
const taliaEtapu = e => { const t = []; for (const c of [0, 3]) for (let v = 2; v <= 10; v++) t.push(K(c, v)); for (let v = 2; v <= 10; v++) t.push(K(1, v), K(2, v)); if (!ETAPY[e - 1].bez) t.push(TATUS, MIGOTKA, MUMINEK, MI); return t; };
const ma = (P, k) => P.pr.includes(k), sila = P => P.sp ? R(P.sp) : 0, mozeSp = (P, k) => P.sp && (!P.last || R(k) <= P.last);
const kart3 = s => s.ile - s.wziete;

// --- przebieg (bez napisów: tego samego używa bot w swoich próbach) ---
function zaloz(s, P, k) { if (P.sp) s.odrz.push(P.sp, ...P.naSp); P.sp = k; P.last = 0; P.naSp = []; }
function sil(s, q, v) { s.P[q].z = Math.min(s.cap, s.P[q].z + v); }
function przyjaciel(s, P, k) { usun(P.pr, k); s.odrz.push(k); }
function dobierz(s) { while (s.miejsce.length < 4 && s.talia.length) { s.miejsce.push(s.talia.shift()); s.dol = Math.min(s.dol, s.talia.length); } s.ile = s.talia.length ? 3 : s.miejsce.length; }
function koniecMiejsca(s, pominiete) { s.pom = pominiete; s.pot = false; s.pu = false; s.wziete = 0; s.tura = 1 - s.tura; dobierz(s); s.pauza++; if (!s.miejsce.length) { s.koniec = true; s.wygrana = true; } }
const skonczone = s => s.wziete >= s.ile || !s.miejsce.length;
function zastosuj(s, r, sym) {
  const p = s.tura, me = s.P[p];
  if (r === 'omin' || r === 'skrot') { if (r === 'skrot') s.wl = false; s.talia.push(...s.miejsce); s.dol += s.miejsce.length; s.miejsce = []; koniecMiejsca(s, true); return; }
  if (r === 'tatus') { przyjaciel(s, me, TATUS); me.last = 0; return; }
  if (typeof r === 'string') { const b = s.plecak; s.plecak = 0; s.pu = true; // z plecaka: zp (sposób), zp0 / zp1 (konfitura komu), zpm (konfitura z Panną Migotką)
    if (SPOS(b)) zaloz(s, me, b); else { if (r === 'zpm') { przyjaciel(s, me, MIGOTKA); sil(s, 0, R(b)); sil(s, 1, R(b)); } else sil(s, +r[2], R(b)); s.pot = true; s.odrz.push(b); }
    return; }
  const k = r.k, v = R(k); usun(s.miejsce, k); s.wziete++;
  if (r.a === 'p') s.plecak = k;
  else if (r.a === 'u') { if (SPOS(k)) zaloz(s, me, k); else if (PRZY(k)) me.pr.push(k); else { sil(s, r.q, v); s.pot = true; s.odrz.push(k); } }
  else if (r.a === 'x') s.odrz.push(k);
  else if (r.a === 'm') { przyjaciel(s, me, MIGOTKA); sil(s, 0, v); sil(s, 1, v); s.pot = true; s.odrz.push(k); }
  else if (r.a === 'r') { me.z -= v; s.odrz.push(k); }
  else if (r.a === 'b') { me.z -= Math.max(0, v - sila(me)); me.last = v; me.naSp.push(k); }
  else if (r.a === 'K') { przyjaciel(s, me, MUMINEK); s.odrz.push(k); }
  else if (r.a === 'A') { przyjaciel(s, me, MI); me.z -= Math.floor(v / 2); s.odrz.push(k); }
  if (s.P.some(P => P.z <= 0)) { s.koniec = true; s.wygrana = false; return; }
  if (!sym && skonczone(s)) koniecMiejsca(s, false);
}
function ruchy(s, bezPomin) {
  if (s.koniec) return []; const p = s.tura, me = s.P[p], L = [];
  if (!bezPomin && !s.wziete && !s.pu && s.talia.length) { if (!s.pom) L.push('omin'); else if (s.wl) L.push('skrot'); }
  if (!bezPomin && me.sp && me.last && ma(me, TATUS)) L.push('tatus');
  if (s.plecak && !s.pu) { if (SPOS(s.plecak)) L.push('zp'); else if (!s.pot) { L.push('zp0', 'zp1'); if (ma(me, MIGOTKA)) L.push('zpm'); } }
  for (const k of s.miejsce) {
    if (SPOS(k)) { L.push({ k, a: 'u' }); if (!s.plecak) L.push({ k, a: 'p' }); }
    else if (KONF(k)) { if (s.pot) L.push({ k, a: 'x' }); else { L.push({ k, a: 'u', q: 0 }, { k, a: 'u', q: 1 }); if (ma(me, MIGOTKA)) L.push({ k, a: 'm' }); } if (!s.plecak) L.push({ k, a: 'p' }); }
    else if (PRZY(k)) L.push({ k, a: 'u' });
    else { L.push({ k, a: 'r' }); if (mozeSp(me, k)) L.push({ k, a: 'b' }); if (ma(me, MUMINEK)) L.push({ k, a: 'K' }); if (ma(me, MI)) L.push({ k, a: 'A' }); }
  }
  return L;
}

// --- bot: jak „mocny” z sim/wyprawa.js. Wszystkie zakończenia miejsca (i ominięcie), najlepsze wg oceny sprawdzone próbami chciwego gracza do końca etapu ---
const lekka = s => ({ ...s, P: s.P.map(P => ({ ...P, pr: P.pr.slice(), naSp: [] })), talia: s.talia.slice(), miejsce: s.miejsce.slice(), odrz: [], zd: [] });
function ev(s) { if (s.koniec && !s.wygrana) return -1000; let v = 0; for (const P of s.P) { const eff = P.sp ? Math.min(R(P.sp), P.last || 11) : 0; v += Math.min(P.z, 8) * 2 + P.z + .8 * eff + P.pr.length * 3; } if (s.plecak) v += R(s.plecak) * .6; return v; }
const prMaska = P => { let m = 0; for (const k of P.pr) m |= 1 << (R(k) - 11); return m; }, klStanu = s => { const m = s.miejsce.slice().sort((a, b) => a - b), c = [];
  for (const P of s.P) c.push(P.z + 40, P.sp, P.last + 40, prMaska(P) + 40); c.push(s.plecak, s.pot * 4 + s.pu * 2 + 40, s.wziete + 40, ...m); return String.fromCharCode(...c); }; // krótki klucz: szybciej w Set i Map
// liście: stany po rozpatrzeniu miejsca (przed dołożeniem kart z talii), z pierwszym ruchem drogi; Tatuś jako część obrony sposobem
function konce(s0) {
  const out = new Map(), byl = new Set();
  const rec = (st, pierwszy) => { const kl = klStanu(st); if (byl.has(kl)) return; byl.add(kl);
    if (st.koniec || skonczone(st)) { if (!out.has(kl)) out.set(kl, [st, pierwszy]); return; }
    for (const r of ruchy(st, true)) { const t = lekka(st); zastosuj(t, r, true); rec(t, pierwszy ?? r); }
    const me = st.P[st.tura]; if (me.sp && me.last && ma(me, TATUS)) for (const k of st.miejsce) if (ZAGR(k) && R(k) > me.last) { const t = lekka(st); zastosuj(t, 'tatus', true); zastosuj(t, { k, a: 'b' }, true); rec(t, pierwszy ?? 'tatus'); } };
  rec(lekka(s0), null); return [...out.values()];
}
const pominiecia = s => ruchy(s).filter(r => r === 'omin' || r === 'skrot');
const dokoncz = (e, l) => { const t = lekka(e); if (!t.koniec) { const n = t.talia.length - Math.min(t.dol, t.talia.length); t.talia = [...tasuj(t.talia.slice(0, n), l), ...t.talia.slice(n)]; koniecMiejsca(t, false); } return t; };
function chciwy(s) { // jedno miejsce gracza chciwego: najlepszy liść; ominięcie przy dużych zagrożeniach
  const E = konce(s); let b = E[0], bv = -1e9; for (const e of E) { const v = ev(e[0]); if (v > bv) { bv = v; b = e; } }
  const pm = pominiecia(s); if (pm.length && !s.wziete && s.miejsce.filter(ZAGR).reduce((a, k) => a + R(k), 0) >= 14 && bv < ev(s) - 8) return [null, pm[0]]; return b; }
function doKonca(s, l) { for (let i = 0; i < 80; i++) { if (s.koniec) return s.wygrana ? 41 + Math.min(...s.P.map(P => P.z)) : -(s.talia.length + s.miejsce.length);
  const [e, r] = chciwy(s); if (!e) { s = lekka(s); zastosuj(s, r); } else s = dokoncz(e, l); } return -50; }
export function rada(s, l, M = 6, Kk = 6) {
  if (s.koniec) return null; const L = ruchy(s); if (L.length === 1) return L[0];
  { const n = s.talia.length - Math.min(s.dol, s.talia.length); s = lekka(s); s.talia = [...s.talia.slice(0, n).sort((a, b) => a - b), ...s.talia.slice(n)]; } // nieznana część talii po kolei: próby nie zależą od prawdziwej kolejności
  const kand = konce(s).sort((a, b) => ev(b[0]) - ev(a[0])).slice(0, Kk); for (const r of pominiecia(s)) kand.push([s, r, true]);
  if (kand.length === 1) return kand[0][1];
  let best = kand[0][1], bv = -1e9;
  for (const [e, r, pomin] of kand) { let sum = 0; for (let m = 0; m < M; m++) { let t; // ominięcie: najpierw tasowanie nieznanej części talii, dopiero potem nowe miejsce (bot nie zna kolejności talii)
      if (pomin) { t = lekka(e); const n = t.talia.length - Math.min(t.dol, t.talia.length); t.talia = [...tasuj(t.talia.slice(0, n), l), ...t.talia.slice(n)]; zastosuj(t, r); } else t = dokoncz(e, l);
      sum += doKonca(t, l); } if (sum > bv) { bv = sum; best = r; } }
  return best;
}
const ziarnoStanu = s => { let h = s.talia.length * 131 + s.wziete * 7 + s.pauza * 977; for (const P of s.P) h = h * 31 + P.z * 17 + (P.sp || 0); for (const k of s.miejsce) h = (h * 31 + k) >>> 0; return h >>> 0; };

// --- napisy ---
const nazwaK = k => PRZY(k) ? `${PRZ[R(k)]} ${karta(k)}` : karta(k);
function opisRuchu(s, r) {
  const p = s.tura, me = s.P[p], ile = (q, v) => { const d = Math.min(s.cap, s.P[q].z + v) - s.P[q].z; return d === v ? `+${v} ${KOMU[q]}` : `${KOMU[q]} +${d} (więcej nie można)`; }, obu = v => `${ile(0, v)}, ${ile(1, v)}`;
  if (r === 'omin') return 'omija miejsce: cztery karty pod spód talii'; if (r === 'skrot') return 'Włóczykij zna skrót: omija miejsce drugi raz z rzędu';
  if (r === 'tatus') return `Tatuś zna lepszy sposób: ${karta(me.sp)} znów weźmie każde zagrożenie`;
  if (typeof r === 'string') { const b = s.plecak; return SPOS(b) ? `wyjmuje z plecaka sposób ${karta(b)}` : r === 'zpm' ? `wyjmuje z plecaka konfiturę ${karta(b)}, Panna Migotka dla obojga: ${obu(R(b))}` : `wyjmuje z plecaka konfiturę ${karta(b)}: ${ile(+r[2], R(b))}`; }
  const k = r.k, v = R(k);
  if (r.a === 'p') return `chowa ${karta(k)} do plecaka`; if (r.a === 'x') return `konfitura ${karta(k)} przepada (jedna już zadziałała)`;
  if (r.a === 'u') return SPOS(k) ? `bierze sposób ${karta(k)}${me.sp ? `, stary ${karta(me.sp)} odpada` : ''}` : PRZY(k) ? `bierze przyjaciela: ${nazwaK(k)}` : `konfitura ${karta(k)}: ${ile(r.q, v)}`;
  if (r.a === 'm') return `konfitura ${karta(k)} z Panną Migotką dla obojga: ${obu(v)}`;
  if (r.a === 'r') return `zagrożenie ${karta(k)} gołymi rękami: −${v}`;
  if (r.a === 'b') { const d = Math.max(0, v - sila(me)); return `zagrożenie ${karta(k)} sposobem ${karta(me.sp)}: ${d ? '−' + d : 'bez strat'}`; }
  if (r.a === 'K') return `zagrożenie ${karta(k)}: Muminek staje przed nim, bez strat`;
  return `zagrożenie ${karta(k)}: Mała Mi gryzie, −${Math.floor(v / 2)}`;
}
const CEL = { bierz: 'Weź sposób', plecak: 'Do plecaka', dla0: 'Dla Ryjka', dla1: 'Dla Włóczykija', m: 'Migotka: dla obojga', x: 'Przepada', r: 'Gołymi rękami', b: 'Sposobem', K: 'Muminek', A: 'Mała Mi' };
const cel = r => r.a === 'u' ? (SPOS(r.k) ? 'bierz' : 'dla' + r.q) : r.a === 'p' ? 'plecak' : r.a;

const G = {
  id: 'wyprawa', nazwa: 'Wyprawa do obserwatorium', krotko: 'Koop we dwoje: miejsca po cztery karty na zmianę, czwarta karta zostaje dla drugiej osoby; kampania sześciu etapów (w stronę Scoundrela)', plik: 'spec-coop-klimat/coop-klimat-muminki-wyprawa.txt', talia: 'rosliny',
  wersja: 'Ty jesteś Ryjkiem, bot Włóczykijem (solo: grasz za oboje). Decyduje ten, czyja kolej, także o plecaku i o skrócie Włóczykija. Przegrany etap powtarzacie raz, potem idziecie dalej. Konfitury z plecaka nie da się wyjąć, gdy w tym miejscu już jedna zadziałała (i tak by przepadła). Tatusia wolno użyć w dowolnej chwili swojej kolejki.',
  opcje: [{ id: 'gracze', nazwa: 'Gracze', lista: [['2', 'we dwoje: ty Ryjek, bot Włóczykij'], ['solo', 'solo: grasz za oboje']] }, { id: 'start', nazwa: 'Kampania', lista: [['1', 'od etapu 1'], ...[2, 3, 4, 5, 6].map(e => [String(e), `od etapu ${e}. ${ETAPY[e - 1].nazwa}`])] }],
  mecz: o => ({ n: 2, etap: +o.start, proba: 0, od: +o.start, etapy: [] }),
  nazwy: m => m.o?.gracze === 'solo' ? ['Ryjek', 'Włóczykij'] : ['Ty (Ryjek)', 'Włóczykij'],
  steruje: (s, p) => s.solo ? 0 : p,
  rozdaj(m, l) {
    const E = ETAPY[m.etap - 1], s = { n: 2, solo: m.o?.gracze === 'solo', etap: m.etap, proba: m.proba, L: E.L, cap: E.cap || E.L, talia: tasuj(taliaEtapu(m.etap), l), dol: 0, miejsce: [], odrz: [], plecak: 0,
      P: [0, 1].map(() => ({ z: E.L, sp: 0, last: 0, naSp: [], pr: [] })), ile: 3, wziete: 0, pot: false, pu: false, pom: false, wl: true, tura: 0, pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
    dobierz(s); return s;
  },
  ruchy: s => ruchy(s),
  graj(s, r) {
    s.zd = []; s.ruch++; const kto = s.tura, przed = s.pauza; zastosuj(s, r, false);
    if (s.koniec) s.zd.push(s.wygrana ? `<b>Etap ${s.etap} wygrany</b>: talia przejdziona` : `<b>Etap ${s.etap} przegrany</b>: ${KTO[s.P.findIndex(P => P.z <= 0)]} nie ma już sił`);
    else if (s.pauza !== przed && r !== 'omin' && r !== 'skrot') s.zd.push(`${KTO[kto]} przeszedł miejsce, teraz kolej: ${KTO[s.tura]}`);
  },
  zdarzenia: s => s.zd.slice(),
  opis: (s, r) => opisRuchu(s, r), etykieta(s, r) {
    if (r === 'omin') return 'Omiń miejsce'; if (r === 'skrot') return 'Skrót Włóczykija: omiń'; if (r === 'tatus') return `Tatuś: ${karta(s.P[s.tura].sp)} od nowa`;
    if (r === 'zp') return `Z plecaka: sposób ${karta(s.plecak)}`; if (r === 'zp0' || r === 'zp1') return `Z plecaka: konfitura ${karta(s.plecak)} ${KOMU[+r[2]]}`; if (r === 'zpm') return `Z plecaka: konfitura ${karta(s.plecak)} dla obojga (Migotka)`;
    return `${karta(r.k)}: ${CEL[cel(r)] && !PRZY(r.k) ? CEL[cel(r)].toLowerCase() : 'weź'}`; },
  tokeny(s, r) { const n = ruchy(s).filter(x => typeof x === 'object' && x.k === r.k).length; return n === 1 ? ['k' + r.k] : ['k' + r.k, cel(r)]; },
  jawny: () => true,
  wynik(s) { const ok = !!s.wygrana; return { punkty: [ok ? 1 : 0, ok ? 1 : 0], ok, opis: `<strong>Etap ${s.etap}. ${ETAPY[s.etap - 1].nazwa}: ${ok ? 'wygrany' : 'przegrany'}</strong><br>${ok ? `siły: Ryjek ${s.P[0].z}, Włóczykij ${s.P[1].z}` : `w talii zostało ${kart(s.talia.length + s.miejsce.length)}`}${!ok && !s.proba && s.etap <= 6 ? '<br>Ten etap powtarzacie raz.' : ''}` }; },
  zamknij(m, s, w) { if (w.ok || m.proba) { m.etapy.push([m.etap, w.ok]); m.etap++; m.proba = 0; } else m.proba = 1; m.punkty = [0, 1].map(() => m.etapy.filter(x => x[1]).length); },
  koniecMeczu(m) { if (m.etap <= 6) return null; const n = m.etapy.filter(x => x[1]).length, ost = m.etapy.at(-1)[1];
    return { wygrana: ost, tekst: `Wygranych etapów: ${n} z ${m.etapy.length}${m.od === 1 && TYTULY[n] ? ` (${TYTULY[n]})` : ''}. ${ost ? 'Rano wszyscy wyszli z jaskini, a Dolina była na swoim miejscu.' : 'Zdążyliście do jaskini, ale nie wszyscy. Spróbujcie od etapu, który się nie udał.'}` }; },
  punktyNazwa: (m, i) => i ? '' : `wygrane etapy <b>${m.etapy.filter(x => x[1]).length}</b>`,
  zapisHTML: m => `<p>Etapy: ${m.etapy.map(([e, ok]) => `${e}${ok ? '✓' : '✗'}`).join(' ') || 'jeszcze żaden'}${m.etap <= 6 ? `; teraz etap ${m.etap}${m.proba ? ' (powtórka)' : ''}` : ''}</p>`,
  tytul: m => m.etap <= 6 ? `Etap ${m.etap}. ${ETAPY[m.etap - 1].nazwa}${m.proba ? ' (powtórka)' : ''}` : 'Koniec kampanii', bezPunktow: false, jednostka: 'etap', testM: 12,
  losuj(s, kto, l) { const d = kopia(s), n = d.talia.length - Math.min(d.dol, d.talia.length); d.talia = [...tasuj(d.talia.slice(0, n), l), ...d.talia.slice(n)]; return d; },
  ocena: s => { const v = s.koniec ? (s.wygrana ? 100 + Math.min(...s.P.map(P => P.z)) : -(s.talia.length + s.miejsce.length)) : ev(s); return [v, v]; },
  rada: (s, l) => rada(s, ziarno(ziarnoStanu(s))),
  szybki(s, L, l) { const [e, r] = chciwy(s); return r ?? L[0]; },
  etap: s => s.wziete ? 'miejsce' : 'nowe miejsce',
  widok(s, ja, U) {
    const p = s.tura, me = s.P[p], L = U.gram ? ruchy(s) : [], cele = [...new Set(L.filter(r => typeof r === 'object').map(cel))], E = ETAPY[s.etap - 1];
    const panel = q => { const P = s.P[q]; return `${U.zk('sily')} siły <b>${Math.max(0, P.z)}</b> z ${s.L}${s.cap > s.L ? ` (${U.zk('konf')} konfitury do ${s.cap})` : ''} · ${U.zk('sp')} sposób ${P.sp ? `${karta(P.sp)}${P.last ? ` (następne zagrożenie najwyżej ${P.last})` : ''}` : 'brak'}${P.naSp.length ? ` · na sposobie: ${karty(P.naSp)}` : ''} · przyjaciele: ${P.pr.length ? P.pr.map(nazwaK).join(', ') : 'nikt'}`; };
    const g = { 1: { nazwa: U.zk('wl') + (s.solo ? ' Włóczykij' : ' Włóczykij (bot)'), info: panel(1) } };
    const ja0 = `<div class="opis">${U.zk('ry')} <b>Ryjek</b>: ${panel(0)}</div>`;
    const pyt = s.koniec ? '' : !U.gram ? `${KTO[p]} przechodzi miejsce.` : `${s.solo ? `<b>${KTO[p]}</b>: ` : ''}rozpatrz ${s.ile === 3 ? 'trzy z czterech kart' : 'wszystkie karty'} (zostało ${kart3(s)}). Dotknij karty${cele.length ? ', a gdy trzeba, sposobu użycia' : ''}.`;
    return { info: [`${U.zk('etap')} etap <b>${s.etap}</b> z 6${s.proba ? ' (powtórka)' : ''}`, `talia ${s.talia.length}`, `${U.zk('plec')} plecak: ${s.plecak ? karta(s.plecak) : 'pusty'}`, `skrót Włóczykija: ${s.wl ? 'jest' : 'zużyty'}`, ...(s.pot ? ['konfitura w tym miejscu już zadziałała'] : [])], gracze: g,
      srodek: `${s.ruch === 0 ? `<div class="opis"><i>${E.tekst}</i></div>` : ''}<div class="opis">miejsce${s.koniec ? '' : ` (${U.zk(p ? 'wl' : 'ry')} ${KTO[p]})`}</div><div class="karty">${s.miejsce.map(k => U.kz(k)).join('') || '·'}</div>`,
      reka: `${ja0}<div class="karty">${cele.map(t => U.cel(t, CEL[t], 'kosz')).join('')}</div>`, pytanie: pyt };
  },
  wyjasnij: s => [
    `Talia: zagrożenia ♣ ♠ 2-10, sposoby ♦ 2-10, konfitury ♥ 2-10, przyjaciele: W♠ Tatuś, D♠ Panna Migotka, K♠ Muminek, A♠ Mała Mi${s && ETAPY[s.etap - 1].bez ? ' (w tym etapie bez nich)' : ''}. Rośliny na kartach nic nie znaczą.`,
    'Miejsce: cztery odkryte karty. Rozpatrujesz trzy, czwarta zostaje dla drugiej osoby (talia pusta: wszystkie). Albo ominiesz miejsce: karty pod spód talii; nie dwa razy z rzędu (Włóczykij raz w etapie zna skrót).',
    'Sposób: bierzesz go, twój stary odpada. Zagrożenie gołymi rękami: tracisz całą wartość. Sposobem: tracisz różnicę, a następne weźmiesz tym sposobem tylko równe albo niższe od ostatniego.',
    'Konfitura: +wartość tobie albo drugiej osobie, nie ponad początkowe siły; działa jedna na miejsce, druga przepada. Plecak (wspólny): sposób albo konfiturę schowasz zamiast użyć (to jedna z trzech kart); wyjąć może każde, raz na miejsce, poza trzema kartami.',
    'Przyjaciel: bierzesz go przed siebie (jedna z trzech kart), moc raz, kiedy chcesz. Muminek: jedno zagrożenie bez strat. Panna Migotka: jedna konfitura dla obojga. Tatuś: twój sposób zapomina ostatnie zagrożenie. Mała Mi: zagrożenie gołymi rękami, tracisz połowę (w dół).',
    'Czyjekolwiek siły spadną do zera: etap przegrany. Talia przejdziona: wygrany. Przegrany etap powtarzacie raz, potem dalej. Kampania: 3 wygrane etapy doszliście do gór, 4 obserwatorium widać, 5 wiecie, kiedy uderzy, 6 zdążyliście do domu.'],
  karty: s => [...s.talia, ...s.miejsce, ...s.odrz, ...(s.plecak ? [s.plecak] : []), ...s.P.flatMap(P => [...(P.sp ? [P.sp] : []), ...P.naSp, ...P.pr])], zbior: s => s ? taliaEtapu(s.etap) : true,
};
export default G;
