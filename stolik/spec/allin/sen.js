// Wspólny sen (All In: Predictions, koop lewowa 1-4 os): cztery ręce po 10 kart 2-A, bez atu; dwanaście scen (figur): scena się przyśni, gdy lewę wzięła karta jej klanu i w lewie było dość kart tego klanu.
// Zasady: gry/spec-coop-klimat/coop-klimat-allin-sen.txt; silnik i bot: sim/sen.js (step, pol, sym, deal); układ rąk i prowadzenie: spec/mumin/randki.js.
// Po lewie biorący wybiera jeden symbol z jednej karty lewy: M żeton, S scena na spód, cyfra: ułóż n następnych scen, O ręce odkryte do następnej lewy.
import { S, R, K, talia, karta, karty, kolor, usun, ile_, maxPo } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, srodekLewy } from '../../wspolne/lewy.js'; import { symbole } from '../talie.js'; import { rekaSym } from './pomoc.js';
const TALIA = talia(2, 14).filter(k => R(k) <= 10 || R(k) === 14), SCENY = [0, 1, 2, 3].flatMap(c => [11, 12, 13].map(r => K(c, r))), NAZ = { 11: 'walet', 12: 'dama', 13: 'król' }, KLAN = ['drzewo', 'skarabeusz', 'maska', 'zegar'];
const STE = { 1: [0, 0, 0, 0], 2: [0, 1, 0, 1], 3: [0, 1, 0, 3], 4: [0, 1, 2, 3] }, OTW = { 1: [1, 1, 1, 1], 2: [0, 0, 1, 1], 3: [0, 0, 1, 0], 4: [0, 0, 0, 0] }, POZ = { 6: 'drzemka', 7: 'spokojna noc', 8: 'piękny sen', 9: 'świadomy sen', 10: 'nie chce się wstawać' };
const NAZWY = { 1: ['Ręka dolna', 'Ręka lewa', 'Ręka górna', 'Ręka prawa'], 2: ['Ty', 'Bot', 'Jawna (twoja)', 'Jawna (bota)'], 3: ['Ty', 'Lewy', 'Jawna (twoja)', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] };
const LEGENDA = 'Symbole z lewy: M żeton runy (dwa żetony: scenie wystarczy o jedną kartę klanu mniej) · S scena idzie na spód · cyfra: obejrzyj tyle następnych scen i ułóż je w dowolnej kolejności · O ręce odkryte do następnej lewy.';
const need = c => R(c) - 10, vis = (s, c, p) => s.oko > 0 || s.otw[p] || s.ste[p] === c, imie = (s, p) => NAZWY[s.osob][p], znak = c => kolor(c), sceny = s => s.sc.slice(0, s.win);
const symLewy = s => { const w = []; for (const x of s.ost.lewa) for (const y of symbole(x.k)) if (/[MSO3-5]/.test(y) && !w.some(z => z.y === y)) w.push({ y, k: x.k }); return w; };
// ile ręk ma jeszcze klan, ile kart klanu zostało (sim/sen.js bad): scena trudna, gdy brak rąk albo zapas kart; wg tego, co widzi gracz c
function trudnosc(s, c, sc) { const k = S(sc), n = need(sc); let own = 0, left = 0, ukr = 0; for (let p = 0; p < 4; p++) { if (vis(s, c, p)) { const t = s.rece[p].filter(x => S(x) === k).length; left += t; if (t) own++; } else ukr++; } const pula = TALIA.filter(x => S(x) === k && !s.zeszlo.includes(x) && !s.rece.some((h, p) => vis(s, c, p) && h.includes(x))).length, ukrH = s.rece.filter((_, p) => !vis(s, c, p)).length; left += pula; if (pula) own += Math.min(ukrH, pula); return n > own ? 3 : left < n + 1 ? 2 : 0; }
// polityka graczy w dogrywaniu (sim/sen.js pol): wychodzi w klan widocznej sceny, nie marnuje wysokich kart, gdy lewa i tak idzie do potrzebnego klanu
function pol(s, L, los) {
  if (L.length === 1) return L[0]; const want = [0, 0, 0, 0, 0]; for (const c of sceny(s)) want[S(c)] = Math.max(want[S(c)], need(c)); let best = L[0], bv = -99;
  for (const c of L) { const k = S(c); let v = los(); if (!s.lewa.length) v += want[k] ? 2 + want[k] * .5 : -2; else { let w = s.lewa[0]; for (const t of s.lewa) if (t !== w && (S(t.k) === S(w.k) ? R(t.k) > R(w.k) : false)) w = t; const ws = S(w.k); if (want[ws]) v -= k !== ws ? R(c) * .03 : R(c) * .05; else if (k === ws) v -= R(c) * .05; } if (v > bv) { bv = v; best = c; } } return best;
}
function lewaBierze(s, lewa) { let w = lewa[0]; for (const t of lewa) if (t !== w && S(t.k) === S(w.k) && R(t.k) > R(w.k)) w = t; return w; }
// rozliczenie lewy: scena (karta klanu bierze, dość kart klanu), żetony, potem symbol
function rozlicz(s) {
  const l = s.ost.lewa, w = l.find(x => x.p === s.ost.bierze), k = S(w.k), ile = l.filter(x => S(x.k) === k).length, kand = sceny(s).map((c, i) => ({ c, i })).filter(x => S(x.c) === k);
  s.oko = 0; // wgląd (oko) trwał do końca tej lewy
  const ok = kand.filter(x => need(x.c) <= ile).sort((a, b) => need(b.c) - need(a.c))[0];
  if (ok) return przysnij(s, ok.i, 'lewa spełnia scenę');
  const par = Math.floor(s.tok / 2), z = kand.filter(x => need(x.c) - ile <= par && need(x.c) > ile).sort((a, b) => need(a.c) - need(b.c));
  if (z.length) { s.zet = z.map(x => ({ i: x.i, d: need(x.c) - ile })); if (s.auto) { const x = s.zet[0]; s.tok -= 2 * x.d; return przysnij(s, x.i, `za ${2 * x.d} żetony scena się przyśni`); } s.faza = 'zeton'; return; }
  symbolFaza(s);
}
function przysnij(s, i, jak) { const c = s.sc.splice(i, 1)[0]; s.sny.push(c); s.hit++; if (i < s.win && s.pozn > 0) s.pozn--; lg(s, () => `Scena przyśniona: ${karta(c)} (${NAZ[R(c)]}, ${KLAN[S(c)]}): ${jak}; ${s.hit} z 12`); symbolFaza(s); }
const lg = (s, f) => { if (!s.cichy) s.zd.push(f()); };
function symbolFaza(s) { s.zet = []; if (s.lewy.reduce((a, b) => a + b, 0) >= 10) { s.koniec = true; s.faza = 'koniec'; return; } const op = symLewy(s); if (!op.length || (s.auto)) { if (s.auto && op.length) autoSym(s, op); return nast(s); } s.faza = 'symbol'; }
function nast(s) { s.faza = 'gra'; s.tura = s.ost.bierze; if (s.lewy.reduce((a, b) => a + b, 0) >= 10) { s.koniec = true; s.faza = 'koniec'; } }
function uloz(s, n) { const m = Math.min(n, s.sc.length - s.win); if (m < 2) { lg(s, () => 'Za mało scen do ułożenia'); return nast(s); } s.ul = { n: m, poz: [] }; s.pozn = Math.max(s.pozn, m); s.faza = 'uloz'; }
function autoSym(s, op) { // sim/sen.js sym: spirala, gdy scena jest trudna; ręka z liczbą: ułóż następne sceny; moneta; oko
  const y = op.map(x => x.y), cur = s.sc[0], c = s.ost.bierze;
  if (cur !== undefined && y.includes('S') && trudnosc(s, c, cur) > 0 && s.sc.length > 1) return wykSym(s, { y: 'S', i: 0 });
  const d = y.filter(q => /[345]/.test(q)).map(Number); if (d.length && s.sc.length - s.win > 1) { const n = Math.max(...d), m = Math.min(n, s.sc.length - s.win), a = s.sc.slice(s.win, s.win + m).sort((p, q) => (trudnosc(s, c, p) - trudnosc(s, c, q)) || (need(q) - need(p))); s.sc.splice(s.win, a.length, ...a); s.pozn = Math.max(s.pozn, m); lg(s, () => `Układasz ${m} następnych scen`); return nast(s); }
  if (y.includes('M')) return wykSym(s, { y: 'M' }); if (y.includes('O')) return wykSym(s, { y: 'O' }); nast(s);
}
function wykSym(s, r) {
  if (r.y === 'M') { s.tok++; lg(s, () => `Żeton runy: razem ${s.tok}`); }
  else if (r.y === 'S') { const c = s.sc.splice(r.i ?? 0, 1)[0]; s.sc.push(c); if (s.pozn > 0) s.pozn--; lg(s, () => `Spirala: scena ${karta(c)} idzie na spód, odkryta następna`); }
  else if (r.y === 'O') { s.oko = 1; lg(s, () => 'Oko: do następnej lewy ręce odkryte'); }
  else return uloz(s, +r.y); nast(s);
}
const G = {
  id: 'sen', nazwa: 'Wspólny sen', krotko: 'Koop: lewowa, wspólnie zbieracie lewy pasujące do scen, symbole z lewy zmieniają sceny', plik: 'spec-coop-klimat/coop-klimat-allin-sen.txt', talia: 'allin',
  wersja: 'Układ rąk i prowadzenie jak w Randkach (we dwoje: ręka naprzeciw mnie jest odkryta i moja, ręka naprzeciw bota prowadzi bot; wychodzę ja). Po lewie symbol wybiera ten, kto prowadzi rękę, która wzięła lewę (bot sam). Żetony (dwa na jedną kartę klanu mniej) wolno wydać wielokrotnie; o wydaniu decyduje gracz 0 (wspólna decyzja), pytanie tylko, gdy żetony zmieniają wynik. Oko (O): ręce odkryte do końca następnej lewy. Cyfra: ułożenie następnych scen (znam ich kolejność). Spirala przy dwóch widocznych scenach: wybieram, którą na spód. O kartach cisza to umowa przy stole.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby'], ['1', 'solo']] }, { id: 'cel', nazwa: 'Cel (przyśnionych scen)', lista: [['8', '8: piękny sen (normalnie)'], ['6', '6: drzemka'], ['7', '7: spokojna noc'], ['9', '9: świadomy sen'], ['10', '10: nie chce się wstawać']] }, { id: 'latwo', nazwa: 'Poziom', lista: [['nie', 'normalnie: jedna widoczna scena'], ['tak', 'łatwiej: dwie widoczne sceny']] }],
  mecz: o => ({ n: 4, osob: +o.osob, cel: +o.cel, win: o.latwo === 'tak' ? 2 : 1, hit: 0 }), nazwy: m => NAZWY[m.osob], steruje: (s, p) => s.faza === 'zeton' ? 0 : s.ste[p],
  rozdaj(m, los) {
    const d = tasuj(TALIA.slice(), los), rece = [0, 1, 2, 3].map(i => d.slice(i * 10, i * 10 + 10)), sc = tasuj(SCENY.slice(), los), s = nowaGraLewowa(rece, 4, 0);
    return Object.assign(s, { osob: m.osob, ste: STE[m.osob].slice(), otw: OTW[m.osob].map(Boolean), sc, win: m.win, sny: [], hit: 0, tok: 0, oko: 0, pozn: 0, zet: [], ul: null, cel: m.cel, faza: 'gra', zd: [], ostatnia: [] });
  },
  ruchy(s) {
    if (s.koniec) return []; if (s.faza === 'zeton') return [...s.zet.map(x => ({ a: 'zet', i: x.i, d: x.d })), 'nie'];
    if (s.faza === 'symbol') return [...symLewy(s).flatMap(x => x.y === 'S' && s.win === 2 && s.sc.length > 1 ? [0, 1].map(i => ({ a: 'sym', y: 'S', k: x.k, i })) : [{ a: 'sym', y: x.y, k: x.k }]), 'nic'];
    if (s.faza === 'uloz') return s.sc.slice(s.win, s.win + s.ul.n).filter(c => !s.ul.poz.includes(c)); return doKoloru(G, s);
  },
  graj(s, r) {
    s.zd = [];
    if (s.faza === 'zeton') { if (r === 'nie') symbolFaza(s); else { const x = s.zet.find(q => q.i === r.i); s.tok -= 2 * x.d; przysnij(s, x.i, `za ${2 * x.d} żetony scena się przyśni`); } }
    else if (s.faza === 'symbol') { if (r === 'nic') nast(s); else wykSym(s, r); }
    else if (s.faza === 'uloz') { s.ul.poz.push(r); if (s.ul.poz.length >= s.ul.n || s.sc.slice(s.win, s.win + s.ul.n).every(c => s.ul.poz.includes(c))) { s.sc.splice(s.win, s.ul.poz.length, ...s.ul.poz); s.pozn = Math.max(s.pozn, s.ul.poz.length); lg(s, () => `Ułożone następne sceny: ${karty(s.ul.poz)}`); s.ul = null; nast(s); } }
    else { const w = poloz(G, s, r); if (w >= 0) rozlicz(s); }
    if (s.zd.length) s.ostatnia = s.zd.slice();
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { return { punkty: [s.hit, 0, 0, 0], opis: `<strong>${s.hit >= s.cel ? 'Sen się spełnił' : 'Obudziliście się za wcześnie'}</strong><br>przyśnionych scen ${s.hit} z 12 (cel ${s.cel}: ${POZ[s.cel]}), żetonów ${s.tok}` }; },
  koniecMeczu: m => m.nr < 1 ? null : { wygrana: m.punkty[0] >= m.cel, tekst: `Przyśnionych scen ${m.punkty[0]} z 12: ${m.punkty[0] >= m.cel ? POZ[Math.min(10, m.punkty[0])] || POZ[m.cel] : 'za mało na cel ' + m.cel}` },
  tytul: m => `Cel ${m.cel}: ${POZ[m.cel]}`, bezPunktow: true, jednostka: 'przyśnione sceny', testM: 30,
  ocena: s => Array(4).fill(s.hit),
  losuj(s, kto, los) {
    const c = s.ste[kto], d = losujRece(G, s, c, los, { widoczne: [0, 1, 2, 3].filter(p => vis(s, c, p)) }), ukr = d.sc.slice(s.win + s.pozn); d.sc = [...d.sc.slice(0, s.win + s.pozn), ...tasuj(ukr, los)]; return d;
  },
  rada(s, los) {
    if (s.koniec) return null; const Lr = G.ruchy(s), f = s.faza, c = s.ste[s.tura];
    if (f === 'zeton') return Lr[0]; if (f === 'uloz') { const reszta = Lr.slice().sort((p, q) => (trudnosc(s, c, p) - trudnosc(s, c, q)) || (need(q) - need(p))); return reszta[0]; }
    if (f === 'symbol') { const op = symLewy(s), y = op.map(x => x.y), cur = s.sc[0], zn = (yy, i) => Lr.find(r => r.a === 'sym' && r.y === yy && (i === undefined || r.i === i));
      if (cur !== undefined && y.includes('S') && trudnosc(s, c, cur) > 0 && s.sc.length > 1) return zn('S', s.win === 2 ? 0 : undefined) ?? 'nic'; const d = y.filter(q => /[345]/.test(q)); if (d.length && s.sc.length - s.win > 1) return Lr.find(r => r.a === 'sym' && d.includes(r.y)) ?? 'nic'; if (y.includes('M')) return zn('M'); if (y.includes('O')) return zn('O'); return 'nic'; }
    if (Lr.length === 1) return Lr[0]; const tot = Lr.map(() => 0), N = 40;
    for (let n = 0; n < N; n++) { const d = G.losuj(s, s.tura, los); d.auto = d.cichy = 1; Lr.forEach((k, i) => { const x = kopia(d); G.graj(x, k); for (let g = 0; g < 60 && !x.koniec; g++) G.graj(x, pol(x, G.ruchy(x), los)); tot[i] += x.hit; }); }
    let b = 0; tot.forEach((t, i) => { if (t > tot[b]) b = i; }); return Lr[b];
  },
  szybki(s, Lr, los) { if (s.faza === 'gra') return pol(s, Lr, los); return G.rada(s, los) ?? Lr[0]; },
  etap: s => s.faza,
  etykieta(s, r) { if (typeof r === 'number') return karta(r); if (r === 'nie') return 'Nie wydawaj żetonów'; if (r === 'nic') return 'Bez symbolu'; if (r.a === 'zet') return `Oddaj ${2 * r.d} żetony: scena ${karta(s.sc[r.i])} się przyśni`; return ({ M: 'Moneta: żeton runy', S: `Spirala: scena${r.i !== undefined && s.win === 2 ? ' ' + karta(s.sc[r.i]) : ''} na spód`, O: 'Oko: ręce odkryte do następnej lewy' })[r.y] || `Ręka ${r.y}: ułóż następne sceny`; },
  tokeny: () => null,
  opis(s, r) { const p = s.ste[s.tura], v = (a, b) => p === 0 ? a : b; if (s.faza === 'zeton') return ''; if (s.faza === 'symbol') return r === 'nic' ? `${v('nie używasz', 'nie używa')} symbolu` : `symbol ${r.y} z ${karta(r.k)}`; if (s.faza === 'uloz') return `układa scenę ${karta(r)}`; return null; },
  jawny: () => true,
  zapisHTML: m => `<p>Przyśnionych scen: <b>${m.punkty[0]}</b> z 12 (cel ${m.cel}).</p>`,
  widok(s, ja, U, m) {
    const c = s.ste[ja], N = NAZWY[s.osob], g = {}, ko = s.koniec, gram = U.gram, Lr = gram ? G.ruchy(s) : [], uloz = s.faza === 'uloz';
    for (let p = 0; p < 4; p++) { const wid = vis(s, c, p) || ko; g[p] = { nazwa: N[p], rola: s.otw[p] ? 'odkryta' : '', info: `${ile_(s.lewy[p], 'lewa', 'lewy', 'lew')} · ${ile_(s.rece[p].length, 'karta', 'karty', 'kart')}`, karty: p !== ja && wid ? (ko ? U.tekst(s.rece[p]) : rekaSym(U, s.rece[p], gram && s.ste[s.tura] === c && s.tura === p && s.faza === 'gra', y => y.replace(/[^M3-5SO]/g, ''))) : '' }; }
    const vc = sceny(s), nxt = s.sc.slice(s.win, s.win + s.pozn), pok = uloz ? s.sc.slice(s.win, s.win + s.ul.n) : [];
    const scena = x => `<span class="uklad" title="${NAZ[R(x)]} ${KLAN[S(x)]}: lewę bierze karta klanu, w lewie co najmniej ${need(x)} kart klanu">${karta(x)} <small>${NAZ[R(x)]}: ${need(x)} z klanu</small></span>`;
    const ost = (s.ostatnia || []).length && !ko ? `<div class="opis log">${s.ostatnia.join(' · ')}</div>` : '';
    const sy = s.faza === 'symbol' ? `<div class="opis">Symbole z lewy (jeden z jednej karty): ${symLewy(s).map(x => `${x.y} z ${karta(x.k)}`).join(', ') || 'brak'}</div>` : '', zet = s.faza === 'zeton' ? `<div class="opis">Żetony: ${s.tok} (dwa dają scenie o jedną kartę klanu mniej).</div>` : '';
    const ul = uloz ? `<div class="opis">Następne sceny: ${gram ? `<div class="karty">${pok.map(x => s.ul.poz.includes(x) ? `<span class="karta k${S(x)}" style="opacity:.4">${karta(x)}</span>` : U.cel('k' + x, karta(x), 'karta')).join('')}</div>` : karty(pok)} (dotykaj w kolejności, w jakiej mają przyjść)${s.ul.poz.length ? `<br>ułożone: ${karty(s.ul.poz)}` : ''}</div>` : '';
    return { info: [`sceny przyśnione <b>${s.hit}</b> z 12 (cel ${s.cel})`, `lewa ${Math.min(10, s.lewy.reduce((a, b) => a + b, 0) + 1)} z 10`, `żetony <b>${s.tok}</b>`, s.oko > 0 ? 'oko: ręce odkryte' : 'ręce zakryte'], gracze: g,
      srodek: `<div class="opis"><b>${vc.length > 1 ? 'Sceny' : 'Scena'}:</b> ${vc.map(scena).join(' ') || 'koniec scen'}${nxt.length ? `<br>znasz następne: ${karty(nxt)}` : ''} · w kolejce ${Math.max(0, s.sc.length - s.win)}</div>${ko ? '' : srodekLewy(s, U, 4, ja)}${ul}${sy}${zet}${ost}<div class="opis"><small>${LEGENDA}</small></div>`,
      reka: ko ? U.tekst(s.rece[ja]) : rekaSym(U, s.rece[ja], gram && s.faza === 'gra', y => y.replace(/[^M3-5SO]/g, '')),
      pytanie: s.faza === 'gra' && s.tura !== ja && s.ste[s.tura] === c && !ko ? `Twój ruch: zagraj z ręki „${N[s.tura]}”.` : s.faza === 'zeton' ? `Lewa prawie spełnia scenę. Oddać żetony (${s.zet.map(x => `${2 * x.d} za ${karta(s.sc[x.i])}`).join(', ')}), żeby się przyśniła?` : s.faza === 'symbol' ? (s.ste[s.ost.bierze] === c ? `Lewę wzięła ręka „${N[s.ost.bierze]}”: wybierz jeden symbol z jednej karty lewy albo „Bez symbolu”.` : '') : uloz ? 'Ułóż następne sceny: dotykaj ich w kolejności, w jakiej mają się pojawiać.' : '' };
  },
  wyjasnij: () => ['Dwanaście scen (figur) leży zakrytych, widoczna jest jedna (łatwiej: dwie). Scena się przyśni, gdy lewę wzięła karta jej klanu i w lewie było co najmniej: walet 1, dama 2, król 3 kart tego klanu. Wtedy odkrywa się następną. Dziesięć lew, bez atu, obowiązek klanu, as najstarszy.', 'Wychodzi ten, kto wziął lewę. Cztery ręce po 10 kart: kto nie gra, jego ręka leży odkryta i ktoś ją prowadzi (we dwoje ręka naprzeciw ciebie i naprzeciw bota). Liczy się liczba przyśnionych scen: 6 drzemka, 7 spokojna noc, 8 piękny sen (normalnie), 9 świadomy sen, 10 nie chce się wstawać.', 'Symbole z lewy: kto wziął lewę, może użyć jednego symbolu z jednej karty. M: wspólny żeton runy (dwa żetony: scenie wystarczy o jedną kartę klanu mniej). S: widoczna scena idzie na spód, odkrywa się następną. Cyfra: obejrzyj tyle następnych scen i ułóż je w dowolnej kolejności. O: do końca następnej lewy ręce odkryte. Strzałki, białe i fioletowe karty nic nie robią.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.sc, ...s.sny], zbior: [...TALIA, ...SCENY],
};
export default G;
