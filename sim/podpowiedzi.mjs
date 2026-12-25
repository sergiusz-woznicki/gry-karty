// Podpowiedzi: jak często w każdej grze pada która pewność i jaki plan (bot.js: pewnosc, dalszyCiag). Gry liczone równolegle, każda w osobnym procesie. Uruchomienie: node sim/podpowiedzi.mjs [gra ...]; SPEC=mumin|allin kolekcje, MS=namysł na ruch, ILE=decyzji na grę, POKAZ=1 każda decyzja.
import { klucz, kto, mysl, pewnosc } from '../stolik/wspolne/bot.js'; import { domyslne, nowyMecz, pelnaNazwa, uzasadnienie } from '../stolik/wspolne/stol.js'; import { los } from '../stolik/wspolne/los.js'; 
import { spawn } from 'node:child_process'; import { availableParallelism } from 'node:os';
const SPEC = process.env.SPEC || '', MS = +(process.env.MS || 400), ILE = +(process.env.ILE || 12), POKAZ = !!process.env.POKAZ, kat = SPEC ? `../stolik/spec/${SPEC}/` : '../stolik/gry/';
const gry = process.argv.slice(2).length ? process.argv.slice(2) : (await import(kat + 'spis.js')).SPIS.flatMap(x => x.gry).filter(g => !g.gotowa);
if (gry.length > 1) { // każda gra osobno, zostają dwa wolne rdzenie: namysł jest na czas
  const kolejka = gry.slice(); let zle = 0; const jeden = async () => { while (kolejka.length) { const id = kolejka.shift(), p = spawn(process.execPath, [process.argv[1], id]); let t = ''; p.stdout.on('data', x => { t += x; }); p.stderr.on('data', x => { t += x; }); const kod = await new Promise(ok => p.on('close', ok)); if (kod) { zle++; t = `BŁĄD ${id}: ${t}`; } process.stdout.write(t); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(8, availableParallelism() - 2)) }, jeden)); process.exit(zle ? 1 : 0);
}
const goly = h => String(h).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
for (const id of gry) {
  const G = (await import(`${kat}${id}.js`)).default; if (G.bezOcen) continue;
  const nazwa = (s, r) => goly(pelnaNazwa(G, s, r)), ile = {}, dl = [0, 0, 0, 0], l = los(11), wzory = []; let n = 0, rada = 0, ruchow = 0;
  for (let z = 1; n + rada < ILE && z < 30; z++) { const m = nowyMecz(G, domyslne(G), z), s = G.rozdaj(m, los(z));
    for (let t = 0; !s.koniec && t < 3000 && n + rada < ILE; t++) {
      const a = G.automat && G.automat(s, l); if (a !== null && a !== undefined && a !== false) { G.graj(s, a); continue; } const L = G.ruchy(s); if (L.length === 1) { G.graj(s, L[0]); continue; }
      const moj = kto(G, s) === 0 && ruchow++ % 3 === 0, w = mysl(G, s, { ms: moj ? MS : 15, los: l, plan: moj ? nazwa : null });
      if (moj && !w.oceny.length) rada++; else if (moj) { n++; const p = pewnosc(w.oceny, w.r); ile[p.typ] = (ile[p.typ] || 0) + 1; dl[w.plan.length]++; const x = `${nazwa(s, w.r) || '(ruch bez nazwy)'} (${w.n})${uzasadnienie(w, r => nazwa(s, r))}`; if (POKAZ) console.log('  ' + x); else if (w.plan.length) wzory.push(x); }
      G.graj(s, w.r); } }
  console.log(`${id.padEnd(14)} decyzji ${n}, z rady ${rada}; ${Object.entries(ile).map(([k, v]) => `${k} ${v}`).join(', ')}; plan 0/1/2/3: ${dl.join('/')}${wzory.length ? '\n    np. ' + wzory.slice(-2).join('\n        ') : ''}`);
}
