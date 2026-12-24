// Shadow Market (Drew Grgich, 2025): zaczynający pasuje, używa mocy karty 6-10 albo wystawia kartę rynku; stawki zakryte, naraz. Zasady: gry/wybrane/inne-shadow-market.txt.
// s.pierw: zaczynający rundy, s.tura: kto teraz decyduje. Fazy: akcja, wybor (karty dobrane mocą: s.dobr, s.plan = ['zost', 'spod', ...]), stawka (naraz, każdy odkłada karty do s.st[p]).
// s.lic: karty rynku na licytacji, s.wz[p]: zdobyte, s.znane[p]: karty ręki, które wszyscy widzieli w stawce, s.ostatnia: talia się skończyła. Spód talii = początek tablicy.
import { S, R, talia, karta, kart, usun, ranga, ZNAK, sortuj } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const wart = k => R(k) === 14 ? 0 : R(k), suma = t => t.reduce((a, k) => a + wart(k), 0); const nazwa = k => ranga(R(k)) + ZNAK[S(k)], fig = k => R(k) > 10 && R(k) < 14, maMoc = k => R(k) > 5 && R(k) < 11;
const N = { 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }, KOMU = { Ty: 'tobie', Lewy: 'Lewemu', Górny: 'Górnemu', Prawy: 'Prawemu' }, PLAN = { 3: ['zost', 'spod'], 0: ['zost', 'zost'] };
const mow = (s, x) => { s.zd.push(x); }, losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const precz = (s, p, k) => { usun(s.rece[p], k); const i = s.znane[p].indexOf(k); if (i >= 0) s.znane[p].splice(i, 1); };
function wez(s, n) { const t = []; while (t.length < n && s.talia.length) t.push(s.talia.pop()); if (!s.talia.length) s.ostatnia = true; return t; }
function licytuj(s, lic) { s.lic = lic; s.st = s.rece.map(() => []); s.faza = 'stawka'; s.tura = 0; }
function dalejRunda(s) { // po akcji i licytacji: następny zaczynający, dochód; pusta talia: ostatnia licytacja o cały rynek
  if (!s.ostatnia) { s.pierw = (s.pierw + 1) % s.n; s.runda++; const d = wez(s, 1); s.rece[s.pierw].push(...d); s.faza = 'akcja'; s.tura = s.pierw; s.pauza++; }
  if (s.ostatnia) { mow(s, `<b>Talia się skończyła</b>: ostatnia licytacja o ${s.rynek.map(karta).join(' ')}`); s.final = true; s.pauza++; licytuj(s, s.rynek.slice()); }
}
export function zwyciezca(s) { let w = -1, b = null; for (let i = 0; i < s.n; i++) { const p = (s.pierw + i) % s.n, t = s.st[p]; if (!t.length) continue; const v = [suma(t), Math.max(...t.map(wart))]; if (!b || v[0] > b[0] || v[0] === b[0] && v[1] > b[1]) { w = p; b = v; } } return w; }
function rozstrzygnij(s) {
  const w = zwyciezca(s), im = N[s.n]; mow(s, `<b>Stawki o ${s.lic.map(karta).join(' ')}</b>: ${s.st.map((t, p) => `${im[p]} ${t.length ? `${suma(t)} (${sortuj(t).map(karta).join(' ')})` : 'nic'}`).join(', ')}. ${w < 0 ? 'Nikt nie bierze, karta zostaje na rynku' : w ? `Bierze ${im[w]}` : 'Bierzesz ty'}`);
  s.st.forEach((t, p) => { if (p === w) for (const k of t) { precz(s, p, k); s.odrz.push(k); } else for (const k of t) if (!s.znane[p].includes(k)) s.znane[p].push(k); });
  if (w >= 0) { for (const k of s.lic) usun(s.rynek, k); s.wz[w].push(...s.lic); } s.st = s.rece.map(() => []); s.lic = []; s.pauza++;
  if (s.final) { s.koniec = true; return; } if (s.rynek.length < 2) s.rynek.push(...wez(s, 2 - s.rynek.length)); dalejRunda(s);
}
// --- bot: hipotezy o rękach rywali, ich stawki = wartość karty razy losowy zapał; własna stawka: szansa razy wartość minus koszt kart z ręki ---
// strojenie przeciw kilku stylom naraz (oszczędny, hojny, chomik): sam przeciw sobie bot uczył się tylko chomikować. Q: jaką część siły ręki stawiają rywale
const P = { lam: .3, dol: .6, tal: 25, lic: 2, Q: [.05, .1, .15, .2, .25, .3, .35, .4, .5, .6] };
const koszt = (k, l) => l * wart(k) + (l && maMoc(k) ? .4 : 0) + .05;
function stawki(h, l) { const m = new Map([[-1, { c: 0, t: [] }]]); for (const k of h) for (const [v, x] of [...m]) { const v2 = Math.max(v, 0) + wart(k), c = x.c + koszt(k, l), y = m.get(v2); if (!y || c < y.c) m.set(v2, { c, t: [...x.t, k] }); } return m; } // suma -> najtańszy zestaw; -1 = nic
const zapas = s => s.final ? 0 : P.lam * Math.min(1, P.dol + s.talia.length / P.tal); // ile wart jest punkt na ręce: pod koniec coraz mniej
export function planuj(s, p, lic, l, prob = 120) { // { t: karty stawki, u: spodziewany zysk }
  const v = suma(lic), Q = P.Q, lam = zapas(s), M = stawki(s.rece[p], lam), naj = Array.from({ length: prob }, () => { let b = -1; const d = hipoteza(s, p, l); for (let q = 0; q < s.n; q++) if (q !== p) { const mx = d[q].length ? suma(d[q]) : -1, chce = s.final ? mx : mx * Q[Math.floor(l() * 10)]; b = Math.max(b, Math.min(mx, Math.round(chce))); } return b; }).sort((a, b) => a - b);
  let w = { t: [], u: 0 }, i = 0; for (const [x, { c, t }] of [...M].sort((a, b) => a[0] - b[0])) { if (x < 0) continue; while (i < prob && naj[i] < x) i++; let j = i; while (j < prob && naj[j] === x) j++; const u = (i + (j - i) * .45) / prob * (v - c); if (u > w.u + 1e-9) w = { t, u }; } return w;
}
function hipoteza(s, p, l) { const zn = s.znane, u = tasuj([...s.talia, ...s.rece.flatMap((h, q) => q === p ? [] : h.filter(k => !zn[q].includes(k)))], l); let i = 0; return s.rece.map((h, q) => { if (q === p) return h; const z = h.filter(k => zn[q].includes(k)); return [...z, ...u.slice(i, i += h.length - z.length)]; }); }
const ziarnoS = s => { let x = s.runda * 7919 + s.tura * 104729 + 17; for (const k of s.rece[s.tura]) x = (x * 31 + k) % 2147483647; return x; };
function rusz(s, prob) { // ruch policzony z tego, co widzi gracz s.tura
  const p = s.tura, l = los(ziarnoS(s)), h = s.rece[p];
  if (s.faza === 'stawka') { const cel = planuj(s, p, s.lic, l, prob).t, d = cel.find(k => !s.st[p].includes(k)) ?? s.st[p].find(k => !cel.includes(k)); return d === undefined ? 'gotowe' : { z: d }; }
  if (s.faza === 'wybor') { const t = s.dobr.slice().sort((a, b) => wart(b) + (maMoc(b) ? 1 : 0) - wart(a) - (maMoc(a) ? 1 : 0)); return { a: s.plan[0], k: s.plan[0] === 'zost' ? t[0] : t[t.length - 1] }; }
  const lam = zapas(s), op = [['pas', lam * 6.2]]; for (const k of h) if (maMoc(k)) { const c = koszt(k, lam); if (S(k) === 2) op.push([{ a: 'moc', k }, lam * 12.4 - c]); if (S(k) === 0) op.push([{ a: 'moc', k }, lam * 18.6 - c]); if (S(k) === 3) op.push([{ a: 'moc', k }, lam * 10 - c]); if (S(k) === 1) { let q = -1; for (let i = 0; i < s.n; i++) if (i !== p && s.rece[i].length && (q < 0 || s.rece[i].length > s.rece[q].length)) q = i; if (q >= 0) op.push([{ a: 'moc', k, q }, lam * (6.2 + 6.2 / (s.n - 1)) - c]); } }
  s.rynek.forEach(k => op.push([{ a: 'lic', k }, planuj(s, p, [k], l, prob).u * P.lic])); return op.reduce((a, b) => b[1] > a[1] ? b : a)[0];
}
const G = {
  id: 'shadow', nazwa: 'Shadow Market', krotko: 'Licytacja w ciemno o karty z rynku; stawkę traci tylko zwycięzca, a karty 6-10 mają moce', plik: 'wybrane/inne-shadow-market.txt',
  wersja: '3 albo 4 osoby, z botami. Nadmiar figur na starcie aplikacja wymienia sama (zostaje najwyższa). Stawki sumuje aplikacja.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['3', '3 osoby'], ['4', '4 osoby']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => N[m.n],
  rozdaj(m, l) {
    const n = m.n, t = tasuj(talia(2, 14), l), rynek = t.splice(0, 2), rece = Array.from({ length: n }, () => t.splice(0, 6)), pok = []; // za dużo figur: nadmiar pokazany i na spód, w to miejsce nowe
    for (const h of rece) for (;;) { const f = h.filter(fig).sort((a, b) => R(b) - R(a)).slice(1); if (!f.length) break; for (const k of f) usun(h, k); pok.push(...f); h.push(...f.map(() => t.pop())); t.unshift(...tasuj(f, l)); }
    return { n, talia: t, rynek, rece, odrz: [], wz: rece.map(() => []), znane: rece.map(() => []), st: rece.map(() => []), lic: [], dobr: [], plan: [], pierw: m.start, runda: 1, ostatnia: false, final: false, zd: [], ziarno: Math.floor(l() * 1e9), faza: 'akcja', tura: m.start, pauza: 0, koniec: false };
  },
  ruchy(s) {
    const p = s.tura, h = s.rece[p]; if (s.koniec) return []; if (s.faza === 'stawka') return [...h.map(k => ({ z: k })), 'gotowe']; if (s.faza === 'wybor') return s.dobr.map(k => ({ a: s.plan[0], k }));
    return ['pas', ...s.rynek.map(k => ({ a: 'lic', k })), ...h.filter(maMoc).flatMap(k => S(k) === 1 ? s.rece.flatMap((x, q) => q !== p && x.length ? [{ a: 'moc', k, q }] : []) : [{ a: 'moc', k }])];
  },
  graj(s, r) {
    const p = s.tura; s.zd = [];
    if (s.faza === 'stawka') { if (r !== 'gotowe') { const i = s.st[p].indexOf(r.z); if (i < 0) s.st[p].push(r.z); else s.st[p].splice(i, 1); return; } if (p < s.n - 1) { s.tura = p + 1; return; } return rozstrzygnij(s); }
    if (s.faza === 'wybor') { usun(s.dobr, r.k); if (r.a === 'zost') s.rece[p].push(r.k); else s.talia.unshift(r.k); s.plan.shift(); if (s.dobr.length && s.plan.length) return; if (s.dobr.length) mow(s, `odrzucone ${s.dobr.map(karta).join(' ')}`); s.odrz.push(...s.dobr); s.dobr = []; s.plan = []; return dalejRunda(s); }
    if (r === 'pas') { s.rece[p].push(...wez(s, 1)); return dalejRunda(s); }
    if (r.a === 'lic') return licytuj(s, [r.k]);
    precz(s, p, r.k); s.odrz.push(r.k); const c = S(r.k);
    if (c === 2) { s.rece[p].push(...wez(s, 2)); return dalejRunda(s); }
    if (c === 1) { const h = s.rece[r.q], k = h[Math.floor(losS(s)() * h.length)]; precz(s, r.q, k); s.rece[p].push(k); if (!r.q) mow(s, `tracisz ${karta(k)}`); return dalejRunda(s); }
    s.dobr = wez(s, c ? 3 : 4); s.plan = PLAN[c].slice(); s.faza = 'wybor';
  },
  sam: s => s.faza === 'stawka' && !s.rece[s.tura].length, naraz: s => s.faza === 'stawka', cichy: (s, r) => r.z !== undefined,
  wynik: s => { const p = s.wz.map(suma); return { punkty: p, opis: s.wz.map((t, i) => `${N[s.n][i]} <b>${p[i]}</b>: ${sortuj(t).map(karta).join(' ') || '—'}`).join('<br>') }; },
  koniecMeczu(m) { if (!m.nr) return null; const p = m.punkty, naj = Math.max(...p), ile = p.filter(x => x === naj).length; return { wygrana: p[0] < naj ? false : ile > 1 ? null : true, tekst: `${p[0] < naj ? 'Przegrana' : ile > 1 ? 'Remis' : 'Wygrana'}: ${p.join(' : ')}` }; },
  losuj(s, ja, l) { // ukryte: talia, cudze ręce poza kartami pokazanymi w stawkach, cudze stawki i karty dobrane mocą
    const d = kopia(s), dob = s.faza === 'wybor' && s.tura !== ja, u = tasuj([...s.talia, ...(dob ? s.dobr : []), ...s.rece.flatMap((h, q) => q === ja ? [] : h.filter(k => !s.znane[q].includes(k)))], l);
    for (let q = 0; q < s.n; q++) if (q !== ja) { const z = s.rece[q].filter(k => s.znane[q].includes(k)); d.rece[q] = [...z, ...u.splice(0, s.rece[q].length - z.length)]; if (s.faza === 'stawka') d.st[q] = q < s.tura ? d.rece[q].filter(() => l() < .3) : []; }
    if (dob) d.dobr = u.splice(0, s.dobr.length); d.talia = u; d.ziarno = Math.floor(l() * 1e9); return d;
  },
  bezSlabszego: true, // pomyłki tego bota nie osłabiają (sim/slabszy.mjs)
  rada: s => rusz(s, 300), szybki: s => rusz(s, 24),
  tokeny: (s, r) => typeof r === 'string' ? null : r.z !== undefined ? ['k' + r.z] : r.a === 'lic' ? ['r' + r.k] : r.a === 'moc' ? ['k' + r.k, r.q === undefined ? 'moc' : 'g' + r.q] : ['k' + r.k],
  etap: s => s.final ? 'final' : s.faza, jednostka: 'punkty', testM: 30, bezPunktow: true, tytul: (m, s) => s.final ? 'ostatnia licytacja' : `runda ${s.runda}`,
  etykieta(s, r) {
    if (r === 'pas') return 'Pas: dobierz kartę'; if (r === 'gotowe') { const t = s.st[s.tura]; return t.length ? `Stawiam ${suma(t)}` : 'Nic nie stawiam'; } if (r.z !== undefined) return s.st[s.tura].includes(r.z) ? `Cofnij ${nazwa(r.z)}` : `Do stawki ${nazwa(r.z)}`;
    return r.a === 'lic' ? `Licytacja o ${nazwa(r.k)}` : r.a === 'zost' ? `Zostaw ${nazwa(r.k)}` : r.a === 'spod' ? `Na spód talii ${nazwa(r.k)}` : `${nazwa(r.k)}: ${['dobierz 4, zostaw 2', `ukradnij kartę ${KOMU[N[s.n][r.q]]}`, 'dobierz 2', 'dobierz 3, zostaw 1'][S(r.k)]}`;
  },
  potwierdz: (s, r) => G.etykieta(s, r),
  opis: (s, r) => s.faza === 'stawka' ? '' : r === 'pas' ? 'pas, dobiera kartę' : r.a === 'lic' ? `wystawia ${karta(r.k)}` : r.a === 'moc' ? `odrzuca ${karta(r.k)}: ${['dobiera 4, zostawia 2', `kradnie kartę ${KOMU[N[s.n][r.q]]}`, 'dobiera 2', 'dobiera 3, zostawia 1'][S(r.k)]}` : s.tura ? (r.a === 'zost' ? 'zostawia kartę' : 'kładzie kartę na spód talii') : r.a === 'zost' ? `zostaje ${karta(r.k)}` : `na spód talii ${karta(r.k)}`,
  zdarzenia: s => s.zd,
  wyjasnij: s => ['Wygrywa najwyższa suma kart zdobytych na rynku: W 11, D 12, K 13, as 0.', 'Zaczynający rundę dobiera kartę (poza pierwszą rundą) i robi jedno: pasuje i dobiera, wystawia kartę rynku na licytację albo odrzuca kartę 6-10 dla jej mocy. Potem zaczyna następna osoba.',
    'Moce: ♠ dobierz 3, jedną zostaw, jedną na spód talii, jedną odrzuć. ♥ dobierz 2. ♦ ukradnij losową kartę. ♣ dobierz 4, dwie zostaw, dwie odrzuć.', 'Licytacja: wszyscy naraz odkładają zakryte dowolnie wiele kart, także zero. Najwyższa suma bierze kartę i traci całą stawkę, reszta zabiera swoje karty z powrotem. Remis: wyższa najwyższa karta, potem bliżej zaczynającego.',
    'Asy nic nie dodają: służą do udawania, że stawiasz dużo kart.', `Gdy skończy się talia (zostało ${s.talia.length}), jest ostatnia licytacja o cały rynek naraz. Karty, które potem zostaną na ręce, nic nie dają.`],
  widok(s, ja, U) {
    const im = N[s.n], g = {}, st = s.faza === 'stawka' && !s.koniec, moja = s.tura === ja && !s.koniec, zdob = t => `zdobyte <b>${suma(t)}</b>${t.length ? `: ${sortuj(t).map(karta).join(' ')}` : ''}`;
    for (let p = 0; p < s.n; p++) g[p] = { rola: s.pierw === p ? 'zaczyna' : '', info: p === ja ? zdob(s.wz[p]) : `${kart(s.rece[p].length)}<br>${zdob(s.wz[p])}${s.znane[p].length && !s.koniec ? `<br>na ręce ma ${sortuj(s.znane[p]).map(karta).join(' ')}` : ''}` };
    const rynek = s.koniec ? '' : `<div class="opis">rynek</div><div class="karty">${s.rynek.map(k => U.cel('r' + k, nazwa(k), `karta k${S(k)}${s.lic.includes(k) ? ' to' : ''}`)).join('')}</div>${s.odrz.length ? `<div class="opis">odrzucone ${s.odrz.length}: ${s.odrz.length > 4 ? '… ' : ''}${s.odrz.slice(-4).map(karta).join(' ')}</div>` : ''}`, wyb = s.faza === 'wybor' && moja, ma = U.gram && s.faza === 'akcja' ? G.ruchy(s).filter(r => r.a === 'moc') : [];
    const kr = [...new Set(ma.filter(r => r.q !== undefined).map(r => r.q))].map(q => U.cel('g' + q, `♦ ukradnij ${KOMU[im[q]]}`, 'kosz')).join(''), mc = ma.some(r => r.q === undefined) ? U.cel('moc', 'Użyj mocy', 'kosz') : '';
    const reka = s.koniec ? '' : `${wyb ? `<div class="opis">dobrane</div><div class="karty">${sortuj(s.dobr).map(k => U.kz(k)).join('')}</div><div class="opis">ręka: ${sortuj(s.rece[ja]).map(karta).join(' ') || '—'}</div>` : `<div class="karty">${s.rece[ja].slice().sort((a, b) => wart(a) - wart(b) || S(a) - S(b)).map(k => U.kz(k, st && s.st[ja].includes(k) ? 'wyb' : '')).join('')}</div>`}${mc || kr ? `<div class="karty">${mc}${kr}</div>` : ''}`;
    const pyt = !moja ? '' : st ? `Licytacja o ${s.lic.map(karta).join(' ')}: zaznacz karty stawki.${s.st[ja].length ? ` Razem <b>${suma(s.st[ja])}</b>.` : ''}` : wyb ? (s.plan[0] === 'spod' ? 'Którą kładziesz na spód talii? Druga idzie na odrzucone.' : s.plan.includes('spod') ? 'Którą zostawiasz na ręce?' : s.plan.length > 1 ? 'Zostaw dwie karty: wskaż pierwszą.' : 'Wskaż drugą kartę, którą zostawiasz.') : 'Wystaw kartę rynku na licytację, użyj mocy karty 6-10 albo pasuj.';
    return { info: [`talia ${s.talia.length}`], gracze: g, srodek: rynek, reka, pytanie: pyt };
  },
  karty: s => [...s.talia, ...s.rynek, ...s.rece.flat(), ...s.odrz, ...s.wz.flat(), ...s.dobr], talia: talia(2, 14),
};
export default G;
