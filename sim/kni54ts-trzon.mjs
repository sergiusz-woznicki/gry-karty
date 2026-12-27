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
  ["if (pusto) zranienie(s);", "if (pusto && s.o.boh !== 'zwiad') zranienie(s);"],
  ["export const daje = (s, k, j) =>", "const zb2 = s => s.arm2 != null && !s.zu2;\nexport const daje = (s, k, j) =>"],
  ["zu: false, wy: false, od", "zu: false, arm2: null, zu2: false, wy: false, od"],
  [": wart(s.arm)) + s.b;", ": wart(s.arm)) + (zb2(s) ? wart(s.arm2) : 0) + s.b;"],
  ["    if (x.z) {", "    if (x.z === 2) { s.zu2 = true; s.a += wart(s.arm2); return bij(s); }\n    if (x.z) {"],
  ["s.zu = false; if (s.pz)", "s.zu = s.zu2 = false; if (s.pz)"],
  ["if (x.d === 'zbroja' || x.d === 'zbroja2') {", "if (s.o.boh === 'plat' && x.d === 'zbroja' && (s.arm2 === null || wart(s.arm2) < wart(s.arm))) { if (s.arm2 !== null) s.pud.push(s.arm2); s.arm2 = k; s.zu2 = false; return; } if (x.d === 'zbroja' || x.d === 'zbroja2') {"],
  ["if (wart(k) > wart(s.arm) &&", "if (wart(k) > (s.o.boh === 'plat' ? s.arm2 === null ? 0 : Math.min(wart(s.arm), wart(s.arm2)) : wart(s.arm)) &&"],
  ["for (const k of pomocnicy(s)) { const v = daje(s, k, j);", "if (j === 'a' && zb2(s)) O.unshift([[[{ z: 2 }], wart(s.arm2), P.zuz * wart(s.arm2), 0, false]]); for (const k of pomocnicy(s)) { const v = daje(s, k, j);"],
  ["P.zbroja * wart(s.arm) -", "P.zbroja * (wart(s.arm) + (s.arm2 != null ? wart(s.arm2) : 0)) -"],
  ["v += P.arma * wart(s.arm);", "v += P.arma * (wart(s.arm) + (s.arm2 != null ? wart(s.arm2) : 0));"],
  ["  rozdaj(m, l) { ", "  rozdaj(m, l) { [REKA, WZM] = { reka: [[0, 4, 5, 6, 6], [0, 1, 1, 1, 2]], wzm: [[0, 4, 4, 4, 4], [0, 1, 2, 3, 4]] }[m.o.droga] || [[0, 4, 4, 5, 5], [0, 1, 2, 2, 3]]; "],
  // ruiny (opcja ruiny: {w: ranga ruin, a: ranga artefaktów, n: ile pięter, r: ruch za piętro, z: 'talia'|'pobici' dokąd czerwone znalezisko, cicho: czarnego ♠ można bić od razu, min: ile kart świata musi zostać}); zakazy: rui nie schodzi, spal nie spala artefaktów
  ["return { k: [k], m }; };", "return s.o.ruiny && R(k) === s.o.ruiny.w ? { k: [k], m, ru: 0 } : { k: [k], m }; };\nconst ART = (s, k) => !!s.o.ruiny && !jok(k) && R(k) === s.o.ruiny.a, ruina = s => { const c = s.pola[s.poz], o = s.o.ruiny; return !!o && c.ru !== undefined && !c.k.length && c.ru < o.n && s.L.length > (o.min ?? 7); }, skarb = s => { const c = s.pola[s.poz]; if (s.o.ruiny && c.ru === s.o.ruiny.n && !c.k.length && !c.wz) { c.wz = true; if (s.art.length) { s.T.push(s.art.pop()); s.zn++; s.nart++; } } };"],
  ["tasuj(SWIAT.filter(k => m.o.scen !== 'jency' || R(k) !== 12), l)", "tasuj(SWIAT.filter(k => (m.o.scen !== 'jency' || R(k) !== 12) && !(m.o.ruiny && R(k) === m.o.ruiny.a)), l)"],
  ["const s = { n: 1, o: m.o, L:", "const s = { n: 1, o: m.o, ...(m.o.ruiny ? { art: tasuj(talia(m.o.ruiny.a, m.o.ruiny.a), l), nart: 0, nzn: 0, npot: 0, nsp: [0, 0, 0, 0] } : {}), L:"],
  ["d.L = L; if (d.wyn && wyn)", "d.L = L; if (d.art) tasuj(d.art, l); if (d.wyn && wyn)"],
  ["s.cel = celD(s); if (!tu(s).length) s.a = 0; } if (s.cel === null)", "skarb(s); s.cel = celD(s); if (!tu(s).length) s.a = 0; } if (s.cel === null)"],
  ["    if (x.z === 3) {", "    if (x.s) { const c = s.pola[s.poz], k = s.L.pop(); s.r -= s.o.ruiny.r; c.ru++; s.a = 0; s.mag = false; if (S(k) === 1 || S(k) === 2) { s.nzn++; if (s.o.ruiny.z === 'talia') { s.T.push(k); s.zn++; } else s.zd.push(k); } else { s.npot++; c.k.push(k); s.wszedl = !s.o.ruiny.cicho; } skarb(s); s.cel = celD(s); return; }\n    if (x.j === 'A') { s.pud.push(usun(s.reka, x.k)); const c = S(x.k); s.nsp[c]++; if (c === 0) { s.mag = true; s.a = Math.max(s.a, wart(s.cel)); return bij(s); } if (c === 3) { s.b += 99; s.cien = s.nrT; return; } if (c === 2) { for (const t of [s.reka, s.D]) for (const k of t.filter(rana)) s.wo.push(usun(t, k)); for (const g of s.gr.filter(g => rana(g.k))) s.wo.push(g.k); s.gr = s.gr.filter(g => !rana(g.k)); return; } for (const k of s.zd.slice().sort((a, b) => wart(b) - wart(a)).slice(0, 2)) { usun(s.zd, k); s.T.push(k); s.zn++; } return; }\n    if (x.z === 3) {"],
  ["const K0 = [], dod =", "const K0 = []; if (s.o.ruiny) { if (!ZAKAZ.rui && ruina(s)) { const br = s.o.ruiny.r - s.r; if (br <= 0) K0.push([{ s: 1 }]); else for (const [m] of zestawy(s, 'r', br)) K0.push([...m, { s: 1 }]); } if (!ZAKAZ.spal) for (const k of s.reka) if (ART(s, k)) { const c = S(k); if (c === 0 ? s.cel !== null : c === 3 ? tu(s).some(x => wart(x) > oslona(s)) : c === 2 ? [...s.reka, ...s.D].filter(rana).length > 1 : s.zd.length > 1) K0.push([{ k, j: 'A' }]); } }\n  const dod ="],
  ["for (const k of s.reka) if (!jok(k)) v += P.reka", "if (s.o.ruiny) { v += P.art * tal.filter(k => ART(s, k)).length; if (!ZAKAZ.rui) for (const p in s.pola) { const c = s.pola[p]; if (c.ru !== undefined) v += P.pie * c.ru; } if (!ZAKAZ.rui && ruina(s)) v += P.wru; } for (const k of s.reka) if (!jok(k)) v += P.reka"],
  ["wroc: 60, furia: 1 }", "wroc: 60, furia: 1, art: 8, pie: 3, wru: 2 }"],
  ["=> { if (jaskinie(s) && s.faza === 'gra' && Object.keys", "=> { if (s.o.ruiny && s.faza === 'gra' && !ZAKAZ.rui && ruina(s)) return wCiemno(s, l, szer); if (jaskinie(s) && s.faza === 'gra' && Object.keys"],
  // artefakty na stałe (ruiny.st: 1; pocz: [kolory] od razu na starcie; wyb: ile kart do wyboru): ♣ młot (każdy atak mocny, ♠ bije od razu), ♦ waga (zdobycie do talii za połowę), ♥ zioła (noc usuwa dwie najsłabsze rany), ♠ płaszcz (puste pola bez ran)
  ["skarb = s => {", "mam = (s, c) => !!s.mam && s.mam.includes(c), skarb = s => {"],
  ["if (s.art.length) { s.T.push(s.art.pop()); s.zn++; s.nart++; }", "if (s.art.length && !s.o.ruiny.bez) { s.nart++; if (s.o.ruiny.st) { const W = s.art.splice(-(s.o.ruiny.wyb || 1)), i = W.sort((a, b) => KOLEJ.indexOf(S(a)) - KOLEJ.indexOf(S(b)))[0]; s.mam.push(S(usun(W, i))); s.art.unshift(...W); } else { s.T.push(s.art.pop()); s.zn++; } }"],
  ["const ART = (s, k) => !!s.o.ruiny &&", "const KOLEJ = [1, 2, 0, 3], ART = (s, k) => !!s.o.ruiny && !s.o.ruiny.st &&"],
  ["nart: 0, nzn: 0", "mam: [...(m.o.ruiny.pocz || [])], nart: 0, nzn: 0"],
  ["const mozeBic = (s, k) => !(S(k) === 3 && s.wszedl)", "const mozeBic = (s, k) => !(S(k) === 3 && s.wszedl && !mam(s, 0))"],
  ["(S(s.cel) !== 0 || s.mag)) {", "(S(s.cel) !== 0 || s.mag || mam(s, 0))) {"],
  ["wart(c) - s.a, S(c) === 0 && !s.mag)", "wart(c) - s.a, S(c) === 0 && !s.mag && !mam(s, 0))"],
  ["wart(k), S(k) === 0, 1))", "wart(k), S(k) === 0 && !mam(s, 0), 1))"],
  ["const N = zestawy(s, 'u', wart(k) - s.u, false, 1);", "const N = zestawy(s, 'u', (mam(s, 1) ? Math.ceil(wart(k) / 2) : wart(k)) - s.u, false, 1);"],
  ["i < (s.o.sen || 0); i++", "i < (s.o.sen || 0) + (mam(s, 2) ? 2 : 0); i++"],
  ["if (pusto && s.o.boh !== 'zwiad')", "if (pusto && s.o.boh !== 'zwiad' && !mam(s, 3))"],
  ["v += P.art * tal.filter(k => ART(s, k)).length;", "v += P.art * (tal.filter(k => ART(s, k)).length + s.mam.length);"],
  // ruiny.bez: 1: bez artefaktów (sprawdzian, czy nagroda coś znaczy); w: 99: ruin nie ma, tylko dziewiątki wyjęte
  // ruiny.od: 1: wejście za 7 odkłada siódemkę i od razu odkrywa pierwsze piętro (bez strażnika przy wejściu); ♦ przy ruiny.but: 1 to buty (wejście na wroga najwyżej za 10, nie miasto)
  [": c.m && !bezMiast(s) ? 25 : wart(c.k[0]); };", ": c.m && !bezMiast(s) ? 25 : s.o.ruiny && s.o.ruiny.but && mam(s, 1) ? Math.min(10, wart(c.k[0])) : wart(c.k[0]); };"],
  ["(mam(s, 1) ? Math.ceil", "(mam(s, 1) && !s.o.ruiny.but ? Math.ceil"],
  ["    if (x.s) { const c = s.pola[s.poz], k = s.L.pop(); s.r -= s.o.ruiny.r;", "    if (x.s) { const c = s.pola[s.poz], k = s.L.pop(); if (x.s === 1) s.r -= s.o.ruiny.r;"],
  ["zranienie(s); s.cel = celD(s); return; }", "zranienie(s); if (s.o.ruiny && s.o.ruiny.od && c.ru === 0 && !pusto) { s.pud.push(c.k.pop()); s.nwej = (s.nwej || 0) + 1; if (ruina(s)) return G.graj(s, { s: 2 }); } s.cel = celD(s); return; }"],
  // ruiny.bl: 1: jedna ruina wśród trzech kart przy starcie
  ["pierwsze = S0.splice(-3), jas", "pierwsze = (() => { const t = S0.splice(-3), w = m.o.ruiny && m.o.ruiny.bl && !t.some(k => R(k) === m.o.ruiny.w) ? S0.findIndex(k => R(k) === m.o.ruiny.w) : -1; if (w >= 0) [t[2], S0[w]] = [S0[w], t[2]]; return t; })(), jas"],
];
function zrob() { const st = new URL('../stolik/', import.meta.url); let t = fs.readFileSync(new URL('gry/kni54ts.js', st), 'utf8'); for (const [a, b] of LATKI) { if (t.split(a).length !== 2) throw new Error(`łatka pasuje ${t.split(a).length - 1} razy: ${a.slice(0, 70)}`); t = t.replace(a, () => b); } t = t.replaceAll("'../wspolne/", `'${new URL('wspolne/', st).href}`); const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'trz-')), 'kni.mjs'); fs.writeFileSync(f, t); return pathToFileURL(f).href; }
const zero = () => ({ n: 0, w: 0, tur: 0, dni: 0, poz: 0, zag: 0, t2: 0, prem: 0, pola: 0, kol: [0, 0, 0, 0], ran: 0, dal: 0, kart: 0, A: {} });
if (!isMainThread) { const { default: G, prosty, P, ZAKAZ, wart } = await import(workerData), { los } = await import('../stolik/wspolne/los.js'), { S, R } = await import('../stolik/wspolne/karty.js'), P0 = { ...P }; // waga z łatki musi mieć tu wartość, inaczej zostaje po poprzednim wariancie
  const co = (s, x) => typeof x !== 'object' ? (typeof x === 'number' ? '' : x === 'wymien' ? 'przegrupowanie' : '') : x.u !== undefined ? x.d === 'przekup' ? 'przekupstwo' : x.d === 'pomoc' ? 'bierze pomocnika' : (x.d?.startsWith('zbroja') ? 'na zbroję' : 'zdobycie') : x.h !== undefined ? (S(x.h) === 4 || R(x.h) < 3 ? 'usunięcie rany' : 'usunięcie karty') : x.s ? 'zejście' : x.j === 'A' ? 'spalony ' + '♣♦♥♠'[S(x.k)] : x.z === 3 ? 'szał' : x.z ? 'atak zbroją' : x.p ? (s.pola[x.p].k.length ? 'na wroga' : 'na puste') : x.k !== undefined ? { r: 'ruch', a: 'atak', m: 'atak', o: 'obrona', h: '', u: '' }[x.j] : '';
  parentPort.on('message', ({ i, od, ile, c }) => { Object.assign(P, P0, c.w); for (const k in ZAKAZ) delete ZAKAZ[k]; Object.assign(ZAKAZ, c.z); const r = zero();
    for (let z = od; z < od + ile; z++) { const l = los(z), s = G.rozdaj({ o: { trud: 'zwykly', miasto: 'zwykle', swiat: 'staly', reguly: 'nowe', ...c.o } }, l); let n = 0, dal = 0; while (!s.koniec && n++ < 3000) for (const x of prosty(s, l, 3)) { if (x.p) { const [a, b] = x.p.split('_'); dal = Math.max(dal, +a + +b); } const a = co(s, x); if (a) { r.A[a] = (r.A[a] || 0) + 1; r.zag++; } if (x.pm) { const p = x.k === s.pom ? 'pomocnik' : 'jeniec'; r.A[p] = (r.A[p] || 0) + 1; } if (x.g) r.prem++; G.graj(s, x); if (s.koniec) break; }
      const T = [...s.T, ...s.D, ...s.reka, ...s.gr.map(g => g.k)]; r.n++; r.kart += T.length; r.dal += dal; r.w += s.wygrana; r.tur += s.nrT; r.dni += s.dzien; r.poz += s.poziom;  r.pola += Object.keys(s.pola).length; for (const k of T) if (S(k) < 4 && R(k) > 2) r.kol[S(k)] += wart(k); else r.ran++; r.prem += s.par || 0; if (s.js) r.A['strata jeńca'] = (r.A['strata jeńca'] || 0) + s.js; for (const [q, n] of [['artefakt', s.nart], ['znalezisko', s.nzn], ['potwór', s.npot], ['wejście do ruin', s.nwej]]) if (n) r.A[q] = (r.A[q] || 0) + n; r.t2 += s.nrT ** 2; }
    parentPort.postMessage({ i, r }); }); }
else { const N = +process.argv[2] || 200, C = JSON.parse(process.argv[3]), od = +process.argv[4] || 1, POR = 10, zad = [], t0 = Date.now(), S = C.map(zero), url = zrob(); for (let z = 0; z < N; z += POR) C.forEach((c, i) => zad.push({ i, c, od: od + z, ile: Math.min(POR, N - z) }));
  const dod = (a, b) => { for (const k in b) if (typeof b[k] === 'object') dod(a[k], b[k]); else a[k] = (a[k] || 0) + b[k]; };
  await Promise.all(Array.from({ length: +process.env.WATKI || Math.max(1, os.cpus().length - 1) }, () => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: url }), daj = () => { const x = zad.shift(); if (!x) { w.terminate(); return ok(); } w.postMessage(x); }; w.on('message', ({ i, r }) => { dod(S[i], r); daj(); }); w.on('error', zle); daj(); })));
  S.forEach((s, i) => { const f = x => (x / s.n).toFixed(1), p = s.w / s.n; console.log(`${C[i].n.padEnd(20)} ${(100 * p).toFixed(1)}% ±${(100 * Math.sqrt(p * (1 - p) / s.n)).toFixed(1)}, tur ${f(s.tur)}, dni ${f(s.dni)}, poziom ${f(s.poz)}, pól ${f(s.pola)}, najdalej ${f(s.dal)}, zagrań ${f(s.zag)} (na turę ${(s.zag / s.tur).toFixed(1)}), premie/pary ${f(s.prem)}\n   talia ♣♦♥♠ ${s.kol.map(f).join(' ')}, kart ${f(s.kart)}, ran ${f(s.ran)}; ${Object.entries(s.A).sort().map(([a, x]) => `${a} ${f(x)}`).join(', ')}`); }); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); }
