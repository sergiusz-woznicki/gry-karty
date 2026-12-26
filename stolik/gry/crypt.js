// The Sixth Crypt (dawniej Ranicide, 2025), solo: sześć krypt z grupami wrogów; karta walczy wartością albo działa kolorem, trafienie w punkt bierze wroga do talii. Zasady: gry/wybrane/solo-sixth-crypt.txt, pomiary: sim/crypt.mjs.
// s.gr: trzy grupy (ostatnia: władcy, gr[2][0] to przywódca krypty); s.woj, s.dbl, s.sum: wojownicy pod pierwszą żywą grupą, którzy z nich podwojeni, ich suma; s.st: moce tej rundy; s.reka, s.zas: ręka odkryta i zakryta; s.g, s.go: talia drużyny i odrzucone; s.t, s.sz, s.nag: najemnicy, władcy, nagrody; s.wyr: usunięte.
// Ruchy: { f: karta, x: 0 | 1 podwojona } walka, { s: karta } moc, { j: [karty] } joker, 'koniec'; faza 'zakryj': { z: karta }; faza 'nagroda': 'bierz' | 'wyrzuc'.
import { K, R, S, karta, karty, ranga, sortuj, talia, usun, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const HP = 8, LECZ = 2, KRYPTY = ['111', '121', '122', '222', '232', '233'].map(x => [...x].map(Number)); const fig = k => R(k) > 10, suma = t => t.reduce((a, k) => a + R(k), 0), naz = k => ranga(R(k)) + ZNAK[S(k)];
export const USTAW = { bez: '' }, ZAKAZ = { trefl: 0, karo: 1, leczy: 2, blok: 3 }; // tylko pomiary: czego gracz nie robi
const losS = s => () => { s.z = (s.z * 1103515245 + 12345) % 2147483648; return s.z / 2147483648; }, porzadek = t => t.sort((a, b) => R(a) - R(b) || S(a) - S(b));
const dobierz = (s, n) => { while (n-- > 0) { if (!s.g.length) { if (!s.go.length) break; s.g = tasuj(s.go.splice(0), losS(s)); } s.reka.push(s.g.pop()); } porzadek(s.reka); };
const krypta = s => { const [a, b, c] = KRYPTY[s.nr]; s.rk = s.rund; s.gr = [s.t.splice(-a), s.t.splice(-b), s.sz.splice(-c)]; s.reka.push(...s.zas.splice(0)); porzadek(s.reka); };
export const akt = s => s.gr.findIndex(g => g.length), wrogow = s => s.gr[0].length + s.gr[1].length + s.gr[2].length, niemy = (s, c) => s.gr[2].length > 0 && S(s.gr[2][0]) === c;
const runda = s => { s.faza = 'tura'; s.walk = 1; s.zab = false; s.st = []; s.dw = s.pik = s.kier = s.blok = 0; };
const poRundzie = s => { if (wrogow(s)) return runda(s); s.faza = 'nagroda'; };
const strata = s => Math.max(0, wrogow(s) - s.blok);
// Szybki gracz: układa z ręki całą turę (każda karta: nic, wojownik, strateg) i gra pierwszy ruch najlepszego układu; po dobraniu albo zabiciu grupy układa od nowa.
// WAGI strojone grą samego szybkiego gracza (sim/crypt.mjs, STROJ=1). Kolejno: życie, śmierć, postęp, zabicie, za wroga, dokładnie, za punkt zdobytej, karo, zagrana karta, figura wojownikiem, nadmiar, próg jokera, zakryta niema, nagroda od.
export const WAGI = [3.08, 11.58, 11.48, 17.1, 2.47, 3.16, .25, 1.32, 0, 1.08, .03, 4.33, 2.29, 2.41];
const ZY = Array.from({ length: 41 }, (_, h) => 3 * (1 - Math.pow(.72, h)));
function uklad(s) {
  const W = WAGI, h = s.reka, n = h.length, i = akt(s), g = i < 0 ? null : s.gr[i], cel = g ? suma(g) - s.sum : 0, wr = wrogow(s), wolne = 3 - s.st.length, U = new Int8Array(n), F = []; let naj = -1e9, plan = [], strata = 0; const D = [];
  const niem = s.gr[2].length ? S(s.gr[2][0]) : -1, zak = ZAKAZ[USTAW.bez] ?? -1;
  const licz = (nst, nf, ka) => {
    if (nf > s.walk + ka) return; let dw = s.dw, pik = s.pik, kier = s.kier, bl = s.blok, le = 0, v = 0, sm = 0; F.length = 0;
    for (let j = 0; j < n; j++) { if (U[j] === 2) { const c = S(h[j]); if (c === niem) v -= .2; else if (c === 0) dw++; else if (c === 2) le += ++kier; else if (c === 3) bl += ++pik; } else if (U[j] === 1) { F.push(R(h[j])); sm += R(h[j]); if (fig(h[j])) v -= W[9]; } }
    D.length = 0; F.sort((p, q) => q - p); // które podwoić: najpierw tak, żeby było w punkt, inaczej największe
    if (nf) { if (dw && sm !== cel) { let ile = Math.min(dw, nf), M = 0; for (let m = 1; m < 1 << nf; m++) { let c = 0, d = 0; for (let q = 0; q < nf; q++) if (m >> q & 1) { c++; d += F[q]; } if (c <= ile && sm + d === cel) { M = m; for (let q = 0; q < nf; q++) if (m >> q & 1) D.push(F[q]); sm = cel; break; } } if (!M && sm < cel) for (let q = 0; q < ile && sm < cel; q++) { D.push(F[q]); sm += F[q]; } } }
    let zyje = wr; if (nf) { if (sm >= cel) { zyje -= g.length; v += W[3] + W[4] * g.length + W[2]; if (sm === cel && USTAW.bez === 'dokladnie') return; if (sm === cel) v += W[5] + W[6] * suma(g) * (1 - s.nr / 6); else v -= W[10] * (sm - cel); } else v += W[2] * sm / cel * (1 + Math.max(0, s.rund - s.rk - 5)); }
    const ob = Math.max(0, zyje - bl), hp = Math.min(HP, s.hp + le) - ob; v += hp < 1 ? -W[1] + hp : W[0] * ZY[hp] * 3; v += ka * W[7] + (nst + nf) * W[8];
    if (v > naj) { naj = v; strata = s.hp - hp; const st = [], wo = [], po = [], dd = D.slice(); // kolejność: kara, trefle, wojownicy (podwojeni pierwsi), reszta
      for (let q = 0; q < n; q++) if (U[q] === 2) { const c = S(h[q]); if (c === 1) st.unshift({ s: h[q] }); else if (c === 0) st.push({ s: h[q] }); else po.push({ s: h[q] }); } else if (U[q] === 1) { const e = dd.indexOf(R(h[q])); if (e >= 0) { dd.splice(e, 1); wo.unshift({ f: h[q], x: 1 }); } else wo.push({ f: h[q], x: 0 }); }
      plan = [...st, ...wo, ...po, 'koniec']; }
  };
  const kar = niem === 1 ? 0 : h.reduce((a, k) => a + (S(k) === 1), 0), maxF = s.walk + Math.min(kar, wolne);
  const idz = (j, nst, nf, ka) => { if (j === n) return licz(nst, nf, ka); U[j] = 0; idz(j + 1, nst, nf, ka); if (g && nf < maxF) { U[j] = 1; idz(j + 1, nst, nf + 1, ka); } if (nst < wolne && S(h[j]) !== zak) { U[j] = 2; idz(j + 1, nst + 1, nf, ka + (S(h[j]) === 1 && niem !== 1 ? 1 : 0)); } U[j] = 0; };
  idz(0, 0, 0, 0); return { plan, strata };
}
let PL = {}; // ułożona tura, ważna do dobrania karty albo zabicia grupy
function gracz(s) {
  if (s.faza === 'nagroda') return R(s.nag.at(-1)) >= WAGI[13] ? 'bierz' : 'wyrzuc';
  if (s.faza === 'zakryj') { let b = null, bv = 1e9; for (const k of s.reka) { const v = R(k) - (niemy(s, S(k)) ? WAGI[12] : 0) - (S(k) === 0 ? .3 : 0); if (v < bv) { bv = v; b = k; } } return { z: b }; }
  if (PL.s === s && PL.i < PL.plan.length && PL.n - PL.i === s.reka.length && PL.a === akt(s) && PL.r === s.rund) return PL.plan[PL.i++]; const { plan, strata } = uklad(s); if (s.jok && USTAW.bez !== 'joker' && s.reka.length > 2 && (strata >= WAGI[11] || strata >= s.hp)) { return { j: s.reka.slice() }; } PL = { s, plan, i: 1, n: s.reka.length, a: akt(s), r: s.rund }; return plan[0];
}
const zestaw = h => { const L = []; for (let m = 1; m < 1 << h.length; m++) L.push(h.filter((_, i) => m >> i & 1)); return L; };
const G = {
  id: 'crypt', nazwa: 'The Sixth Crypt', krotko: 'Schodzisz przez sześć krypt: karta walczy wartością albo działa kolorem, a wróg trafiony dokładnie w punkt przechodzi do twojej talii', plik: 'wybrane/solo-sixth-crypt.txt',
  wersja: 'solo. Stolik liczy sumy, blok i życie.',
  opcje: [{ id: 'zasady', nazwa: 'Zasady', lista: [['lag', 'złagodzone'], ['oryg', 'oryginał, bardzo trudny']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) {
    const t = tasuj(talia(4, 10), l), sz = tasuj(talia(11, 13), l), wyr = [sz.pop()], s = { oryg: m.o.zasady === 'oryg', hp: HP, nr: 0, g: tasuj(talia(1, 3), l), go: [], reka: [], zas: [], t, sz, nag: t.splice(-6), wyr, gr: [], woj: [], dbl: [], sum: 0, jok: 2, rund: 0, z: Math.floor(l() * 1e9), zd: [], tura: 0, pauza: 0, koniec: false, wygrana: false };
    dobierz(s, 5); krypta(s); runda(s); return s;
  },
  talia: talia(1, 13), karty: s => [...s.g, ...s.go, ...s.reka, ...s.zas, ...s.t, ...s.sz, ...s.nag, ...s.wyr, ...s.woj, ...s.st, ...s.gr.flat()],
  ruchy(s) {
    if (s.koniec) return []; if (s.faza === 'zakryj') return s.reka.map(z => ({ z })); if (s.faza === 'nagroda') return ['bierz', 'wyrzuc']; const L = [];
    if (s.walk && akt(s) >= 0) for (const f of s.reka) { L.push({ f, x: 0 }); if (s.dw) L.push({ f, x: 1 }); } if (s.st.length < 3) for (const k of s.reka) L.push({ s: k }); if (s.jok) for (const j of zestaw(s.reka)) L.push({ j }); L.push('koniec'); return L;
  },
  graj(s, r) {
    s.zd = [];
    if (r.z !== undefined) { s.zas.push(usun(s.reka, r.z)); return runda(s); }
    if (r === 'bierz' || r === 'wyrzuc') { const k = s.nag.pop(); (r === 'bierz' ? s.go : s.wyr).push(k); const h = Math.min(HP, s.hp + (s.oryg ? 0 : LECZ)); s.zd.push(`nagroda ${karta(k)} ${r === 'bierz' ? 'na twoje odrzucone' : 'usunięta'}${h > s.hp ? `, +${h - s.hp} życia` : ''}`); s.hp = h; s.nr++; krypta(s); return runda(s); }
    if (r.j) { s.jok--; for (const k of r.j) s.go.push(usun(s.reka, k)); dobierz(s, r.j.length); s.zd.push(`<b>Joker</b>: wymienione ${karty(r.j)}`); return; }
    if (r.s !== undefined) { const c = S(usun(s.reka, r.s)); s.st.push(r.s); if (niemy(s, c)) return; if (c === 0) s.dw++; else if (c === 1) { s.walk++; dobierz(s, 1); } else if (c === 2) s.hp = Math.min(HP, s.hp + ++s.kier); else s.blok += ++s.pik; return; }
    if (r.f !== undefined) {
      const i = akt(s), g = s.gr[i], cel = suma(g); s.walk--; s.woj.push(usun(s.reka, r.f)); if (r.x) { s.dw--; s.dbl.push(r.f); } s.sum += R(r.f) * (r.x ? 2 : 1); if (s.sum < cel) return;
      const pkt = s.sum === cel; (pkt ? s.go : s.wyr).push(...g); for (const k of s.woj) (fig(k) ? s.wyr : s.go).push(k); s.zd.push(pkt ? `<b>Dokładnie w punkt</b>: ${karty(g)} do twojej talii` : `pokonani z nadwyżką ${s.sum - cel}: ${karty(g)} ${g.length > 1 ? 'znikają' : 'znika'} z gry`);
      s.woj = []; s.dbl = []; s.sum = 0; s.gr[i] = []; s.zab = true; if (i < 2) { s.walk++; dobierz(s, 1); } else if (s.nr === 5) s.koniec = s.wygrana = true; return;
    }
    s.rund++; const ob = strata(s); s.hp -= ob; if (ob) s.zd.push(`wrogowie zabierają <b>${ob}</b> życia`); if (s.hp < 1) { s.hp = 0; s.koniec = true; return; }
    s.go.push(...s.st.splice(0)); dobierz(s, 5 - s.reka.length - s.zas.length); if (wrogow(s) && s.reka.length > 1 && (s.oryg || !s.zab)) s.faza = 'zakryj'; else poRundzie(s);
  },
  zdarzenia: s => s.zd, opis: () => '', etap: s => s.faza,
  wynik: s => ({ punkty: [s.wygrana ? 1 : 0], opis: s.wygrana ? `<strong>Wygrana</strong>: szósta krypta zdobyta, zostało ${s.hp} życia` : `<strong>Przegrana</strong> w krypcie ${s.nr + 1} z 6` }),
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, ja, l) { const d = kopia(s), n = d.t.length, ost = s.faza === 'nagroda' ? d.nag.pop() : null, P = tasuj([...d.t, ...d.nag], l); d.t = P.slice(0, n); d.nag = P.slice(n); if (ost !== null) d.nag.push(ost); tasuj(d.g, l); tasuj(d.sz, l); d.z = Math.floor(l() * 1e9); return d; },
  ocena: s => [s.wygrana ? 100 : s.nr * 6 + s.gr.filter(g => !g.length).length * 2 + (s.koniec ? 0 : s.hp)], horyzont: 15, testM: 6, jednostka: 'wygrana 100, inaczej: postęp i życie', bezPunktow: true, bezDziennika: true, wraca: true,
  szybki: s => gracz(s),
  tokeny: (s, r) => typeof r === 'string' ? null : r.z !== undefined ? ['k' + r.z] : r.j ? ['jok', ...r.j.map(k => 'k' + k)] : r.s !== undefined ? ['k' + r.s, 's'] : ['k' + r.f, r.x ? 'f2' : 'f'],
  potwierdz(s, r) { if (r.z !== undefined) return `Zakryj ${naz(r.z)}`; if (r.j) return `Joker: wymień ${r.j.map(naz).join(' ')}`; if (r.s !== undefined) return `Moc: ${naz(r.s)}, ${moc(s, S(r.s))}`; const c = suma(s.gr[akt(s)]), w = s.sum + R(r.f) * (r.x ? 2 : 1); return `Walka: ${naz(r.f)}${r.x ? ' ×2' : ''}, ${w === c ? 'dokładnie w punkt' : w > c ? `pokonani, nadwyżka ${w - c}` : `razem ${w} z ${c}`}`; },
  etykieta: (s, r) => r === 'koniec' ? !wrogow(s) ? 'Koniec krypty' : `Koniec rundy${strata(s) ? ` (−${strata(s)} życia)` : ' (bez straty)'}` : r === 'bierz' ? 'Weź do talii' : r === 'wyrzuc' ? 'Usuń z gry' : r.z !== undefined ? `Zakryj ${naz(r.z)}` : r.j ? `Joker: ${r.j.map(naz).join(' ')}` : r.s !== undefined ? `${naz(r.s)} na moc` : `${naz(r.f)} do walki${r.x ? ' podwójnie' : ''}`,
  widok(s, ja, U) {
    const a = akt(s), tura = s.faza === 'tura', z1 = U.zazn.some(t => t[0] === 'k'), jok = U.zazn.includes('jok');
    const pole = i => { const g = s.gr[i], tyt = `<i>${i < 2 ? 'najemnicy' : 'władcy'}</i>`; if (!g.length) return `<span class="sen puste">${tyt}<b>·</b><i>pokonani</i></span>`; const c = suma(g); return `<span class="sen${i === a ? ' zly' : ''}">${tyt}<b>${karty(g)}</b><i>${i === a ? `<b class="ile">${s.sum} z ${c}</b>` : `siła ${c}`}</i>${i === a && s.woj.length ? `<i>${s.woj.map(k => karta(k) + (s.dbl.includes(k) ? '×2' : '')).join(' ')}</i>` : ''}${i === 2 ? `<i>wycisza ${U.kolor(S(g[0]))}</i>` : ''}</span>`; };
    const cele = !U.gram || !tura || !s.reka.length ? '' : (s.walk && a >= 0 ? U.cel('f', `Walka${s.walk > 1 ? ` (${s.walk})` : ''}`, 'kosz') + (s.dw ? U.cel('f2', 'Walka ×2', 'kosz') : '') : '') + (s.st.length < 3 ? U.cel('s', `Moc (${3 - s.st.length})`, 'kosz') : '') + (s.jok ? U.cel('jok', `Joker (${s.jok})`, 'kosz') : '');
    return { info: [`krypta <b>${s.nr + 1}/6</b>`, `życie <b>${s.hp}/${HP}</b>`, `blok <b>${s.blok}</b>`, `wrogów <b>${wrogow(s)}</b>`], gracze: {},
      srodek: `<div class="noc">${[0, 1, 2].map(pole).join('')}</div>${s.faza === 'nagroda' ? `<div class="wynik">nagroda: <span class="karta pole">${karta(s.nag.at(-1))}</span></div>` : ''}<div class="opis">moce w tej rundzie: ${s.st.length ? karty(s.st) : '—'}<br>twoja talia: ${s.g.length ? karty(sortuj(s.g)) : '—'}<br>odrzucone: ${s.go.length ? karty(sortuj(s.go)) : '—'}${s.zas.length ? `<br>zakryte do końca krypty: ${karty(s.zas)}` : ''}</div>`,
      reka: s.reka.length ? `<div class="karty">${s.reka.map(k => U.kz(k)).join('')}</div>${cele ? `<div class="karty">${cele}</div>` : ''}` : '',
      pytanie: !U.gram ? '' : s.faza === 'nagroda' ? 'Krypta zdobyta. Bierzesz nagrodę do swojej talii?' : s.faza === 'zakryj' ? 'Zakryj jedną kartę: nie zagrasz jej do końca tej krypty.' : jok ? 'Joker: zaznacz karty do wymiany.' : a < 0 ? 'Krypta zdobyta. Możesz jeszcze użyć mocy, np. leczenia.' : z1 && s.walk && s.st.length < 3 ? 'Do walki czy na moc?' : !s.walk && s.st.length > 2 ? 'Wszystko zagrane: zakończ rundę.' : !s.walk ? 'Walka już była: możesz jeszcze zagrać karty na moc.' : s.st.length > 2 ? 'Trzy moce zagrane: została walka.' : 'Wybierz kartę: do walki albo na moc.' };
  },
  wyjasnij: s => ['Pokonujesz grupy od lewej do prawej. Karta położona do <b>walki</b> liczy się wartością (as 1, W 11, D 12, K 13). Wojownicy leżą między rundami, aż ich suma dorówna sile całej grupy.',
    'Suma <b>dokładnie równa</b>: pokonani wrogowie idą na twoje odrzucone i będą grać dla ciebie. Suma większa: znikają z gry.', 'Jedna walka na rundę. Każde ♦ na moc i każda pokonana grupa najemników daje kartę i jeszcze jedną walkę.',
    '<b>Moc</b>: najwyżej trzy karty na rundę, wartość nieważna. ♣ podwaja jednego wojownika tej rundy, ♦ karta i dodatkowa walka, ♥ leczenie, ♠ blok. Pierwszy ♥ albo ♠ w rundzie daje 1, drugi 2, trzeci 3.',
    'Pierwsza karta władców to przywódca: póki żyje, moc w jego kolorze nie działa.', 'Na koniec rundy każdy żywy wróg zabiera 1 życie, blok to zmniejsza. Potem dobierasz do pięciu kart, razem z zakrytymi.',
    s && s.oryg ? 'Póki w krypcie są wrogowie, po każdej rundzie zakrywasz jedną kartę z ręki do końca krypty (nie ostatnią).' : 'Po rundzie, w której nie pokonałeś żadnej grupy, zakrywasz jedną kartę z ręki do końca krypty (nie ostatnią).',
    'Twoja figura walczy raz i znika z gry. Zagrana na moc wraca na odrzucone.', `<b>Joker</b>, dwa na całą grę: wymień dowolnie wiele kart z ręki. Po każdej krypcie nagroda${s && s.oryg ? '' : ' i 2 życia'}, życia najwyżej 8.`],
};
function moc(s, c) { return niemy(s, c) ? 'nie działa' : ['jeden wojownik ×2', 'karta i walka', `+${Math.min(HP - s.hp, s.kier + 1)} życia`, `blok +${s.pik + 1}`][c]; }
// Bot: joker tylko na kilka sensownych wymian (cała ręka albo same niskie), reszta ruchów bez zmian.
G.bot = { ...G, ruchy(s) {
  const L = G.ruchy(s).filter(r => !r.j && (r.s === undefined || S(r.s) !== ZAKAZ[USTAW.bez]) && !(USTAW.bez === 'dokladnie' && r.f !== undefined && s.sum + R(r.f) * (r.x ? 2 : 1) === suma(s.gr[akt(s)]))); if (s.koniec || s.faza !== 'tura' || !s.jok || !s.reka.length || USTAW.bez === 'joker') return L;
  const W = new Set(); for (const p of [99, 6, 4, 3]) { const j = s.reka.filter(k => R(k) < p), w = j.join(); if (j.length && !W.has(w)) { W.add(w); L.push({ j }); } } return L; } };
export default G;
