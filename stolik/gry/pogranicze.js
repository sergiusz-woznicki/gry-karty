// Pogranicze: budowanie talii na mapie 4x4, która jest rynkiem; pionki, oblężenie bazy. Zasady: gry/wybrane/inne-pogranicze.txt, symulator sim/pogranicze.js.
import { S, R, K, usun, ZNAK, ranga, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const W = 4, nazwa = k => ranga(R(k)) + ZNAK[S(k)], wart = k => k < 0 ? 0 : R(k);
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const SAS = Array.from({ length: W * W }, (_, i) => { const r = i / W | 0, c = i % W, L = []; if (r > 0) L.push(i - W); if (r < W - 1) L.push(i + W); if (c > 0) L.push(i - 1); if (c < W - 1) L.push(i + 1); return L; });
const dom = p => p ? W - 1 : 0, wroga = p => dom(1 - p), rzad = i => i / W | 0;
const zajete = (s, i) => s.g[0].pionki.includes(i) ? 0 : s.g[1].pionki.includes(i) ? 1 : -1;
function dobierz(s, p) { const g = s.g[p]; while (g.reka.length < 5) { if (!g.talia.length) { if (!g.zuz.length) return; g.talia = tasuj(g.zuz, losS(s)); g.zuz = []; } g.reka.push(g.talia.pop()); } }
const podzbiory = a => { let W = [[]]; for (const x of a) W = W.concat(W.map(y => [...y, x])); return W; }, zloto = t => t.reduce((a, k) => a + (S(k) === 1 ? R(k) : 1), 0);
function opcje(s, p, c) {
  const g = s.g[p], o = s.g[1 - p], r = R(c), A = [];
  if (S(c) === 0) { const kroki = r >= 7 ? 2 : 1, skad = [...new Set(g.pionki)]; for (const x of skad) { const byl = new Set(); let fr = [x]; for (let k = 0; k < kroki; k++) { const nf = []; for (const y of fr) for (const z of y < 0 ? [0, 1, 2, 3].map(j => dom(p) * W + j) : SAS[y]) if (!byl.has(z) && zajete(s, z) < 0) { byl.add(z); nf.push(z); } fr = nf; } for (const z of byl) A.push({ c, a: 'mv', x, z }); } }
  // ♠ razem z innymi ♠ (suma), ♦ razem z innymi ♦ (suma) i dowolnymi kartami (+1 za każdą); c to najmłodsza karta tego koloru w zestawie, więc zestaw liczy się raz
  if (S(c) === 3) for (const ex of podzbiory(g.reka.filter(h => S(h) === 3 && h > c))) { const v = r + ex.reduce((a, h) => a + R(h), 0), cele = new Set(); for (const x of g.pionki) if (x >= 0) for (const z of SAS[x]) if (o.pionki.includes(z) && v >= wart(s.mapa[z])) cele.add(z); for (const z of cele) A.push({ c, a: 'hit', z, ...(ex.length ? { ex } : {}) }); }
  if (S(c) === 1) { const mz = new Set(); for (const x of g.pionki) if (x >= 0) { mz.add(x); for (const z of SAS[x]) mz.add(z); } for (const ex of podzbiory(g.reka.filter(h => h !== c && (S(h) !== 1 || h > c)))) { const v = zloto([c, ...ex]); for (const z of mz) if (s.mapa[z] >= 0 && R(s.mapa[z]) <= v) A.push({ c, a: 'buy', z, ...(ex.length ? { ex } : {}) }); } }
  if (S(c) === 2) { if (g.pionki.length < 3) A.push({ c, a: 'new' }); if (g.zycie < 4) A.push({ c, a: 'lecz' }); for (const h of g.reka) if (h !== c && R(h) <= 2 && !(S(h) === 2 && R(h) <= 2 && R(c) <= 2 && h < c)) A.push({ c, a: 'usun', h }); }
  A.push({ c, a: 'nic' }); return A;
}
function wykonaj(s, p, r) {
  const g = s.g[p], o = s.g[1 - p]; usun(g.reka, r.c); g.zuz.push(r.c); for (const h of r.ex || []) { usun(g.reka, h); g.zuz.push(h); } s.ost.push({ ...r, p, pole: r.z !== undefined ? s.mapa[r.z] : undefined });
  if (r.a === 'mv') g.pionki[g.pionki.indexOf(r.x)] = r.z; else if (r.a === 'hit') o.pionki[o.pionki.indexOf(r.z)] = -1;
  else if (r.a === 'buy') { g.zuz.push(s.mapa[r.z]); s.mapa[r.z] = s.mtalia.length ? s.mtalia.pop() : -1; } else if (r.a === 'new') g.pionki.push(-1); else if (r.a === 'lecz') g.zycie++; else if (r.a === 'usun') { usun(g.reka, r.h); s.usuniete[p]++; }
}
function poczatek(s) { const p = s.tura; s.oblezenie = 0; for (const x of s.g[p].pionki) if (x >= 0 && rzad(x) === wroga(p)) { s.g[1 - p].zycie--; s.oblezenie++; } if (s.g[1 - p].zycie <= 0) { s.koniec = true; return; } dobierz(s, p); }
function koniecTury(s) { const p = s.tura, g = s.g[p]; g.zuz.push(...g.reka); g.reka = []; s.pauza++; s.tur++; if (!s.mtalia.length && p !== s.start || s.tur > 300) { s.koniec = true; return; } s.tura = 1 - p; s.ost = []; poczatek(s); }
function ocenaP(s, p) { const me = s.g[p], op = s.g[1 - p]; let v = (me.zycie - op.zycie) * 30; const dyst = (x, q) => x < 0 ? W + 1 : q === 0 ? W - 1 - rzad(x) : rzad(x);
  const tal = g => { const t = [...g.talia, ...g.zuz, ...g.reka]; let a = 0; for (const c of t) a += R(c) * (S(c) === 3 ? 1.2 : S(c) === 1 ? 1 : .8); return a / Math.max(1, t.length) * 2 + Math.min(t.length, 20) * .2; };
  v += tal(me) * 2 - tal(op) * 2; for (const [g, q, z] of [[me, p, 1], [op, 1 - p, -1]]) for (const x of g.pionki) v += z * ((x >= 0 && rzad(x) === wroga(q) ? 12 : 0) + 4 + (W + 1 - dyst(x, q)) * 1.5 + (x >= 0 ? wart(s.mapa[x]) * .3 : 0)); return v; }
const KOL = [2, 1, 0, 3];
const G = {
  id: 'pogranicze', nazwa: 'Pogranicze', krotko: 'Budowanie talii na mapie 4×4: mapa jest rynkiem, pionki oblegają bazę wroga (w stronę Star Realms, ale z mapą)', plik: 'wybrane/inne-pogranicze.txt',
  wersja: 'we dwoje z botem. Karty zagrywasz po kolei: karta, potem pole (albo baza, albo kosz, gdy karta ma nic nie robić). Do zakupu i ataku zaznacz kilka kart naraz, potem pole. „Koniec tury” odkłada resztę ręki.',
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) {
    const mk = []; for (const d of [0, DRUGA]) for (let c = 0; c < 4; c++) for (let r = 3; r <= 13; r++) mk.push(K(c, r) + d); tasuj(mk, l);
    const st = [0, 1, 2, 3].flatMap(c => [K(c, 1), K(c, 2)]), s = { n: 2, mapa: mk.splice(0, W * W), mtalia: mk, g: [0, 1].map(p => ({ talia: tasuj(st.map(k => k + p * DRUGA), l), zuz: [], reka: [], pionki: [-1, -1], zycie: 4 })), usuniete: [0, 0], ost: [], oblezenie: 0, ziarno: Math.floor(l() * 1e9), tura: m.start, start: m.start, tur: 0, pauza: 0, koniec: false };
    poczatek(s); return s;
  },
  ruchy(s) { if (s.koniec) return []; const p = s.tura, L = []; for (const c of s.g[p].reka) L.push(...opcje(s, p, c)); L.push('koniec'); return L; },
  graj(s, r) { const p = s.tura; if (r === 'koniec') return koniecTury(s); wykonaj(s, p, r); if (s.g[1 - p].zycie <= 0) s.koniec = true; else if (!s.g[p].reka.length) koniecTury(s); },
  wynik(s) { const [a, b] = s.g.map(g => g.zycie); return { punkty: [Math.sign(a - b), Math.sign(b - a)], opis: `<strong>${a <= 0 ? 'Bot zdobył twoją bazę' : b <= 0 ? 'Zdobyłeś bazę bota' : `Koniec rynku: życie ${a} : ${b}`}</strong>` }; },
  koniecMeczu: m => { if (!m.nr) return null; const p = m.punkty[0]; return { wygrana: p > 0 ? true : p < 0 ? false : null, tekst: p > 0 ? 'Wygrana' : p < 0 ? 'Przegrana' : 'Remis' }; },
  losuj(s, kto, l) { const d = kopia(s); for (const g of d.g) tasuj(g.talia, l); tasuj(d.mtalia, l); d.ziarno = Math.floor(l() * 1e9); return d; },
  jawny: () => true, // zagrane karty są odkryte
  horyzont: 30, ocena(s) { if (s.koniec) return G.wynik(s).punkty; const v = Math.tanh(ocenaP(s, 0) / 60) * .9; return [v, -v]; },
  szybki(s, L, l) { const p = s.tura, reka = s.g[p].reka; if (!reka.length) return 'koniec'; const c = reka.slice().sort((a, b) => KOL[S(a)] - KOL[S(b)])[0]; let b = null, bv = -1e9; for (const r of L) if (r !== 'koniec' && r.c === c) { const d = kopia(s); wykonaj(d, p, r); const v = ocenaP(d, p) + l() * .3; if (v > bv) { bv = v; b = r; } } return b || 'koniec'; },
  kandydaci(s, L) { if (L.length <= 14) return L; const p = s.tura, v = L.filter(r => r !== 'koniec').map(r => { const d = kopia(s); wykonaj(d, p, r); return [r, ocenaP(d, p)]; }).sort((a, b) => b[1] - a[1]); return [...v.slice(0, 13).map(x => x[0]), 'koniec']; },
  tokeny: (s, r) => r === 'koniec' ? null : ['k' + r.c, ...(r.ex || []).map(h => 'k' + h), ...(r.a === 'mv' ? [r.x < 0 ? 'baza' : 'f' + r.x, 'f' + r.z] : r.a === 'new' ? ['baza'] : r.a === 'lecz' ? ['zycie'] : r.a === 'usun' ? ['k' + r.h] : r.a === 'nic' ? ['kosz'] : ['f' + r.z])],
  etap: () => 'gra', bezDziennika: true, jednostka: 'punkty', testM: 24, bezPunktow: true,
  opis: (s, r) => r === 'koniec' ? 'koniec tury' : opisRuchu(r.a === 'buy' ? { ...r, pole: s.mapa[r.z] } : r) + (r.a === 'hit' ? ', pionek wraca do bazy' : ''),
  zdarzenia: (s, r, przed) => s.ost !== przed && s.oblezenie ? [`<b>oblężenie</b>: ${s.tura ? 'twoja baza' : 'baza bota'} −${s.oblezenie} życia`] : [],
  etykieta: (s, r) => r === 'koniec' ? 'Koniec tury' : opisRuchu(r), potwierdz: (s, r) => opisRuchu(r),
  wyjasnij: () => ['Na początku tury każdy twój pionek w rzędzie przy bazie wroga zabiera jej 1 życie (baza ma 4). Potem dobierasz do 5.', 'Karty zagrywasz po kolei: ♣ marsz pionka o pole (od 7: do dwóch), z bazy na pole twojego pierwszego rzędu; ♦ zakup karty z pola, na którym stoi twój pionek, albo sąsiedniego: złoto = suma zaznaczonych ♦ + 1 za każdą inną zaznaczoną kartę, karta z pola nie droższa niż złoto; ♠ atak: wrogi pionek na sąsiednim polu wraca do bazy, jeśli suma zaznaczonych ♠ jest co najmniej równa polu, na którym stoi; ♥ nowy pionek w bazie (najwyżej 3), +1 życie bazy (najwyżej 4) albo usunięcie z ręki A albo 2 na zawsze.', 'Karta na mapie to wieś: jej liczba to obrona stojącego na niej pionka. A = 1, W D K = 11 12 13.', 'Koniec: baza bez życia albo po kolejce, w której skończyła się talia rynku (więcej życia wygrywa).', 'Klikanie: karta, potem pole (albo baza, kosz, druga karta). Zakup: zaznacz ♦ i karty, które dokładasz do złota, potem pole; atak: zaznacz ♠ (jedną lub kilka), potem pole z wrogim pionkiem. Gdy pasuje kilka ruchów, potwierdzasz przyciskiem.'],
  widok(s, ja, U) {
    const q = 1 - ja, rz = ja ? [0, 1, 2, 3] : [3, 2, 1, 0], ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, gr = s.g;
    const pole = i => { const k = s.mapa[i], z = zajete(s, i); return U.cel('f' + i, `<span>${k >= 0 ? `<span class="k${S(k)}">${nazwa(k)}</span>` : '·'}</span><small>${z === ja ? '● ty' : z === q ? '○ bot' : '&nbsp;'}</small>`, `pole${z === ja ? ' moj' : z === q ? ' jego' : ''}${rzad(i) === wroga(ja) ? ' celp' : ''}`); };
    const mapa = `<div class="rozkaz">${rz.map(r => [0, 1, 2, 3].map(c => pole(r * W + c)).join('')).join('')}</div>`, wBazie = p => gr[p].pionki.filter(x => x < 0).length;
    const g = { [q]: { info: `baza: życie <b>${gr[q].zycie}</b>, pionków w bazie ${wBazie(q)} · talia ${gr[q].talia.length}, zużyte ${gr[q].zuz.length}` }, [ja]: { info: `życie <b>${gr[ja].zycie}</b> · talia ${gr[ja].talia.length}, zużyte ${gr[ja].zuz.length}` } };
    const moja = s.tura === ja && !s.koniec, reka = moja ? `<div class="karty">${U.cel('baza', `baza (${wBazie(ja)} w bazie)`, 'kosz')}${gr[ja].zycie < 4 ? U.cel('zycie', `♥ życie bazy +1`, 'kosz') : ''}${gr[ja].reka.slice().sort((a, b) => KOL[S(a)] - KOL[S(b)] || R(a) - R(b)).map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}${U.cel('kosz', 'nic', 'kosz')}</div>` : '';
    return { info: [`rynek: talia ${s.mtalia.length}`], gracze: g, srodek: `${mapa}`, reka, pytanie: moja ? 'Zagraj kartę: karta, potem pole. Zakup: ♦ + karty do złota (♦ liczy się wartością, inna 1), potem pole.' : '' };
  },
};
function opisRuchu(r) { const pole = i => `${'ABCD'[i % W]}${rzad(i) + 1}`; return `${[r.c, ...(r.ex || [])].map(nazwa).join(' ')}${r.a === 'buy' ? ` (złoto ${zloto([r.c, ...(r.ex || [])])})` : r.a === 'hit' && r.ex ? ` (siła ${[r.c, ...r.ex].reduce((a, k) => a + R(k), 0)})` : ''}: ` + (r.a === 'mv' ? `marsz ${r.x < 0 ? 'z bazy' : pole(r.x)} → ${pole(r.z)}` : r.a === 'hit' ? `atak na ${pole(r.z)}` : r.a === 'buy' ? `kupno z ${pole(r.z)}${r.pole !== undefined ? ` (${nazwa(r.pole)})` : ''}` : r.a === 'new' ? 'nowy pionek' : r.a === 'lecz' ? 'baza +1 życie' : r.a === 'usun' ? `usuwa ${nazwa(r.h)}` : 'nic'); }
export default G;
