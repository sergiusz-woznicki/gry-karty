// Jack and Jill Reclaim the Hill (Gregg Jewell, 2026), solo: dwoje bohaterów na kręgu z figur, a talia to zarazem siła i czas. Zasady: gry/wybrane/solo-jack-and-jill.txt, pomiary: sim/jackjill.mjs.
// s.tor: 12 figur po kolei wokół studni (0-4 góra, 5 prawa, 6-10 dół od prawej, 11 lewa); s.zyw: czy potwór stoi; s.poz: pole Jacka i Jill (jeden pionek: to samo); s.kor: pole króla z koroną albo -1; s.pkt, s.go: punkty i odrzucone; s.jok: jokery.
// Ruchy: { k, p: 0 | 1 kto, m: pole } ruch, { o: karta } odpoczynek, { m: pole, a: [karty], j: ile jokerów } atak; które karty celują, a które biją, wybiera aplikacja (rozklad: najwięcej punktów).
import { K, R, S, karta, karty, kart, ranga, sortuj, talia, usun, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const OBR = { 11: 10, 12: 15, 13: 20 }, T52 = [...talia(1, 10), ...talia(11, 13)], USTAW = { bez: '' }; const suma = t => { let n = 0; for (const k of t) n += R(k); return n; }, naz = k => ranga(R(k)) + ZNAK[S(k)], czer = k => S(k) === 1 || S(k) === 2;
const KTO = ['⚔ Jack', '🏹 Jill'], KOGO = ['Jacka', 'Jill'], pktow = n => `${n} ${n === 1 ? 'punkt' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'punkty' : 'punktów'}`, za = r => r.z ? ` za ${pktow(r.z)}` : '', medal = n => n >= 20 ? 'złoto' : n >= 15 ? 'srebro' : n >= 10 ? 'brąz' : 'bez medalu';
export const odl = (a, b) => { const d = Math.abs(a - b); return Math.min(d, 12 - d); };
/** Punkty, które wolno teraz oddać za ±1 (opcja Punkty). s.moc: gra z tą opcją; r.z: ile punktów kosztuje ruch. */
export const bank = s => s.moc ? s.pkt.length : 0;
/** Potwory, które teraz można bić: najniższa stojąca figura; król z koroną ostatni. */
export function cele(s) { let min = 99; for (let i = 0; i < 12; i++) if (s.zyw[i]) min = Math.min(min, R(s.tor[i])); const L = []; for (let i = 0; i < 12; i++) if (s.zyw[i] && R(s.tor[i]) === min) L.push(i); return s.kor >= 0 && min === 13 && L.length > 1 ? L.filter(i => i !== s.kor) : L; }
export const zostalo = s => s.tor.reduce((a, k, i) => a + (s.zyw[i] ? OBR[R(k)] : 0), 0);
/** Rozkład zestawu kart na celowanie i atak przy j zużytych jokerach: { c: celowanie, b: bijące, pkt, z: oddane punkty } albo null. Atak dopłacony punktami nie punktuje. Najpierw najwięcej kart punktujących, potem najmniejsza nadwyżka. */
export function rozklad(s, m, a, j) {
  const w = s.tor[m], ob = OBR[R(w)], kol = S(w), n = a.length, bk = bank(s);
  const bije = (x, ile, wolne) => { const nad = x - ob; if (nad < 0) return -nad <= wolne ? { z: -nad, nad: 0, pkt: 0 } : null; return { z: 0, nad, pkt: nad ? 0 : ile }; };
  if (!czer(w)) { if (s.poz[0] !== m) return null; let zle = 0; for (const k of a) if (S(k) === kol) zle++; const x = zle <= j && bije(suma(a), n, bk); return x ? { c: [], b: a, ...x } : null; }
  const d = odl(s.poz[1], m); if (!d) return null; let naj = null;
  for (let q = 1; q < (1 << n) - 1; q++) { let c = 0, b = 0, zle = false, nb = 0; for (let i = 0; i < n; i++) if (q >> i & 1) c += R(a[i]); else { if (S(a[i]) === kol) { zle = true; break; } b += R(a[i]); nb++; }
    if (zle) continue; const zc = Math.max(0, Math.min(Math.abs(c - d), Math.abs(c - 12 + d)) - j); if (zc > bk) continue; const x = bije(b, nb, bk - zc); if (!x) continue; x.z += zc; const e = x.pkt - x.z; if (!naj || e > naj.e || (e === naj.e && x.nad < naj.nad)) naj = { q, e, ...x }; }
  return naj && { c: a.filter((_, i) => naj.q >> i & 1), b: a.filter((_, i) => !(naj.q >> i & 1)), pkt: naj.pkt, nad: naj.nad, z: naj.z };
}
/** Bieżący stan zaznaczania do ataku, także gdy kart jeszcze nie starcza: celowanie i atak osobno, z ceną w punktach. Podział jak w rozklad, a gdy żaden nie wystarcza, najtańszy. */
export function bilans(s, m, a, j) {
  const w = s.tor[m], ob = OBR[R(w)], kol = S(w), bk = bank(s), brak = n => !n ? '' : s.moc ? `: ${pktow(n)}` : `: brakuje ${n}`;
  const bicie = x => `atak <b>${x}</b> z ${ob}${x === ob ? ': dokładnie' : x > ob ? `: nadwyżka ${x - ob}` : brak(ob - x)}`, razem = (n, x) => s.moc && n > bk ? `${x > 1 ? `, razem ${n}` : ''} (masz ${bk})` : '';
  if (!czer(w)) { const x = suma(a), zle = a.filter(k => S(k) === kol).length - j; return bicie(x) + razem(ob - x, 1) + (zle > 0 ? '. Karta w kolorze potwora wymaga jokera' : ''); }
  const d = odl(s.poz[1], m), blad = c => Math.max(0, Math.min(Math.abs(c - d), Math.abs(c - 12 + d)) - j), r = rozklad(s, m, a, j); let naj = r && { c: suma(r.c), b: suma(r.b), n: r.c.length };
  if (!naj) for (let q = 0; q < 1 << a.length; q++) { let c = 0, b = 0, n = 0, zle = false; for (let i = 0; i < a.length; i++) if (q >> i & 1) { c += R(a[i]); n++; } else { if (S(a[i]) === kol) zle = true; b += R(a[i]); }
    if (zle) continue; const e = blad(c) + Math.max(0, ob - b) + Math.max(0, b - ob) / 100 + (n ? 0 : .5); if (!naj || e < naj.e) naj = { c, b, n, e }; }
  const zc = blad(naj.c), zb = Math.max(0, ob - naj.b); return `celowanie ${naj.n ? `<b>${naj.c}</b> (trzeba ${d === 6 ? 6 : `${d}|${12 - d}`})${brak(zc)}` : `: brak karty (trzeba ${d === 6 ? 6 : `${d}|${12 - d}`})`}, ${bicie(naj.b)}${naj.n ? razem(zc + zb, (zc > 0) + (zb > 0)) : razem(zb, 1)}`.replace('celowanie :', 'celowanie:');
}
const dojdzie = (s, m) => czer(s.tor[m]) ? s.poz[1] !== m : s.poz[0] === m;
/** Ataki; oszczednie (bot): tylko zestawy, z których nie da się nic wyjąć. */
export function ataki(s, oszczednie) {
  const L = [], h = s.reka, n = h.length, bk = oszczednie ? Math.min(3, bank(s)) : bank(s);
  for (const m of cele(s)) { if (!dojdzie(s, m)) continue; const ob = OBR[R(s.tor[m])], ok = new Map();
    const Z = []; for (let q = 1; q < 1 << n; q++) { const a = []; let x = 0; for (let i = 0; i < n; i++) if (q >> i & 1) { a.push(h[i]); x += R(h[i]); } if (x >= ob - bk) Z.push([q, a]); } Z.sort((x, y) => x[1].length - y[1].length);
    for (const [q, a] of Z) { let pop = -99; for (let j = 0; j <= s.jok; j++) { const r = rozklad(s, m, a, j); if (!r || r.z > bk || r.pkt - r.z <= pop) continue; pop = r.pkt - r.z; // więcej jokerów tylko, gdy daje więcej punktów
        if (oszczednie) { let zb = false; if (!r.pkt) for (let i = 0; i < n && !zb; i++) if (q >> i & 1 && ok.has((q ^ 1 << i) * 4 + j)) zb = true; if (!r.z) ok.set(q * 4 + j, 1); if (zb) continue; } L.push({ m, a, j, ...(r.z ? { z: r.z } : {}) }); } } }
  return L;
}
function ruchyW(s, oszcz) {
  if (s.koniec) return []; const L = ataki(s, oszcz); for (const k of s.reka) for (const p of s.jeden ? [0] : [0, 1]) { const a = (s.poz[p] + R(k)) % 12, b = (s.poz[p] + 12 - R(k)) % 12; L.push({ k, p, m: a }); if (b !== a) L.push({ k, p, m: b });
    const bk = oszcz ? p ? 0 : Math.min(3, bank(s)) : bank(s); if (bk) for (let m = 0; m < 12; m++) { const z = Math.min(odl(a, m), odl(b, m)); if (!z || z > bk || m === s.poz[p] || (oszcz && !(s.zyw[m] && (s.jeden || !czer(s.tor[m]))))) continue; L.push({ k, p, m, z }); } }
  if (s.talia.length) for (const o of s.reka) L.push({ o }); return L;
}
const dobierz = (s, n) => { while (n-- > 0 && s.talia.length) { const k = s.talia.pop(); s.reka.push(k); s.dob.push(k); } };
const stan = s => { if (!s.zyw.some(Boolean)) { s.koniec = s.wygrana = true; s.pkt.push(...s.reka.splice(0), ...s.talia.splice(0)); if (s.moc && s.pkt.length < 10) { s.wygrana = false; s.czemu = 'malo'; } } else if (suma(s.reka) + suma(s.talia) + (s.moc ? s.pkt.length + s.reka.length + s.talia.length : 0) < zostalo(s)) { s.koniec = true; s.czemu = 'sily'; } else if (!s.reka.length) { s.koniec = true; s.czemu = 'reka'; } };
const G = {
  id: 'jackjill', nazwa: 'Jack and Jill', krotko: 'Jack bije z bliska, Jill strzela z daleka, a każda karta to albo krok, albo cios: dziesięć potworów na kręgu, zanim skończy się talia', plik: 'wybrane/solo-jack-and-jill.txt',
  wersja: 'solo, ze wszystkimi odmianami. Odległości i sumy liczy Stolik.',
  opcje: [{ id: 'punkty', nazwa: 'Punkty', lista: [['tak', 'punkty na ±1', 'Każdy oddany punkt zmienia o 1 ruch, celowanie albo atak. Do wygranej trzeba na końcu mieć co najmniej 10 punktów.'], ['nie', 'punkty na koniec', 'Zasady oryginału: punkty liczą się dopiero po grze.']] }, { id: 'pionki', nazwa: 'Bohaterowie', lista: [['2', 'Jack i Jill osobno'], ['1', 'razem', 'Jeden pionek jest zarazem Jackiem i Jill.']] }, { id: 'korona', nazwa: 'Król z koroną', lista: [['nie', 'bez korony'], ['tak', 'z koroną', 'Pierwszy wyłożony król musi zginąć ostatni.']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const tor = tasuj(talia(11, 13), l), t = tasuj(talia(1, 10), l), a = tor.findIndex(k => R(k) === 11 && !czer(k)), b = tor.findIndex(k => R(k) === 11 && czer(k)), jeden = m.o.pionki === '1';
    const s = { jeden, moc: m.o.punkty === 'tak', tor, zyw: tor.map((_, i) => i !== a && i !== b), poz: jeden ? [a, a] : [a, b], kor: m.o.korona === 'tak' ? tor.findIndex(k => R(k) === 13) : -1, reka: [], talia: t, go: [], pkt: [], dob: [], jok: 2, zd: [], tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: null };
    dobierz(s, 5); s.dob = []; if (jeden) s.start = b; return s; },
  ruchy(s) { if (s.koniec) return []; if (s.start !== undefined) return [{ st: s.poz[0] }, { st: s.start }]; return ruchyW(s, false); },
  graj(s, r) {
    s.zd = []; s.dob = []; const x = r.a && rozklad(s, r.m, r.a, r.j); if (r.z) s.go.push(...s.pkt.splice(-r.z)); if (r.st !== undefined) { s.poz = [r.st, r.st]; delete s.start; return; }
    if (r.o !== undefined) { s.go.push(usun(s.reka, r.o)); dobierz(s, 1); }
    else if (r.a) { s.jok -= r.j; for (const k of r.a) usun(s.reka, k); s.go.push(...x.c); (x.pkt ? s.pkt : s.go).push(...x.b); s.zyw[r.m] = false; s.zd.push(`pokonany ${karta(s.tor[r.m])}${x.c.length ? `: celowanie ${karty(x.c)}, atak ${karty(x.b)}` : `: ${karty(x.b)}`}; ${x.pkt ? `<b>dokładnie</b>, ${kart(x.pkt)} na punkty` : (x.nad ? `nadwyżka ${x.nad}` : 'bez punktów')}${r.z ? `, oddane: ${pktow(r.z)}` : ''}${r.j ? `; ${r.j > 1 ? 'dwa jokery' : 'joker'}` : ''}`); if (s.zyw.some(Boolean)) dobierz(s, 5 - s.reka.length); }
    else { s.poz[r.p] = r.m; if (s.jeden) s.poz = [r.m, r.m]; s.go.push(usun(s.reka, r.k)); dobierz(s, 1); }
    stan(s);
  },
  wynik(s) { const n = s.pkt.length, z = s.zyw.filter(Boolean).length; return { punkty: [s.wygrana ? n : 0], opis: s.czemu === 'malo' ? `<strong>Przegrana</strong>: potwory pobite, ale zostało tylko ${pktow(n)}, a trzeba 10` : s.wygrana ? `<strong>Wygrana</strong>: wzgórze odzyskane, ${kart(n)} na punkty, ${medal(n)}` : `<strong>Przegrana</strong>: zostało potworów: ${z}. ${s.czemu === 'reka' ? 'Skończyły się karty' : 'Wszystkie pozostałe karty razem są już za słabe'}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] ? `Wygrana, ${medal(m.punkty[0])} (${kart(m.punkty[0])})` : 'Przegrana' } : null,
  losuj(s, _, l) { const d = kopia(s); tasuj(d.talia, l); return d; },
  ocena: s => [s.wygrana ? 60 + s.pkt.length : 3 * (10 - s.zyw.filter(Boolean).length) + (s.czemu === 'malo' ? s.pkt.length : s.koniec ? 0 : 2)],
  szybki(s, L, l) { return gracz(s, L, l); },
  zdarzenia: s => s.zd,
  tokeny: (s, r) => r.st !== undefined ? ['m' + r.st] : r.o !== undefined ? ['k' + r.o, 'odp'] : r.a ? [...r.a.map(k => 'k' + k), 'm' + r.m, ...['j1', 'j2'].slice(0, r.j)] : s.jeden ? ['k' + r.k, 'm' + r.m] : ['k' + r.k, 'p' + r.p, 'm' + r.m],
  potwierdz(s, r) { if (r.st !== undefined) return 'Zacznij tutaj'; if (r.o !== undefined) return `Odpoczynek: odrzuć ${naz(r.o)}`; if (!r.a) return `Ruch za ${naz(r.k)}${r.z ? ` i ${pktow(r.z)}` : ''}: ${s.jeden ? 'Jack i Jill' : KTO[r.p]}`; const x = rozklad(s, r.m, r.a, r.j); return `${x.c.length ? `Celowanie ${x.c.map(naz).join(' ')}, atak` : 'Atak'} ${x.b.map(naz).join(' ')} na ${naz(s.tor[r.m])}: ${x.pkt ? `dokładnie, ${kart(x.pkt)} na punkty` : (x.nad ? `nadwyżka ${x.nad}` : 'bez punktów')}${r.z ? `, oddajesz ${pktow(r.z)}` : ''}`; },
  etykieta: (s, r) => r.st !== undefined ? 'start' : r.o !== undefined ? `odpoczynek, ${karta(r.o)}` : r.a ? `atak na ${karta(s.tor[r.m])}: ${karty(r.a)}${r.j ? ' z jokerem' : ''}${za(r)}` : `ruch za ${karta(r.k)}: ${s.jeden ? 'Jack i Jill' : KTO[r.p]} na ${s.zyw[r.m] ? karta(s.tor[r.m]) : 'puste pole'}${za(r)}`,
  opis: (s, r) => r.a ? '' : r.st !== undefined ? '' : G.etykieta(s, r),
  bezPunktow: true, bezDziennika: true, bezTy: true, jednostka: 'wygrana 60 i karty punktowane, inaczej 3 za potwora', testM: 6,
  widok(s, ja, U) {
    const C = s.koniec ? [] : cele(s), start = s.start !== undefined, kto = i => start ? '' : s.jeden ? (s.poz[0] === i ? '⚔🏹' : '') : (s.poz[0] === i ? '⚔' : '') + (s.poz[1] === i ? '🏹' : ''), P = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [5, 2], [5, 3], [4, 3], [3, 3], [2, 3], [1, 3], [1, 2]];
    const zk = U.zazn.filter(x => x[0] === 'k'), zp = U.zazn.find(x => x[0] === 'p'), koszt = i => { if (!U.gram || !s.moc || zk.length !== 1 || !(s.jeden || zp)) return 0; const p = s.jeden ? 0 : +zp[1], n = R(+zk[0].slice(1)); return i === s.poz[p] ? 0 : Math.min(odl((s.poz[p] + n) % 12, i), odl((s.poz[p] + 12 - n) % 12, i)); };
    const pole = i => { const k = s.tor[i], c = C.includes(i), d = odl(s.poz[1], i), w = kto(i), daleko = c && !start && czer(k), kz = koszt(i); return `<div class="wz${c ? ' cel1' : ''}" style="grid-area:${P[i][1]}/${P[i][0]}">${U.cel('m' + i, `<b>${s.zyw[i] ? karta(k) + (s.kor === i ? '👑' : '') : '·'}</b><i>${w ? `<span class="pion">${w}</span>` : ''}${s.zyw[i] ? `<span>${daleko ? d ? `odl. ${d === 6 ? 6 : `${d}|${12 - d}`}` : 'za blisko' : OBR[R(k)]}</span>` : ''}${kz && kz <= bank(s) ? `<span>−${kz} pkt</span>` : ''}</i>`, 'pole')}</div>`; };
    const zm = U.zazn.find(t => t[0] === 'm' && C.includes(+t.slice(1))), atak = zm && zk.length && !zp && dojdzie(s, +zm.slice(1)) ? bilans(s, +zm.slice(1), zk.map(x => +x.slice(1)), U.zazn.filter(x => x[0] === 'j').length) : '';
    const zapas = suma(s.reka) + suma(s.talia) + bank(s) - zostalo(s), guz = !U.gram || start || !s.reka.length ? '' : (s.jeden ? '' : U.cel('p0', KTO[0], 'kosz') + U.cel('p1', KTO[1], 'kosz')) + (s.talia.length ? U.cel('odp', 'Odpoczynek', 'kosz') : '') + Array.from({ length: s.jok }, (_, i) => U.cel('j' + (i + 1), '★ joker', 'kosz')).join('');
    return { info: [`potwory <b>${s.zyw.filter(Boolean).length}</b>`, `studnia <b>${s.talia.length}</b>`, `zapas siły <b>${zapas}</b>`, `punkty <b>${s.pkt.length}</b>${s.moc && s.pkt.length ? ' (każdy to ±1)' : ''}`],
      srodek: `<div class="wzgorze">${s.tor.map((_, i) => pole(i)).join('')}<div class="studnia">${C.length ? `teraz: <b>${{ 11: 'walety', 12: 'damy', 13: 'króle' }[R(s.tor[C[0]])]}</b>, obrona <b>${OBR[R(s.tor[C[0]])]}</b>` : ''}</div></div>`,
      reka: s.reka.length ? `<div class="karty">${sortuj(s.reka).map(k => U.kz(k)).join('')}</div>${guz ? `<div class="karty">${guz}</div>` : ''}` : '',
      pytanie: !U.gram ? '' : start ? 'Na którym pustym polu zaczynacie?' : !U.zazn.length ? s.jeden ? 'Karta i pole: ruch. Karty i potwór: atak.' : 'Karta, postać i pole: ruch. Karty i potwór: atak.' : atak ? atak[0].toUpperCase() + atak.slice(1) + '.' : U.zazn.some(t => t[0] === 'p') ? 'Dokąd?' : U.zazn.some(t => t[0] === 'm' && s.zyw[t.slice(1)]) ? 'Dobierz karty do ataku.' : 'Więcej kart, potwór, postać albo odpoczynek.' };
  },
  wyjasnij: s => ['Liczba pod kartą to <b>obrona</b> potwora. Najpierw giną wszystkie walety (10), potem damy (15), potem króle (20). Teraz można bić pola w grubej ramce.',
    '<b>⚔ Jack</b> bije czarne ♣ ♠, gdy stoi na ich polu. Karty w kolorze potwora się nie liczą.', '<b>🏹 Jill</b> bije czerwone ♦ ♥, gdy <b>nie</b> stoi na ich polu. Pod celem są dwie odległości, np. „odl. 3|9”: jedną z nich trzeba dokładnie ułożyć z kart (celowanie, kolor dowolny), a resztą kart uderzyć. Zaznacz wszystkie karty naraz: Stolik sam podzieli je tak, żeby dały najwięcej punktów.',
    'Atak <b>równy obronie</b>: jego karty idą na punkty. Po ataku dobierasz do pięciu kart, po ruchu i odpoczynku jedną.', '<b>★ Joker</b>, dwa na grę: Jackowi pozwala użyć jednej karty w kolorze potwora, Jill wycelować o 1 za dużo albo za mało.',
    '<b>Zapas siły</b>: suma wszystkich kart, które jeszcze masz (ręka i studnia), minus obrona wszystkich potworów. Tyle możesz jeszcze wydać na ruchy, celowanie i nadwyżki.' + (s && s.moc ? ' Punkty też się wliczają, bo można nimi dopłacić do ataku.' : ' Poniżej zera gra jest przegrana.'),
    ...(s && s.moc ? ['<b>Punkty</b> możesz oddawać: każdy zmienia o 1 długość ruchu, celowanie albo siłę ataku. Cena ruchu pojawia się na polu, gdy zaznaczysz kartę i postać, a cena ataku na przycisku. Atak dopłacony punktami sam nie punktuje. Na końcu trzeba mieć <b>co najmniej 10</b>.'] : []), ...(s && s.kor >= 0 ? ['👑 Król z koroną musi zginąć ostatni.'] : [])],
  karty: s => [...s.tor, ...s.reka, ...s.talia, ...s.go, ...s.pkt], talia: T52,
};
// Szybki gracz: płaci wartością kart (zapas = siła talii minus obrona potworów), a zyskuje na ataku, na dojściu do celu i na ręce, która po ruchu kogoś pobije.
// WAGI strojone grą samego szybkiego gracza (sim/jackjill.mjs, STROJ=1). Kolejno: atak, nadwyżka, celowanie, joker, punkt, odpoczynek, Jack zostawia cel, Jack na cel, ma czym bić, Jack na przyszły cel, Jill bliżej, Jill ma strzał po ruchu, wartość niskiej karty, odrzucona karta w kolorze celu, zysk drogi Jacka, oddany punkt.
export const WAGI = [40, 2.27, 3.01, 11.38, .63, 2.97, 29.07, 22.73, 5.79, 3.05, .08, 6.99, .89, 1.29, -.51, 6];
function strzal(s, z, m, h) { // czy Jill z pola z trafi potwora m kartami h (bez jokera)
  const d = odl(z, m), kol = S(s.tor[m]), ob = OBR[R(s.tor[m])], n = h.length; if (!d) return false;
  for (let q = 1; q < 1 << n; q++) { let c = 0, b = 0; for (let i = 0; i < n; i++) if (q >> i & 1) c += R(h[i]); else if (S(h[i]) !== kol) b += R(h[i]); if ((c === d || c === 12 - d) && b >= ob) return true; } return false; }
function gracz(s, L, l) {
  const W = WAGI, C = cele(s), CZ = C.filter(m => !czer(s.tor[m])), CR = C.filter(m => czer(s.tor[m])), nast = C.length ? R(s.tor[C[0]]) + 1 : 0; let naj = L[0], nv = -1e9;
  const bije = (m, bez) => { let x = 0; const kol = S(s.tor[m]); for (const k of s.reka) if (k !== bez && S(k) !== kol) x += R(k); return x >= OBR[R(s.tor[m])]; }, wKol = k => { let n = 0; for (const m of C) if (S(s.tor[m]) === S(k)) n++; return n / C.length; };
  const stoi = CZ.includes(s.poz[0]), pam = new Map(), strz = (z, bez) => { const q = z * 256 + bez; if (!pam.has(q)) { const h = s.reka.filter(k => k !== bez); pam.set(q, CR.some(m => strzal(s, z, m, h))); } return pam.get(q); }, blisko = z => { let d = 9; for (let i = 0; i < 12; i++) if (s.zyw[i] && !czer(s.tor[i]) && i !== z) d = Math.min(d, odl(z, i) + (C.includes(i) ? 0 : 2)); return d; };
  for (const r of L) { let v = r.z ? -r.z * W[15] : 0; const placi = k => R(k) + W[12] * (R(k) < 4) - W[13] * wKol(k);
    if (r.st !== undefined) v = 0;
    else if (r.a) { const x = rozklad(s, r.m, r.a, r.j); v += W[0] - W[1] * x.nad - W[2] * suma(x.c) - W[3] * r.j + W[4] * x.pkt; for (const k of r.a) v -= W[12] * (R(k) < 4); }
    else if (r.o !== undefined) v += -placi(r.o) - W[5];
    else { v += -placi(r.k); if (r.p === 0 || s.jeden) { if (stoi) v -= W[6]; if (CZ.includes(r.m)) v += W[7] + (bije(r.m, r.k) ? W[8] : 0); else if (s.zyw[r.m] && !czer(s.tor[r.m]) && R(s.tor[r.m]) === nast) v += W[9]; if (W[14]) v += W[14] * (blisko(s.poz[0]) - blisko(r.m)); }
      if (r.p === 1 || s.jeden) { for (const m of CR) v += ((odl(s.poz[1], m) || 7) - (odl(r.m, m) || 7)) * W[10] / CR.length; if (CR.length && strz(r.m, r.k)) v += W[11]; } }
    v += l() * .5; if (v > nv) { nv = v; naj = r; } }
  return naj;
}
G.bot = { ...G, ruchy(s) { if (s.koniec || s.start !== undefined) return G.ruchy(s); let L = ruchyW(s, true); const b = USTAW.bez; if (b) { const M = L.filter(r => !(b === 'joker' && r.j) && !(b === 'odp' && r.o !== undefined) && !(b === 'jill' && r.p === 1) && !(b === 'pkt' && r.a && rozklad(s, r.m, r.a, r.j).pkt)); if (M.length) L = M; } return L; } };
export default G;
