// Wyspy Tatusia (Muminki, obie talie): koop 1-3 os, wieczór ośmiu wypraw przeciw Morzu (automa z kolumn jak w 8 Zamkach, gry/zamki.js, ale spec: muszle, rośliny, Włóczykij, Ryjek).
// Zasady: gry/spec-coop-klimat/coop-klimat-muminki-wyspy.txt, sim/wyspy.js. Miejsca w lewie: solo G1 M; 2 os G1 M G2 M; 3 os G1 M G2 M G3. Morze na nieparzystych miejscach.
import { S, R, K, talia, karta, kolor, lew as lewT, ZNAK } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { srodekLewy } from '../../wspolne/lewy.js'; import { ROSLINY } from '../talie.js';
const gracze = n => n === 2 ? [0] : n === 4 ? [0, 2] : [0, 2, 4], morze = p => p & 1, DOSC = { 2: 2, 4: 3, 5: 4 };
const NAZ = { 2: ['Ty', 'Morze'], 4: ['Ty', 'Morze', 'Partner', 'Morze'], 5: ['Ty', 'Morze', 'Gracz 2', 'Morze', 'Gracz 3'] };
const wys = k => `<span class="k${S(k)}">${R(k)}${ZNAK[S(k)]}</span>`, cel0 = (n, k) => R(k) + (n === 5 ? 2 : 0), wierzchy = s => s.kol.map((c, i) => c.length ? { k: c[c.length - 1], i } : null).filter(Boolean);
const TYT = ['rozbitkowie', 'żeglarze', 'kapitanowie', 'latarnia świeci'], prog = (n, krotko) => krotko ? 4 : n === 5 ? 7 : 6, nazwaWyniku = (n, x) => { const b = n === 5 ? 6 : 5; return x >= b + 3 ? TYT[3] : x >= b + 2 ? TYT[2] : x >= b + 1 ? TYT[1] : x >= b ? TYT[0] : 'rozbici'; };
export const LICZ = {}, lic = k => { LICZ[k] = (LICZ[k] || 0) + 1; };
const wart = (s, k) => R(k) + (S(k) === s.atu ? 20 : 0), bije = (s, a, b) => S(a) === S(b) ? R(a) > R(b) : S(a) === s.atu;
const lewaBierze = s => { let w = s.lewa[0]; for (const x of s.lewa) if (x !== w && bije(s, x.k, w.k)) w = x; return w; };
const nasze = s => s.lewy.reduce((a, x, p) => a + (morze(p) ? 0 : x), 0);
const roslina = (s, k) => ROSLINY[k] !== undefined && (s.n === 5 || R(k) >= 7);
// --- Morze: reguły z pliku zasad (jak automa w 8 Zamkach) ---
function wybierz(s, cand, chce, led) {
  const vis = wierzchy(s).map(x => x.k), dl = c => vis.filter(k => S(k) === c).length, rem = (a, b) => dl(S(a.k)) - dl(S(b.k)) || a.i - b.i;
  const ozn = t => { if (t.length > 1 && wart(s, t[0].k) === wart(s, t[1].k)) lic(dl(S(t[0].k)) === dl(S(t[1].k)) ? 'remisKolumna' : 'remisKrotszyKolor'); return t[0]; }, min = t => ozn(t.slice().sort((a, b) => wart(s, a.k) - wart(s, b.k) || rem(a, b))), max = t => ozn(t.slice().sort((a, b) => wart(s, b.k) - wart(s, a.k) || rem(a, b)));
  if (!s.lewa.length) { if (chce) { const a = cand.filter(x => S(x.k) === s.atu); return max(a.length ? a : cand); } const n = cand.filter(x => S(x.k) !== s.atu); return min(n.length ? n : cand); }
  const w = lewaBierze(s), bij = cand.filter(x => bije(s, x.k, w.k)), naszaLewa = morze(w.p);
  if (chce) { if (naszaLewa) return min(cand); if (led !== null && cand.some(x => S(x.k) === led)) return bij.length ? min(bij) : min(cand); const a = bij.filter(x => S(x.k) === s.atu); if (a.length) return min(a); const n = cand.filter(x => S(x.k) !== s.atu); return min(n.length ? n : cand); }
  const nie = cand.filter(x => !bije(s, x.k, w.k)); return max(nie.length ? nie : cand);
}
export function ruchMorza(s) {
  const top = wierzchy(s), c = s.lewa.length ? S(s.lewa[0].k) : null, wKol = c === null ? [] : top.filter(x => S(x.k) === c), cand = wKol.length ? wKol : top, chce = nasze(s) < s.cel;
  const x = wybierz(s, cand, chce, c), kol = s.kol[x.i]; if (kol.length < 2) return x.k;
  const pod = kol[kol.length - 2]; if (wKol.length && S(pod) !== c) return x.k; const y = wybierz(s, [x, { k: pod, i: x.i }], chce, c); if (y.k === pod) lic('fala'); return y.k; // fala: spodnia lepsza i dozwolona: gra spodnią
}
function zKolumny(s, k) { for (const c of s.kol) { const i = c.lastIndexOf(k); if (i >= 0) { c.splice(i, 1); return; } } throw new Error('Morze nie ma ' + k); }
function rozdajWyprawe(s, sd) { // rece graczy, kolumny Morza (4 odkryte, pod nimi 12 zakrytych) i reszta
  const t = tasuj(talia(s.n === 5 ? 5 : 7), ziarno(sd)), P = gracze(s.n); s.rece = Array.from({ length: s.n }, () => []); for (const p of P) s.rece[p] = t.splice(0, 8);
  const a = t.splice(0, 16); s.kol = [0, 1, 2, 3].map(i => [a[4 + i], a[8 + i], a[12 + i], a[i]]); s.martwe = t;
}
function dalej(s, po) { // fazy przed wyprawą: ryjek, zamek (wybór wyspy), muszla, włóczykij; potem gra
  const P = gracze(s.n);
  if (po === 'start' && s.ry) { s.faza = 'ryjek'; s.tura = 0; return; }
  if (po === 'start' || po === 'ryjek') { s.faza = 'zamek'; s.tura = s.wodz; return; }
  if (po === 'zamek' && s.muszle > 0) { s.faza = 'muszla'; s.tura = 0; return; }
  if ((po === 'zamek' || po === 'muszla') && s.wl && P.length > 1 && !s.otw) { s.faza = 'wlocz'; s.tura = 0; return; }
  s.faza = 'gra'; s.tura = s.wodz; s.pauza++;
}
const G = {
  id: 'wyspy', nazwa: 'Wyspy Tatusia', krotko: 'Koop 1-3: osiem wypraw lewowych przeciw Morzu, wyspa z celem i atu, muszle i ogródek (w stronę 8 Zamków)', plik: 'spec-coop-klimat/coop-klimat-muminki-wyspy.txt', talia: 'rosliny', v: 1,
  wersja: 'Wspólne decyzje (muszla, Włóczykij, Ryjek) podejmuję ja, boty się zgadzają; wyspę wybiera sternik (co wyprawa inny, gdy to bot, wybiera wyszukiwaniem po obejrzeniu swojej ręki i wierzchów kolumn). Ryjek jest przed wyborem wyspy, Włóczykij (ręce odkryte na jedną wyprawę, tylko we dwoje i troje) po wyborze. Zakryte karty Morza leżą pod kolumnami od początku (losowe, nikt ich nie zna), co jest równoważne rozdaniu ich po wyborze wyspy. Rośliny w moich lewach liczą się tylko w wyprawie udanej (cel zdobyty): każde „dość” daje dodatkową muszlę. Zamek pomocy z gry głównej: tylko muszle, zamiast czterech mocy.',
  opcje: [{ id: 'tryb', nazwa: 'Gracze', lista: [['solo', 'solo (ty i Morze)'], ['2', '2 osoby (ty, bot i Morze)'], ['3', '3 osoby (ty, dwa boty), talia 5-A']] }, { id: 'dlugosc', nazwa: 'Długość', lista: [['8', 'wieczór: osiem wypraw'], ['5', 'krótko: pięć wysp, wygrana od 4']] }, { id: 'rece', nazwa: 'Ręce', lista: [['zak', 'zakryte (jak w zasadach)'], ['odk', 'łagodnie: ręce odkryte']] }],
  mecz(o, l) { const n = o.tryb === 'solo' ? 2 : o.tryb === '2' ? 4 : 5, r = n === 5 ? [2, 3, 4] : [3, 4, 5, 6], ile = o.dlugosc === '5' ? 5 : 8, z = tasuj(talia(r[0], r.at(-1)), l).slice(0, ile); return { n, krotko: ile === 5, zamki: z.map(k => ({ k, st: null })), muszle: 0, ry: 1, wl: 1, ros: 0, ogrodki: 0, na_styk: 0 }; },
  nazwy: m => NAZ[m.n],
  rozdaj(m, los) {
    const n = m.n, s = { n, o: m.o, krotko: m.krotko, rece: [], kol: [], martwe: [], zamki: m.zamki.map(x => ({ ...x })), muszle: m.muszle, ry: m.ry, wl: m.wl, otw: m.o.rece === 'odk', wodz: gracze(n)[m.nr % gracze(n).length], faza: 'zamek', tura: 0, lewa: [], ost: null, lewy: Array(n).fill(0), zeszlo: [], braki: Array.from({ length: n }, () => [0, 0, 0, 0]), atu: null, cel: 0, zamek: -1, ros: 0, uzyte: 0, pauza: 0, koniec: false, nrL: 0, sd: Math.floor(los() * 2 ** 31) + 1, zd: [], talia5: n === 5 ? 1 : 0 };
    rozdajWyprawe(s, s.sd); dalej(s, 'start'); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'ryjek') return ['Ryjek', 'Gramy'];
    if (s.faza === 'zamek') return s.zamki.map((z, i) => z.st === null ? 'z' + i : null).filter(Boolean);
    if (s.faza === 'muszla') return ['cel-1', 'cel+1', 'bez'];
    if (s.faza === 'wlocz') return ['Wloczykij', 'bez'];
    if (morze(p)) return [ruchMorza(s)];
    const r = s.rece[p], c = s.lewa.length ? S(s.lewa[0].k) : null, f = c === null ? r : r.filter(k => S(k) === c); return (f.length ? f : r).slice();
  },
  automat: s => !s.koniec && s.faza === 'gra' && morze(s.tura) ? ruchMorza(s) : null,
  graj(s, r) {
    s.zd = []; const p = s.tura;
    if (s.faza === 'ryjek') { if (r === 'Ryjek') { s.ry = 0; s.sd = (s.sd * 1103515245 + 12345) >>> 0; rozdajWyprawe(s, s.sd); s.zd.push('Ryjek: zawracamy, ta wyprawa rozdana od nowa'); s.uzyte++; s.pauza++; } return dalej(s, 'ryjek'); }
    if (s.faza === 'zamek') { s.zamek = +r.slice(1); const k = s.zamki[s.zamek].k; s.atu = S(k); s.cel = cel0(s.n, k); s.pauza++; return dalej(s, 'zamek'); }
    if (s.faza === 'muszla') { if (r !== 'bez') { s.muszle--; s.uzyte++; s.cel += r === 'cel-1' ? -1 : 1; s.zd.push(`Muszla: cel zmieniony na ${s.cel}`); } return dalej(s, 'muszla'); }
    if (s.faza === 'wlocz') { if (r !== 'bez') { s.wl = 0; s.otw = true; s.uzyte++; s.zd.push('Włóczykij gra na dachu: tę wyprawę gracie, rozmawiając otwarcie (ręce odkryte)'); } return dalej(s, 'wlocz'); }
    if (morze(p)) { const c = s.kol.find(x => x.includes(r)); if (c.at(-1) !== r) s.zd.push(`fala: Morze gra spod ${karta(c.at(-1))}`); zKolumny(s, r); } else s.rece[p].splice(s.rece[p].indexOf(r), 1);
    s.zeszlo.push(r); if (s.lewa.length) { const c = S(s.lewa[0].k); if (S(r) !== c && !morze(p)) s.braki[p][c] = 1; } else s.ost = null; s.lewa.push({ p, k: r });
    if (s.lewa.length < s.n) { s.tura = (p + 1) % s.n; return; }
    const w = lewaBierze(s).p; s.lewy[w]++; if (!morze(w)) s.ros += s.lewa.filter(x => roslina(s, x.k)).length; s.ost = { lewa: s.lewa, bierze: w }; s.lewa = []; s.tura = w; s.pauza++; s.nrL++; if (s.nrL === 8) s.koniec = true;
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { const lw = nasze(s), ok = lw >= s.cel, moc = lw === s.cel, og = ok && s.ros >= DOSC[s.n], k = s.zamki[s.zamek].k; return { punkty: Array(s.n).fill(ok ? 1 : 0), lw, og, opis: `<strong>Wyspa ${wys(k)} ${ok ? (moc ? 'zdobyta na styk: muszla' : 'zdobyta, bez muszli') : 'we mgle'}</strong><br>${lewT(lw)}, cel ${s.cel}${og ? '<br>Ogródek: Mamusia posadziła rośliny, dodatkowa muszla' : s.ros ? `<br>Rośliny w waszych lewach: ${s.ros}${ok ? '' : ' (liczą się tylko w udanej wyprawie)'}` : ''}` }; },
  zamknij(m, s, w) { const z = m.zamki[s.zamek]; z.st = w.lw > s.cel ? 'tak' : w.lw === s.cel ? 'styk' : 'nie'; m.muszle = s.muszle + (z.st === 'styk' ? 1 : 0) + (w.og ? 1 : 0); m.ry = s.ry; m.wl = s.wl; m.ogrodki += w.og ? 1 : 0; m.na_styk += z.st === 'styk' ? 1 : 0; m.punkty = Array(m.n).fill(m.zamki.filter(x => x.st === 'tak' || x.st === 'styk').length); },
  koniecMeczu(m) { if (m.zamki.some(z => z.st === null)) return null; const n = m.zamki.filter(x => x.st === 'tak' || x.st === 'styk').length; return { wygrana: n >= prog(m.n, m.krotko), tekst: `Zdobyte wyspy: ${n} z ${m.zamki.length}${m.krotko ? '' : ` - ${nazwaWyniku(m.n, n)}`}, na styk ${m.na_styk}, ogródków ${m.ogrodki}` }; },
  punktyNazwa: (m, i) => i ? '' : `wyspy <b>${m.zamki.filter(x => x.st === 'tak' || x.st === 'styk').length}</b> z ${m.zamki.filter(x => x.st !== null).length}`,
  tytul: m => `Wyprawa ${Math.min(m.zamki.length, m.nr + 1)} z ${m.zamki.length}`, bezPunktow: false, jednostka: 'wyspa', testM: 24,
  zapisHTML: m => `<p>Wyspy: ${m.zamki.map(z => `${wys(z.k)}${z.st === 'styk' ? '★' : z.st === 'tak' ? '✓' : z.st === 'nie' ? '✗' : '·'}`).join(' ')}</p><p>Muszle ${m.muszle}, na styk ${m.na_styk}, ogródków ${m.ogrodki}; Ryjek ${m.ry ? 'jest' : 'użyty'}, Włóczykij ${m.wl ? 'jest' : 'użyty'}.</p>`,
  losuj(s, kto, los) {
    const d = kopia(s), pula = [], miejsca = []; d.sd = Math.floor(los() * 2 ** 31) + 1;
    if (!s.otw) s.rece.forEach((r, p) => { if (p !== kto) r.forEach((k, i) => { pula.push(k); miejsca.push(['r', p, i]); }); });
    s.kol.forEach((c, i) => c.forEach((k, j) => { if (j < c.length - 1) { pula.push(k); miejsca.push(['k', i, j]); } })); s.martwe.forEach((k, i) => { pula.push(k); miejsca.push(['m', i]); });
    const ok = t => miejsca.every((x, i) => x[0] !== 'r' || !s.braki[x[1]][S(t[i])]); let t = pula; for (let i = 0; i < 30; i++) { t = tasuj(pula.slice(), los); if (ok(t)) break; }
    miejsca.forEach((x, j) => { if (x[0] === 'r') d.rece[x[1]][x[2]] = t[j]; else if (x[0] === 'k') d.kol[x[1]][x[2]] = t[j]; else d.martwe[x[1]] = t[j]; }); return d;
  },
  ocena(s) { if (!s.koniec) return Array(s.n).fill(0); const lw = nasze(s), v = (lw >= s.cel ? 1 + (lw === s.cel ? .6 : 0) + (s.ros >= DOSC[s.n] ? .6 : 0) : -(s.cel - lw) * .3) - .35 * s.uzyte; return Array.from({ length: s.n }, (_, p) => morze(p) ? -v : v); },
  szybki(s, L, los) {
    if (s.faza === 'ryjek') return 'Gramy'; if (s.faza === 'wlocz') return 'bez'; if (s.faza === 'muszla') return 'bez'; if (s.faza === 'zamek') return L[Math.floor(los() * L.length)];
    if (los() < .1) return L[Math.floor(los() * L.length)]; const chce = nasze(s) < s.cel;
    if (!s.lewa.length) return chce ? L.reduce((a, b) => wart(s, b) > wart(s, a) ? b : a) : L.reduce((a, b) => wart(s, b) < wart(s, a) ? b : a);
    const w = lewaBierze(s), bij = L.filter(k => bije(s, k, w.k)); if (!morze(w.p) || !chce) { const n = L.filter(k => !bije(s, k, w.k)); if (!chce) return (n.length ? n : L).reduce((a, b) => wart(s, b) > wart(s, a) ? b : a); return L.reduce((a, b) => wart(s, b) < wart(s, a) ? b : a); }
    return (bij.length ? bij : L).reduce((a, b) => wart(s, b) < wart(s, a) ? b : a);
  },
  tokeny: (s, r) => typeof r === 'string' && r[0] === 'z' && s.faza === 'zamek' ? ['z' + r.slice(1)] : null,
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : r === 'cel-1' ? `Muszla: cel ${s.cel - 1}` : r === 'cel+1' ? `Muszla: cel ${s.cel + 1}` : r === 'bez' ? (s.faza === 'wlocz' ? 'Bez Włóczykija' : 'Bez muszli') : r === 'Ryjek' ? 'Ryjek: rozdajcie od nowa' : r === 'Gramy' ? 'Gramy tę wyprawę' : r === 'Wloczykij' ? 'Włóczykij: gramy otwarcie' : `Wyspa ${wys(s.zamki[+r.slice(1)].k)}`,
  opis: (s, r) => typeof r === 'number' ? '' : s.faza === 'zamek' ? `wybiera wyspę ${wys(s.zamki[+r.slice(1)].k)}` : r === 'Ryjek' ? 'Ryjek: rozdaje wyprawę od nowa' : r === 'Gramy' ? 'gramy tę wyprawę' : r === 'bez' ? 'bez' : r === 'Wloczykij' ? 'Włóczykij: ręce odkryte' : `muszla: cel ${s.cel + (r === 'cel-1' ? -1 : 1)}`,
  jawny: () => true, etap: s => s.faza, sam: s => !s.koniec && s.faza === 'gra' && G.ruchy(s).length === 1, bezDziennika: false,
  widok(s, ja, U) {
    const N = NAZ[s.n], dos = DOSC[s.n], pierw = s.faza === 'zamek' && U.gram;
    const zam = s.zamki.map((z, i) => { const t = `${wys(z.k)}${s.n === 5 ? `<small>cel ${cel0(s.n, z.k)}</small>` : ''}`; return pierw && z.st === null ? U.cel('z' + i, t, 'karta') : `<span class="zad${z.st === 'styk' || z.st === 'tak' ? ' ok' : z.st === 'nie' ? ' zle' : ''}${i === s.zamek ? ' to' : ''}">${wys(z.k)}${z.st === 'styk' ? '★' : z.st === 'tak' ? '✓' : z.st === 'nie' ? '✗' : ''}</span>`; }).join(' ');
    const kol = `<div class="karty">${s.kol.map(c => `<div class="kolor">${c.length ? `<span class="duza">${karta(c.at(-1))}</span>` : '·'}<small>${c.length > 1 ? `+${c.length - 1}` : ''}</small></div>`).join('')}</div>`;
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { nazwa: morze(p) ? `${U.zk('mo')} ${N[p]}` : N[p], info: `${lewT(s.lewy[p])}${p === s.wodz ? ` · ${U.zk('st')} sternik` : ''}${!morze(p) ? ` · ${s.rece[p].length} kart` : ''}`, karty: !morze(p) && s.otw && !s.koniec ? U.reka(s.rece[p], { klik: false }) : '' };
    const lewa = s.faza === 'gra' || s.koniec ? srodekLewy(s, U, s.n, ja) : '';
    const pyt = s.koniec || !U.gram ? '' : ({ ryjek: 'Ryjek (raz na wieczór): rozdać tę wyprawę od nowa? Obejrzyj rękę i wierzchy kolumn Morza.', zamek: `Sternik wybiera wyspę: liczba to cel (co najmniej tyle lew), kolor to atu.`, muszla: `Muszla (masz ${s.muszle}): zmienić cel o 1 w dół albo w górę? Cel teraz ${s.cel}.`, wlocz: 'Włóczykij (raz na wieczór): tę wyprawę gracie otwarcie, ręce odkryte?', gra: s.tura === ja ? 'Twoja karta.' : '' })[s.faza] || '';
    return { info: [s.zamek >= 0 ? `${U.zk('wy')} wyspa ${wys(s.zamki[s.zamek].k)}: atu ${kolor(s.atu)}, cel <b>${s.cel}</b>, macie <b>${nasze(s)}</b>` : `${U.zk('wy')} wybór wyspy`, `${U.zk('mu_')} muszle <b>${s.muszle}</b>`, `${U.zk('ry')} Ryjek ${s.ry ? 'jest' : 'zużyty'}${s.n > 2 ? `, ${U.zk('wl')} Włóczykij ${s.wl ? 'jest' : 'zużyty'}` : ''}`, ...(s.ros ? [`${U.zk('og')} rośliny ${s.ros}/${dos}`] : [])], gracze: g,
      srodek: `<div class="opis">${U.zk('wy')} wyspy: ${zam}</div><div class="opis">${U.zk('mo')} Morze (wierzchy kolumn, pod nimi zakryte):</div>${kol}${lewa}`, reka: s.koniec ? U.tekst(s.rece[ja]) : U.reka(s.rece[ja]), pytanie: pyt };
  },
  wyjasnij: s => ['Osiem wysp: liczba na wyspie to cel (co najmniej tyle lew z ośmiu), kolor to atu. Każdą wyspę zdobywacie raz; sternik (co wyprawa inny) wybiera jedną po obejrzeniu swojej ręki i wierzchów kolumn Morza.', 'Równo tyle lew co cel: wyspa zdobyta i muszla. Więcej: zdobyta bez muszli. Mniej: wyspa tonie we mgle.', 'Morze gra z czterech kolumn (wierzchy widać). Chce lewę, póki nie macie celu, potem wciska nadróbki. Fala: zagląda pod wybraną kartę i gra spodnią, jeśli lepsza i dozwolona.', 'Muszla (każda raz): po wyborze wyspy zmień jej cel o 1. Ogródek: trzy rośliny (7♥ 8♦ 9♣; w grze we troje także 5♥ 6♠) w waszych lewach: solo 2, we dwoje 3, we troje 4 w jednej udanej wyprawie: dodatkowa muszla.', 'Włóczykij (raz na wieczór): jedną wyprawę gracie, rozmawiając otwarcie. Ryjek (raz na wieczór): po obejrzeniu rąk i kolumn rozdajcie wyprawę od nowa.', `Wynik: ${s && s.n === 5 ? '7' : '6'} wysp to żeglarze, jeszcze więcej to kapitanowie i latarnia. Krótko: pięć wysp, wygrana od 4.`],
  karty: s => [...s.rece.flat(), ...s.kol.flat(), ...s.martwe, ...s.zeszlo], zbior: s => s ? talia(s.n === 5 ? 5 : 7) : true,
};
export default G;
