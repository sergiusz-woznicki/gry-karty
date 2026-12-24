// Gin: remik we dwoje, układy tylko na ręce, pukanie. Domyślnie bez oczek (liczba luźnych kart), do wyboru na oczka. Zasady: gry/wybrane/uk-gin.txt.
import { S, R, talia, karta, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { podzial, pasuje, uklady } from '../wspolne/remik.js';
import { REMIK, AS_NISKO } from '../wspolne/uklady.js';

const oczko = k => Math.min(10, R(k)), kara = s => s.o.punkty === 'oczka' ? oczko : () => 1, prog = s => s.o.punkty === 'oczka' ? 10 : 2, DO = o => o.punkty === 'oczka' ? 100 : 15;
const luz = (s, t) => podzial(t, { kara: kara(s) });
const moznaPukac = (s, t) => luz(s, t).kara <= prog(s);
function rozlicz(s) { // pukanie: obrońca wykłada i dokłada luźne do układów pukającego (nie po ginie)
  const p = s.puka, q = 1 - p, a = luz(s, s.rece[p]), b = luz(s, s.rece[q]), gin = a.luzne.length === 0, ukl = a.uklady.map(u => u.slice());
  let luzB = b.luzne.slice(); if (!gin) { let zm = true; while (zm) { zm = false; for (const k of luzB) { const u = ukl.find(x => pasuje(x, k)); if (u) { u.push(k); luzB = luzB.filter(x => x !== k); zm = true; break; } } } }
  const kA = a.luzne.reduce((x, k) => x + kara(s)(k), 0), kB = luzB.reduce((x, k) => x + kara(s)(k), 0), pts = [0, 0], oc = s.o.punkty === 'oczka';
  if (gin) pts[p] = kB + (oc ? 20 : 3); else if (kB > kA) pts[p] = kB - kA; else pts[q] = kA - kB + (oc ? 10 : 2);
  s.rozl = { a, b: { uklady: b.uklady, luzne: luzB, dolozone: b.luzne.filter(k => !luzB.includes(k)) }, gin, kA, kB, pts };
}
// sama kara luźnych, szybko (układy jako maski bitowe): bot liczy ją tysiące razy na ruch
function kar(t, W) {
  const U = uklady(t); let suma = 0; for (const k of t) suma += W(k); if (!U.length) return suma;
  const M = U.map(u => { let m = 0, w = 0; for (const k of u) { m |= 1 << t.indexOf(k); w += W(k); } return [m, w]; }); let naj = 0;
  const rek = (i, m, w) => { if (w > naj) naj = w; for (; i < M.length; i++) if (!(M[i][0] & m)) rek(i + 1, m | M[i][0], w + M[i][1]); }; rek(0, 0, 0); return suma - naj;
}
// mocny gracz: odrzuca tak, żeby średnio po następnym dobraniu (każda nieznana karta) zostało najmniej luźnych, i nie karmi przeciwnika; bez oczek czeka na gina, póki stos duży.
// Na oczka bierze odkrytą, gdy daje pukanie albo zysk ponad 3: wzięta zdradza rękę, a ze stosu może przyjść lepsza. Pomiar: sim/gin-stolik.mjs.
function rada(s) {
  const p = s.tura, o = 1 - p, h = s.rece[p], W = kara(s), lic = s.o.punkty !== 'oczka', d = t => kar(t, W), bez = (t, k) => t.filter(x => x !== k), opp = s.zn[p].filter(k => s.rece[o].includes(k)), L = G.ruchy(s); if (L.length === 1) return L[0];
  if (s.faza !== 'odrzuc') { const top = s.odrz.at(-1), t = [...h, top], cur = d(h), po = Math.min(...h.map(k => d(bez(t, k)))); return po < cur && (lic || po <= prog(s) || po < cur - 3) ? 'odrzut' : s.faza === 'oferta' ? 'pas' : 'stos'; }
  let puk = null, pd = Infinity; for (const x of L) if (x.puk) { const v = d(bez(h, x.k)); if (v < pd) { pd = v; puk = x; } } if (puk && (!pd || !lic || pd <= (s.stos.length > 18 ? 1 : 2))) return puk;
  const widac = new Set([...h, ...s.odrz, ...opp]), nie = talia(1, 13).filter(k => !widac.has(k));
  const grozi = c => { let x = 0; for (const q of opp) { if (R(q) === R(c)) x += 2; if (S(q) === S(c) && Math.abs(R(q) - R(c)) <= 2) x += 2; } for (const q of s.rzucil[o]) if (R(q) === R(c) || (S(q) === S(c) && Math.abs(R(q) - R(c)) === 1)) x -= 1; return x; };
  let naj = null, nv = Infinity; for (const c of L) { if (typeof c !== 'number') continue; const r = bez(h, c), b = d(r); let e = 0;
    for (const x of nie) { const t = [...r, x], nic = d(t) >= b + W(x); let m = b; for (const y of r) { if (nic && W(y) <= W(x)) continue; const v = d(bez(t, y)); if (v < m) m = v; } e += m; } // nic: karta x niczego nie układa, więc opłaca się tylko zamiana na tańszą
    const v = .1 * b + .9 * e / nie.length + (lic ? .1 : .6) * grozi(c) - W(c) * .01; if (v < nv) { nv = v; naj = c; } }
  return naj;
}
const G = {
  id: 'gin', nazwa: 'Gin', krotko: 'Remik we dwoje: dobierasz, odrzucasz, pukasz, gdy zostało mało luźnych kart', plik: 'wybrane/uk-gin.txt',
  wersja: 'pełne zasady. Domyślnie bez oczek (pukasz przy najwyżej 2 luźnych, wynik w kartach, do 15); na oczka do 100.',
  opcje: [{ id: 'punkty', nazwa: 'Liczenie', lista: [['bez', 'bez oczek: liczba luźnych kart, do 15'], ['oczka', 'na oczka (figury 10, as 1), do 100']] }],
  mecz: () => ({ n: 2 }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) { const t = tasuj(talia(1, 13), l), d = m.nr % 2; return { o: m.o, rece: [t.slice(0, 10), t.slice(10, 20)], odrz: [t[20]], stos: t.slice(21), rozd: d, tura: 1 - d, faza: 'oferta', pasy: 0, wzial: null, zn: [[], []], rzucil: [[], []], ost: null, pauza: 0, koniec: false }; },
  ruchy(s) {
    if (s.koniec) return []; const r = s.rece[s.tura];
    if (s.faza === 'oferta') return s.pasy === 2 ? ['stos'] : ['odrzut', 'pas'];
    if (s.faza === 'dobierz') return ['stos', 'odrzut'];
    const L = []; for (const k of r) { if (k === s.wzial) continue; L.push(k); const t = r.filter(x => x !== k); if (moznaPukac(s, t)) L.push({ k, puk: 1 }); } return L;
  },
  graj(s, x) {
    const p = s.tura;
    if (x === 'pas') { s.pasy++; s.tura = 1 - p; if (s.pasy === 2) s.tura = 1 - s.rozd; return; }
    if (x === 'stos' || x === 'odrzut') { const k = x === 'stos' ? s.stos.shift() : s.odrz.pop(); s.rece[p].push(k); s.wzial = x === 'odrzut' ? k : null; if (x === 'odrzut') s.zn[1 - p].push(k); s.faza = 'odrzuc'; s.ost = `${p ? 'Bot' : 'Ty'}: ${x === 'stos' ? 'ze stosu' : 'bierze ' + karta(k)}`; return; }
    const k = typeof x === 'number' ? x : x.k; s.rece[p].splice(s.rece[p].indexOf(k), 1); s.odrz.push(k); s.rzucil[p].push(k); s.zn[0] = s.zn[0].filter(y => y !== k); s.zn[1] = s.zn[1].filter(y => y !== k); s.wzial = null;
    if (x.puk) { s.puka = p; rozlicz(s); s.koniec = true; return; }
    if (s.stos.length <= 2) { s.koniec = true; s.niewazne = true; return; }
    s.tura = 1 - p; s.faza = 'dobierz'; s.pauza++;
  },
  wynik(s) {
    if (s.niewazne) return { punkty: [0, 0], opis: 'Stos się skończył bez pukania: rozdanie nieważne.' }; const z = s.rozl, oc = s.o.punkty === 'oczka';
    const kto = s.puka ? 'Bot' : 'Ty', pk = z.pts; return { punkty: pk, opis: `<strong>${kto} ${z.gin ? 'ma gina' : 'puka'}</strong>: ${oc ? 'oczka luźnych' : 'luźne'} ${z.kA} : ${z.kB}${z.b.dolozone.length ? ` (dołożone ${z.b.dolozone.map(karta).join(' ')})` : ''}. Punkty ${pk[0]} : ${pk[1]}` };
  },
  koniecMeczu(m) { const [a, b] = m.punkty, d = DO(m.o); if (Math.max(a, b) < d) return null; return { wygrana: a === b ? null : a > b, tekst: `${a > b ? 'Wygrana' : a < b ? 'Przegrana' : 'Remis'} ${a} : ${b}` }; },
  losuj(s, kto, l) { const d = kopia(s), q = 1 - kto, zn = s.zn[kto], nie = d.rece[q].filter(k => !zn.includes(k)), pula = tasuj([...nie, ...d.stos], l); d.rece[q] = [...d.rece[q].filter(k => zn.includes(k)), ...pula.slice(0, nie.length)]; d.stos = pula.slice(nie.length); return d; },
  rada: s => s.koniec ? null : rada(s), horyzont: 24,
  ocena(s) { if (s.koniec) { const p = G.wynik(s).punkty, v = p[0] - p[1]; return [v, -v]; } const a = luz(s, s.rece[0]).kara, b = luz(s, s.rece[1]).kara, v = (b - a) * (s.o.punkty === 'oczka' ? .3 : 1) * .5; return [v, -v]; },
  szybki(s, L, l) {
    if (s.faza === 'oferta' || s.faza === 'dobierz') { if (L.length === 1) return L[0]; const top = s.odrz.at(-1), r = s.rece[s.tura], po = Math.min(...r.map(k => luz(s, [...r.filter(x => x !== k), top]).kara)); return po < luz(s, r).kara || l() < .05 ? 'odrzut' : (s.faza === 'oferta' ? 'pas' : 'stos'); }
    const puk = L.filter(x => x.puk); if (puk.length && l() < .8) return puk.reduce((a, b) => luz(s, s.rece[s.tura].filter(x => x !== b.k)).kara < luz(s, s.rece[s.tura].filter(x => x !== a.k)).kara ? b : a);
    const K = L.filter(x => typeof x === 'number'); let b = K[0], bv = Infinity; for (const k of K) { const v = luz(s, s.rece[s.tura].filter(x => x !== k)).kara * 10 - oczko(k) * .3 + l(); if (v < bv) { bv = v; b = k; } } return b;
  },
  tokeny: (s, x) => typeof x === 'string' ? null : x.puk ? ['k' + x.k, 'puk'] : ['k' + x],
  jawny: (s, x) => typeof x === 'number', opis: (s, x) => x === 'stos' ? 'karta ze stosu' : x === 'odrzut' ? `wzięta ${karta(s.odrz.at(-1))}` : x === 'pas' ? 'pas' : typeof x === 'number' ? `odrzucona ${karta(x)}` : '<b>puka</b>',
  etykieta: (s, x) => x === 'stos' ? 'Ze stosu' : x === 'odrzut' ? `Weź ${karta(s.odrz.at(-1))}` : x === 'pas' ? 'Nie biorę' : typeof x === 'number' ? karta(x) : `Pukam, odrzucając ${karta(x.k)}`,
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: s => s.faza,
  widok(s, ja, U) {
    const r = s.rece[ja], z = luz(s, r), mojo = U.gram && s.faza === 'odrzuc', w = new Map(); z.uklady.forEach((u, i) => u.forEach(k => w.set(k, i)));
    const reka = s.koniec ? '' : `<div class="karty">${z.uklady.map(u => `<div class="kolor uklad">${u.map(k => mojo ? U.kz(k) : `<span class="karta">${karta(k)}</span>`).join('')}</div>`).join('')}${z.luzne.length ? `<div class="kolor" style="flex-wrap:wrap;justify-content:center">${z.luzne.map(k => mojo ? U.kz(k) : `<span class="karta">${karta(k)}</span>`).join('')}</div>` : ''}</div>${mojo ? `<div class="rzad">${U.cel('puk', 'Pukam (odrzucana karta zakryta)', 'kosz')}</div>` : ''}`;
    const zr = s.rozl, pokaz = (p, a) => `<div class="opis">${p === ja ? 'Ty' : 'Bot'}: ${a.uklady.map(u => `[${u.map(karta).join(' ')}]`).join(' ')} luźne: ${a.luzne.map(karta).join(' ') || '—'}</div>`;
    const sr = s.koniec ? (zr ? pokaz(s.puka, zr.a) + pokaz(1 - s.puka, zr.b) : '') : `<div class="karty"><span class="duza">${s.stos.length}</span>${s.odrz.length ? `<span class="duza">${karta(s.odrz.at(-1))}</span>` : ''}</div><div class="opis">stos · odrzucone</div>`;
    const op = s.rece[1 - ja], znane = s.zn[ja].filter(k => op.includes(k));
    return { info: [`luźnych <b>${s.o.punkty === 'oczka' ? z.kara + ' pkt' : z.luzne.length}</b>`, `stos ${s.stos.length}`], gracze: { [1 - ja]: { info: `${op.length} kart${znane.length ? ' · ma ' + znane.map(karta).join(' ') : ''}`, karty: s.koniec ? U.tekst(op) : '' } },
      srodek: sr, reka: s.koniec ? U.tekst(r) : reka, pytanie: !U.gram ? '' : s.faza === 'odrzuc' ? `Odrzuć kartę${moznaPukac(s, r.slice(0, -1)) || r.some(k => moznaPukac(s, r.filter(x => x !== k))) ? ' albo zapukaj (kliknij Pukam i kartę)' : ''}.` : s.faza === 'oferta' ? `Wziąć odkrytą ${karta(s.odrz.at(-1))}?` : 'Dobierz: ze stosu albo odkrytą.' };
  },
  uklady: () => REMIK(AS_NISKO),
  wyjasnij: s => ['Układy zbierasz na ręce, nie wykłada się ich w trakcie.', 'Tura: dobierz (stos albo wierzch odrzuconych), odrzuć jedną. Karty wziętej z odrzuconych nie odrzucasz od razu.', s && s.o.punkty === 'oczka' ? 'Pukasz, gdy luźne są warte najwyżej 10 (figury 10, as 1). Przeciwnik dokłada swoje luźne do twoich układów. Dostajesz różnicę; jeśli on ma tyle samo albo mniej, on dostaje różnicę + 10. Gin (zero luźnych): +20. Do 100.' : 'Pukasz, gdy masz najwyżej 2 luźne karty. Przeciwnik dokłada swoje luźne do twoich układów. Dostajesz różnicę liczby luźnych; jeśli on ma tyle samo albo mniej, on dostaje 2 + różnicę. Gin (zero luźnych): różnica + 3. Do 15.', 'Ręka jest ułożona: układy w ramkach, luźne osobno. Stos zszedł do 2 kart: rozdanie nieważne.'],
  karty: s => [...s.rece.flat(), ...s.odrz, ...s.stos], talia: talia(1, 13),
};
export default G;
