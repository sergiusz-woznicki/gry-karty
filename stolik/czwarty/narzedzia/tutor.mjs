// Narzędzia tutora: liczy to samo co gra, na podstawie opisu rozdania z aplikacji. Opis użycia: uruchom bez argumentów.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'; import { join } from 'node:path';
import * as G from '../src/gra.js'; import * as T from '../src/tutor.js'; import { brak, karta, odz, poPolsku } from '../src/napisy.js'; import { regulaPL } from '../src/reguly-pl.js';
const UZYCIE = `node narzedzia/tutor.mjs ...
  rozdanie <plik>                           opis z aplikacji -> rozkład, licytacja ze znaczeniem i zdaniem systemu, lewy w otwarte karty, wszystkie moje zagrania
  karta <plik> <lewa 1-13> [N|E|S|W]        każda karta, którą ta ręka mogła wtedy zagrać (bez gracza: S, a gdy gram ja, obie moje ręce)
  odzywka <ręka> <rozdaje> <po partii> [odzywki]   co mówi system (SAYC; inny: SYSTEM=2/1), np. odzywka AK942.K7.Q83.J52 N nikt "P P"; ręka piki.kiery.kara.trefle; po partii: nikt|NS|EW|wszyscy; odzywki P X XX 1C..7N
  historia <katalog albo plik...>           statystyka z plików JSON (repo z historią: katalog rozdania/; albo plik zapisany z gry)
  opis <plik.json> [id]                     rozdanie z historii -> opis, który czytają rozdanie i karta
<plik> "-" = standardowe wejście.`;
const bez = s => s.replace(/<[^>]+>/g, ''), o2 = o => bez(odz(o)), k2 = k => bez(karta(k)), M = G.MIEJSCA, f1 = x => (Math.round(x * 100) / 100).toFixed(2).replace('.', ','), koniec = t => { console.error(t); process.exit(1); };
const pokazReke = h => [3, 2, 1, 0].map(s => '♣♦♥♠'[s] + (h.filter(k => k.s === s).sort((a, b) => b.r - a.r).map(k => k2(k).slice(0, -1)).join(' ') || '-')).join('  ');
const czytaj = p => { if (p !== '-' && !existsSync(p)) koniec('Nie ma: ' + p); return T.zOpisu(readFileSync(p === '-' ? 0 : p, 'utf8')); };
const opisZ = z => z.ph[0] <= 0 && z.ph[1] >= 37 && z.dl.every(d => d[0] <= 0 && d[1] >= 13) ? 'nic pewnego' : `${z.ph[0]}-${z.ph[1]} PH; ` + z.dl.map((d, s) => '♣♦♥♠'[s] + d[0] + '-' + d[1]).reverse().join(' ');
const znaczy = w => w ? bez(poPolsku(w)) : 'spoza systemu';

function zdanie(licytuj, SYSTEMY, system, reka, przed, d, zal, moja) { // co system i dlaczego nie inaczej
  const C = G.zapisReki(reka, [0, 1, 2, 3]), s = licytuj(system, C, przed, d, zal), a = SYSTEMY[system].analiza(C, przed, d, zal), w = [], op = x => `${o2(x.call_name)} = ${znaczy(x.knowledge_string)}${x.rule_name ? ` [${regulaPL(x.rule_name)}]` : ''}`;
  const x = a && a.calls.find(c => c.call_name === s.o); w.push(`system: ${s.awaryjna ? `${o2(s.o)} (system milczy, odzywka awaryjna z bilansu)` : x ? op(x) : o2(s.o)}`);
  const blisko = c => !c.misses || c.misses.length < 2 && c.misses.every(m => m.kind === 'points' || m.kind === 'length' ? Math.max(m.min - m.actual, m.actual - m.max) <= 2 : true); // bez oczywistych: dwa powody naraz albo daleko
  const reszta = a ? a.calls.filter(c => c.rule_name && c.call_name !== s.o && (moja === undefined ? blisko(c) : c.call_name === moja)) : [];
  for (const c of reszta) w.push(`${moja === undefined ? 'inne' : 'moja'}: ${op(c)}${c.misses && c.misses.length ? `. Nie pasuje: ${c.misses.map(m => bez(brak(m))).join('; ')}` : '. Pasuje, ale system woli tamtą'}`);
  if (moja !== undefined && moja !== s.o && !reszta.length) w.push(`moja: ${o2(moja)}, system jej tu nie zna`);
  return { o: s.o, w };
}

const [co, ...arg] = process.argv.slice(2);
if (co === 'rozdanie' || co === 'karta') {
  if (!arg[0]) koniec(UZYCIE);
  let r; try { r = czytaj(arg[0]); } catch (e) { koniec(e.message); }
  const { licyt, gra, licytuj, SYSTEMY } = await import('./silnik.mjs'); if (!SYSTEMY[r.system]) koniec('Nieznany system: ' + r.system);
  const l = G.stanLicytacji(r.o, r.dealer), d = M[r.dealer], zal = T.zalTekst(r.zal), zag = T.karty(r.z);
  if (co === 'rozdanie') {
    r.rece.forEach((h, p) => console.log(`${M[p]}  ${pokazReke(h)}  (${G.PH(h)} PH)`));
    console.log(`\nRozdaje ${d}, po partii: ${{ None: 'nikt', 'N-S': 'my', 'E-W': 'oni', Both: 'wszyscy' }[zal]}\nLICYTACJA`);
    r.o.forEach((o, i) => {
      const p = (r.dealer + i) & 3, przed = r.o.slice(0, i), z = o === 'P' ? null : SYSTEMY[r.system].znaczenie(r.o.slice(0, i + 1), d, zal); console.log(`${M[p]} ${o2(o)}${o === 'P' ? '' : ': ' + (z ? `${znaczy(z.wiedza)} [${regulaPL(z.regula)}]` : 'spoza systemu')}`);
      if (p === 2) { const x = zdanie(licytuj, SYSTEMY, r.system, r.rece[2], przed, d, zal, o); if (x.o !== o) for (const t of x.w) console.log('     ' + t); }
    });
    const t = (await gra('tabela', r.rece)).w; console.log('\nLEWY W OTWARTE KARTY   ♣  ♦  ♥  ♠  BA'); t.forEach((x, p) => console.log(`                  ${M[p]}  ${x.map(n => String(n).padStart(3)).join('')}`));
    for (const s of [0, 1]) { const b = T.najlepszy(t, s, r.zal[s]); console.log(`Najlepszy kontrakt ${s ? 'EW' : 'NS'} (bez kontry): ${b && b.z > 0 ? `${o2(b.w + 'CDHSN'[b.m])} ${M[b.p]}, ${b.t} lew, ${b.z}` : 'żaden'}`); }
    if (l.pas) process.exit(0);
    console.log(`\nKontrakt ${o2(l.kontrakt)}${[' ', ' z kontrą ', ' z rekontrą '][l.kontra]}${M[l.rozgrywajacy]}: wziął ${r.wynik.lew}, w otwarte karty ${t[l.rozgrywajacy][l.miano]}; dla mnie ${r.wynik.w}`);
    if (r.samOd !== undefined && r.samOd !== null) console.log(`Od lewy ${(r.samOd >> 2) + 1} grał za mnie bot: tych kart nie oceniam`);
    const a = await T.analizuj(r, { licyt, gra }, { ms: 1500, wszystkie: true }); console.log(`MOJE ZAGRANIA: ${a.decyzji} decyzji, łączna strata ${f1(a.strata)} lewy`);
    for (const x of a.wszystkie) if (x.sr > 0.02) console.log(`  lewa ${(x.i >> 2) + 1} ${M[x.p]}: ${k2(T.zKodu(x.k))}, lepiej ${k2(T.zKodu(x.lepsza))}: średnio ${f1(x.sr)} lewy, przy tym rozkładzie ${x.otw}${a.karty.some(y => y.i === x.i) ? '  <- wyraźny błąd' : ''}`);
  } else {
    if (l.pas) koniec('Cztery pasy: nie było gry.');
    const nr = +arg[1]; if (!(nr >= 1 && nr <= 13)) koniec('Podaj numer lewy 1-13.'); const kto = arg[2] ? M.indexOf(arg[2].toUpperCase()) : -1; if (arg[2] && kto < 0) koniec('Gracz: N, E, S albo W.');
    const zakresy = SYSTEMY[r.system].zakresy(r.o, d, zal).zakresy, kontrakt = { wysokosc: l.wysokosc, miano: l.miano, kontra: l.kontra, rozgrywajacy: l.rozgrywajacy };
    console.log(`Licytacja pokazała: ${zakresy.map((z, p) => `${M[p]} ${opisZ(z)}`).join(' | ')}`); let n = 0;
    for (let i = (nr - 1) * 4; i < nr * 4 && i < zag.length; i++) {
      const s = G.stanGry(r.rece, l.rozgrywajacy, l.miano, zag.slice(0, i)); if (kto >= 0 ? s.tura !== kto : !T.mojaReka(s.tura, l.rozgrywajacy)) continue; n++;
      console.log(`\nLewa ${nr}, gra ${M[s.tura]}. Lewy NS ${s.lewy[0]}, EW ${s.lewy[1]}. Na stole: ${s.lewa.map(x => M[x.p] + ' ' + k2(x.k)).join(', ') || 'nic, wychodzi'}`); s.zostalo.forEach((h, p) => console.log(`  ${M[p]}  ${pokazReke(h)}`));
      const { w } = await gra('podpowiedz', { rece: r.rece, zagrania: zag.slice(0, i), kontrakt, poPartii: r.zal[G.strona(l.rozgrywajacy)], zakresy }, { ms: 6000, ile: 200, ziarno: r.ziarno + i });
      console.log(`  Karta: lewy strony ${G.strona(s.tura) ? 'EW' : 'NS'} razem, średnio z ${w.n} rozkładów zgodnych z licytacją i zagranymi kartami | przy tym rozkładzie | ${G.strona(s.tura) === G.strona(l.rozgrywajacy) ? 'kontrakt wygrany' : 'kontrakt położony'}`);
      for (const x of w.karty) console.log(`  ${k2(x.k).padEnd(4)} ${f1(x.lewy).padStart(6)} | ${String(x.otwarte).padStart(2)} | ${Math.round(x.swoje * 100)}%${G.taSama(x.k, zag[i]) ? '   <- zagrana' : ''}`);
    }
    if (!n) koniec('W tej lewie ta ręka nie grała.');
  }
} else if (co === 'odzywka') {
  const [reka, kto, zal, ...reszta] = arg, cz = (reka || '').toUpperCase().replaceAll('10', 'T').replaceAll('-', '').split('.'), o = reszta.join(' ').toUpperCase().split(/[\s,]+/).filter(Boolean), d = M.indexOf((kto || '?').toUpperCase()), z = { NIKT: 'None', NS: 'N-S', EW: 'E-W', WSZYSCY: 'Both' }[(zal || '').toUpperCase()];
  const h = cz.flatMap((k, i) => [...k].map(c => T.zKodu('SHDC'[i] + c))); if (cz.length !== 4 || h.length !== 13 || h.some(k => k.r < 2) || new Set(h.map(T.kod)).size !== 13) koniec('Ręka: 13 kart, piki.kiery.kara.trefle, np. AK942.K7.Q83.J52\n\n' + UZYCIE); if (d < 0 || !z) koniec('Po ręce: rozdający N|E|S|W i po partii nikt|NS|EW|wszyscy\n\n' + UZYCIE);
  o.forEach((x, i) => { if (!/^(P|X|XX|[1-7][CDHSN])$/.test(x) || !G.wolno(o.slice(0, i), d, x)) koniec('Niedozwolona odzywka: ' + x); }); const l = G.stanLicytacji(o, d); if (l.koniec) koniec('Licytacja już skończona.');
  const { licytuj, SYSTEMY } = await import('./silnik.mjs'), p = l.tura;
  console.log(`${M[p]}  ${pokazReke(h)}  (${G.PH(h)} PH)`); if (o.length) SYSTEMY.sayc.zakresy(o, M[d], z).zakresy.forEach((q, i) => { if (i !== p) console.log(`  ${M[i]} pokazał: ${opisZ(q)}`); });
  for (const t of zdanie(licytuj, SYSTEMY, process.env.SYSTEM || 'sayc', h, o, M[d], z).w) console.log(t);
} else if (co === 'historia') {
  if (!arg.length) koniec(UZYCIE); const pliki = p => statSync(p).isDirectory() ? readdirSync(p).filter(x => x !== 'node_modules' && x[0] !== '.').flatMap(x => pliki(join(p, x))) : p.endsWith('.json') ? [p] : [], po = new Map();
  for (const p of arg) if (!existsSync(p)) koniec('Nie ma: ' + p);
  for (const p of arg.flatMap(pliki)) { let x; try { x = JSON.parse(readFileSync(p, 'utf8')); } catch { console.error('pomijam ' + p); continue; } for (const r of Array.isArray(x.rozdania) ? x.rozdania : [x]) if (r && r.id && Array.isArray(r.o) && r.wynik) po.set(r.id, r); }
  const a = [...po.values()].sort((x, y) => x.id < y.id ? -1 : 1); if (!a.length) koniec('Nie ma tu rozdań.'); console.log(`Rozdań ${a.length}: ${a[0].id} ... ${a.at(-1).id}`);
  const s = r => T.opisStatystyki(T.statystyka(r)); console.log(s(a)); const z = a.filter(r => r.analiza && r.rodzaj !== 'cwiczenie'); if (z.length >= 20) console.log(`\nOstatnie ${z.length >> 1} (czy jest postęp):\n` + s(z.slice(-(z.length >> 1))));
  const n = (r, x) => x.sr + (x.pkt > 0 ? x.pkt / 1000 : 0), b = z.flatMap(r => r.analiza.karty.map(x => ({ r, x }))).sort((p, q) => n(q.r, q.x) - n(p.r, p.x)).slice(0, 10); if (b.length) console.log('\nNajdroższe karty:'); for (const { r, x } of b) console.log(`  ${r.id} lewa ${(x.i >> 2) + 1}: ${k2(T.zKodu(x.k))}, lepiej ${k2(T.zKodu(x.lepsza))} (${f1(x.sr)} lewy, ${x.pkt} pkt)`);
  const li = z.flatMap(r => r.analiza.licytacja.map(x => `  ${r.id} po "${r.o.slice(0, x.i).join(' ') || '-'}": ${o2(x.moja)}, system ${o2(x.sys)}${x.sysRegula ? ` [${regulaPL(x.sysRegula)}]` : ''}`)).slice(-15); if (li.length) console.log('\nOstatnie odzywki inne niż system:\n' + li.join('\n'));
  console.log('\nPełny opis rozdania: opis <plik.json> <id>');
} else if (co === 'opis') {
  if (!arg[0] || !existsSync(arg[0])) koniec(UZYCIE);
  const x = JSON.parse(readFileSync(arg[0], 'utf8')), r = (Array.isArray(x.rozdania) ? x.rozdania : [x]).find(q => !arg[1] || q.id === arg[1]); if (!r) koniec('Nie ma takiego rozdania.'); console.log(T.opisRozdania(r));
} else koniec(UZYCIE);
