// Partia jako tekst, tak jak widzi ją gracz: node test/dziennik.mjs id [ile postojów] [ziarno]; O='{"opcja":"wartość"}'
// Przy każdym postoju i przed każdym ruchem gracza: dziennik od jego ostatniego ruchu, info, gracze, środek. Do sprawdzania zasady naczelnej (ruch bota raz i kompletnie).
import { LISTA } from './lista.mjs'; import { los } from '../wspolne/los.js'; import { kto } from '../wspolne/bot.js'; import { domyslne, nazwy, nowyMecz, obraz, przedRuchem, reka, wpis } from '../wspolne/stol.js';
const [, , id, ile = 12, z = 5] = process.argv, g = LISTA.find(x => x.id === id), G = (await import(g.sciezka)).default, rnd = los(+z);
const t = h => String(h).replace(/<(br|\/div|\/button|\/span|\/td|\/tr)[^>]*>/g, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const m = nowyMecz(G, { ...domyslne(G), ...JSON.parse(process.env.O || '{}') }, +z), s = G.rozdaj(m, los(+z * 7)), N = nazwy(G, m); let log = [], stop = s.pauza || 0, n = 0;
const pokaz = () => { const o = obraz(G, s, m, 0, {}); console.log(`\n--- ${++n}${s.koniec ? ' KONIEC' : ''}\n` + log.map(x => '  · ' + t(x)).join('\n')); console.log('  [info] ' + t(o.gora)); for (const [k, x] of Object.entries(o.gracze)) console.log(`  [${k}] ${t(x)}`); if (o.srodek) console.log('  [środek] ' + t(o.srodek)); console.log('  [ty] ' + t(o.reka).slice(0, 160)); };
while (!s.koniec && n < +ile) {
  const moj = kto(G, s) === 0, p = s.tura; if (!moj && (s.pauza || 0) > stop) { pokaz(); stop = s.pauza; }
  let r = G.automat && (!moj || !G.szybki) ? G.automat(s, rnd) : null; const L = G.ruchy(s); if (r === null || r === undefined || r === false) r = G.szybki ? G.szybki(s, L, rnd) : L[Math.floor(rnd() * L.length)];
  if (moj && !(G.sam && G.sam(s))) { pokaz(); if (!(G.cichy && G.cichy(s, r))) log = []; stop = s.pauza || 0; console.log('  >>> ' + t(przedRuchem(G, s, r).e)); }
  const o = G.opis && G.opis(s, r), przed = s.ost, pre = moj ? null : przedRuchem(G, s, r), r0 = reka(s, 0); G.graj(s, r); const w = wpis(G, s, m, r, p, przed, o, moj, pre, 0, r0); if (w) log.push(...w.map(x => x.replace(/^@/, N[p] + ': ')));
}
if (s.koniec) { pokaz(); console.log('  [wynik] ' + t(G.wynik(s).opis)); }
