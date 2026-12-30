// Wariant z "stare": 1 gra regułami sprzed 2026-12-30 (artefakty cały czas, mana co turę, każda kopalnia raz dziennie).
// Kni54ts, trzon: jak często gracz robi co i czy reguła jest potrzebna. Dodatki (pomoc, lup, mana, pora, dlugosc) są w silniku; odrzucone pomysły i zakazy to łatki na kopii.
// node sim/kni54ts-trzon.mjs partii 'JSON: [{"n":"nazwa","o":{opcje},"w":{wagi},"z":{zakazy}}]' [od ziarna]
// łatki: droga (reka|wzm: własna tabela awansu), sen (noc zabiera ranę), pusta (koszt pustego pola), hurt (usuwanie sumuje się), lim (limit kart wroga), boh (bohater, opis przy łatkach), jawne (jaskinie: gracz zna strażników), noce (nocna straż: [ile nocy, od której dwóch]). Zakazy: aw awans, u zdobywanie, zbroja wymiana, z uderzenie, o obrona, h usuwanie, hk usuwanie kart innych niż rany, pomoc
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const LATKI = [
  ["tasuj(war, l); war.forEach", "if (!s.o.jawne) tasuj(war, l); if (!s.o.jawne) war.forEach"],
  ["got = ciemna(s, p) ? sr :", "got = ciemna(s, p) ? (s.o.jawne ? g(wart(s.J[S(c.k[0])])) : sr) :"],
  ["const REKA = [0, 4, 4, 5, 5], WZM = [0, 1, 2, 2, 3], AWANS", "let REKA = [0, 4, 4, 5, 5], WZM = [0, 1, 2, 2, 3]; const AWANS"],
  ["s.T = tasuj([...s.T, ...s.D, ...s.reka].sort((a, b) => a - b), rnd(s));", "{ const T = [...s.T, ...s.D, ...s.reka].sort((a, b) => a - b); for (let i = 0; i < (s.o.sen || 0); i++) { const x = T.filter(rana).sort((a, b) => wart(a) - wart(b))[0]; if (x !== undefined) s.wo.push(usun(T, x)); } s.T = tasuj(T, rnd(s)); }"],
  ["push(k); s.h = 0; s.hk = []; return; }", "push(k); if (s.o.hurt) s.h -= Math.max(1, wart(k)); else s.h = 0; if (!s.h) s.hk = []; return; }"],
  ["limit = s => LIMIT[s.o.trud]", "limit = s => s.o.lim || LIMIT[s.o.trud]"],
  ["if (tu(s).length) { const v = Math.max", "if (tu(s).length && !ZAKAZ.o) { const v = Math.max"],
  ["{ if (v > 4) continue;", "{ if (v > 4 || ZAKAZ.h || (ZAKAZ.hk && v > 2)) continue;"],
  ["if (j === 'a' && bijeZbroja(s)) O.unshift", "if (j === 'a' && bijeZbroja(s) && !ZAKAZ.z) O.unshift"],
  ["if (s.faza === 'awans') { const t =", "if (s.faza === 'awans' && ZAKAZ.aw && !s.aw) return ile > 1 ? [['bez']] : ['bez']; if (s.faza === 'awans') { const t ="],
  ["return !c.k.length || (straz(s) && p === '0_0') ? 1 :", "return !c.k.length || (straz(s) && p === '0_0') ? s.o.pusta ?? 1 :"],
  ["nocy = s => NOCE[s.o.trud]", "nocy = s => (s.o.noce || NOCE[s.o.trud])"], // noce: [ile przetrwać, od której dwóch]
  ["mojeKarty(s) <= PROG ? 1", "mojeKarty(s) <= (s.o.prog ?? PROG) ? 1"],
  // bohaterowie (opcja boh; upar, dypl i bers są w silniku, tu tylko inny próg Upartego `prog`): zwiad puste pole bez rany; plat dwie zbroje, każda chroni i raz dziennie bije
  ["if (pusto && !x.sk && !plaszcz(s)) zranienie(s);", "if (pusto && !x.sk && !plaszcz(s) && s.o.boh !== 'zwiad') zranienie(s);"],
  ["export const daje = (s, k, j) =>", "const zb2 = s => s.arm2 != null && !s.zu2;\nexport const daje = (s, k, j) =>"],
  ["zu: false, wy: false, od", "zu: false, arm2: null, zu2: false, wy: false, od"],
  [": wart(s.arm)) + s.b;", ": wart(s.arm)) + (zb2(s) ? wart(s.arm2) : 0) + s.b;"],
  ["    if (x.z) {", "    if (x.z === 2) { s.zu2 = true; s.a += wart(s.arm2); return bij(s); }\n    if (x.z) {"],
  ["s.zu = false; if (s.kz)", "s.zu = s.zu2 = false; if (s.kz)"],
  ["if (x.d === 'zbroja' || x.d === 'zbroja2') {", "if (s.o.boh === 'plat' && x.d === 'zbroja' && (s.arm2 === null || wart(s.arm2) < wart(s.arm))) { if (s.arm2 !== null) s.pud.push(s.arm2); s.arm2 = k; s.zu2 = false; return; } if (x.d === 'zbroja' || x.d === 'zbroja2') {"],
  ["if (wart(k) > wart(s.arm) &&", "if (wart(k) > (s.o.boh === 'plat' ? s.arm2 === null ? 0 : Math.min(wart(s.arm), wart(s.arm2)) : wart(s.arm)) &&"],
  ["for (const k of pomocnicy(s)) { const v = daje(s, k, j);", "if (j === 'a' && zb2(s)) O.unshift([[[{ z: 2 }], wart(s.arm2), P.zuz * wart(s.arm2), 0, false]]); for (const k of pomocnicy(s)) { const v = daje(s, k, j);"],
  ["P.zbroja * wart(s.arm) -", "P.zbroja * (wart(s.arm) + (s.arm2 != null ? wart(s.arm2) : 0)) -"],
  ["v += P.arma * wart(s.arm);", "v += P.arma * (wart(s.arm) + (s.arm2 != null ? wart(s.arm2) : 0));"],
  ["  rozdaj(m, l) { ", "  rozdaj(m, l) { [REKA, WZM] = { reka: [[0, 4, 5, 6, 6], [0, 1, 1, 1, 2]], wzm: [[0, 4, 4, 4, 4], [0, 1, 2, 3, 4]] }[m.o.droga] || [[0, 4, 4, 5, 5], [0, 1, 2, 2, 3]]; "],
  // ruiny są w silniku (opcja ruiny 'tak'); tu sprawdziany: pocz [kolory artefaktów od startu], bezart 1 (ruiny bez nagrody), rlim (o ile kart mniej potrzebuje wróg)
  ["mam: [], ", "mam: talia(ARTEFAKT, ARTEFAKT).filter(k => (m.o.pocz || []).includes(S(k))), "],
  ["artefakt = s => { if (s.art.length)", "artefakt = s => { if (s.art.length && !s.o.bezart)"],
  ["- (allin(s) ? nowa(s) ? 1 : 2 : ruiny(s) && !nowa(s) ? 1 : 0)", "- (ruiny(s) ? s.o.rlim ?? (allin(s) ? nowa(s) ? 1 : 2 : nowa(s) ? 0 : 1) : 0)"],
  // kazdy: 1 każdy artefakt raz dziennie zamiast jednego z nich; ziola: ile ran usuwają zioła
  ["!s.ua.length", "!(s.o.kazdy ? s.ua.includes(c) : s.ua.length)"],
  ["gotowyA(s, 2) : mam(s, 2)) for (let i = 0; i < 2; i++)", "gotowyA(s, 2) : mam(s, 2)) for (let i = 0; i < (s.o.ziola ?? 2); i++)"],
  // ruch: koń i Goniec są w silniku; tu inne progi: maxw (wejście na wroga najwyżej za tyle), buty (próg artefaktu), krok (na ile pól skacze koń)
  ["s.o.boh === 'goniec' ? 1 : !nowa(s) && mam(s, 1) ? BUTY : 99", "s.o.maxw ?? (s.o.boh === 'goniec' ? 1 : !nowa(s) && mam(s, 1) ? s.o.buty ?? BUTY : 99)"],
  ["if (d[p] < KON)", "if (d[p] < (s.o.krok ?? KON))"],
  // omdlenie jest w silniku (opcja omdl 'tak'); inny próg ran: zmienna środowiska OMDL
  ["export const OMDL = 3,", "export const OMDL = +(process.env.OMDL || 3),"],
  ["s.log.push(['omdlenie']);", "s.log.push(['omdlenie']); (s.li ||= {}).omdlenie = (s.li.omdlenie || 0) + 1;"],
  // podziemia (All In) są w silniku (opcja ai 'tak', reszta jak w spec/allin/podziemia.js); tu inne liczby: pietra, skarb (od którego piętra artefakt), schody jako zmienne środowiska PIETRA, SKARB, SCHODY; opcja bezm: symbole bez działania, np. 'MW5'
  ["y => /[SMW\\d]/.test(y)),", "y => /[SMW\\d]/.test(y) && !(globalThis.BEZM || '').includes(/\\d/.test(y) ? 'n' : y)),"],
  ["export const PIETRA = 3, SKARB = 2, SCHODY = 2,", "export const PIETRA = +(process.env.PIETRA || 3), SKARB = +(process.env.SKARB || 2), SCHODY = +(process.env.SCHODY || 2),"],
  ["  rozdaj(m, l) {", "  rozdaj(m, l) { globalThis.BEZM = m.o.bezm;"],
];
function zrob() { const st = new URL('../stolik/', import.meta.url); let t = fs.readFileSync(new URL('gry/kni54ts.js', st), 'utf8'); for (const [a, b] of LATKI) { if (t.split(a).length !== 2) throw new Error(`łatka pasuje ${t.split(a).length - 1} razy: ${a.slice(0, 70)}`); t = t.replace(a, () => b); } t = t.replaceAll("'../wspolne/", `'${new URL('wspolne/', st).href}`).replaceAll("'../spec/", `'${new URL('spec/', st).href}`); const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'trz-')), 'kni.mjs'); fs.writeFileSync(f, t); return pathToFileURL(f).href; }
const zero = () => ({ n: 0, w: 0, tur: 0, dni: 0, poz: 0, zag: 0, t2: 0, prem: 0, pola: 0, kol: [0, 0, 0, 0], ran: 0, dal: 0, kart: 0, A: {} });
if (!isMainThread) { const { default: G, prosty, P, ZAKAZ, WERSJA, wart } = await import(workerData), { los } = await import('../stolik/wspolne/los.js'), { S, R } = await import('../stolik/wspolne/karty.js'), P0 = { ...P }; // waga z łatki musi mieć tu wartość, inaczej zostaje po poprzednim wariancie
  const co = (s, x) => x.art !== undefined ? ['młot', '', '', 'płaszcz'][x.art] : x.bt ? 'buty' : x.zej ? 'piętro ' + (s.pola[s.poz].zej + 1) : x.b !== undefined ? 'biblioteka' : x.oz !== undefined ? 'handlarz' : x === 'bezh' ? 'bez wymiany' : typeof x !== 'object' ? (typeof x === 'number' ? '' : x === 'wymien' ? 'przegrupowanie' : '') : x.u !== undefined ? x.d === 'przekup' ? 'przekupstwo' : x.d === 'pomoc' ? 'bierze pomocnika' : (x.d?.startsWith('zbroja') ? 'na zbroję' : 'zdobycie') : x.h !== undefined ? (S(x.h) === 4 || R(x.h) < 3 ? 'usunięcie rany' : 'usunięcie karty') : x.sk ? 'koń' : x.z === 3 ? 'szał' : x.z ? 'atak zbroją' : x.p ? (s.pola[x.p].k.length ? 'na wroga' : 'na puste') : x.k !== undefined ? { r: 'ruch', a: 'atak', m: 'atak', o: 'obrona', h: '', u: '' }[x.j] : '';
  parentPort.on('message', ({ i, od, ile, c }) => { Object.assign(P, P0, c.w); for (const k in ZAKAZ) delete ZAKAZ[k]; Object.assign(ZAKAZ, c.z); const r = zero();
    for (let z = od; z < od + ile; z++) { const l = los(z), s = G.rozdaj({ w: c.stare ? undefined : WERSJA, o: { trud: 'zwykly', miasto: 'zwykle', swiat: 'staly', reguly: 'nowe', ...c.o } }, l); let n = 0, dal = 0; while (!s.koniec && n++ < 3000) for (const x of prosty(s, l, 3)) { if (x.p) { const [a, b] = x.p.split('_'); dal = Math.max(dal, +a + +b); } const a = co(s, x); if (a) { r.A[a] = (r.A[a] || 0) + 1; r.zag++; } if (x.pm) { const p = x.k === s.pom ? 'pomocnik' : 'jeniec'; r.A[p] = (r.A[p] || 0) + 1; } if (x.g) r.prem++; const jx = JSON.stringify(x); if (!G.ruchy(s).some(y => JSON.stringify(y) === jx)) throw new Error(`niedozwolony ruch: ziarno ${z}, ${jx}, ${JSON.stringify(c)}`); G.graj(s, x); if (s.koniec) break; }
      const T = [...s.T, ...s.D, ...s.reka, ...s.gr.map(g => g.k)]; r.n++; r.kart += T.length; r.dal += dal; r.w += s.wygrana; r.tur += s.nrT; r.dni += s.dzien; r.poz += s.poziom;  r.pola += Object.keys(s.pola).length; for (const k of T) if (S(k) < 4 && R(k) > 2) r.kol[S(k)] += wart(k); else r.ran++; r.prem += s.par || 0; if (s.js) r.A['strata jeńca'] = (r.A['strata jeńca'] || 0) + s.js; for (const q in s.li || {}) r.A[q] = (r.A[q] || 0) + s.li[q]; if (s.mam) r.A['artefakt'] = (r.A['artefakt'] || 0) + s.mam.length; r.t2 += s.nrT ** 2; }
    parentPort.postMessage({ i, r }); }); }
else { const N = +process.argv[2] || 200, C = JSON.parse(process.argv[3]), od = +process.argv[4] || 1, POR = 10, zad = [], t0 = Date.now(), S = C.map(zero), url = zrob(); for (let z = 0; z < N; z += POR) C.forEach((c, i) => zad.push({ i, c, od: od + z, ile: Math.min(POR, N - z) }));
  const dod = (a, b) => { for (const k in b) if (typeof b[k] === 'object') dod(a[k], b[k]); else a[k] = (a[k] || 0) + b[k]; };
  await Promise.all(Array.from({ length: +process.env.WATKI || Math.max(1, os.cpus().length - 1) }, () => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: url }), daj = () => { const x = zad.shift(); if (!x) { w.terminate(); return ok(); } w.postMessage(x); }; w.on('message', ({ i, r }) => { dod(S[i], r); daj(); }); w.on('error', zle); daj(); })));
  S.forEach((s, i) => { const f = x => (x / s.n).toFixed(1), p = s.w / s.n; console.log(`${C[i].n.padEnd(20)} ${(100 * p).toFixed(1)}% ±${(100 * Math.sqrt(p * (1 - p) / s.n)).toFixed(1)}, tur ${f(s.tur)}, dni ${f(s.dni)}, poziom ${f(s.poz)}, pól ${f(s.pola)}, najdalej ${f(s.dal)}, zagrań ${f(s.zag)} (na turę ${(s.zag / s.tur).toFixed(1)}), premie/pary ${f(s.prem)}\n   talia ♣♦♥♠ ${s.kol.map(f).join(' ')}, kart ${f(s.kart)}, ran ${f(s.ran)}; ${Object.entries(s.A).sort().map(([a, x]) => `${a} ${f(x)}`).join(', ')}`); }); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); }
