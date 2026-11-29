// Szuka zadan-koncowek w otwarte karty: NS potrzebuja wszystkich (albo k) lew, proste sciaganie nie wystarcza, jest dokladnie jeden dobry pierwszy ruch.
// node koncowki.js ile_kart N [atu]
const D = require('./dd4.js'); const { pc } = D;
const RK = '23456789TJQKA', SU = '♣♦♥♠';
const show = h => [3, 2, 1, 0].map(s => SU[s] + ' ' + ([...Array(13).keys()].reverse().filter(r => h[s] >> r & 1).map(r => RK[r]).join(' ') || '-')).join('  ');
const n = +process.argv[2] || 5, N = +process.argv[3] || 2000, tr = process.argv[4] === undefined ? 4 : +process.argv[4];
const R = D.rng(17); let found = 0;
// proste sciaganie: lewy pewne z gory (dwie rece NS razem, bez wejsc) - gorne ograniczenie "bez techniki"
function naive(H) { let q = 0; for (let s = 0; s < 4; s++) { const live = H[0][s] | H[1][s] | H[2][s] | H[3][s]; let t = 0; for (let r = 12; r >= 0; r--) { if (!(live >> r & 1)) continue; if ((H[0][s] | H[2][s]) >> r & 1) t++; else break; } q += Math.min(t, Math.max(pc(H[0][s]), pc(H[2][s]))); } return q; }
for (let i = 0; i < N && found < 6; i++) {
  const F = D.deal(R); const H = F.map(h => h.slice());
  for (let p = 0; p < 4; p++) { const cs = []; for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) if (H[p][s] >> r & 1) cs.push([s, r]); while (cs.length > n) { const j = Math.floor(R() * cs.length); const [s, r] = cs.splice(j, 1)[0]; H[p][s] &= ~(1 << r); } }
  const S = D.Solver(tr); const v = S.value(H.map(h => h.slice()), 2, []);
  const nv = naive(H);
  if (v <= nv || v < n - 1) continue;
  const mv = S.moveValues(H.map(h => h.slice()), 2, []); const good = mv.filter(x => x.v === v);
  if (good.length !== 1) continue;
  found++;
  console.log(`--- zadanie ${found}: atu ${tr === 4 ? 'BA' : SU[tr]}, wychodzi S, NS maja wziac ${v} z ${n} (proste sciaganie: ${nv})`);
  ['N', 'E', 'S', 'W'].forEach((nm, p) => console.log(nm, show(H[p])));
  console.log('jedyny dobry pierwszy ruch:', RK[good[0].m.r] + SU[good[0].m.s]);
}
