// Listopad (Muminki, talia fioletowa): Cztery stosy we dwoje z mocami wspomnień (figury) i przyjaciółmi (jokery), kampania sześciu dni. Zasady:
// gry/spec-coop-klimat/coop-klimat-muminki-listopad.txt, sim/listopad.js (bot = gracz stamtąd; silnik i ekran: gry/stosy.js). Ręce zakryte, o kartach cisza; sygnał „nie ruszajcie”.
import { S, R, karta, kart, karty, usun, talia as pelna } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const V = k => (R(k) - 2) * 4 + S(k), UP = p => p < 2, NAZ = ['Noc 1', 'Noc 2', 'Dzień 1', 'Dzień 2'], KTO = ['Ty', 'Bot'];
const DNI = [
  { H: 5, nazwa: 'Filifionka', tekst: 'Filifionka myła okna, kiedy spadła z gzymsu. Przestraszyła się tak bardzo, że od tej pory nie mogła sprzątać. Postanowiła odwiedzić Mamusię Muminka. Dom był pusty, drzwi otwarte, a w kuchni stał dzbanek z zeschniętymi liśćmi.' },
  { H: 5, bezSyg: 1, nazwa: 'Hemul', tekst: 'Hemul przyjechał z wielkim planem: będą żeglować, będzie porządek i wspólne posiłki o stałej porze. Mówił tak dużo, że nikt go nie słuchał, a on nie słuchał nikogo. Tego dnia nie ma sygnału.' },
  { H: 4, J: 'b', nazwa: 'Mały Toft', tekst: 'Mały Toft spał w łodzi Tatusia i opowiadał sobie historie o Mamusi, której nigdy nie spotkał. W jego historiach pojawiło się coś małego i elektrycznego, co rosło, im bardziej się bał.' },
  { H: 4, J: 'h', nazwa: 'Mimbla', tekst: 'Przyszła Mimbla, starsza siostra Małej Mi, czesała długie włosy i nie przejmowała się niczym. Wieczorem przyszła burza z Hatifnatami, ale nikt się nie przestraszył.' },
  { H: 4, J: 'bh', min: 3, nazwa: 'Bardzo stary pan', tekst: 'Przyszedł bardzo stary pan, który zapomniał, jak się nazywa, więc nazwał się sam. Twierdził, że w strumieniu za domem żyje szczupak, i całymi dniami go łowił. Kładzie się co najmniej trzy karty.' },
  { H: 4, J: 'bh', bezCof: 1, nazwa: 'Włóczykij', tekst: 'Włóczykij wrócił do Doliny, bo zgubił pięć taktów melodii. W listopadzie nic się nie cofa: dni są coraz krótsze, noce coraz dłuższe. Bez cofki.' },
];
const TYTULY = { 3: 'goście się do siebie przyzwyczaili', 4: 'w domu pachnie jedzeniem', 5: 'ktoś śpiewa', 6: 'Muminki wracają' };
const MOC = { 11: 'Mała Mi', 12: 'Panna Migotka', 13: 'Muminek', 14: 'Muminek i Migotka' };

// --- reguły ---
const ok = (s, k, p) => { const v = V(k), t = s.stosy[p]; if (t < 0 || t > 51) return UP(p) ? v > t : v < t; const cof = s.cof && v >> 2 === t >> 2; return UP(p) ? v > t || cof : v < t || cof; };
const wstecz = (s, k, p) => { const t = s.stosy[p]; if (t < 0 || t > 51) return 99; return UP(p) ? t - V(k) : V(k) - t; }; // ile stopni pod prąd
const naMi = (s, k, p) => { const b = wstecz(s, k, p); return b >= 1 && b <= 4 && !ok(s, k, p); };
const skok = (s, k, p) => { const v = V(k), t = s.stosy[p]; if (t >= 0 && t <= 51 && v >> 2 === t >> 2 && (UP(p) ? v < t : v > t)) return -4; return UP(p) ? v - t : t - v; };
const daleko = (s, p) => UP(p) ? s.stosy[p] : 52 - s.stosy[p];
const najdalsze = s => { const m = Math.max(...[0, 1, 2, 3].map(p => daleko(s, p))); return m > 0 ? [0, 1, 2, 3].filter(p => daleko(s, p) === m) : []; };
const potrzeba = s => s.talia.length ? (s.lekko ? 1 : s.min) : 1;
const obce = (s, p) => s.sig.some((x, q) => q !== s.tura && x === p);
function kladzenia(s) { const L = [], h = s.rece[s.tura]; for (const k of h) for (let p = 0; p < 4; p++) { if (ok(s, k, p)) L.push({ k, p }); else if (s.mi && naMi(s, k, p)) L.push({ k, p, mi: 1 }); } return L; }
const utknal = s => !s.asP && s.polozone < potrzeba(s) && !kladzenia(s).length;
function ruchy(s) {
  if (s.koniec) return []; const h = s.rece[s.tura];
  if (s.asP) return h.map(k => ({ as: k }));
  if (utknal(s)) { const L = []; if (s.J.b) for (const k of h) for (let p = 0; p < 4; p++) L.push({ k, p, bob: 1 }); if (s.J.h) for (const p of najdalsze(s)) L.push('hat' + p); return L; }
  const L = kladzenia(s); if (s.polozone >= potrzeba(s)) L.push('dosc'); if (s.syg && s.tura === 0 && !s.sigDany) for (let p = 0; p < 4; p++) L.push({ sig: p }); return L;
}
function dobierz(s, p, ile) { const h = s.rece[p], n = []; while (n.length < ile && s.talia.length) { const k = s.talia.pop(); h.push(k); n.push(k); } return n; }
function przegrana(s) { s.koniec = true; s.wygrana = false; s.zd.push(`<b>Listopad was pokonał</b>: ${s.tura ? 'Bot nie może' : 'nie możesz'} położyć ${s.polozone ? 'więcej' : 'żadnej karty'} (trzeba ${potrzeba(s)}); zostało ${kart(zostalo(s))}`); }
function sprawdz(s) { if (utknal(s) && !s.J.b && !(s.J.h && najdalsze(s).length)) przegrana(s); }
function kolejny(s) { // koniec tury: dobierz, sygnał bota, następna osoba z kartami
  const p = s.tura, n = dobierz(s, p, Math.max(0, s.H - s.rece[p].length));
  if (n.length) s.zd.push(p ? `Bot dobiera ${n.length === 1 ? "kartę" : kart(n.length)}` : `dobierasz ${karty(n)}`);
  if (p && s.syg) { const bp = sygnal(s, s.rece[p]); s.sig[p] = bp;
    if (bp >= 0) s.zd.push(`Bot: ${UP(bp) ? `„tej nocy nie ruszajcie” (${NAZ[bp]})` : `„na ten dzień uważajcie” (${NAZ[bp]})`}`); }
  if (!s.talia.length && s.rece.every(r => !r.length)) { s.koniec = true; s.wygrana = true; s.zd.push(`<b>Dzień ${s.dzien} przeżyty</b>: cała talia na stosach`); return; }
  s.lekko = s.lekkoNast; s.lekkoNast = false;
  do s.tura = (s.tura + 1) % 2; while (!s.rece[s.tura].length);
  Object.assign(s, { polozone: 0, sigDany: false, mi: false }); s.sig[s.tura] = -1; s.pauza++; sprawdz(s);
}
function poloz(s, k, p) {
  const h = s.rece[s.tura]; usun(h, k); s.stosy[p] = V(k); s.wierzch[p] = k; s.lezy.push(k); s.polozone++; const r = R(k);
  if (r === 13) { s.lekkoNast = true; s.zd.push(`Muminek: ${s.tura ? 'ty kładziesz' : 'Bot kładzie'} w następnej turze tylko jedną kartę, jeśli chce`); }
  else if (r === 12) { const n = dobierz(s, s.tura, 1); s.zd.push(n.length ? (s.tura ? 'Panna Migotka: Bot dobiera kartę' : `Panna Migotka: dobierasz ${karta(n[0])}`) : 'Panna Migotka: talia pusta, nic do dobrania'); }
  else if (r === 11) { s.mi = true; s.zd.push(`Mała Mi: w tej turze jedną kartę ${s.tura ? 'Bot może' : 'możesz'} położyć pod prąd, najwyżej o cztery stopnie`); }
  else if (r === 14) { if (h.length > 1 && s.talia.length) { s.asP = true; if (!s.tura) s.zd.push('Muminek i Migotka: włóż jedną kartę z ręki pod spód talii'); } else s.zd.push('Muminek i Migotka: ' + (h.length ? 'talia pusta, nic nie wkładasz' : 'ręka pusta, nic nie wkładasz')); }
}
function graj(s, x) {
  s.zd = []; s.ruch++;
  if (x === 'dosc') return kolejny(s);
  if (typeof x === 'string') { const p = +x.slice(3); s.J.h = 0; s.stosy[p] = UP(p) ? -1 : 52; s.wierzch[p] = null; s.zd.push(`Hatifnatowie przynoszą burzę: ${NAZ[p]} zaczyna od nowa`); sprawdz(s); return; }
  if (x.sig !== undefined) { s.sig[s.tura] = x.sig; s.sigDany = true; return; }
  if (x.as !== undefined) { usun(s.rece[s.tura], x.as); s.talia.unshift(x.as); s.asP = false; }
  else { if (x.bob) s.J.b = 0; if (x.mi) s.mi = false; poloz(s, x.k, x.p); }
  if (!s.asP && !s.rece[s.tura].length) return kolejny(s); sprawdz(s);
}
const zostalo = s => s.talia.length + s.rece.reduce((a, r) => a + r.length, 0);

// --- bot: gracz z sim/listopad.js. Najmniejszy skok (+3 na stos z cudzym sygnałem), po wymaganych dokłada tylko przy skoku do 2; Mała Mi od razu,
// gdy jest karta pod prąd (najmniej stopni); As: pod talię karta najdalej od stosów; utknął: Bobek (karta najbardziej pod prąd), potem Hatifnatowie ---
export function rada(s) {
  if (s.koniec) return null; const L = ruchy(s); if (L.length === 1) return L[0]; const h = s.rece[s.tura];
  if (s.asP) { let w = h[0], wg = -1e9; for (const k of h) { let g = 1e9; for (let q = 0; q < 4; q++) if (ok(s, k, q)) g = Math.min(g, skok(s, k, q)); if (g > wg) { wg = g; w = k; } } return { as: w }; }
  if (utknal(s)) { const b = L.filter(x => x.bob); if (b.length) { let bb = b[0], bv = -1e9; for (const x of b) { const t = s.stosy[x.p], back = UP(x.p) ? t - V(x.k) : V(x.k) - t; if (back > bv) { bv = back; bb = x; } } return bb; } return L[0]; }
  const mi = L.filter(x => x.mi); if (mi.length) return mi.reduce((a, x) => wstecz(s, x.k, x.p) < wstecz(s, a.k, a.p) ? x : a);
  let b = null, bv = 1e9; for (const x of L) if (x.k !== undefined && !x.mi) { const g = skok(s, x.k, x.p) + (obce(s, x.p) ? 3 : 0); if (g < bv) { bv = g; b = x; } }
  if (!b || (s.polozone >= potrzeba(s) && bv > 2)) { if (L.includes('dosc')) { const g = sygnal(s, h); return g >= 0 && L.some(x => x.sig === g) ? { sig: g } : 'dosc'; } return b || L[0]; } return b;
}
// sygnał jak w symulatorze: stos, na który mam kartę o skok najwyżej 2 (bot daje go po dobraniu, rada dla ciebie przed końcem tury)
function sygnal(s, h) { let bp = -1, bg = 3; for (const k of h) for (let q = 0; q < 4; q++) if (ok(s, k, q)) { const g = skok(s, k, q); if (g < bg) { bg = g; bp = q; } } return bp; }

// --- napisy ---
const naz = k => MOC[R(k)] ? `${karta(k)} (${MOC[R(k)]})` : karta(k);
function opis(s, x) {
  if (x === 'dosc') return 'kończy turę';
  if (typeof x === 'string') return `woła Hatifnatów: ${NAZ[+x.slice(3)]} od nowa`;
  if (x.sig !== undefined) return `${UP(x.sig) ? '„tej nocy nie ruszajcie”' : '„na ten dzień uważajcie”'} (${NAZ[x.sig]})`;
  if (x.as !== undefined) return s.tura ? 'wkłada jedną kartę pod spód talii' : `wkłada ${karta(x.as)} pod spód talii`;
  return `${x.bob ? 'Bobek: ' : x.mi ? 'Mała Mi, pod prąd: ' : ''}kładzie ${naz(x.k)} na ${NAZ[x.p]}${!x.bob && !x.mi && skok(s, x.k, x.p) === -4 ? ' (cofka)' : ''}`;
}
function etykieta(s, x) {
  if (x === 'dosc') return 'Koniec tury'; if (typeof x === 'string') return `Hatifnatowie: ${NAZ[+x.slice(3)]} od nowa`;
  if (x.sig !== undefined) return `⚑ ${NAZ[x.sig]}`; if (x.as !== undefined) return `${karta(x.as)} pod talię`;
  return `${x.bob ? 'Bobek: ' : x.mi ? 'Mała Mi: ' : ''}${karta(x.k)} na ${NAZ[x.p]}`;
}

const G = {
  id: 'listopad', nazwa: 'Listopad', krotko: 'Koop we dwoje: cztery stosy w pustym domu Muminków, figury to wspomnienia, jokery to przyjaciele; kampania sześciu dni (w stronę Czterech stosów)', plik: 'spec-coop-klimat/coop-klimat-muminki-listopad.txt', talia: 'fiolet',
  wersja: 'Grasz z botem; o kartach cisza, wolno tylko sygnał ⚑ (bot daje swój po dobraniu, gdy ma kartę tuż przy wierzchu, i szanuje twój). Przyjaciół wołacie tylko, gdy ten, czyja kolej, utknie. Mała Mi: karta pod prąd to karta, której nie dałoby się położyć zwyczajnie. Muminek i Migotka: wkładanie pod talię obowiązkowe, gdy talia nie jest pusta i w ręce zostały co najmniej dwie karty (jak w symulatorze). Moc działa też przy figurze położonej przez Bobka i pod prąd.',
  opcje: [{ id: 'start', nazwa: 'Dzień', lista: DNI.map((d, i) => [String(i + 1), i ? `od dnia ${i + 1}. ${d.nazwa}` : 'od dnia 1 (cały listopad)']) }, { id: 'zakres', nazwa: 'Ile', lista: [['kampania', 'do szóstego dnia'], ['jeden', 'tylko ten dzień']] }],
  mecz: o => ({ n: 2, dzien: +o.start, od: +o.start, jeden: o.zakres === 'jeden', dni: [] }),
  nazwy: () => KTO,
  rozdaj(m, l) {
    const D = DNI[m.dzien - 1], t = tasuj(pelna(), l), J = {}; for (const c of D.J || '') J[c] = 1;
    const s = { n: 2, dzien: m.dzien, H: D.H, min: D.min || 2, cof: !D.bezCof, syg: !D.bezSyg, J, talia: t, rece: [t.splice(-D.H), t.splice(-D.H)], stosy: [-1, -1, 52, 52], wierzch: [null, null, null, null], lezy: [],
      sig: [-1, -1], sigDany: false, polozone: 0, lekko: false, lekkoNast: false, mi: false, asP: false, tura: 0, pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
    sprawdz(s); return s;
  },
  ruchy, graj, zdarzenia: s => s.zd.slice(), opis, etykieta, jawny: () => true,
  tokeny: (s, x) => x.sig !== undefined ? ['sig', 'p' + x.sig] : x.as !== undefined ? ['k' + x.as] : ['k' + x.k, 'p' + x.p],
  wynik(s) { const ok = !!s.wygrana; return { punkty: [ok ? 1 : 0, ok ? 1 : 0], ok, opis: `<strong>Dzień ${s.dzien}. ${DNI[s.dzien - 1].nazwa}: ${ok ? 'przeżyty' : 'przegrany'}</strong>${ok ? '' : `<br>zostało ${kart(zostalo(s))}`}` }; },
  zamknij(m, s, w) { m.dni.push([m.dzien, w.ok]); m.dzien = m.jeden ? 7 : m.dzien + 1; m.punkty = [0, 1].map(() => m.dni.filter(x => x[1]).length); },
  koniecMeczu(m) { if (m.dzien <= 6) return null; const n = m.dni.filter(x => x[1]).length;
    if (m.jeden) return { wygrana: n === 1, tekst: n ? 'Dzień przeżyty' : 'Dzień przegrany' };
    const sz = m.dni.at(-1)[1]; return { wygrana: sz, tekst: `Przeżytych dni: ${n} z ${m.dni.length}${m.od === 1 && TYTULY[n] ? ` (${TYTULY[n]})` : ''}. ${sz ? 'Mały Toft zobaczył światło latarki na łódce, która wracała z wyspy. Muminki wracały do domu.' : 'Muminki wrócą wiosną. Listopad kiedyś się skończy.'}` }; },
  punktyNazwa: (m, i) => i ? '' : `przeżyte dni <b>${m.dni.filter(x => x[1]).length}</b>`,
  zapisHTML: m => `<p>Dni: ${m.dni.map(([d, ok]) => `${d}${ok ? '✓' : '✗'}`).join(' ') || 'jeszcze żaden'}${m.dzien <= 6 ? `; teraz dzień ${m.dzien}` : ''}</p>`,
  tytul: m => m.dzien <= 6 ? `Dzień ${m.dzien}. ${DNI[m.dzien - 1].nazwa}` : 'Koniec listopada', bezPunktow: false, jednostka: 'dzień', testM: 12,
  losuj(s, kto, l) { const d = kopia(s), pula = tasuj([...d.talia, ...d.rece[1 - kto]], l); d.rece[1 - kto] = pula.splice(0, d.rece[1 - kto].length); d.talia = pula; return d; },
  ocena: s => { const v = s.wygrana ? 10 : -zostalo(s); return [v, v]; },
  rada: s => rada(s), szybki: (s, L) => rada(s) ?? L[0],
  sam: s => !s.koniec && ruchy(s).length === 1,
  etap: s => s.asP ? 'as' : utknal(s) ? 'utknięci' : s.talia.length ? 'gra' : 'bez talii',
  widok(s, ja, U) {
    const st = p => { const t = s.wierzch[p], sg = s.sig.map((x, q) => x === p ? KTO[q] : null).filter(Boolean); return U.cel('p' + p, `<small>${U.zk(UP(p) ? 'noc' : 'dz')} ${NAZ[p]} ${UP(p) ? '↑' : '↓'}</small><br>${t === null ? (UP(p) ? 'od 2♣' : 'od A♠') : karta(t)}${sg.length ? `<br><small>⚑ ${sg.join(', ')}</small>` : ''}`, 'stos'); };
    const prz = [...(s.J.b !== undefined ? [`${U.zk('bob')} Bobek ${s.J.b ? 'jest' : 'użyty'}`] : []), ...(s.J.h !== undefined ? [`${U.zk('hat')} Hatifnatowie ${s.J.h ? 'są' : 'użyci'}`] : [])];
    const h = s.rece[ja].slice().sort((a, b) => V(a) - V(b)), U0 = U.gram && s.tura === ja;
    const pyt = s.koniec ? '' : s.tura !== ja ? 'Kolej: Bot.' : s.asP ? 'Muminek i Migotka: dotknij karty, którą wkładasz pod spód talii.'
      : utknal(s) ? `Utknęliście: ${s.J.b ? 'Bobek (karta, potem dowolny stos)' : ''}${s.J.b && s.J.h ? ' albo ' : ''}${s.J.h ? 'Hatifnatowie (przycisk)' : ''}.`
      : `Połóż kartę na stos (noc: wyższą, dzień: niższą${s.cof ? '; cofka: ta sama ranga w drugą stronę' : ''}${s.mi ? '; Mała Mi: jedna pod prąd o 1-4' : ''}). ${s.polozone >= potrzeba(s) ? 'Możesz skończyć turę.' : `Jeszcze ${potrzeba(s) - s.polozone}.`}`;
    return { info: [`${U.zk('ld')} dzień <b>${s.dzien}</b> z 6`, `talia <b>${s.talia.length}</b>`, ...(s.koniec ? [] : [`${s.tura === ja ? 'położone' : 'Bot położył'} ${s.polozone} z ${potrzeba(s)}`]), ...(prz.length ? [prz.join(', ')] : ['przyjaciół jeszcze nie ma']), ...(s.syg ? [] : ['dziś bez sygnału']), ...(s.cof ? [] : ['bez cofki'])],
      gracze: { 1: { nazwa: 'Bot', info: `${kart(s.rece[1 - ja].length)}${s.sig[1 - ja] >= 0 ? `, ⚑ ${NAZ[s.sig[1 - ja]]}` : ''}`, karty: s.koniec ? U.tekst(s.rece[1 - ja]) : '' } },
      srodek: `${s.ruch === 0 ? `<div class="opis"><i>${DNI[s.dzien - 1].tekst}</i></div>` : ''}<div class="karty">${[0, 1, 2, 3].map(st).join('')}</div>`,
      reka: `<div class="karty">${h.map(k => U.kz(k)).join('')}${U0 && s.syg && !s.sigDany && !s.asP && !utknal(s) ? U.cel('sig', '⚑ Nie ruszajcie', 'kosz') : ''}</div>`, pytanie: pyt };
  },
  wyjasnij: s => ['Razem kładziecie całą talię na cztery stosy. Noce rosną: karta wyższa od wierzchu; dni maleją: niższa. Starszeństwo: ranga, przy tej samej randze ♣ < ♦ < ♥ < ♠ (52 stopnie).',
    ...(s && !s.cof ? ['Dziś bez cofki.'] : ['<b>Cofka</b>: na wierzch wolno położyć kartę tej samej rangi w drugą stronę (na noc z 7♥: 7♣ albo 7♦).']),
    `W turze co najmniej ${s ? s.min : 2} karty (talia pusta: jedna), potem dobierasz do pełnej ręki (${s ? s.H : 5}). Nie da się: listopad was pokonał. Wszystko położone: dzień przeżyty.`,
    'Wspomnienia (figura położona na stos): K Muminek: następna osoba kładzie tylko jedną, jeśli chce. D Panna Migotka: dobierz od razu kartę. W Mała Mi: w tej turze jedna karta pod prąd, najwyżej o cztery stopnie. A Muminek i Migotka: jedna karta z ręki pod spód talii.',
    'Przyjaciele, raz w dniu, gdy utkniecie: Hatifnatowie: stos, który zaszedł najdalej, od nowa. Bobek: jedna karta na dowolny stos, wbrew kierunkowi; liczy się jako położona.',
    '<b>⚑ Sygnał</b> (poza dniem 2): raz w turze wskaż stos, którego Bot ma nie ruszać. O kartach nic więcej. Kampania: dni po kolei, przegrany dzień nie kończy listopada; 3 przeżyte: goście się przyzwyczaili, 4 pachnie jedzeniem, 5 ktoś śpiewa, 6 Muminki wracają.'],
  karty: s => [...s.talia, ...s.rece.flat(), ...s.lezy], zbior: pelna(),
};
export default G;
