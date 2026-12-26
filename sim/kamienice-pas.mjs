// Kamienice: czy opłaca się pasować przez całe kupno i co to naprawia.
// node kamienice-pas.mjs osob partii '{"opcje zasad"}' ['{...}' ...]   Dla każdego wariantu boty stroją się od nowa (gra z samym sobą), potem mierzymy pasującego.
// zasady: M zapałki na start, cap najwyżej tyle zostaje po kupnie, pol=1 po kupnie zostaje połowa (w górę), fee0 opłata za pas bez stawki, fee1=1 opłata tylko za pierwszy pas w rundzie, ref 1|0|'x', pays wypłaty sprzedaży
export const RUND = { 2: 10, 3: 9, 4: 8, 5: 7 };
let Z = 1; const rnd = () => { Z = Z + 0x6D2B79F5 | 0; let t = Math.imul(Z ^ Z >>> 15, 1 | Z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const ziarno = x => { Z = x; };
export const zas = (n, o) => ({ n, R: RUND[n], M: n === 5 ? 10 : 12, cap: 99, pol: 0, fee0: 0, ref: 1, pays: [...Array(n).keys()].map(k => n - 1 - k), ...o });
// gracz: k waga różnicy najwyższa-najniższa, c stały dodatek, e wydawanie nadwyżki ponad próg, g waga różnicy druga od dołu-najniższa, s szum licytacji; pas = zawsze pas; los = na chybił trafił do 1-4, len = licytuje hojnie, a gdy ma najwyżej len zapałek, już tylko pasuje
export function partia(z, G, st) {
  const { n, R, pays } = z, t = [...Array(52).keys()]; for (let i = 0; i < n * R; i++) { const j = i + (rnd() * (52 - i) | 0); [t[i], t[j]] = [t[j], t[i]]; }
  const m = Array(n).fill(z.M), h = G.map(() => []), wyd = Array(n).fill(0), wygr = Array(n).fill(0); let start = rnd() * n | 0; const srP = pays[0] / 51;
  for (let r = 0; r < R; r++) {
    const lot = t.slice(r * n, r * n + n).sort((a, b) => a - b), my = Array(n).fill(0), w = Array(n).fill(true); let ile = n, bid = 0, i = start;
    const szum = G.map(g => (rnd() - .5) * (g.s ?? .6));
    while (ile > 1) {
      if (w[i]) {
        const g = G[i], nb = bid + 1; let raise = false; if (g.len !== undefined && m[i] <= g.len) { /* leniwy: pasuje, gdy zostało tyle */ } else
        if (nb <= m[i] && !g.pas) {
          if (g.los) raise = nb <= 1 + (rnd() * 4 | 0);
          else { const nad = Math.max(0, m[i] - (z.pol ? 0 : Math.min(z.cap, z.M))) / (R - r); const lim = g.k * (lot[lot.length - 1] - lot[0]) * srP + g.g * (lot[1] - lot[0]) * srP + g.c + g.e * nad + szum[i]; raise = nb - (my[i] ? 1 : z.fee0) <= lim; }
        }
        if (raise) { bid = nb; my[i] = nb; }
        else { h[i].push(lot.shift()); const kosz = my[i] ? (z.ref === 1 ? 1 : z.ref === 0 ? 0 : my[i]) : Math.min(z.fee1 ? +(ile === n) : z.fee0, m[i]); m[i] -= kosz; wyd[i] += kosz; w[i] = false; ile--; }
      }
      i = (i + 1) % n;
    }
    const x = w.indexOf(true); h[x].push(lot[0]); m[x] -= my[x]; wyd[x] += my[x]; wygr[x]++; start = x;
  }
  const po = m.slice(); for (let i = 0; i < n; i++) m[i] = z.pol ? Math.ceil(m[i] / 2) : Math.min(m[i], z.cap);
  const zost = m.slice(); let ost; // sprzedaż: losowa kolejność daje każdej parze kart szansę spotkania 1/R bez względu na grę innych, a suma wypłat jest stała, więc jest optymalna (średnia zapałek, wypłaty co równy krok)
  for (const a of h) for (let i = R - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  for (let r = 0; r < R; r++) { ost = h.map(a => a[r]); for (let i = 0; i < n; i++) { let k = 0; for (let q = 0; q < n; q++) if (ost[q] > ost[i]) k++; m[i] += pays[k]; } }
  let naj = 0; for (let i = 1; i < n; i++) if (m[i] > m[naj] || m[i] === m[naj] && ost[i] > ost[naj]) naj = i;
  return { naj, m, wyd, wygr, zost, po };
}
export function seria(z, G, N) { // % wygranych gracza G[0] na zmianę miejsc; średnie jego i reszty
  const n = z.n; let w = 0; const msc = Array(n).fill(0), s = { pkt: 0, pktR: 0, wyd: 0, wydR: 0, zost: 0, zostR: 0, prz: 0 };
  for (let g = 0; g < N; g++) { const r = g % n, H = G.map((_, i) => G[(i + r) % n]), x = partia(z, H), ja = (n - r) % n; if (x.naj === ja) w++; { let q = 0, t = 0; for (let i = 0; i < n; i++) if (i !== ja) { if (x.m[i] > x.m[ja]) q++; else if (x.m[i] === x.m[ja]) t++; } for (let i = 0; i <= t; i++) msc[q + i] += 1 / (t + 1); }
    for (let i = 0; i < n; i++) { const R = i === ja ? '' : 'R', d = i === ja ? 1 : n - 1; s['pkt' + R] += x.m[i] / d; s['wyd' + R] += x.wyd[i] / d; s['zost' + R] += x.zost[i] / d; s.prz += (x.po[i] - x.zost[i]) / n; } }
  for (const k in s) s[k] = +(s[k] / N).toFixed(1); return { w: 100 * w / N, msc: msc.map(x => Math.round(100 * x / N)), sr: msc.reduce((a, x, i) => a + x * (i + 1), 0) / N, ...s };
}
export function strojenie(z, start = { k: 1, c: 0, e: 0, g: 0 }, kroki = 7, N = 12000) {
  let b = { ...start }; const krok = { k: .3, c: .5, e: .5, g: .4 };
  for (let q = 0; q < kroki; q++) { let zm = false;
    for (const p in krok) { if (p === 'e' && z.cap > 90 && !z.pol) continue; let nb = b, nw = 100 / z.n + .8; for (const d of [-krok[p], krok[p]]) { const g = { ...b, [p]: +(b[p] + d).toFixed(3) }; if (p !== 'c' && g[p] < 0) continue; const w = seria(z, [g, ...Array(z.n - 1).fill(b)], N).w; if (w > nw) { nw = w; nb = g; } } if (nb !== b) { b = nb; zm = true; } }
    if (!zm) for (const p in krok) krok[p] /= 2; }
  return b;
}
if (process.argv[1]?.endsWith('kamienice-pas.mjs')) {
  const n = +process.argv[2], N = +process.argv[3];
  for (const a of process.argv.slice(4)) { ziarno(11); const z = zas(n, JSON.parse(a)), b = strojenie(z), P = { pas: 1 }, w = (g, r) => seria(z, [g, ...Array(n - 1).fill(r)], N), los = { los: 1 }, pl = d => ({ ...b, c: b.c + d });
    const op = x => `${x.sr.toFixed(2)} (${x.msc.join('/')})`, kon = [0, 1, 2, 3].map(d => { const x = w(P, pl(d)); return `+${d}: ${op(x)} wydają ${x.wydR}`; }), x = w(P, b);
    console.log(`${n} os ${a} | bot k${b.k} g${b.g} c${b.c} e${b.e}\n  miejsce PASUJĄCEGO (rozkład 1./2./...%), gdy reszta przepłaca o ${kon.join('; ')}; prości ${op(w(P, los))}\n  pkt ${x.pkt}:${x.pktR}, przepada ${x.prz} | leniwy (wydaje do ${Math.min(z.cap, 6)}, dalej pas) ${op(w({ ...pl(1), len: Math.min(z.cap, 6) }, b))} | dobry wygrywa z: prostymi ${w(b, los).w.toFixed(0)}, +2 ${w(b, pl(2)).w.toFixed(0)}; wśród dobrych: +2 ${w(pl(2), b).w.toFixed(0)}, -1 ${w(pl(-1), b).w.toFixed(0)}`); }
}
