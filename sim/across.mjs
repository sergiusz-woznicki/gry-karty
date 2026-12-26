// Across the Night na silniku i botach Stolika. node sim/across.mjs [partii] [zbieg] [detektyw] [ziarno] [wątków]; PYT=karta|oryg (pytania za kartę albo za darmo), MAPA=miasto|park|centrum, ILE=dogrywek zbiega na ruch
// zbieg: mocny (dogrywki) | prosty (ocena ruchu bez dogrywek) | losowy (bombę podkłada zawsze, gdy może); detektyw: mocny | bezpytan | bezskoku | losowy
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os'; import { los } from '../stolik/wspolne/los.js'; import { nowyMecz } from '../stolik/wspolne/stol.js'; import { klucz } from '../stolik/wspolne/bot.js';
import G, { PROBZ, SILA, prostyZbieg, radaDet, radaZbiega } from '../stolik/gry/across.js';
export function partia(z, zb, de) {
  const m = nowyMecz(G, { rola: 'zbieg', mapa: process.env.MAPA || 'miasto', notatki: 'tak', pytania: process.env.PYT || 'karta' }, z), l = los(z * 7 + 3), s = G.rozdaj(m, los(z)), c = {}, los1 = T => T[Math.floor(l() * T.length)], P = { ...PROBZ, ile: +process.env.ILE || PROBZ.ile };
  while (!s.koniec) {
    const L = G.ruchy(s); let r; if (s.tura === s.zb) r = zb === 'mocny' ? radaZbiega(s, l, P) : zb === 'prosty' ? prostyZbieg(s, l, 4, 200) : s.faza === 'bomba' ? L[0] : los1(L);
    else r = de === 'losowy' ? los1(L) :  radaDet(s, l, SILA.prob, { ...SILA, ...(de === 'bezpytan' ? { pyta: 0 } : de === 'bezskoku' ? { skacze: 0 } : {}) });
    if (!L.some(x => klucz(x) === klucz(r))) throw new Error(`nielegalny ${klucz(r)} w ${s.faza}`); const k = s.faza + ':' + (typeof r === 'string' ? r : r.q ? 'q' + r.q : Object.keys(r)[0]); c[k] = (c[k] || 0) + 1; G.graj(s, r); if (r.s !== undefined && s.zd[0] !== 'Nic tam nie ma') c.trafien = (c.trafien || 0) + 1;
  }
  return { k: s.jak, w: s.wyg === s.zb, tur: s.nt, c, boom: s.boom, rozbr: s.rozbr };
}
if (isMainThread) {
  const [, , N = 100, zb = 'mocny', de = 'mocny', Z = 1, WW = 0] = process.argv, W = +WW || Math.max(1, os.cpus().length - 2), X = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { i, W, N: +N, zb, de, Z: +Z } }); w.on('message', ok); w.on('error', zle); })))).flat(), sr = f => X.reduce((a, x) => a + f(x), 0) / X.length, K = {}; for (const x of X) K[x.k] = (K[x.k] || 0) + 1;
  const klucze = [...new Set(X.flatMap(x => Object.keys(x.c)))]; console.log(`zbieg ${zb}, detektyw ${de}: zbieg wygrywa ${(100 * sr(x => +x.w)).toFixed(0)}% (${X.length} partii, ± ${(50 / Math.sqrt(X.length)).toFixed(0)}); tur ${sr(x => x.tur).toFixed(0)}; końce: ${Object.entries(K).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(100 * v / X.length)}%`).join(', ')}\n  na partię: wybuchów ${sr(x => x.boom).toFixed(1)}, rozbrojonych ${sr(x => x.rozbr).toFixed(1)}, ${klucze.map(k => `${k} ${sr(x => x.c[k] || 0).toFixed(1)}`).join(', ')}`);
} else { const { i, W, N, zb, de, Z } = workerData, out = []; for (let j = i; j < N; j += W) out.push(partia(Z * 1e5 + j, zb, de)); parentPort.postMessage(out); }
