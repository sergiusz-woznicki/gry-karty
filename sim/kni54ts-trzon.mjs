// Kni54ts, trzon: jak często gracz robi co i czy reguła jest potrzebna. Dodatki (pomoc, lup, mana, pora, dlugosc) są w silniku; odrzucone pomysły i zakazy to łatki na kopii.
// node sim/kni54ts-trzon.mjs partii 'JSON: [{"n":"nazwa","o":{opcje},"w":{wagi},"z":{zakazy}}]' [od ziarna]
// łatki: droga (reka|wzm: własna tabela awansu), sen (noc zabiera ranę), pusta (koszt pustego pola), hurt (usuwanie sumuje się), lim (limit kart wroga), jawne (jaskinie: gracz zna strażników). Zakazy: aw awans, u zdobywanie, zbroja wymiana, z uderzenie, o obrona, h usuwanie, hk usuwanie kart innych niż rany, pomoc
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const LATKI = [
  ["tasuj(war, l); war.forEach", "if (!s.o.jawne) tasuj(war, l); if (!s.o.jawne) war.forEach"],
  ["got = ciemna(s, p) ? sr :", "got = ciemna(s, p) ? (s.o.jawne ? g(wart(s.J[S(c.k[0])])) : sr) :"],
  ["const REKA = [0, 4, 4, 5, 5], WZM = [0, 1, 2, 2, 3], AWANS", "let REKA = [0, 4, 4, 5, 5], WZM = [0, 1, 2, 2, 3]; const AWANS"],
  ["s.T = tasuj([...s.T, ...s.D, ...s.reka].sort((a, b) => a - b), rnd(s));", "{ const T = [...s.T, ...s.D, ...s.reka].sort((a, b) => a - b); for (let i = 0; i < (s.o.sen || 0); i++) { const x = T.filter(rana).sort((a, b) => wart(a) - wart(b))[0]; if (x !== undefined) s.wo.push(usun(T, x)); } s.T = tasuj(T, rnd(s)); }"],
  ["return !c.k.length ? 1 :", "return !c.k.length ? s.o.pusta ?? 1 :"],
  ["push(k); s.h = 0; s.hk = []; return; }", "push(k); if (s.o.hurt) s.h -= Math.max(1, wart(k)); else s.h = 0; if (!s.h) s.hk = []; return; }"],
  ["limit = s => LIMIT[s.o.trud]", "limit = s => s.o.lim || LIMIT[s.o.trud]"],
  ["if (tu(s).length) { const v = Math.max", "if (tu(s).length && !ZAKAZ.o) { const v = Math.max"],
  ["{ if (v > 4) continue;", "{ if (v > 4 || ZAKAZ.h || (ZAKAZ.hk && v > 2)) continue;"],
  ["if (j === 'a' && bijeZbroja(s)) O.unshift", "if (j === 'a' && bijeZbroja(s) && !ZAKAZ.z) O.unshift"],
  ["if (s.faza === 'awans') { const t =", "if (s.faza === 'awans' && ZAKAZ.aw && !s.aw) return ile > 1 ? [['bez']] : ['bez']; if (s.faza === 'awans') { const t ="],
  // Nocna straż (opcja straz: ile nocy przetrwać; scen zostaje 'miasta', miast nie ma, królowie to zwykli wrogowie; ilu: ilu wrogów na starcie przegrywa, dwoch: od której nocy podchodzi dwóch): w nocy najwyższa odkryta karta staje na polu startu
  ["R(k) === (kopalnie(s) ? 12", "s.o.straz ? false : R(k) === (kopalnie(s) ? 12"],
  ["if ((c.m && !jency(s)) || !c.k.length) continue;", "if ((c.m && !jency(s)) || !c.k.length || (s.o.straz && p === '0_0')) continue;"],
  ["bezMiast = s =>", "bezMiast = s => s.o.straz ||"],
  ["if (R(k) === 13 && !jency(s))", "if (R(k) === 13 && !jency(s) && !s.o.straz)"],
  ["if (jency(m)) { S0", "if (jency(m) || m.o.straz) { S0"],
  ["return !c.k.length ? s.o.pusta ?? 1 :", "return !c.k.length || (s.o.straz && p === '0_0') ? s.o.pusta ?? 1 :"],
  ["s.dzien++; s.zm = false; s.pauza++;", "if (s.o.straz) { const st = s.pola['0_0'].k; st.push(s.wr.pop()); if (s.dzien >= (s.o.dwoch || 99)) { const p = zabierze(s); if (p) st.push(s.pola[p].k.pop()); } if (st.length >= (s.o.ilu || 3)) return kon(s, false); if (s.dzien >= s.o.straz) return kon(s, true); } s.dzien++; s.zm = false; s.pauza++;"],
  ["  const kp = kopalnie(s), at", "  if (s.o.straz) { const st = s.pola['0_0'].k, d = s.poz === '0_0' ? 0 : odl(s, ['0_0']); v -= (P.obl) * st.length ** 2; if (st.length) v -= (P.wroc) * st.length * d; }\n  const kp = kopalnie(s), at"],
  ["  rozdaj(m, l) { ", "  rozdaj(m, l) { [REKA, WZM] = { reka: [[0, 4, 5, 6, 6], [0, 1, 1, 1, 2]], wzm: [[0, 4, 4, 4, 4], [0, 1, 2, 3, 4]] }[m.o.droga] || [[0, 4, 4, 5, 5], [0, 1, 2, 2, 3]]; "],
];
function zrob() { const st = new URL('../stolik/', import.meta.url); let t = fs.readFileSync(new URL('gry/kni54ts.js', st), 'utf8'); for (const [a, b] of LATKI) { if (t.split(a).length !== 2) throw new Error(`łatka pasuje ${t.split(a).length - 1} razy: ${a.slice(0, 70)}`); t = t.replace(a, () => b); } t = t.replaceAll("'../wspolne/", `'${new URL('wspolne/', st).href}`); const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'trz-')), 'kni.mjs'); fs.writeFileSync(f, t); return pathToFileURL(f).href; }
const zero = () => ({ n: 0, w: 0, tur: 0, dni: 0, poz: 0, zag: 0, t2: 0, prem: 0, pola: 0, kol: [0, 0, 0, 0], ran: 0, A: {}, });
if (!isMainThread) { const { default: G, prosty, P, ZAKAZ, wart } = await import(workerData), { los } = await import('../stolik/wspolne/los.js'), { S, R } = await import('../stolik/wspolne/karty.js'), P0 = { ...P, obl: 35, wroc: 6 }; // także wagi z łatek: bez wartości domyślnej zostawałyby po poprzednim wariancie
  const co = (s, x) => typeof x !== 'object' ? (typeof x === 'number' ? '' : x === 'wymien' ? 'przegrupowanie' : '') : x.u !== undefined ? x.d === 'pomoc' ? 'bierze pomocnika' : (x.d?.startsWith('zbroja') ? 'na zbroję' : 'zdobycie') : x.h !== undefined ? (S(x.h) === 4 || R(x.h) < 3 ? 'usunięcie rany' : 'usunięcie karty') : x.z ? 'atak zbroją' : x.p ? (s.pola[x.p].k.length ? 'na wroga' : 'na puste') : x.k !== undefined ? { r: 'ruch', a: 'atak', m: 'atak', o: 'obrona', h: '', u: '' }[x.j] : '';
  parentPort.on('message', ({ i, od, ile, c }) => { Object.assign(P, P0, c.w); for (const k in ZAKAZ) delete ZAKAZ[k]; Object.assign(ZAKAZ, c.z); const r = zero();
    for (let z = od; z < od + ile; z++) { const l = los(z), s = G.rozdaj({ o: { trud: 'zwykly', miasto: 'zwykle', swiat: 'staly', reguly: 'nowe', ...c.o } }, l); let n = 0; while (!s.koniec && n++ < 3000) for (const x of prosty(s, l, 3)) { const a = co(s, x); if (a) { r.A[a] = (r.A[a] || 0) + 1; r.zag++; } if (x.pm) { const p = x.k === s.pom ? 'pomocnik' : 'jeniec'; r.A[p] = (r.A[p] || 0) + 1; } if (x.g) r.prem++; G.graj(s, x); if (s.koniec) break; }
      const T = [...s.T, ...s.D, ...s.reka, ...s.gr.map(g => g.k)]; r.n++; r.w += s.wygrana; r.tur += s.nrT; r.dni += s.dzien; r.poz += s.poziom;  r.pola += Object.keys(s.pola).length; for (const k of T) if (S(k) < 4 && R(k) > 2) r.kol[S(k)] += wart(k); else r.ran++; r.prem += s.par || 0; if (s.js) r.A['strata jeńca'] = (r.A['strata jeńca'] || 0) + s.js; r.t2 += s.nrT ** 2; }
    parentPort.postMessage({ i, r }); }); }
else { const N = +process.argv[2] || 200, C = JSON.parse(process.argv[3]), od = +process.argv[4] || 1, POR = 10, zad = [], t0 = Date.now(), S = C.map(zero), url = zrob(); for (let z = 0; z < N; z += POR) C.forEach((c, i) => zad.push({ i, c, od: od + z, ile: Math.min(POR, N - z) }));
  const dod = (a, b) => { for (const k in b) if (typeof b[k] === 'object') dod(a[k], b[k]); else a[k] = (a[k] || 0) + b[k]; };
  await Promise.all(Array.from({ length: Math.max(1, os.cpus().length - 1) }, () => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: url }), daj = () => { const x = zad.shift(); if (!x) { w.terminate(); return ok(); } w.postMessage(x); }; w.on('message', ({ i, r }) => { dod(S[i], r); daj(); }); w.on('error', zle); daj(); })));
  S.forEach((s, i) => { const f = x => (x / s.n).toFixed(1), p = s.w / s.n; console.log(`${C[i].n.padEnd(20)} ${(100 * p).toFixed(1)}% ±${(100 * Math.sqrt(p * (1 - p) / s.n)).toFixed(1)}, tur ${f(s.tur)}, dni ${f(s.dni)}, poziom ${f(s.poz)}, pól ${f(s.pola)}, zagrań ${f(s.zag)} (na turę ${(s.zag / s.tur).toFixed(1)}), premie/pary ${f(s.prem)}\n   talia ♣♦♥♠ ${s.kol.map(f).join(' ')}, ran ${f(s.ran)}; ${Object.entries(s.A).sort().map(([a, x]) => `${a} ${f(x)}`).join(', ')}`); }); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); }
