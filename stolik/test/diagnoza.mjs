// Diagnoza wszystkich gier: node test/diagnoza.mjs [id...]   (N=rozdań na wariant, domyślnie 12)
// 1. implementacja: każdy legalny ruch gracza da się wyklikać (każdy jego znacznik jest na ekranie, dwa ruchy nie mają tych samych znaczników)
// 2. reguły: rodzaje ruchów w partiach szybkich botów: w ilu decyzjach dostępne i jak często wybierane; rodzaj nigdy niedostępny lub nigdy niewybierany to sygnał, że reguła nie działa
import { readFileSync } from 'node:fs'; import { LISTA } from './lista.mjs'; import { los } from '../wspolne/los.js'; import { klucz, kto } from '../wspolne/bot.js'; import { nowyMecz, obraz, tokeny, etykieta } from '../wspolne/stol.js';
const tylko = process.argv.slice(2), N = +process.env.N || 12;
const wszystkieOpcje = G => (G.opcje || []).reduce((a, o) => a.flatMap(x => (o.dom !== undefined ? [[o.dom]] : o.lista).map(([v]) => ({ ...x, [o.id]: v }))), [{}]).filter(o => !G.testOpcje || G.testOpcje(o)); // opcje z dom (liczby, np. własna armia): tylko domyślna
const bezTagow = h => String(h).replace(/<[^>]*>/g, '');
// rodzaj ruchu: obiekt -> pole a/t/typ albo zestaw kluczy; tekst -> etykieta bez liczb i kart; liczba -> karta
const rodzaj = (G, s, r) => typeof r === 'number' ? 'karta' : typeof r === 'object' && r ? (typeof r.a === 'string' ? r.a : typeof r.typ === 'string' ? r.typ : typeof r.t === 'string' ? r.t : '{' + Object.keys(r).sort().join(',') + '}') : bezTagow(etykieta(G, s, r)).replace(/[0-9]+|[♣♦♥♠★]|\b[AKQJDW]\b|BA/g, '#').replace(/\s+/g, ' ').trim().slice(0, 28) || String(r);
const raport = [];
for (const { id: g, sciezka, plik } of LISTA) {
  if (tylko.length && !tylko.includes(g)) continue;
  const G = (await import(sciezka)).default, rnd = los(11), bledy = new Map(), dost = new Map(), wyb = new Map(); let decyzji = 0, ruchow = 0, rozdan = 0, dlug = 0;
  const blad = (k, t) => { if (!bledy.has(k)) bledy.set(k, t); };
  for (const [io, o] of wszystkieOpcje(G).entries()) for (let i = 0; i < Math.max(2, Math.ceil(N / wszystkieOpcje(G).length)); i++) {
    const m = nowyMecz(G, o, i * 17 + io), s = G.rozdaj(m, los(i * 991 + io * 13 + 5)); let n = 0;
    try {
      while (!s.koniec && n < 4000) {
        const a = G.automat && kto(G, s) !== 0 && G.automat(s, rnd); if (a !== null && a !== undefined && a !== false) { G.graj(s, a); n++; continue; }
        const L = G.ruchy(s);
        if (kto(G, s) === 0 && L.length > 1 && !(G.sam && G.sam(s))) { // tak jak widzi gracz
          decyzji++; const R = new Set(L.map(r => rodzaj(G, s, r))); for (const x of R) dost.set(x, (dost.get(x) || 0) + 1);
          if (!G.zaznacz) { const ob = obraz(G, s, m, 0, {}), html = ob.gora + Object.values(ob.gracze).join('') + ob.srodek + ob.reka, jest = new Set([...html.matchAll(/data-t="([^"]+)"/g)].map(x => x[1])), zbiory = new Map();
            for (const r of L) { const t = tokeny(G, s, r); if (!t) continue; const brak = t.filter(x => !jest.has(x)); if (brak.length) blad('brak:' + rodzaj(G, s, r), `ruch „${bezTagow(etykieta(G, s, r))}” ma znaczniki ${brak.join(' ')}, których nie ma na ekranie (faza ${s.faza ?? '-'})`);
              const z = t.slice().sort().join(' '); if (zbiory.has(z)) blad('dubel:' + rodzaj(G, s, r), `ruchy „${bezTagow(etykieta(G, s, zbiory.get(z)))}” i „${bezTagow(etykieta(G, s, r))}” mają te same znaczniki ${z}: drugiego nie da się wybrać`); else zbiory.set(z, r); } }
        }
        const au = !G.szybki && G.automat ? G.automat(s, rnd) : null; if (au !== null && au !== undefined && au !== false) { G.graj(s, au); n++; continue; } // gry z zaznaczaniem: gracz składa ruch, automat gra go w całości
        const r = G.szybki ? G.szybki(s, L, rnd) : L[Math.floor(rnd() * L.length)];
        if (!L.some(x => klucz(x) === klucz(r))) { blad('szybki', 'szybki zwrócił ruch spoza listy'); break; }
        if (kto(G, s) === 0 && L.length > 1) { const x = rodzaj(G, s, r); wyb.set(x, (wyb.get(x) || 0) + 1); }
        G.graj(s, r); n++;
      }
      if (!s.koniec) blad('dlugie', `rozdanie nie skończyło się po ${n} ruchach`); else dlug += n;
    } catch (e) { blad('wyjatek', e.message); }
    ruchow += n; rozdan++;
  }
  const wKodzie = [...new Set([...readFileSync(plik, 'utf8').matchAll(/\ba: '(\w+)'/g)].map(x => x[1]))].filter(x => !dost.has(x));
  const kinds = [...dost.keys()].sort((a, b) => dost.get(b) - dost.get(a)), proc = x => Math.round(100 * x / Math.max(1, decyzji));
  const tab = kinds.map(x => `${x} ${proc(dost.get(x))}%/${proc(wyb.get(x) || 0)}%`).join(' · '), cisza = kinds.filter(x => !wyb.get(x) && dost.get(x) >= 3);
  raport.push({ g, bledy: [...bledy.values()], tekst: `${g}: ${rozdan} rozdań, śr. ${Math.round(dlug / rozdan)} ruchów, decyzji gracza ${decyzji}\n   rodzaje (dostępne/wybrane): ${tab}${cisza.length ? `\n   NIGDY NIEWYBIERANE: ${cisza.join(', ')}` : ''}${wKodzie.length ? `\n   W KODZIE, NIGDY DOSTĘPNE: ${wKodzie.join(', ')}` : ''}` });
  console.log(raport.at(-1).tekst); for (const b of bledy.values()) console.log('   BŁĄD:', b);
}
const zle = raport.filter(x => x.bledy.length); console.log(`\n${raport.length} gier, z błędami ${zle.length}: ${zle.map(x => x.g).join(', ')}`);
