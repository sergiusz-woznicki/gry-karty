// Sacrifice (Dan Burkey, 2021): lewy z budową talii we dwoje; zwycięzca rundy bierze trofeum (słabą figurę do talii) i poświęca swoje karty na punkty. Zasady: gry/wybrane/inne-sacrifice.txt, pomiary: sim/sacrifice.mjs.
// s.g[p]: { talia, kosz, zagr: zagrane w tej rundzie, olt: ołtarz, tro: ile trofeów, jaw: co rywal na pewno widział w odrzuconych od ostatniego tasowania (karta z zagr mogła jednak pójść na ołtarz),
//   sl: co wiadomo o ofiarach: [{ nr: runda, n: ile kart, zag: zagrane wtedy, zakr: ile było niezagranych, jaw }] }. s.wid[k]: runda, w której karta była ostatnio widoczna.
// Fazy: kup, gra (s.naraz: obaj wybierają w ciemno, s.wyb), ofiara. Ruch: karta, { a: 'kup', m: [dwie karty], k }, { a: 'of', m }, 'dosc'. s.nagla: dogrywka po remisie w lewach.
import { S, R, K, usun, bez, karta, karty, kart, kolor, lew, ranga, ZNAK, sortuj, ile_ } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const JOKERY = [K(4, 0), K(4, 1)], jok = k => S(k) === 4, tro = k => jok(k) || (R(k) > 10 && R(k) < 14), czer = k => S(k) === 1 || S(k) === 2;
const T54 = [...[0, 1, 2, 3].flatMap(c => [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(r => K(c, r))), ...JOKERY], T48 = T54.filter(k => jok(k) || !tro(k) || S(k) > 1); // krótsza: figury tylko ♥ i ♠
export const LEW = k => jok(k) ? 1 : R(k) === 13 ? 7 : R(k) === 12 ? 5 : 3, wart = k => tro(k) ? 0 : R(k) === 14 ? 15 : R(k), cena = k => tro(k) ? 99 : R(k) === 14 ? 1 : R(k);
const moc = k => jok(k) ? -4 : tro(k) ? R(k) - 14 : R(k); // as 14 ... 2, potem K, D, W, joker
/** Siła karty przy trofeum T: wyższa bierze lewę. Przy jokerze odwrotnie: najniższa liczba, figury na końcu. */
export const sila = (T, k) => jok(T) ? (tro(k) ? -20 - (jok(k) ? 0 : R(k) - 10) : -R(k)) : moc(k) + (!jok(k) && czer(k) === czer(T) ? 30 : 0);
export const wszystko = (s, p) => s.rece[p].length + s.g[p].talia.length + s.g[p].kosz.length + s.g[p].zagr.length + s.lewa.filter(x => x.p === p).length;
export const punkty = s => s.g.map(g => 10 * g.tro + g.olt.reduce((a, k) => a + wart(k), 0));
const nazwa = k => jok(k) ? '★' : ranga(R(k)) + ZNAK[S(k)], IM = ['Ty', 'Bot'], atu = T => jok(T) ? 'bez atu' : `atu <b>${(czer(T) ? [2, 1] : [3, 0]).map(kolor).join('')}</b>`, trof = n => ile_(n, 'trofeum', 'trofea', 'trofeów'), karte = n => kart(n).replace('karta', 'kartę');
function dobierz(s, p, n) { const g = s.g[p]; while (n-- > 0) { if (!g.talia.length) { if (!g.kosz.length) return; g.talia = tasuj(g.kosz, los(s.ziarno++)); g.kosz = []; g.jaw = []; } s.rece[p].push(g.talia.pop()); } }
const odkryj = (s, p, t) => { for (const k of t) s.wid[k] = s.nr; s.g[p].jaw.push(...t); };
function przegrywa(s, p) { s.koniec = true; s.padl = p; s.zd.push(`<b>${p ? 'Bot nie ma' : 'nie masz'} 7 kart</b>, koniec gry`); }
function runda(s) {
  if (!s.tr.length) { s.koniec = true; return; } if (s.nr) for (const p of [0, 1]) if (wszystko(s, p) < 7) return przegrywa(s, p);
  s.nr++; s.T = s.tr.pop(); s.lewy = [0, 0]; s.l = 0; s.kupil = 0; s.lewa = []; s.ost = null; s.wyb = [null, null]; s.naraz = true; s.nagla = false; s.faza = 'kup'; s.tura = s.pierwszy; for (const p of [0, 1]) dobierz(s, p, 5);
}
function poLewie(s) {
  const [a, b] = s.lewa[0].p ? [s.lewa[1].k, s.lewa[0].k] : [s.lewa[0].k, s.lewa[1].k], x = sila(s.T, a), y = sila(s.T, b), w = x === y ? -1 : x > y ? 0 : 1;
  [a, b].forEach((k, p) => { s.g[p].zagr.push(k); s.wid[k] = s.nr; }); s.ost = { lewa: s.lewa, bierze: w }; s.lewa = []; s.l++; s.pauza++;
  if (w < 0) { s.lewy[0]++; s.lewy[1]++; s.naraz = true; s.tura = 0; } else { s.lewy[w]++; s.naraz = false; s.tura = w; s.pierwszy = 1 - w; }
  if (s.l < LEW(s.T)) return;
  if (s.lewy[0] === s.lewy[1]) { if (!s.nagla) s.zd.push('<b>remis w lewach</b>: rozstrzyga dogrywka'); s.nagla = s.naraz = true; s.tura = 0; for (const p of [0, 1]) if (!s.rece[p].length) dobierz(s, p, 5); const p = s.rece.findIndex(r => !r.length); if (p >= 0) { s.koniec = true; s.padl = p; s.zd.push(`<b>${p ? 'Bot nie ma' : 'nie masz'} czym grać dogrywki</b>, koniec gry`); } return; }
  s.faza = 'ofiara'; s.tura = s.lewy[0] > s.lewy[1] ? 0 : 1; s.of = Math.min(Math.abs(s.lewy[0] - s.lewy[1]), doOfiary(s, s.tura).length);
}
const doOfiary = (s, p) => [...s.rece[p], ...s.g[p].zagr], podzbiory = (t, n) => n ? t.flatMap((k, i) => podzbiory(t.slice(i + 1), n - 1).map(x => [k, ...x])) : [[]], rosnaco = t => t.slice().sort((a, b) => a - b);
const G = {
  id: 'sacrifice', nazwa: 'Sacrifice', krotko: 'Lewy z budową talii: płacisz kartami za lepsze, bijesz się o figurę, a za wygraną oddajesz na ołtarz swoje karty', plik: 'wybrane/inne-sacrifice.txt',
  wersja: 'Ty i bot. Cała gra o 14 trofeów albo krótsza o 8. Ołtarz bota jest zakryty do końca; swoje karty do dobrania i odrzucone widzisz zawsze.',
  opcje: [{ id: 'dlug', nazwa: 'Długość', lista: [['14', '14 trofeów'], ['8', 'krótsza, 8 trofeów']] }],
  mecz: (o, l) => ({ n: 2, start: l() < .5 ? 0 : 1 }),
  rozdaj(m, l) {
    const T = m.o.dlug === '8' ? T48 : T54, g = [[0, 1], [3, 2]].map(c => ({ talia: tasuj(c.flatMap(x => [14, 2, 3, 4, 5].map(r => K(x, r))), l), kosz: [], zagr: [], olt: [], tro: 0, jaw: [], sl: [] }));
    const s = { rece: [[], []], g, ile: T.length - 40, rynek: [6, 7, 8, 9, 10].flatMap(r => [3, 2, 0, 1].map(c => K(c, r))), tr: tasuj(T.filter(tro), l), T: 0, nr: 0, wid: {}, ziarno: Math.floor(l() * 1e9), pierwszy: m.start, of: 0, zd: [], pauza: 0, koniec: false, padl: -1 }; runda(s); return s;
  },
  talia: s => s && s.ile === 8 ? T48 : T54, karty: s => [...s.rynek, ...s.tr, ...s.lewa.map(x => x.k), ...s.rece.flat(), ...s.g.flatMap(g => [...g.talia, ...g.kosz, ...g.zagr, ...g.olt]), ...(s.T >= 0 ? [s.T] : [])],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p]; if (s.faza === 'gra') return h.slice();
    if (s.faza === 'ofiara') { const t = rosnaco(doOfiary(s, p)); return Array.from({ length: s.of }, (_, i) => podzbiory(t, i + 1)).flat().map(m => ({ a: 'of', m })); }
    const L = []; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) { const c = cena(h[i]) + cena(h[j]); if (c > 5 && c < 11) for (const k of s.rynek) if (R(k) === c) L.push({ a: 'kup', m: rosnaco([h[i], h[j]]), k }); } return [...L, 'dosc'];
  },
  pola: s => s.faza !== 'ofiara', zaznaczalne: s => s.faza === 'ofiara' ? doOfiary(s, s.tura) : s.rece[s.tura], zaznacz: (s, t) => s.faza === 'ofiara' && t.length && t.length <= s.of ? { a: 'of', m: rosnaco(t) } : null,
  graj(s, r) {
    const p = s.tura, g = s.g[p], h = s.rece[p]; s.zd = [];
    if (s.faza === 'kup') {
      if (r !== 'dosc') { for (const k of r.m) usun(h, k); usun(s.rynek, r.k); g.kosz.push(...r.m, r.k); odkryj(s, p, [...r.m, r.k]); if (++s.kupil < 2) return; } s.kupil = 0; if (p === s.pierwszy) { s.tura = 1 - p; return; }
      for (const q of [0, 1]) dobierz(s, q, 5 - s.rece[q].length + (LEW(s.T) === 7 ? 2 : 0)); s.faza = 'gra'; s.tura = 0; return;
    }
    if (s.faza === 'ofiara') {
      g.sl.push({ nr: s.nr, n: r.m.length, zag: g.zagr.slice(), zakr: h.length, jaw: g.jaw.slice() }); s.zd.push(`${p ? 'Bot bierze' : 'bierzesz'} trofeum ${karta(s.T)}`); s.pauza++; g.tro++;
      s.rece.forEach((x, q) => { const y = s.g[q]; y.jaw.push(...y.zagr); y.kosz.push(...bez([...x, ...y.zagr], q === p ? r.m : [])); s.rece[q] = []; y.zagr = []; }); g.olt.push(...r.m); g.kosz.push(s.T); g.jaw.push(s.T); s.wid[s.T] = s.nr + .5; s.T = -1; return runda(s);
    }
    if (s.naraz) { s.wyb[p] = r; if (!p) { s.tura = 1; return; } s.wyb.forEach((k, q) => { usun(s.rece[q], k); s.lewa.push({ p: q, k }); }); s.wyb = [null, null]; return poLewie(s); }
    usun(h, r); s.lewa.push({ p, k: r }); if (s.lewa.length < 2) { s.ost = null; s.wid[r] = s.nr; s.tura = 1 - p; return; } poLewie(s);
  },
  naraz: s => s.faza === 'gra' && s.naraz, miesza: s => s.faza === 'gra' && s.naraz, horyzont: 60, wraca: true, sam: s => G.ruchy(s).length === 1,
  jawny: (s, r) => r.a === 'kup', zdarzenia: s => s.zd, // karty kupna leżą odkryte
  wynik(s) {
    const p = punkty(s), w = zwyciezca(s);
    return { punkty: p, opis: `<strong>${w < 0 ? 'Remis' : w ? 'Wygrywa Bot' : 'Wygrywasz'} ${p[0]} : ${p[1]}${s.padl >= 0 ? `, ${s.padl ? 'botowi' : 'tobie'} zabrakło kart` : ''}</strong>${s.g.map((g, q) => `<br>${IM[q]}: ${trof(g.tro)}, ${10 * g.tro}; ołtarz ${p[q] - 10 * g.tro}${g.olt.length ? `: ${karty(poWart(g.olt))}` : ''}`).join('')}` };
  },
  zamknij(m, s) { m.wyg = zwyciezca(s); m.padl = s.padl >= 0; },
  koniecMeczu: m => m.nr ? { wygrana: m.wyg < 0 ? null : !m.wyg, tekst: `${m.wyg < 0 ? 'Remis' : m.wyg ? 'Przegrana' : 'Wygrana'} ${m.punkty.join(' : ')}${m.padl ? ', zabrakło kart' : ''}` } : null,
  // Rywal zna skład talii (start, zakupy, trofea), odrzucone, które widział, i to, z jakich rund są ofiary. Ołtarz zgaduje z kart, które mogły na niego trafić; wysokie częściej.
  losuj(s, ja, l) {
    const d = kopia(s), q = 1 - ja, g = d.g[q], n = d.rece[q].length, pula = [...d.rece[q], ...g.talia, ...g.kosz, ...g.olt]; let olt = null;
    for (let i = 0; i < 40 && !olt; i++) { const wz = new Set(); let ok = true; for (const e of g.sl) { let zakr = e.zakr; for (let j = 0; j < e.n && ok; j++) { const C = pula.filter(k => !wz.has(k) && (s.wid[k] || 0) <= e.nr && !e.jaw.includes(k) && (e.zag.includes(k) || zakr > 0)); if (!C.length) { ok = false; break; } let t = l() * C.reduce((a, k) => a + 3 + wart(k), 0), k = C.at(-1); for (const x of C) if ((t -= 3 + wart(x)) <= 0) { k = x; break; } if (!e.zag.includes(k)) zakr--; wz.add(k); } if (!ok) break; } if (ok) olt = [...wz]; }
    if (!olt) olt = tasuj(pula.slice(), l).slice(0, g.olt.length);
    const reszta = tasuj(bez(pula, olt), l), jaw = reszta.filter(k => g.jaw.includes(k)).slice(0, g.kosz.length), inne = bez(reszta, jaw); g.olt = olt; g.kosz = [...jaw, ...inne.splice(0, g.kosz.length - jaw.length)]; d.rece[q] = inne.splice(0, n); g.talia = inne;
    tasuj(d.g[ja].talia, l); tasuj(d.tr, l); d.ziarno = Math.floor(l() * 1e9); if (d.wyb[q] !== null) { d.tura = q; d.wyb[q] = G.szybki(d, d.rece[q], l); d.tura = s.tura; } return d;
  },
  ocena(s) { const p = punkty(s); if (s.koniec) { const v = s.padl >= 0 ? (s.padl ? 60 : -60) : p[0] - p[1] + 15 * Math.sign(p[0] - p[1]); return [v, -v]; } const m = q => { const g = s.g[q], t = [...s.rece[q], ...g.talia, ...g.kosz, ...g.zagr]; return t.reduce((a, k) => a + moc(k), 0) / t.length; }, v = p[0] - p[1] + (m(0) - m(1)) * 2.2 * Math.min(6, s.tr.length + 1); return [v, -v]; },
  // kupno: karty tej samej wartości i barwy to jedno; ofiary: najlepsze wg wartości na ołtarzu i siły w talii, z różną wagą siły
  kandydaci(s, L) {
    if (L.length < 3 || s.faza === 'gra') return L; const byl = new Set(), nowy = x => !byl.has(x) && byl.add(x), rb = k => moc(k) * 2 + czer(k);
    if (s.faza === 'kup') return L.filter(r => r === 'dosc' || nowy(r.m.map(rb).sort().join() + '|' + rb(r.k)));
    const t = doOfiary(s, s.tura), W = []; for (const x of [0, .5, 1, 1.5, 2.2]) { const u = t.slice().sort((a, b) => wart(b) - x * moc(b) - wart(a) + x * moc(a) || a - b); for (let n = 1; n <= s.of; n++) W.push(u.slice(0, n)); } if (s.of < 3) for (const k of t) W.push([k]);
    return W.map(m => ({ a: 'of', m: rosnaco(m) })).filter(r => nowy(r.m.join()));
  },
  szybki(s, L, l) {
    if (L.length === 1) return L[0]; const los1 = T => T[Math.floor(l() * T.length)]; if (s.faza !== 'ofiara' && l() < .15) return s.faza === 'kup' ? 'dosc' : los1(L);
    if (s.faza === 'kup') { let b = L[0], bv = -99; for (const r of L) { if (r === 'dosc') continue; const v = R(r.k) + l() * 3; if (v > bv) { bv = v; b = r; } } return b; }
    if (s.faza === 'ofiara') { const x = s.tr.length > 5 ? .9 : 0, t = doOfiary(s, s.tura).map(k => [k, wart(k) - x * Math.max(0, moc(k)) + l() * 4]).sort((a, b) => b[1] - a[1]), n = 1 + Math.floor(l() * s.of * 1.5); return { a: 'of', m: rosnaco(t.slice(0, Math.min(n, s.of)).map(y => y[0])) }; }
    const f = k => sila(s.T, k), t = L.slice().sort((a, b) => f(a) - f(b)); if (s.lewa.length) return t.find(k => f(k) > f(s.lewa[0].k)) ?? t[0]; return l() < .6 ? t.at(-1) : los1(L);
  },
  tokeny: (s, r) => r === 'dosc' ? null : r.a === 'kup' ? [...r.m, r.k].map(k => 'k' + k) : r.m.map(k => 'k' + k),
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : r === 'dosc' ? (s.kupil ? 'Koniec zakupów' : 'Nie kupuję') : r.a === 'kup' ? `Kup ${nazwa(r.k)} za ${r.m.map(nazwa).join(' ')}` : `Poświęć ${r.m.map(nazwa).join(' ')}`,
  opis: (s, r) => typeof r === 'number' ? null : r === 'dosc' ? (s.kupil ? 'kończy zakupy' : 'nie kupuje') : r.a === 'kup' ? `kupuje ${karta(r.k)} za ${karty(r.m)}` : s.tura ? `poświęca ${karte(r.m.length)}` : `poświęca ${karty(r.m)}`,
  etap: s => s.faza, jednostka: 'punkty', testM: 30, bezPunktow: true, tytul: (m, s) => s.koniec ? 'koniec' : `runda ${s.nr} z ${s.ile}`,
  widok(s, ja, U) {
    const q = 1 - ja, x = s.g[ja], y = s.g[q], por = t => t.slice().sort((a, b) => moc(b) - moc(a) || S(b) - S(a)), of = s.faza === 'ofiara' && s.tura === ja && !s.koniec, T = s.T, ob = p => (p - ja + 2) % 2, pkt = punkty(s)[ja];
    const g = { [ja]: { info: `<b>${pkt}</b> pkt, ${trof(x.tro)}` }, [q]: { info: `${trof(y.tro)}, na ołtarzu ${kart(y.olt.length)}, w talii razem ${wszystko(s, q)}` } };
    const kup = s.faza === 'kup' && !s.koniec, t = s.lewa.length ? s.lewa : s.ost ? s.ost.lewa : [], b = !s.lewa.length && s.ost && s.ost.bierze >= 0 ? ob(s.ost.bierze) : -1, trofeum = s.koniec ? '' : `<div class="wynik">trofeum <span class="duza">${karta(T)}</span> ${jok(T) ? 'jedna lewa, bierze <b>najniższa</b>' : `${lew(LEW(T))}, ${atu(T)}`}</div>`;
    const srodek = trofeum + (kup ? `<div class="opis">rynek</div><div class="karty">${s.rynek.map(k => U.kz(k)).join('')}</div>` : s.koniec ? '' : U.lewa(2, t.map(z => ({ ...z, p: ob(z.p) })), { bierze: b, tura: s.ost ? -1 : ob(s.tura) }));
    const lista = (n, u) => u.length ? `<div class="opis">${n}: ${karty(por(u))}</div>` : '', h = of ? doOfiary(s, ja) : s.rece[ja];
    return { info: kup || s.koniec ? [] : [`lewy: ty <b>${s.lewy[ja]}</b>, bot <b>${s.lewy[q]}</b>`, ...(s.nagla && !of ? ['<b>dogrywka</b>'] : [])], gracze: g, srodek,
      reka: s.koniec ? '' : `<div class="karty">${por(h).map(k => U.kz(k)).join('')}</div>${lista('do dobrania', x.talia)}${lista('odrzucone', x.kosz)}${lista('ołtarz', x.olt)}`,
      pytanie: !U.gram ? '' : kup ? (s.kupil ? 'Możesz kupić jeszcze jedną kartę.' : 'Kupujesz? Zaznacz dwie karty z ręki i kartę z rynku wartą tyle, co one razem (as = 1).') : of ? `Wygrywasz rundę. Poświęć ${s.of > 1 ? `od 1 do ${kart(s.of)}` : 'jedną kartę'}.${wszystko(s, ja) + 1 - s.of < 7 ? ` Masz ich razem ${wszystko(s, ja)}, z trofeum ${wszystko(s, ja) + 1}: przy mniej niż 7 przegrywasz.` : ''}` : s.naraz ? 'Wybierasz kartę w ciemno, razem z botem.' : s.lewa.length ? 'Dołóż dowolną kartę.' : 'Wychodzisz.' };
  },
  wyjasnij: s => ['Runda to zakupy, a potem lewy o odkryte trofeum: król 7 lew, dama 5, walet 3, joker jedna. Kto ma więcej lew, bierze trofeum: 10 punktów i słaba karta do talii.', 'Kupujesz najwyżej dwie karty: każdą za dwie karty z ręki o tej samej sumie. Wszystkie trzy idą na odrzucone, wrócą po przetasowaniu.', 'Karty barwy atu biją pozostałe, dalej liczy się wartość: as najwyższy, dwójka niska, a niżej od niej K, D, W i joker. Joker nie ma barwy. Nie trzeba dokładać do koloru.', 'Trofeum joker: bez atu, jedna lewa i bierze najniższa liczba; dopiero za nimi idą joker, walet, dama i król.', 'Pierwszą kartę wybieracie w ciemno. Równe karty: obaj dostają lewę i następną gracie znowu w ciemno. Remis w lewach rozstrzyga dogrywka.', 'Zwycięzca poświęca z kart tej rundy co najmniej jedną, najwyżej tyle, o ile lew wygrał. Na ołtarzu karta daje swoją wartość, as 15, figura i joker nic.', 'Kto przed nową rundą ma razem mniej niż 7 kart, przegrywa.', `Bot kupił i zdobył dotąd: ${karty(sortuj(Object.keys(s.wid).map(Number).filter(k => (tro(k) || (R(k) > 5 && R(k) < 11)) && [...s.rece[1], ...s.g[1].talia, ...s.g[1].kosz, ...s.g[1].zagr, ...s.g[1].olt].includes(k)))) || 'nic'}. Część z tego może leżeć na jego ołtarzu.`],
};
const poWart = t => t.slice().sort((a, b) => wart(b) - wart(a)), zwyciezca = s => { if (s.padl >= 0) return 1 - s.padl; const [a, b] = punkty(s); return a === b ? -1 : a > b ? 0 : 1; };
export default G;
