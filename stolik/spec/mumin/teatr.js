// Teatr (Muminki, talia z roślinami): koop lewowa; rośliny to rekwizyty, każdy trafia do właściwej osoby we właściwym akcie. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-teatr.txt, sim/teatr.js.
// Silnik lewowy jak w The Crew (gry/crew.js), ale zadania to rekwizyty z aktami; szept, Włóczykij i Ryjek jako ruchy.
import { S, R, K, talia, karta, ile_ } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, srodekLewy, bierze, bije, dowiedz } from '../../wspolne/lewy.js'; import { ROSLINY } from '../talie.js';
const JP = K(3, 11), TALIA = [...talia(1, 9), ...[0, 1, 2, 3].map(c => K(c, 11))], PROGRAM = Object.keys(ROSLINY).map(Number), RZYM = ['I', 'II', 'III'];
const AKTY = { 13: [4, 9, 13], 10: [3, 7, 10], 8: [3, 5, 8] }, PREMIERA = { 2: 8, 3: 6, 4: 5, 5: 4 }, WIECZOR = { 2: 5, 3: 4, 4: 3, 5: 2 };
const kol = k => R(k) === 11 ? 4 : S(k), akt = (s, i) => AKTY[s.ileLew].findIndex(x => i < x), aktTeraz = s => akt(s, s.wt.length);
const nazwa = k => `${ROSLINY[k]} ${karta(k)}`, imie = (s, p) => s.imiona[p];
const wolne = s => s.rek.filter(x => x.p === null), wBrak = s => Math.min(...s.liczba), mozeBrac = (s, p) => s.liczba[p] <= wBrak(s);
const ryjekMoze = s => s.pomoc && !s.ryUz, wlMoze = s => s.pomoc && !s.wlUz;
function nastepnyRek(s) { const w = wolne(s); if (!w.length) { return startRyjek(s); } let p = (s.tura + 1) % s.n; while (!mozeBrac(s, p)) p = (p + 1) % s.n; s.tura = p; }
function startRyjek(s) { s.tura = s.dow; if (s.rek.length > 1 && ryjekMoze(s)) { s.faza = 'ryjek'; return; } startSzept(s); }
const moze_ = (s, p) => s.pomoc && !s.wl && !s.szUz[p] && !(s.osob === 2 && p === 2) && s.rece[p].some(k => R(k) !== 11);
function kolejkaSzeptu(s, ktorzy, po, pierw) { const k = ktorzy.filter(p => moze_(s, p)); if (!k.length) { s.faza = 'gra'; s.tura = po; return; } Object.assign(s, { szKol: k, szPo: po, szPierw: pierw, faza: 'szept', tura: k[0] }); }
function startSzept(s) { kolejkaSzeptu(s, Array.from({ length: s.n }, (_, i) => (s.dow + i) % s.n), s.dow, true); }
function nastepnySzept(s) { s.szKol.shift(); if (s.szKol.length) { s.tura = s.szKol[0]; return; } s.faza = 'gra'; s.tura = s.szPo; s.szPierw = false; }
const cudzeK = (s, d = 1) => s.rece[s.tura].filter(c => R(c) !== 11 && !s.wl && s.rek.some(x => x.k === c && x.st === 0 && x.p !== null && x.p !== s.tura && x.akt <= aktTeraz(s) + d));
function sprawdz(s) { // po lewie: rekwizyty, które padły; rekwizyt, któremu minął akt
  if (s.rek.some(x => x.st === 2)) { s.koniec = true; s.ok = false; } else if (s.rek.every(x => x.st === 1)) { s.koniec = true; s.ok = true; } else if (s.wt.length >= s.ileLew) { s.koniec = true; s.ok = false; }
  else { const a = aktTeraz(s); if (s.rek.some(x => x.st === 0 && x.akt < a)) { s.koniec = true; s.ok = false; } } }
const szeptBota = (s, L) => { const c = cudzeK(s, s.szPierw ? 0 : 1).filter(k => L.includes(k)); if (c.length) return c[0]; if (s.szPierw) { const dz = L.filter(k => typeof k === 'number' && R(k) === 9 && s.rek.some(x => x.p === s.tura && S(x.k) === S(k))); if (dz.length) return dz[0]; } return 'bez szeptu'; };
const G = {
  id: 'teatr', nazwa: 'Teatr', krotko: 'Razem z botami: rośliny to rekwizyty, każdy musi trafić do właściwej osoby we właściwym akcie (w stronę The Crew)', plik: 'spec-coop-klimat/coop-klimat-muminki-teatr.txt', talia: 'rosliny',
  wersja: 'Rozdającym jestem zawsze ja (przy W♠ poza grą dyrektorem jest gracz po mojej lewej). Szept: raz na gracza, jedna odkryta karta, przed pierwszą lewą („Później” zostawia szept na potem) albo między dowolnymi lewami (w swoim ruchu „Szept po tej lewie”, gdy wychodzę: „Szept teraz”). Trzecia ręka jawna nie szepcze. Włóczykij: rozmowa = wszystkie ręce odkryte do końca przedstawienia, do wyboru na początku II albo III aktu. Ryjek: przed szeptem. We dwoje trzecią (jawną) rękę prowadzę ja. Wynik drabiny: ile przedstawień do premiery.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['4', '4 osoby'], ['3', '3 osoby'], ['5', '5 osób'], ['2', '2 osoby (trzecia ręka jawna)']] }, { id: 'tryb', nazwa: 'Tryb', lista: [['drabina', 'drabina: od dwóch rekwizytów do premiery'], ['wieczor', 'na jeden wieczór (jedno przedstawienie)']] }, { id: 'pomoc', nazwa: 'Pomoce', lista: [['tak', 'szept, Włóczykij i Ryjek'], ['nie', 'bez pomocy']] }],
  mecz: o => ({ n: o.osob === '2' ? 3 : +o.osob, osob: +o.osob, poziom: o.tryb === 'drabina' ? 2 : WIECZOR[o.osob], do: PREMIERA[o.osob], proby: 0, lista: [], wl: 0, ry: 0 }),
  nazwy: m => m.osob === 2 ? ['Ty', 'Bot', 'Ręka jawna'] : { 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'], 5: ['Ty', 'Lewy', 'Górny 1', 'Górny 2', 'Prawy'] }[m.n],
  steruje: (s, p) => s.osob === 2 && p === 2 ? 0 : p,
  kolorKarty: (s, k) => kol(k), silaKarty: (s, k) => R(k) === 11 ? 10 + S(k) : R(k), wLewie: s => s.n,
  rozdaj(m, los) {
    const n = m.n, t = tasuj(TALIA.slice(), los), per = Math.floor(40 / n), rece = Array.from({ length: n }, (_, i) => t.slice(i * per, (i + 1) * per)), wyp = t.slice(n * per), s = nowaGraLewowa(rece, 4, 0);
    const j = rece.findIndex(r => r.includes(JP)), dow = j >= 0 ? j : 1 % n; s.tura = dow;
    const prog = tasuj(PROGRAM.filter(k => !wyp.includes(k)), los).slice(0, Math.min(m.poziom, 8)), nz = G.nazwy(m);
    Object.assign(s, { n, osob: m.osob, imiona: nz, dow, wyp, ileLew: per, wt: [], wc: [], ok: null, pomoc: m.o.pomoc === 'tak', wlUz: m.wl, ryUz: m.ry, wl: 0, ry: 0, faza: 'rek', liczba: Array(n).fill(0), szUz: Array(n).fill(0), zap: Array(n).fill(0), szKol: [], szPo: dow, szPierw: false, szN: 0, szPo1: 0,
      rek: prog.map((k, i) => ({ k, akt: i % 3 + (prog.length === 2 ? 1 : 0), p: null, st: 0 })), wie: rece.map((_, p) => p === dow ? [] : []), rece0: rece.map(r => r.slice()) });
    if (j >= 0) for (let q = 0; q < n; q++) if (q !== j) dowiedz(s, q, j, JP);
    if (prog.length === 2) { s.rek[0].akt = 1; s.rek[1].akt = 2; } if (m.osob === 2) for (let q = 0; q < n; q++) if (q !== 2) for (const k of rece[2]) dowiedz(s, q, 2, k);
    return s;
  },
  ruchy(s) {
    const p = s.tura; if (s.faza === 'rek') return wolne(s).map(x => 'R' + s.rek.indexOf(x));
    if (s.faza === 'ryjek') { const L = ['bez Ryjka']; for (let i = 0; i < s.rek.length; i++) for (let j = i + 1; j < s.rek.length; j++) { if (s.rek[i].p !== s.rek[j].p) L.push({ a: 'ryjek', i, j, c: 'w' }); if (s.rek[i].akt !== s.rek[j].akt) L.push({ a: 'ryjek', i, j, c: 'a' }); } return L; }
    if (s.faza === 'szept') return ['bez szeptu', ...s.rece[p].filter(k => R(k) !== 11)];
    const L = doKoloru(G, s).slice(); if (moze_(s, p) && s.rece[p].length > 1 && s.wt.length < s.ileLew - 1) { if (!s.lewa.length) L.push('szept'); else if (!s.zap[p]) L.push('szept po lewie'); }
    if (!s.lewa.length && wlMoze(s) && [AKTY[s.ileLew][0], AKTY[s.ileLew][1]].includes(s.wt.length)) L.push('rozmowa'); return L;
  },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'rek') { const x = s.rek[+r.slice(1)]; x.p = p; s.liczba[p]++; nastepnyRek(s); return; }
    if (s.faza === 'ryjek') { if (r !== 'bez Ryjka') { const a = s.rek[r.i], b = s.rek[r.j], f = r.c === 'w' ? 'p' : 'akt', t = a[f]; a[f] = b[f]; b[f] = t; s.ry = 1; s.ryUz = 1; } startSzept(s); return; }
    if (s.faza === 'szept') { if (r !== 'bez szeptu') { s.szUz[p] = 1; s.szN++; if (s.wt.length) s.szPo1++; for (let q = 0; q < s.n; q++) if (q !== p) dowiedz(s, q, p, r); } nastepnySzept(s); return; }
    if (r === 'szept') { kolejkaSzeptu(s, [p], p, false); return; }
    if (r === 'szept po lewie') { s.zap[p] = 1; return; }
    if (r === 'rozmowa') { s.wl = 1; s.wlUz = 1; for (let a = 0; a < s.n; a++) for (let b = 0; b < s.n; b++) if (a !== b) for (const k of s.rece[b]) if (!s.wie[a].some(x => x.p === b && x.k === k)) dowiedz(s, a, b, k); return; }
    const w = poloz(G, s, r); if (w < 0) return; const t = s.ost.lewa, a = aktTeraz(s); s.wc.push(bierze(G, s, t).k); s.wt.push(w);
    for (const x of t) { const q = s.rek.find(y => y.k === x.k); if (q) q.st = q.p === w && q.akt === a ? 1 : 2; } sprawdz(s);
    const zap = Array.from({ length: s.n }, (_, i) => (w + i) % s.n).filter(q => s.zap[q]); s.zap.fill(0); if (!s.koniec && zap.length) kolejkaSzeptu(s, zap, w, false); // zapowiedziany szept: między lewami
  },
  wynik(s) { const zle = s.rek.filter(x => x.st !== 1); return { punkty: Array(s.n).fill(s.ok ? 1 : 0), opis: `<strong>${s.ok ? 'Brawa: wszystkie rekwizyty na miejscu' : 'Klapa'}</strong>${s.ok ? '' : `<br>nie zdążyły: ${zle.map(x => `${ROSLINY[x.k]} (${imie(s, x.p)}, akt ${RZYM[x.akt]})`).join('; ')}`}` }; },
  zamknij(m, s) { m.lista.push({ c: s.rek.length, ok: s.ok }); m.proby++; if (s.wl) m.wl = 1; if (s.ry) m.ry = 1; if (s.ok && m.o.tryb === 'drabina') m.poziom++; },
  koniecMeczu: m => m.o.tryb === 'drabina' ? (m.poziom > m.do ? { wygrana: true, tekst: `Premiera po ${ile_(m.proby, 'przedstawieniu', 'przedstawieniach', 'przedstawieniach')}` } : null) : m.nr ? { wygrana: m.lista[0].ok, tekst: m.lista[0].ok ? 'Udane przedstawienie' : 'Klapa' } : null,
  tytul: m => m.o.tryb === 'drabina' ? `Przedstawienie ${m.proby + 1}, rekwizytów ${Math.min(m.poziom, m.do)}` : `Wieczór: ${m.poziom} rekwizytów`, bezPunktow: true, bezKonca: true, jednostka: 'szansa na udane przedstawienie, w procentach', testM: 120,
  zapisHTML: m => `<p>Przedstawień: <b>${m.proby}</b>.</p><table><tr><th>próba</th><th>rekwizytów</th><th></th></tr>${m.lista.map((x, i) => `<tr><td>${i + 1}</td><td>${x.c}</td><td>${x.ok ? 'brawa' : 'klapa'}</td></tr>`).join('')}</table>`,
  ocena(s) { const x = s.ok ? 100 : 100 * s.rek.filter(y => y.st === 1).length / Math.max(1, s.rek.length) * .6; return Array(s.n).fill(x); },
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { widoczne: s.osob === 2 ? [2] : [] }),
  // bot szepcze cudzy rekwizyt z ręki (akt III dopiero, gdy trwa akt II); na początku także dziewiątkę w kolorze własnego rekwizytu; inaczej „później”
  rada(s, los) { if (s.koniec) return null; if (s.faza === 'szept') return szeptBota(s, G.ruchy(s)); if (s.faza === 'gra' && cudzeK(s).length) return G.ruchy(s).find(r => r === 'szept' || r === 'szept po lewie') || null; return null; },
  kandydaci: (s, L) => s.faza === 'gra' ? L.filter(r => r !== 'szept' && r !== 'szept po lewie') : L,
  szybki(s, L, los) {
    const rnd = t => t[Math.floor(los() * t.length)], p = s.tura;
    if (s.faza === 'rek') { let b = L[0], bv = -99; for (const r of L) { const x = s.rek[+r.slice(1)], c = x.k, ma = s.rece[p].includes(c), v = s.rece[p].filter(k => S(k) === S(c) && R(k) > R(c)).length + (ma ? (R(c) >= 8 ? 1 : -1.5) : .3) + s.rece[p].filter(k => R(k) === 11).length * .3 + los() * .6; if (v > bv) { bv = v; b = r; } } return b; }
    if (s.faza === 'ryjek') return los() < .35 ? rnd(L.slice(1)) : L[0];
    if (s.faza === 'szept') return szeptBota(s, L);
    if (cudzeK(s).length) { const sz = L.find(r => r === 'szept' || r === 'szept po lewie'); if (sz) return sz; }
    if (L.includes('rozmowa') && los() < .6 && s.rek.some(x => x.st === 0)) return 'rozmowa';
    const k = L.filter(x => typeof x === 'number'); if (k.length === 1) return k[0]; if (los() < .15) return rnd(k);
    const a = aktTeraz(s), w = s.lewa.length ? bierze(G, s) : null; let best = k[0], bv = -1e9;
    for (const c of k) { const pr = s.rek.find(x => x.k === c && x.st === 0), wins = !w || bije(G, s, c, w.k), inTr = s.lewa.map(y => s.rek.find(x => x.k === y.k && x.st === 0)).filter(Boolean); let v = los() * 1.5;
      if (pr) { if (pr.akt !== a) v -= 6; else if (pr.p === p) v += wins && s.lewa.length === s.n - 1 ? 8 : wins && R(c) >= 8 ? 2 : -1; else v += w && w.p === pr.p ? 6 : -2; }
      for (const x of inTr) { if (x.p === p) v += wins ? (kol(c) === 4 ? 5 : 4) : -1; else v += wins ? -4 : 1; }
      if (!s.lewa.length && !pr) for (const x of s.rek) if (x.st === 0 && x.akt === a && S(x.k) === S(c)) v += x.p === p ? (R(c) > R(x.k) ? 1.5 : 0) : (R(c) < 9 && s.rece[p].includes(x.k) ? 0 : 1);
      if (kol(c) === 4 && !inTr.length) v -= 1.5; if (v > bv) { bv = v; best = c; } } return best; },
  tokeny: (s, r) => ['p' + r.i, 'p' + r.j, r.c === 'w' ? 'zw' : 'za'],
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : r === 'bez szeptu' ? (s.szPierw ? 'Później' : 'Jednak nie') : r === 'szept' ? 'Szept teraz' : r === 'szept po lewie' ? 'Szept po tej lewie' : r === 'bez Ryjka' ? 'Bez Ryjka' : r === 'rozmowa' ? 'Włóczykij: rozmowa (odkryte ręce)' : r[0] === 'R' ? `${ROSLINY[s.rek[+r.slice(1)].k]} (akt ${RZYM[s.rek[+r.slice(1)].akt]})` : `Ryjek: ${r.c === 'w' ? 'zamiana właścicieli' : 'zamiana aktów'} ${ROSLINY[s.rek[r.i].k]} i ${ROSLINY[s.rek[r.j].k]}`,
  opis(s, r) { if (typeof r === 'number') return s.faza === 'szept' ? `szepcze: pokazuje ${karta(r)}` : null; if (r === 'szept') return 'zapowiada szept'; if (r === 'szept po lewie') return 'zapowiada szept po tej lewie'; if (r === 'bez szeptu') return s.szPierw ? 'bez szeptu na razie' : 'jednak nie szepcze'; if (r === 'rozmowa') return 'Włóczykij: rozmowa, wszystkie ręce odkryte'; if (typeof r === 'object') return `Ryjek zamienia ${r.c === 'w' ? 'właścicieli' : 'akty'}: ${ROSLINY[s.rek[r.i].k]} i ${ROSLINY[s.rek[r.j].k]}`; if (r[0] === 'R') return `bierze rekwizyt: ${ROSLINY[s.rek[+r.slice(1)].k]} (akt ${RZYM[s.rek[+r.slice(1)].akt]})`; return r; },
  etap: s => s.faza,
  widok(s, ja, U) {
    const znane = p => s.wie[ja].filter(x => x.p === p).map(x => x.k), ryj = U.gram && s.faza === 'ryjek', L = U.gram ? G.ruchy(s) : [], ryTok = new Set(L.filter(r => typeof r === 'object').flatMap(r => G.tokeny(s, r)));
    const rekHTML = s.rek.map((x, i) => { const st = x.st === 1 ? '✓ ' : x.st === 2 ? '✗ ' : '', t = `${st}${U.zk('rek')} ${nazwa(x.k)} · ${U.zk('akt')} akt ${RZYM[x.akt]} · ${x.p === null ? 'wolny' : imie(s, x.p)}`; return ryTok.has('p' + i) ? U.cel('p' + i, t, 'stos') : `<span class="zad${x.st === 1 ? ' ok' : x.st === 2 ? ' zle' : ''}">${t}</span>`; }).join('<br>');
    const g = {}; for (let p = 0; p < s.n; p++) g[p] = { rola: p === s.dow ? `${U.zk('dyr')} dyrektor` : '', info: `${s.faza === 'rek' ? '' : ile_(s.lewy[p], 'lewa', 'lewy', 'lew') + ' · '}rekwizytów ${s.rek.filter(x => x.p === p).length}${s.zap[p] ? ` · ${U.zk('sz')} szept po tej lewie` : s.szUz[p] ? ` · ${U.zk('sz')} szept użyty` : ''}${znane(p).length && p !== ja && !(s.osob === 2 && p === 2) ? `<br>widać: ${znane(p).map(karta).join(' ')}` : ''}`, karty: p !== ja && (s.koniec || (s.osob === 2 && p === 2)) ? (s.osob === 2 && p === 2 && !s.koniec ? U.reka(s.rece[2], { grupa: kol, sila: k => G.silaKarty(s, k), kolejnosc: [4, 3, 2, 0, 1], klik: U.gram && G.steruje(s, s.tura) === ja && s.tura === 2 }) : U.tekst(s.rece[p], { grupa: kol, sila: k => G.silaKarty(s, k), kolejnosc: [4, 3, 2, 0, 1] })) : '' };
    const akty = AKTY[s.ileLew], nr = Math.min(s.wt.length + 1, s.ileLew), a = Math.min(aktTeraz(s), 2);
    return { info: [s.faza === 'gra' || s.koniec ? `${U.zk('akt')} akt ${RZYM[Math.max(0, a)]}, lewa ${nr} z ${s.ileLew}` : 'przed przedstawieniem'], gracze: g,
      srodek: `<div class="opis">${rekHTML}</div>${ryj ? `<div class="rzad">${U.cel('zw', 'zamień właścicieli', 'stos')}${U.cel('za', 'zamień akty', 'stos')}</div>` : ''}${s.faza === 'gra' || s.koniec ? srodekLewy(s, U, s.n, ja) : ''}${s.wyp.length ? `<div class="opis">poza grą: ${s.wyp.map(karta).join(' ')}${s.wyp.some(k => ROSLINY[k]) ? ' (rekwizyt odpada)' : ''}</div>` : ''}${s.wl ? `<div class="opis">${U.zk('wl')} Włóczykij: ręce odkryte</div>` : ''}`,
      reka: s.koniec ? U.tekst(s.rece[ja], { grupa: kol, sila: k => G.silaKarty(s, k), kolejnosc: [4, 3, 2, 0, 1] }) : U.reka(s.rece[ja], { grupa: kol, sila: k => G.silaKarty(s, k), kolejnosc: [4, 3, 2, 0, 1] }),
      pytanie: s.faza === 'rek' ? `${imie(s, s.tura)}: który rekwizyt bierzesz?` : s.faza === 'ryjek' ? 'Ryjek (raz na wieczór): zamień dwa rekwizyty: dotknij dwóch, potem sposób, albo „Bez Ryjka”.' : s.faza === 'szept' ? `Szept (raz na przedstawienie): dotknij karty (nie Tatusia), którą pokażesz wszystkim, albo „${s.szPierw ? 'Później' : 'Jednak nie'}”.` : '' };
  },
  wyjasnij: s => [...(s ? s.rek.map(x => `${nazwa(x.k)}: ${x.p === null ? 'jeszcze wolny' : imie(s, x.p)}, akt ${RZYM[x.akt]}${x.st === 1 ? ' (gotowy)' : x.st === 2 ? ' (klapa)' : ''}`) : []), 'Rekwizyt jest gotowy, gdy roślina padła w lewie, którą wziął jego właściciel, w jego akcie. Padła inaczej: klapa. Gracie razem; Tatusie (walety) to atu, W♠ najwyższy.', 'Szept: raz na gracza, odkryta karta (nie Tatuś). Przed pierwszą lewą albo między lewami: zapowiedz „Szept po tej lewie” w swoim ruchu (gdy wychodzisz: „Szept teraz”), a po lewie wskażesz kartę albo „Jednak nie”.', 'Akty to zakresy lew (np. przy czterech osobach 1-3, 4-7, 8-10).'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.wyp], zbior: TALIA,
};
export default G;
