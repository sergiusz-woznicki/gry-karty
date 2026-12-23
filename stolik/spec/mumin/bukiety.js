// Bukiety Mamusi (Muminki, talia z roślinami): koop 1-3 os, Machiavelli na jednej talii, aż osiem roślin leży w ośmiu różnych układach. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-bukiety.txt, sim/bukiety.js.
// Przebudowę stołu liczy aplikacja: zaznaczasz karty z ręki, a układacz (dp) sprawdza cały stół i rozdziela rośliny, jak się da.
import { S, R, K, ZNAK, ranga, karta, karty, usun, bez, kart, talia } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { rozdziel } from '../../wspolne/lewy.js'; import { ROSLINY } from '../talie.js';
import { REMIK, AS_OBA } from '../../wspolne/uklady.js';
const PELNA = talia(2, 14), rosl = k => ROSLINY[k] !== undefined; export const ROSL = Object.keys(ROSLINY).map(Number).sort((a, b) => R(a) - R(b));
const ix = k => S(k) * 13 + (R(k) === 14 ? 0 : R(k) - 1), zIx = i => K(Math.floor(i / 13), i % 13 === 0 ? 14 : i % 13 + 1), PL = new Uint8Array(52); for (const k of ROSL) PL[ix(k)] = 1;
const LIMIT = { 1: [17, 15, 13], 2: [14, 13, 12], 3: [13, 12, 11] };
// --- układacz: ranga po randze (1 = as nisko, 14 = as wysoko); w każdym kolorze otwarta ścieżka: długość 0-3 (3 = 3 i więcej) i czy ma roślinę ---
// stol: muszą leżeć, reka: mogą; sztuczna: karta ze stołu, którą udaje Włóczykij (nie liczy się jako roślina); dzikie: wolno dołożyć jedną brakującą kartę (Włóczykij), gdy daje co najmniej 2 karty więcej
// twardo: każda roślina w innym układzie (wygrana); puste: ogród doskonały, każdy układ ma mieć roślinę. Zwraca { uklady, uzyte, dzika, ile } albo null
const KARTA = 1000, DZIKA = 1500, WSPOLNA = 50, PUSTA = 5;
export function dp(stol, reka = [], { sztuczna = null, dzikie = false, twardo = false, puste = false } = {}) {
  const e = new Uint8Array(52); for (const k of reka) e[ix(k)] = 1; for (const k of stol) e[ix(k)] = 2; const szt = sztuczna === null ? -1 : ix(sztuczna), asy = [0, 1, 2, 3].filter(s => e[s * 13]); let naj = null;
  for (let m = 0; m < 1 << asy.length; m++) { const wys = [0, 0, 0, 0]; asy.forEach((s, i) => { wys[s] = m >> i & 1; }); const w = przebieg(e, wys, szt, dzikie, twardo, puste); if (w && (!naj || w.v > naj.v)) naj = w; }
  return naj && odtworz(naj, e);
}
function przebieg(e, wys, szt, dzikie, twardo, puste) {
  const zamk = (l, p) => l === 3 && !p && puste ? (twardo ? -Infinity : -PUSTA) : 0; let cur = new Map([[0, { v: 0, w: null, o: null, r: 0 }]]);
  for (let r = 1; r <= 14; r++) {
    const st = [], pl = [], wolne = []; for (let s = 0; s < 4; s++) { const i = s * 13 + (r === 14 ? 0 : r - 1), x = e[i]; st[s] = (r === 1 && wys[s]) || (r === 14 && !wys[s]) ? 0 : x; pl[s] = PL[i] && i !== szt && x ? 1 : 0; wolne[s] = dzikie && !x; }
    const nx = new Map();
    for (const [kl, v] of cur) {
      const dz = kl >> 12 & 1, O = []; let zle = false;
      for (let s = 0; s < 4 && !zle; s++) { const q = kl >> 3 * s & 7, l = q & 3, p = q >> 2, o = [], z = l === 1 || l === 2 ? -Infinity : zamk(l, p); // o: [co, wartość, nowa ścieżka, dzika]; co: 0 nic, 1 przedłuż, 2 nowa, 3 bukiet
        if (st[s] !== 2 && z > -Infinity) o.push([0, z, 0, 0]);
        if (st[s] || (wolne[s] && !dz)) { const d = st[s] ? 0 : 1, w = d ? -DZIKA : st[s] === 1 ? KARTA : 0, P = pl[s];
          if (l && !(P && p && twardo)) o.push([1, w - (P && p ? WSPOLNA : 0), Math.min(3, l + 1) | (p | P) << 2, d]);
          if (r < 13 && z > -Infinity) o.push([2, w + z - 1, 1 | P << 2, d]);
          if (r < 14 && z > -Infinity) o.push([3, w + z, 0, d]); }
        if (!o.length) zle = true; O.push(o); }
      if (zle) continue;
      for (const a of O[0]) for (const b of O[1]) for (const c of O[2]) for (const d of O[3]) {
        const gr = (a[0] === 3) + (b[0] === 3) + (c[0] === 3) + (d[0] === 3); if (gr === 1 || gr === 2) continue; const dk = a[3] + b[3] + c[3] + d[3] + dz; if (dk > 1) continue;
        let w = v.v + a[1] + b[1] + c[1] + d[1]; if (gr) { w -= 1; if (puste && !((a[0] === 3 && pl[0]) || (b[0] === 3 && pl[1]) || (c[0] === 3 && pl[2]) || (d[0] === 3 && pl[3]))) { if (twardo) continue; w -= PUSTA; } }
        const nk = a[2] | b[2] << 3 | c[2] << 6 | d[2] << 9 | dk << 12, st0 = nx.get(nk); if (!st0 || w > st0.v) nx.set(nk, { v: w, w: v, o: [a, b, c, d], r }); }
    }
    cur = nx;
  }
  let naj = null; for (const [kl, v] of cur) { let w = v.v; for (let s = 0; s < 4; s++) { const q = kl >> 3 * s & 7, l = q & 3; w += l === 1 || l === 2 ? -Infinity : zamk(l, q >> 2); } if (w > -Infinity && (!naj || w > naj.v)) naj = { v: w, x: v }; }
  return naj;
}
function odtworz(naj, e) {
  const L = []; for (let x = naj.x; x.w; x = x.w) L.push(x); L.reverse(); const otw = [null, null, null, null], bukiety = [], sciezki = [], uzyte = []; let dzika = null;
  for (const { o, r } of L) { const b = []; o.forEach(([co, , , d], s) => { const i = s * 13 + (r === 14 ? 0 : r - 1), k = zIx(i); if (!co) { otw[s] = null; return; } if (d) dzika = k; else if (e[i] === 1) uzyte.push(k); if (co === 1) otw[s].push(k); else if (co === 2) sciezki.push(otw[s] = [k]); else { otw[s] = null; b.push(k); } }); if (b.length) bukiety.push(b); }
  return { uklady: [...bukiety, ...sciezki.sort((a, b) => S(a[0]) - S(b[0]))], uzyte, dzika, ile: uzyte.length };
}
/** Karty z ręki, których wyłożenie od razu wygrywa (może być []: już wygrane), albo null. Włóczykij się nie liczy: musi być wolny. */
export function wygrywa(stol, reka, dosk) { const T = new Set(stol), r = new Set(reka); if (!ROSL.every(k => T.has(k) || r.has(k))) return null; const m = ROSL.filter(k => !T.has(k)), w = dp([...stol, ...m], bez(reka, m), { twardo: true, puste: dosk }); return w && [...m, ...w.uzyte]; }
const lezy = s => s.wl === null ? s.stol : [...s.stol, s.wl], wolny = s => s.pomW && s.wl === null;
// Czy zaznaczone da się wyłożyć bez nowego użycia Włóczykija: bez niego (wraca) albo z nim tam, gdzie stoi
const daSie = (s, t) => { const T = [...s.stol, ...t]; return !!dp(T) || (s.wl !== null && !t.includes(s.wl) && !!dp([...T, s.wl])); };
// karty, które Włóczykij mógłby zastąpić, żeby zaznaczone dały się wyłożyć (nie te z własnej ręki)
let pamKlucz = '', pamWynik = []; // ostatnie pytanie: ekran pyta o to samo kilka razy
const zamiast = (s, t) => { const T = [...s.stol, ...t], r = s.rece[s.tura], kl = T.slice().sort((a, b) => a - b) + '/' + r.slice().sort((a, b) => a - b); if (kl !== pamKlucz) { pamWynik = dp(T, [], { dzikie: true }) ? PELNA.filter(k => !T.includes(k) && !r.includes(k) && dp([...T, k])) : []; pamKlucz = kl; } return pamWynik; };
/** Najlepszy ruch z widoku gracza, którego kolej: { lay, w } (w: Włóczykij udaje tę kartę), { ry: karta } albo 'koniec'. */
export function plan(s) {
  const r = s.rece[s.tura], W = wygrywa(s.stol, r, s.dosk); if (W && W.length) return { lay: W };
  let a = dp(s.stol, r); if (s.wl !== null) { const ma = r.includes(s.wl), b = dp([...s.stol, s.wl], bez(r, [s.wl]), { sztuczna: ma ? null : s.wl }); if (b && ma) { b.uzyte.push(s.wl); b.ile++; } if (b && (!a || b.ile > a.ile)) a = b; }
  const ile = a ? a.ile : 0; if (wolny(s) && r.length - ile > s.limit - 1) { const b = dp(s.stol, r, { dzikie: true }); if (b && b.dzika !== null && b.ile >= ile + 2) return { lay: b.uzyte, w: b.dzika }; }
  if (ile) return { lay: a.uzyte };
  if (s.ryjek && s.talia.length && r.length === s.limit + 1) return { ry: najmniejPotrzebna(s, r) }; return 'koniec';
}
// do schowania przez Ryjka: nie roślina i z najmniejszą liczbą sąsiadów (ta sama ranga, kolor obok) na stole i w ręce
function najmniejPotrzebna(s, r) { const T = [...s.stol, ...r], war = k => (rosl(k) ? 100 : 0) + T.filter(x => x !== k && (R(x) === R(k) || (S(x) === S(k) && Math.abs(R(x) - R(k)) <= 2))).length; return r.reduce((a, b) => war(b) < war(a) ? b : a); }
function poczatek(s) { s.zazn = []; s.wylozyl = false; s.nowa = null; if (s.talia.length) { s.nowa = s.talia.pop(); s.rece[s.tura].push(s.nowa); } }
function wyloz(s, t, w) {
  const p = s.tura; for (const k of t) usun(s.rece[p], k); s.stol.push(...t); s.wylozyl = true; s.pasy = 0; s.zazn = []; const byl = s.wl; if (w !== undefined) { s.wl = w; s.ileW++; s.zd.push(`Włóczykij zastępuje kartę ${goly(w)}`); }
  if (s.wl !== null && (s.stol.includes(s.wl) || dp(s.stol))) { s.wl = null; if (byl !== null) s.zd.push('Włóczykij jest znowu wolny'); }
  s.uklady = dp(lezy(s), [], { sztuczna: s.wl, puste: s.dosk }).uklady; const W = wygrywa(s.stol, [], s.dosk); if (W) { s.uklady = dp(s.stol, [], { twardo: true, puste: s.dosk }).uklady; s.koniec = true; s.wynik = 'ogrod'; }
}
const goly = k => `<span class="k${S(k)}">${ranga(R(k))}${ZNAK[S(k)]}</span>`, OCENA = n => n >= 5 ? 'Mamusia kładzie torebkę i patrzy.' : n ? 'Pięknie.' : 'Ładnie.';
export const wspolne = s => s.uklady.map(u => u.filter(k => rosl(k) && k !== s.wl)).filter(x => x.length > 1); // rośliny, które siedzą razem w jednej ścieżce
const G = {
  id: 'bukiety', nazwa: 'Bukiety Mamusi', krotko: 'Koop: osiem roślin w ośmiu różnych układach, cały stół wolno przesadzać (w stronę Machiavelli)', plik: 'spec-coop-klimat/coop-klimat-muminki-bukiety.txt', talia: 'rosliny', v: 1,
  wersja: 'Solo albo z jednym lub dwoma botami. Kartę na początku tury aplikacja dobiera sama. Przebudowę stołu też liczy ona: zaznaczasz karty z ręki, a ona sprawdza, czy cały stół da się z nimi ułożyć, i od razu rozdziela rośliny między układy, gdy tylko się da. Włóczykij: gdy zaznaczonych kart nie da się wyłożyć, a z jedną brakującą już tak, pojawia się przycisk z tą kartą; Włóczykij zostaje na jej miejscu, dopóki nie wróci, i sam nie liczy się jako roślina. Z Włóczykijem limit jest od razu o dwa niższy. Ryjek: zaznacz jedną kartę; działa, póki jest talia. Boty wykładają wszystko, co się da.',
  opcje: [{ id: 'tryb', nazwa: 'Gra', lista: [['2', 'we dwoje'], ['1', 'solo'], ['3', 'we troje']] }, { id: 'poziom', nazwa: 'Limit ręki', lista: [['1', 'normalny'], ['0', 'łatwy'], ['2', 'trudny']] }, { id: 'pomoc', nazwa: 'Pomoc', lista: [['', 'bez pomocy'], ['r', 'Ryjek'], ['w', 'Włóczykij (limit o 2 niższy)'], ['wr', 'Włóczykij i Ryjek']] }, { id: 'ogrod', nazwa: 'Ogród', lista: [['z', 'zwykły'], ['d', 'doskonały (każdy układ z rośliną)']] }],
  mecz(o) { const n = +o.tryb, W = o.pomoc.includes('w'); return { n, limit: LIMIT[n][+o.poziom] - (W ? 2 : 0), pomW: W, pomR: o.pomoc.includes('r'), dosk: o.ogrod === 'd' }; },
  nazwy: m => m.n === 1 ? ['Ty'] : m.n === 2 ? ['Ty', 'Partner'] : ['Ty', 'Lewy', 'Prawy'],
  rozdaj(m, los) { const t = tasuj(PELNA.slice(), los), s = { n: m.n, limit: m.limit, pomW: m.pomW, pomR: m.pomR, dosk: m.dosk, rece: Array.from({ length: m.n }, () => t.splice(0, 5)), talia: t, stol: [], uklady: [], wl: null, ileW: 0, ryjek: m.pomR, schowal: null, zazn: [], nowa: null, wylozyl: false, pasy: 0, tura: 0, pauza: 0, koniec: false, wynik: null, kto: null, zd: [] }; poczatek(s); return s; },
  ruchy(s) {
    if (s.koniec) return []; const L = s.rece[s.tura].map(k => ({ t: k })), z = s.zazn; if (!z.length) return [...L, 'koniec'];
    if (daSie(s, z)) L.push('wyłóż'); else if (wolny(s)) for (const k of zamiast(s, z)) L.push('włóczykij ' + k); if (s.ryjek && z.length === 1 && s.talia.length) L.push('ryjek'); L.push('odznacz'); return L;
  },
  automat: s => s.koniec || s.tura === 0 ? null : plan(s), // boty; za gracza nic (podpowiedź: rada)
  rada(s) { const p = plan(s), z = s.zazn; if (!z.length) return p; const cel = p.lay || (p.ry !== undefined ? [p.ry] : []); if (z.some(k => !cel.includes(k))) return 'odznacz'; const reszta = bez(cel, z); return reszta.length ? { ...p, lay: reszta } : p.ry !== undefined ? 'ryjek' : p.w !== undefined ? 'włóczykij ' + p.w : 'wyłóż'; },
  szybki(s, L) { const r = G.rada(s); if (typeof r === 'string') return L.includes(r) ? r : 'odznacz'; return { t: r.lay ? r.lay[0] : r.ry }; },
  graj(s, r) {
    const p = s.tura; s.zd = [];
    if (typeof r === 'object' && r.t !== undefined) { const i = s.zazn.indexOf(r.t); i >= 0 ? s.zazn.splice(i, 1) : s.zazn.push(r.t); return; }
    if (r === 'odznacz') { s.zazn = []; return; } if (r === 'wyłóż') return wyloz(s, s.zazn.slice()); if (typeof r === 'object' && r.lay) return wyloz(s, r.lay, r.w);
    if (r === 'ryjek' || r.ry !== undefined) { const k = r === 'ryjek' ? s.zazn[0] : r.ry; usun(s.rece[p], k); s.talia.unshift(k); s.ryjek = false; s.schowal = p; s.zazn = []; return; }
    if (r.startsWith('włóczykij')) return wyloz(s, s.zazn.slice(), +r.split(' ')[1]);
    if (s.rece[p].length > s.limit) { s.koniec = true; s.wynik = 'limit'; s.kto = p; return; }
    if (!s.wylozyl && s.nowa === null && ++s.pasy >= s.n) { s.koniec = true; s.wynik = 'utknal'; return; }
    s.tura = (p + 1) % s.n; poczatek(s);
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { const N = G.nazwy(s), ok = s.wynik === 'ogrod', t = s.talia.length; return { punkty: Array(s.n).fill(ok ? 1 : 0), opis: ok ? `<strong>Osiem rabat, w każdej inna roślina.</strong><br>${s.dosk ? 'Ogród doskonały. ' : ''}${OCENA(t)} W talii ${t === 1 ? 'została' : t > 1 && t < 5 ? 'zostały' : 'zostało'} ${kart(t)}.` : s.wynik === 'limit' ? `${N[s.kto]}: na ręce ${kart(s.rece[s.kto].length)}, limit ${s.limit}.` : 'Talia pusta, a przez całą kolejkę nikt nic nie wyłożył.' }; },
  ocena(s) { const v = s.wynik === 'ogrod' ? 10 + s.talia.length * .1 : ROSL.filter(k => s.stol.includes(k)).length * .5; return Array(s.n).fill(v); },
  koniecMeczu(m) { if (!m.nr) return null; const w = m.punkty[0] > 0; return { wygrana: w, tekst: w ? 'Wygrana' : 'Przegrana' }; },
  losuj(s, kto, los) { const d = kopia(s), dno = s.schowal === kto ? 1 : 0, pula = s.talia.slice(dno), M = []; s.rece.forEach((r, p) => { if (p !== kto) { pula.push(...r); M.push({ ile: r.length, daj: t => { d.rece[p] = t; } }); } }); M.push({ ile: s.talia.length - dno, daj: t => { d.talia = [...s.talia.slice(0, dno), ...t]; } }); rozdziel(pula, M, los); const r = d.rece[d.tura]; d.zazn = d.zazn.filter(k => r.includes(k)); if (d.nowa !== null && s.rece[s.tura].includes(d.nowa) && !r.includes(d.nowa)) d.nowa = r[0] ?? null; return d; },
  tytul: m => ['solo', 'we dwoje', 'we troje'][m.n - 1] + (m.dosk ? ', ogród doskonały' : ''), bezTestuSily: true, bezPunktow: true, bezOcen: true, etap: s => s.zazn.length ? 'zazn' : 'gra',
  tokeny: (s, r) => r.t !== undefined ? ['k' + r.t] : r.lay ? r.lay.map(k => 'k' + k) : ['k' + r.ry],
  cichy: (s, r) => r === 'odznacz' || r.t !== undefined,
  opis(s, r) {
    if (r === 'odznacz' || r.t !== undefined) return ''; const bot = s.tura !== 0, dob = bot && !s.wylozyl && s.nowa !== null && s.schowal !== s.tura ? 'dobiera i ' : '';
    if (r === 'koniec') return s.wylozyl ? (bot ? 'kończy turę' : '') : `${dob}nic nie wykłada`; if (r === 'ryjek' || r.ry !== undefined) return bot ? `${dob}z Ryjkiem chowa jedną kartę pod talię` : `z Ryjkiem chowa ${karta(s.zazn[0])} pod talię`;
    return `${dob}wykłada ${karty(r.lay || s.zazn)}`;
  },
  etykieta(s, r) { if (typeof r === 'object') return r.t !== undefined ? karta(r.t) : r.ry !== undefined ? `Ryjek chowa ${karta(r.ry)}` : `wyłóż ${karty(r.lay)}${r.w !== undefined ? ` z Włóczykijem jako ${goly(r.w)}` : ''}`;
    return r === 'wyłóż' ? `Wyłóż zaznaczone (${s.zazn.length})` : r === 'koniec' ? 'Koniec tury' : r === 'odznacz' ? 'Odznacz wszystkie' : r === 'ryjek' ? 'Ryjek: schowaj pod talię' : `Wyłóż z Włóczykijem jako ${goly(+r.split(' ')[1])}`; },
  widok(s, ja, U) {
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: kart(s.rece[p].length) + (s.koniec && s.rece[p].length ? `: ${karty(s.rece[p])}` : '') };
    const brak = ROSL.filter(k => !s.stol.includes(k)), razem = wspolne(s), uk = s.uklady.map(u => `<span class="uklad">${u.map(k => k === s.wl ? `<span title="Włóczykij zastępuje tę kartę">[${goly(k)}]</span>` : karta(k)).join('')}</span>`).join('');
    const stan = `${U.zk('ros')} ${brak.length ? `Brakuje roślin: ${karty(brak)}` : 'Wszystkie rośliny leżą'}${razem.length ? `<br>Do rozdzielenia: ${razem.map(karty).join('; ')}` : ''}${s.dosk && s.uklady.length ? `<br>${U.zk('buk')} Układy bez rośliny: ${s.uklady.filter(u => !u.some(k => rosl(k) && k !== s.wl)).length}` : ''}`;
    const reka = s.rece[ja].slice().sort((a, b) => S(a) - S(b) || ix(a) - ix(b)).map(k => U.kz(k, s.zazn.includes(k) ? 'wyb' : '')), L = U.gram ? G.ruchy(s) : [], roslinyReki = s.rece[ja].filter(rosl);
    return { info: [`talia ${s.talia.length}`, `${U.zk('reka')} limit ręki ${s.limit}`, ...(s.pomW ? [`${U.zk('wl')} Włóczykij ${s.wl === null ? 'wolny' : 'w układzie [ ]'}`] : []), ...(s.pomR ? [`${U.zk('ry')} Ryjek ${s.ryjek ? 'czeka' : 'już pomógł'}`] : [])], gracze: { ...g, [ja]: { info: `${kart(s.rece[ja].length)}${roslinyReki.length ? `, rośliny: ${karty(roslinyReki)}` : ''}` } },
      srodek: `<div class="opis" style="line-height:1.6">${stan}</div><div class="stolik">${uk || '<span class="opis">stół pusty</span>'}</div>`, reka: `<div class="karty">${reka.join('')}</div>`,
      pytanie: !U.gram ? '' : !s.zazn.length ? `${s.nowa !== null && s.rece[ja].includes(s.nowa) ? `Dobrane: ${karta(s.nowa)}. ` : s.talia.length || s.nowa !== null ? '' : 'Talia pusta. '}Zaznacz karty do wyłożenia albo zakończ turę.${s.rece[ja].length > s.limit ? ` <b>Ponad limit o ${s.rece[ja].length - s.limit}.</b>` : ''}` : L.includes('wyłóż') ? 'Da się ułożyć. Wykładasz?' : L.some(r => typeof r === 'string' && r.startsWith('włóczykij')) ? 'Same nie wejdą, ale Włóczykij może zastąpić brakującą kartę.' : 'Tych kart nie da się jeszcze wcisnąć na stół. Zaznacz więcej albo odznacz.' };
  },
  uklady: () => REMIK(AS_OBA, { grupa: 'Bukiet', ciag: 'Ścieżka' }),
  wyjasnij: s => ['Cel: osiem roślin (❀) na stole, każda w innym układzie. Wygrywacie od razu, gdy tak leżą.', 'Zaznacz karty z ręki. Aplikacja sprawdza, czy razem z całym stołem da się wszystko ułożyć, i sama przesadza. Możesz wykładać kilka razy w turze.', '„Do rozdzielenia” to rośliny, które na razie muszą siedzieć w jednej ścieżce: trzeba dołożyć karty, żeby dało się ją rozciąć albo zrobić bukiet.', `Przegrana: po swojej turze ktoś ma na ręce więcej kart niż limit (${s.limit}) albo przy pustej talii przez całą kolejkę nikt nic nie wyłoży.`, ...(s.pomW ? ['Włóczykij zastępuje jedną brakującą kartę; jego miejsce jest w nawiasie [ ]. Wraca, gdy ktoś wyłoży prawdziwą albo gdy przestaje być potrzebny. W chwili wygranej musi być wolny.'] : []), ...(s.pomR ? ['Ryjek raz na grę chowa jedną kartę z ręki pod talię: zaznacz ją i naciśnij przycisk.'] : []), ...(s.dosk ? ['Ogród doskonały: każdy układ na stole ma mieć dokładnie jedną roślinę, więc układów jest osiem.'] : [])],
  karty: s => [...s.stol, ...s.talia, ...s.rece.flat()], zbior: PELNA,
};
export default G;
