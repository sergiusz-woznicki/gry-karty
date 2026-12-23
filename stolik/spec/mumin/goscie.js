// Zimowi goście (Muminki, obie talie): Area 52 koop we dwoje, każde ze swoją spiżarnią (czarne karty swojej talii; ty fioletowa, bot roślinna + DRUGA), goście = czerwone 2-10 obu talii.
// Zasady: gry/spec-coop-klimat/coop-klimat-muminki-goscie.txt, sim/goscie.js (bot = gracz „na oko” stamtąd: tabela w zasadach jest dla niego). Wszystko odkryte; decyduje ten, czyja tura.
import { S, R, K, karta, karty, kart, usun, talia, DRUGA } from '../../wspolne/karty.js'; import { tasuj, los } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const czer = k => S(k) === 1 || S(k) === 2, KTO = ['Ty', 'Bot'];
const NOCE = [
  { T: 4, nazwa: 'Przebudzenie', tekst: 'W styczniu Muminek obudził się i nie mógł zasnąć. Cała rodzina spała. Za oknem wszystko było białe i obce. Zszedł do piwnicy: słoiki z konfiturami stały w równych rzędach. Rzędy po 4.' },
  { J: 'hwr', nazwa: 'Tu-tiki', tekst: 'W kabinie kąpielowej na plaży mieszkała Tu-tiki w czerwono-białym swetrze. Mówiła, że zima to nie jest coś złego, tylko coś innego. Wieczorem przyszła z nią burza i ktoś grał na harmonijce.' },
  { J: 'w', nazwa: 'Lodowa Pani', tekst: 'Przez Dolinę przeszła Lodowa Pani. Kto spojrzał jej w oczy, zamarzał. Mała Mi zjechała po lodzie na tacy Mamusi i powiedziała, że nic jej nie zatrzyma.' },
  { nazwa: 'Spiżarnia', tekst: 'Głodni przyszli z całego lasu: mali, duzi, bez imion. Muminek otworzył piwnicę i dawał każdemu, ile chciał. Niektórzy zostali, żeby pomóc odgarniać śnieg. Bez przyjaciół.' },
  { G: 4, J: 'hwr', nazwa: 'Zamieć', tekst: 'Przyszła wielka zamieć, a goście przychodzili po czterech. Dom zasypało aż po dach, Tu-tiki rozpaliła ognisko na lodzie, a Mała Mi tańczyła wokół niego.' },
];
const TYTULY = { 2: 'dom jest ciepły', 3: 'goście wracają z podziękowaniem', 4: 'Lodowa Pani odeszła', 5: 'słońce wraca' };
const PRZ = { h: 'Hatifnatowie', w: 'Włóczykij', r: 'Ryjek' };
const SPIZ = [talia(1, 13, [0, 3]), talia(1, 13, [0, 3]).map(k => k + DRUGA)], GOSCIE = [...talia(2, 10, [1, 2]), ...talia(2, 10, [1, 2]).map(k => k + DRUGA)];
const figura = k => czer(k) ? '' : R(k) === 13 ? 'Muminek' : R(k) === 12 ? 'Panna Migotka' : R(k) === 11 ? (k >= DRUGA ? 'Tatuś' : 'Mała Mi') : '';
const naz = k => figura(k) ? `${karta(k)} (${figura(k)})` : karta(k);
const MI = k => !czer(k) && R(k) === 11 && k < DRUGA, wolnaMi = (s, k) => MI(k) && !s.mi && s.goscie.length > 0; // pusta talia gości: Mała Mi nie przegania, a Tatuś nie wraca sam (bez tego ostatni gość krążyłby bez końca)
const losS = s => los(s.ziarno = (s.ziarno * 1103515245 + 12345) >>> 0);

// --- reguły ---
function opcje(s, a) { const p = s.tura, Rz = s.g[p].rzad, Q = s.g[1 - p].rzad, L = [];
  for (let i = 0; i < Rz.length; i++) { for (let j = i + 1; j < Rz.length; j++) if (R(Rz[i]) + R(Rz[j]) === R(a)) L.push({ a, t: 'd', i: Rz[i], j: Rz[j] });
    for (const q of Q) if (R(Rz[i]) + R(q) === R(a)) L.push({ a, t: 'D', i: Rz[i], j: q }); }
  for (const k of Rz) if (R(k) > R(a) && (czer(k) !== czer(a) || (!czer(k) && R(k) === 13))) L.push({ a, t: 's', i: k });
  for (const k of Rz) L.push({ a, t: 'x', i: k });
  if (s.J.h) L.push({ a, t: 'H' }); if (s.J.w) L.push({ a, t: 'W' }); return L; }
function ruchy(s) { if (s.koniec) return []; const L = s.pend.flatMap(a => opcje(s, a)); if (s.J.r) for (const q of s.g[1 - s.tura].rzad) L.push({ t: 'R', j: q }); return L; }
function moc(s, k) { const p = s.tura, g = s.g[p];
  if (R(k) === 12 && !czer(k)) { if (g.talia.length) { const x = g.talia.shift(); g.rzad.push(x); s.zd.push(`Panna Migotka: ${karta(x)} z talii do rzędu${p ? ' Bota' : ''}`); } else s.zd.push('Panna Migotka: talia pusta'); }
  else if (R(k) === 11 && !czer(k) && k >= DRUGA) { const od = s.goscie.length ? g.odrz : g.odrz.filter(y => y !== k); if (od.length) { const x = od.reduce((a, y) => R(y) > R(a) ? y : a); usun(g.odrz, x); g.rzad.push(x); s.zd.push(`Tatuś: ${karta(x)} z odrzuconych do rzędu${p ? ' Bota' : ''}`); } else s.zd.push('Tatuś: odrzucone puste'); } }
function nowaTura(s) { // oboje uzupełniają rzędy, odkryj gości; fala druga; koniec nocy
  for (const g of s.g) while (g.rzad.length < s.T && g.talia.length) g.rzad.push(g.talia.shift()); // nowe karty rzędów i goście widać na stole
  if (!s.goscie.length) { const odr = [...s.odg, ...s.g[0].odrz, ...s.g[1].odrz]; if (s.fala2 || !odr.length) return wygrana(s);
    s.fala2 = true; s.goscie = tasuj(odr, losS(s)); s.odg = []; s.g[0].odrz = []; s.g[1].odrz = []; s.zd.push(`<b>Druga noc z gośćmi</b>: odrzucone (${kart(odr.length)}) to nowi goście; przy parze odpada karta tej samej barwy co gość`); }
  s.pend = s.goscie.splice(0, s.G); s.mi = false; s.pocz = true; sprawdz(s); }
function wygrana(s) { s.koniec = true; s.wygrana = true; s.zd.push(`<b>Noc ${s.noc} przetrwana</b>: goście najedzeni`); }
function sprawdz(s) { if (!s.koniec && s.pend.length && !s.g[s.tura].rzad.length) { s.koniec = true; s.wygrana = false; s.zd.push(`<b>Noc przegrana</b>: ${s.tura ? 'Bot nie ma' : 'nie masz'} już słoika, a gość czeka`); } }
function graj(s, x) {
  s.zd = []; s.ruch++; const p = s.tura, g = s.g[p], q = s.g[1 - p];
  if (x.t === 'R') { s.J.r = 0; usun(q.rzad, x.j); g.rzad.push(x.j); s.zd.push(`Ryjek przenosi ${karta(x.j)} z rzędu ${p ? 'twojego' : 'Bota'} do rzędu ${p ? 'Bota' : 'twojego'}`); return; }
  usun(s.pend, x.a); s.pocz = false; const a = x.a;
  if (x.t === 'H') { s.J.h = 0; s.odg.push(a); }
  else if (x.t === 'W') { s.J.w = 0; s.goscie.push(a); }
  else if (x.t === 'd' || x.t === 'D') { s.odg.push(a); const wl = x.t === 'd' ? g : q;
    if (s.fala2) for (const [w, k] of [[g, x.i], [wl, x.j]]) if (czer(k) === czer(a)) { usun(w.rzad, k); w.odrz.push(k); s.zd.push(`${karta(k)} tej samej barwy co gość: odpada`); }
    moc(s, x.i); if (x.t === 'd') moc(s, x.j); }
  else if (x.t === 's') { g.odrz.push(x.i); g.rzad[g.rzad.indexOf(x.i)] = a; moc(s, x.i); }
  else if (wolnaMi(s, x.i)) { s.mi = true; s.goscie.push(a); s.zd.push('Mała Mi przegania gościa: bez straty, zostaje w rzędzie'); }
  else { usun(g.rzad, x.i); g.odrz.push(x.i); s.goscie.push(a); moc(s, x.i); }
  if (!s.pend.length) { s.tura = 1 - p; s.pauza++; nowaTura(s); } else sprawdz(s);
}

// --- bot: gracz „na oko” z sim/goscie.js: każdy gość i sposób ocenione, najlepszy; Ryjek na początku tury, gdy w rzędzie mniej niż 2, a u drugiej osoby więcej niż 2 ---
function oko(s, x) { const a = x.a;
  if (x.t === 'H') return 30 + R(a); if (x.t === 'W') return 10;
  if (x.t === 'd' || x.t === 'D') return 100 - (s.fala2 ? [x.i, x.j].filter(k => czer(k) === czer(a)).length * 30 : 0) - Math.max(R(x.i), R(x.j)) * .5;
  if (x.t === 's') return 50 - R(x.i) + R(a) * .5; return wolnaMi(s, x.i) ? 20 : -R(x.i); }
export function rada(s) {
  if (s.koniec) return null; const L = ruchy(s), p = s.tura, q = s.g[1 - p].rzad;
  if (s.J.r && s.pocz && s.g[p].rzad.length < 2 && q.length > 2) return { t: 'R', j: q[q.length - 1] };
  let b = null, bv = -1e9; for (const x of L) if (x.t !== 'R') { const v = oko(s, x); if (v > bv) { bv = v; b = x; } } return b || L[0];
}

// --- napisy ---
function opis(s, x) { const a = x.a;
  if (x.t === 'R') return 'woła Ryjka'; if (x.t === 'H') return `Hatifnatowie zabierają gościa ${karta(a)} w burzę`; if (x.t === 'W') return `Włóczykij gra gościowi ${karta(a)}: idzie jeszcze pochodzić`;
  if (x.t === 'd') return `gość ${karta(a)}: para ${naz(x.i)} + ${naz(x.j)}, odchodzi najedzony`;
  if (x.t === 'D') return `gość ${karta(a)}: para ${naz(x.i)} + ${karta(x.j)} z rzędu ${s.tura ? 'twojego' : 'Bota'}, odchodzi najedzony`;
  if (x.t === 's') return `gość ${karta(a)}: pojedynczo ${naz(x.i)}${R(x.i) === 13 && czer(x.i) === czer(a) ? ' (Muminek: bez względu na barwę)' : ''}, gość zostaje w rzędzie`;
  return wolnaMi(s, x.i) ? `gość ${karta(a)}: odesłany Małą Mi ${karta(x.i)}` : `gość ${karta(a)}: odesłany, ${naz(x.i)} na odrzucone`; }
const etykieta = (s, x) => x.t === 'R' ? `Ryjek: ${karta(x.j)} do twojego rzędu` : x.t === 'H' ? `${karta(x.a)}: Hatifnatowie` : x.t === 'W' ? `${karta(x.a)}: Włóczykij` : x.t === 'd' || x.t === 'D' ? `${karta(x.a)}: para ${karta(x.i)} + ${karta(x.j)}` : x.t === 's' ? `${karta(x.a)}: pojedynczo ${karta(x.i)}` : `${karta(x.a)}: odeślij, ${karta(x.i)} ${wolnaMi(s, x.i) ? 'zostaje (Mała Mi)' : 'na odrzucone'}`;

const G = {
  id: 'goscie', nazwa: 'Zimowi goście', krotko: 'Koop we dwoje: dwie spiżarnie, goście po trzech, para, wyższa karta albo odesłanie; kampania pięciu nocy (w stronę Area 52)', plik: 'spec-coop-klimat/coop-klimat-muminki-goscie.txt', talia: 'dwie', dwaKolory: () => true,
  wersja: 'Grasz talią fioletową, Bot roślinną (❀ i podpis „talia roślinna”). Na zmianę: gości w turze załatwia ten, czyja tura; karta z rzędu drugiej osoby w parze za zgodą (zawsze jest). Tatuś bierze z odrzuconych najwyższą kartę, także siebie (jak w zasadach i symulatorze), ale nie siebie, gdy talia gości jest pusta. Mała Mi przegania raz w turze, potem odesłanie nią kosztuje jak zwykle; nie przegania, gdy talia gości jest pusta.',
  opcje: [{ id: 'start', nazwa: 'Noc', lista: NOCE.map((n, i) => [String(i + 1), i ? `od nocy ${i + 1}. ${n.nazwa}` : 'od nocy 1 (cała zima)']) }, { id: 'zakres', nazwa: 'Ile', lista: [['kampania', 'do piątej nocy'], ['jeden', 'tylko ta noc']] }],
  mecz: o => ({ n: 2, noc: +o.start, od: +o.start, jeden: o.zakres === 'jeden', noce: [] }),
  nazwy: () => KTO,
  rozdaj(m, l) {
    const E = NOCE[m.noc - 1], J = {}; for (const c of E.J || '') J[c] = 1;
    const s = { n: 2, noc: m.noc, T: E.T || 3, G: E.G || 3, J, g: SPIZ.map(t => ({ talia: tasuj(t.slice(), l), rzad: [], odrz: [] })), goscie: tasuj(GOSCIE.slice(), l), pend: [], odg: [], fala2: false, mi: false, pocz: true,
      ziarno: Math.floor(l() * 2 ** 31), tura: 0, pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
    nowaTura(s); s.zd = []; return s;
  },
  ruchy, graj, zdarzenia: s => s.zd.slice(), opis, etykieta, jawny: () => true,
  tokeny: (s, x) => x.t === 'R' ? ['ryjek', 'k' + x.j] : [...(s.pend.length > 1 ? ['k' + x.a] : []), ...(x.t === 'H' ? ['hat'] : x.t === 'W' ? ['wl'] : ['k' + x.i, ...(x.t === 'd' || x.t === 'D' ? ['k' + x.j] : x.t === 'x' ? ['odeslij'] : [])])],
  potwierdz: (s, x) => x.t === 's' ? `Pojedynczo: ${karta(x.i)} karmi ${karta(x.a)}` : 'Zagraj',
  wynik(s) { const ok = !!s.wygrana; return { punkty: [ok ? 1 : 0, ok ? 1 : 0], ok, opis: `<strong>Noc ${s.noc}. ${NOCE[s.noc - 1].nazwa}: ${ok ? 'przetrwana' : 'przegrana'}</strong>${ok ? '' : `<br>${s.fala2 ? 'druga' : 'pierwsza'} noc z gośćmi, w talii gości ${kart(s.goscie.length)}`}` }; },
  zamknij(m, s, w) { m.noce.push([m.noc, w.ok]); m.noc = m.jeden ? 6 : m.noc + 1; m.punkty = [0, 1].map(() => m.noce.filter(x => x[1]).length); },
  koniecMeczu(m) { if (m.noc <= 5) return null; const n = m.noce.filter(x => x[1]).length, ost = m.noce.at(-1)[1];
    if (m.jeden) return { wygrana: ost, tekst: ost ? 'Noc przetrwana' : 'Noc przegrana' };
    return { wygrana: ost, tekst: `Przetrwanych nocy: ${n} z ${m.noce.length}${m.od === 1 && TYTULY[n] ? ` (${TYTULY[n]})` : ''}. ${ost ? 'Wiosną Mamusia zeszła do pustej piwnicy, uściskała Muminka i zaczęła smażyć nowe konfitury.' : 'Zima jeszcze trwa. Mamusia śpi spokojnie, bo wie, że Muminek sobie poradzi.'}` }; },
  punktyNazwa: (m, i) => i ? '' : `przetrwane noce <b>${m.noce.filter(x => x[1]).length}</b>`,
  zapisHTML: m => `<p>Noce: ${m.noce.map(([d, ok]) => `${d}${ok ? '✓' : '✗'}`).join(' ') || 'jeszcze żadna'}${m.noc <= 5 ? `; teraz noc ${m.noc}` : ''}</p>`,
  tytul: m => m.noc <= 5 ? `Noc ${m.noc}. ${NOCE[m.noc - 1].nazwa}` : 'Koniec zimy', bezPunktow: false, jednostka: 'noc', testM: 8,
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.goscie, l); for (const g of d.g) tasuj(g.talia, l); d.ziarno = Math.floor(l() * 2 ** 31); return d; },
  ocena: s => { const v = s.wygrana ? 100 : (s.fala2 ? 60 : 0) - s.goscie.length - s.pend.length; return [v, v]; },
  rada: s => rada(s), szybki: (s, L) => rada(s) ?? L[0],
  sam: s => !s.koniec && ruchy(s).length === 1,
  etap: s => s.fala2 ? 'fala2' : 'fala1',
  widok(s, ja, U) {
    const o = 1 - ja, L = U.gram ? ruchy(s) : [], ma = t => L.some(x => G.tokeny(s, x).includes(t));
    const kk = k => ma('k' + k) ? U.kz(k) : `<span class="karta pole">${karta(k)}${U.moc(k)}</span>`, rz = g => g.rzad.map(kk).join('') || '<small>pusty</small>';
    const prz = Object.keys(s.J).map(c => `${U.zk({ h: 'hat', w: 'wl', r: 'ry', b: 'bob' }[c])} ${PRZ[c]} ${s.J[c] ? '✓' : '·'}`).join(', ');
    const pyt = s.koniec ? '' : s.tura !== ja ? 'Kolej: Bot.' : `${s.pend.length > 1 ? 'Wybierz gościa, potem' : `Gość ${karta(s.pend[0])}:`} para (dwie karty o sumie, jedna może być z rzędu Bota), pojedynczo (twoja wyższa, przeciwnej barwy) albo karta + Odeślij.`;
    const przyc = U.gram && s.tura === ja ? `${ma('odeslij') ? U.cel('odeslij', 'Odeślij', 'kosz') : ''}${ma('hat') ? U.cel('hat', 'Hatifnatowie', 'kosz') : ''}${ma('wl') ? U.cel('wl', 'Włóczykij', 'kosz') : ''}${ma('ryjek') ? U.cel('ryjek', 'Ryjek', 'kosz') : ''}` : '';
    return { info: [`${U.zk('noc')} noc <b>${s.noc}</b>`, `${s.fala2 ? 'druga' : 'pierwsza'} noc z gośćmi`, `goście w talii <b>${s.goscie.length}</b>`, `twoja talia ${s.g[ja].talia.length}`, ...(prz ? [prz] : ['bez przyjaciół'])],
      gracze: { [o]: { nazwa: 'Bot', info: `talia ${s.g[o].talia.length}, odrzucone ${s.g[o].odrz.length}`, karty: `<div class="karty">${rz(s.g[o])}</div>` } },
      srodek: `${s.ruch === 0 ? `<div class="opis"><i>${NOCE[s.noc - 1].tekst}</i></div>` : ''}<div class="opis">${U.zk('go')} goście${s.koniec ? '' : s.tura === ja ? ' u ciebie' : ' u Bota'}</div><div class="karty">${s.pend.map(a => s.pend.length > 1 ? kk(a) : `<span class="karta pole">${karta(a)}</span>`).join('') || '—'}</div>`,
      reka: `<div class="karty">${rz(s.g[ja])}${przyc}</div><div class="opis"><small>odrzucone ${s.g[ja].odrz.length}, ${U.zk('naj')} najedzeni goście ${s.odg.length}</small></div>`, pytanie: pyt };
  },
  wyjasnij: s => ['Spiżarnia: czarne karty twojej talii (A 1, W 11, D 12, K 13), rząd odkrytych przed tobą (3, w noc 1: 4). Goście: czerwone 2-10 obu talii. Na zmianę: oboje uzupełniacie rzędy, ten, czyja tura, odkrywa trzech gości (noc 5: czterech) i załatwia każdego, w dowolnej kolejności:',
    '<b>Para</b>: dwie karty o sumie równej gościowi (jedna może być z rzędu drugiej osoby); gość odchodzi, karty zostają. <b>Pojedynczo</b>: twoja karta wyższa i przeciwnej barwy; gość zostaje w rzędzie zamiast niej, ona na odrzucone. <b>Odesłanie</b>: twoja karta na odrzucone, gość pod spód talii gości.',
    'Nie masz karty w rzędzie, a gość czeka: noc przegrana. Talia gości pusta: wszystkie odrzucone to nowi goście (druga noc z gośćmi); przy parze odpada karta tej samej barwy co gość. I ta pusta: noc przetrwana.',
    'Figury (twoje, gdy ich używasz): K Muminek: pojedynczo bez względu na barwę. D Panna Migotka: karta z talii do rzędu. W fioletowy Mała Mi: raz w turze odesłanie bez straty. W roślinny Tatuś: karta z odrzuconych do rzędu.',
    'Przyjaciele, raz w nocy: Hatifnatowie: gość odchodzi bez kosztu. Włóczykij: gość pod spód talii gości. Ryjek: karta z rzędu drugiej osoby do twojego. Kampania: 2 dom jest ciepły, 3 goście wracają, 4 Lodowa Pani odeszła, 5 słońce wraca.'],
  karty: s => [...s.g.flatMap(g => [...g.talia, ...g.rzad, ...g.odrz]), ...s.goscie, ...s.pend, ...s.odg], zbior: [...SPIZ[0], ...SPIZ[1], ...GOSCIE],
};
export default G;
