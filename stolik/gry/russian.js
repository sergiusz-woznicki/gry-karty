// Russian Bank / Crapette (2 os): pasjans na wyścigi, wspólne bazy i kolumny, zawalanie przeciwnika. Zasady: gry/wybrane/solo-russian-bank.txt (wersja uproszczona).
import { S, R, talia, karta, kart, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const czer = k => S(k) === 1 || S(k) === 2, gora = c => c[c.length - 1], LIMIT = 30; // LIMIT: ruchów kolumna→kolumna w jednej turze
const TAL = [talia(1, 13), talia(1, 13).map(k => k + DRUGA)];
const zostalo = (s, p) => { const g = s.g[p]; return g.zapas.length + g.talia.length + g.odrz.length + (g.odk === null ? 0 : 1); };
function cele(s, k, skad) { const p = s.tura, o = 1 - p, L = [], go = s.g[o];
  const b = s.b.findIndex((x, i) => S(k) === i >> 1 && x === R(k) - 1); if (b >= 0) L.push('b' + S(k));
  if (skad !== 'k' || s.przel < LIMIT) { let pusta = false; s.k.forEach((c, i) => { if (`c${i}` === skad) return; const t = gora(c); if (t === undefined) { if (!pusta && !(skad[0] === 'c' && s.k[+skad.slice(1)].length === 1)) { L.push('c' + i); pusta = true; } } else if (R(t) === R(k) + 1 && czer(t) !== czer(k)) L.push('c' + i); }); }
  for (const [n, st] of [['zo', go.zapas], ['ro', go.odrz]]) { const t = gora(st); if (t !== undefined && S(t) === S(k) && Math.abs(R(t) - R(k)) === 1) L.push(n); }
  return L; }
function zrodla(s) { const g = s.g[s.tura], Z = []; if (g.zapas.length) Z.push([gora(g.zapas), 'z']); if (g.odk !== null) Z.push([g.odk, 't']); s.k.forEach((c, i) => { if (c.length) Z.push([gora(c), 'c' + i]); }); return Z; }
function ruchyR(s) { const L = []; for (const [k, z] of zrodla(s)) for (const d of cele(s, k, z)) L.push({ k, z, d }); const g = s.g[s.tura];
  if (g.odk === null && (g.talia.length || g.odrz.length)) L.push('odkryj'); if (g.odk !== null || (!g.talia.length && !g.odrz.length)) L.push('koniec'); return L; }
function grajR(s, m) { const p = s.tura, g = s.g[p], go = s.g[1 - p];
  if (m === 'odkryj') { if (!g.talia.length) { g.talia = g.odrz.reverse(); g.odrz = []; } g.odk = g.talia.pop(); return; }
  if (m === 'koniec') { if (g.odk !== null) { g.odrz.push(g.odk); g.odk = null; } s.tura = 1 - p; s.przel = 0; s.hist = s.hist.filter(x => x.p !== s.tura); s.pauza++; return; }
  if (m.z === 'z') g.zapas.pop(); else if (m.z === 't') g.odk = null; else { s.k[+m.z.slice(1)].pop(); if (m.d[0] === 'c') s.przel++; }
  if (m.d[0] === 'b') { const i = s.b.findIndex((x, i) => S(m.k) === i >> 1 && x === R(m.k) - 1); s.b[i]++; s.baza.push(m.k); } else if (m.d[0] === 'c') s.k[+m.d.slice(1)].push(m.k); else if (m.d === 'zo') go.zapas.push(m.k); else go.odrz.push(m.k);
  s.hist.push({ ...m, p }); }
const G = {
  dwaKolory: () => true, id: 'russian', nazwa: 'Russian Bank', krotko: 'Pasjans we dwoje na wyścigi: wspólne bazy i kolumny, zawalasz zapas przeciwnika', plik: 'wybrane/solo-russian-bank.txt',
  wersja: 'wersja uproszczona (bez obowiązkowej kolejności i bez „stop”), jedna partia.',
  mecz: () => ({ n: 2 }),
  rozdaj(m, l) { const g = [0, 1].map(p => { const t = tasuj(TAL[p].slice(), l); return { zapas: t.splice(0, 12), kol: t.splice(0, 4), talia: t, odrz: [], odk: null }; });
    const s = { n: 2, g, k: [...g[0].kol, ...g[1].kol].map(k => [k]), b: Array(8).fill(0), baza: [], przel: 0, hist: [], tura: 0, pauza: 0, koniec: false, wygral: -1 };
    for (const x of g) delete x.kol; const a = R(gora(g[0].zapas)), b = R(gora(g[1].zapas)); s.tura = a < b ? 0 : b < a ? 1 : Math.floor(l() * 2); return s; },
  ruchy: s => s.koniec ? [] : ruchyR(s),
  graj(s, m) { const p = s.tura; grajR(s, m); if (!zostalo(s, p)) { s.koniec = true; s.wygral = p; } },
  wynik(s) { const z = [zostalo(s, 0), zostalo(s, 1)], w = s.wygral; return { punkty: [w === 0 ? z[1] : -z[0], w === 1 ? z[0] : -z[1]], opis: `<strong>${w === 0 ? 'Wygrałeś' : 'Wygrał bot'}</strong>: ${w === 0 ? 'botowi' : 'tobie'} zostało ${kart(z[1 - w])}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? `Wygrana, ${m.punkty[0]} kart przeciwnika` : `Przegrana, zostało ci ${-m.punkty[0]}` } : null,
  losuj(s, kto, l) { const d = kopia(s); for (const g of d.g) { const zak = g.zapas.slice(0, -1), pula = tasuj([...zak, ...g.talia], l); g.zapas = [...pula.splice(0, zak.length), ...g.zapas.slice(-1)]; g.talia = pula; } return d; },
  horyzont: 60,
  ocena: s => { if (s.koniec) return s.wygral === 0 ? [100, -100] : [-100, 100]; const v = (zostalo(s, 1) - zostalo(s, 0)) + (s.g[1].zapas.length - s.g[0].zapas.length) * 1.5; return [v, -v]; },
  szybki(s, L, l) { let b = L[0], bv = -1e9; for (const m of L) { const v = oko(s, m) + l() * 3; if (v > bv) { bv = v; b = m; } } return b; },
  kandydaci: (s, L) => { L = L.filter(m => typeof m === 'string' || m.z[0] !== 'c' || m.d[0] !== 'c' || s.k[+m.z.slice(1)].length === 1); return L.length <= 12 ? L : L.map(m => [oko(s, m), m]).sort((a, b) => b[0] - a[0]).slice(0, 12).map(x => x[1]); },
  tokeny: (s, m) => typeof m === 'string' ? null : ['k' + m.k, m.d],
  etykieta: (s, m) => m === 'odkryj' ? 'Odkryj kartę z talii' : m === 'koniec' ? (s.g[s.tura].odk === null ? 'Koniec tury' : 'Na odrzucone (koniec tury)') : `${karta(m.k)} ${m.d[0] === 'b' ? 'na bazę' : m.d[0] === 'c' ? `na kolumnę ${+m.d.slice(1) + 1}` : m.d === 'zo' ? 'na zapas przeciwnika' : 'na odrzucone przeciwnika'}`,
  opis: (s, m) => typeof m === 'string' ? null : G.etykieta(s, m),
  etap: s => s.g[s.tura].odk === null ? 'gra' : 'karta z talii', bezPunktow: true, bezDziennika: true, jednostka: 'karty przeciwnika na koniec', tytul: () => 'Russian Bank', testM: 10,
  widok(s, ja, U) {
    const o = 1 - ja, g = s.g[ja], go = s.g[o], L = U.gram ? ruchyR(s) : [], src = new Set(L.filter(m => typeof m === 'object').map(m => m.k)), dst = new Set(L.filter(m => typeof m === 'object').map(m => m.d));
    const kk = k => src.has(k) ? U.kz(k) : `<span class="karta pole">${karta(k)}</span>`, st = (t, top, opis) => dst.has(t) ? U.cel(t, top === undefined ? `<small>${opis}</small>` : karta(top), 'stos') : `<span class="karta pole">${top === undefined ? `<small>${opis}</small>` : karta(top)}</span>`;
    const bazy = s.b.map((v, i) => { const x = i >> 1, t = 'b' + x, h = v ? karta(x * 16 + v) : '<small>·</small>'; return dst.has(t) ? U.cel(t, h, 'stos mala') : `<span class="karta pole mala">${h}</span>`; }).join('');
    const kol = s.k.map((c, i) => `<div class="otk">${c.map((k, j) => j === c.length - 1 ? kk(k) : `<span class="karta odk">${karta(k)}</span>`).join('')}${dst.has('c' + i) ? U.cel('c' + i, '<small>▼</small>', 'dol') : ''}</div>`).join('');
    const hb = s.hist.filter(x => x.p !== ja);
    return { info: [`twój zapas <b>${g.zapas.length}</b>`, `talia ${g.talia.length}`, `odrzucone ${g.odrz.length}`],
      gracze: { [o]: { info: `talia ${go.talia.length}`, karty: `<div class="karty"><small>zapas ${go.zapas.length}</small> ${st('zo', gora(go.zapas), 'pusty')} <small>odrz. ${go.odrz.length}</small> ${st('ro', gora(go.odrz), 'brak')}</div>` } },
      srodek: `<div class="karty">${bazy}</div><div class="ot">${kol}</div><div class="opis">${hb.length ? 'bot: ' + hb.map(x => G.etykieta(s, x)).slice(-3).join('; ') : ''}</div>`,
      reka: `<div class="karty"><small>zapas</small> ${g.zapas.length ? kk(gora(g.zapas)) : '<small>pusty</small>'} <small>z talii</small> ${g.odk !== null ? kk(g.odk) : '—'} <small>odrzucone</small> ${g.odrz.length ? `<span class="karta pole">${karta(gora(g.odrz))}</span>` : '—'}</div>`,
      pytanie: s.koniec || s.tura !== ja ? '' : g.odk === null ? 'Ruszaj wierzchnie karty (kliknij kartę, potem miejsce) albo odkryj kartę z talii.' : 'Zagraj kartę z talii (albo inne), albo połóż ją na odrzucone: koniec tury.' };
  },
  wyjasnij: () => ['Wygrywa, kto pierwszy pozbędzie się zapasu, talii i odrzuconych. Ruszasz tylko wierzchnie karty: z zapasu, z kolumn, kartę odkrytą z talii.', 'Baza: od asa w górę w kolorze (dwie na kolor). Kolumna (każda z ośmiu): o jeden niżej, przeciwna barwa; pustą zajmuje dowolna karta.', '<b>Zawalanie</b>: na zapas albo odrzucone przeciwnika kartę tego samego koloru o jeden wyższą lub niższą.', 'Odkrywasz kartę z talii; jeśli jej nie zagrasz, idzie na odrzucone i tura się kończy.', `W jednej turze najwyżej ${LIMIT} przełożeń między kolumnami.`],
  karty: s => [...s.g.flatMap(g => [...g.zapas, ...g.talia, ...g.odrz, ...(g.odk === null ? [] : [g.odk])]), ...s.k.flat(), ...s.baza], talia: [...TAL[0], ...TAL[1]],
};
function oko(s, m) { if (m === 'odkryj') return 10; if (m === 'koniec') return s.g[s.tura].odk === null ? 0 : -5;
  const d = m.d; let v = d[0] === 'b' ? 100 : d === 'zo' || d === 'ro' ? 45 : 0; if (m.z === 'z') v += 60; else if (m.z === 't') v += 30; else if (d[0] === 'c') v += s.k[+m.z.slice(1)].length === 1 ? 6 : -8; return v; }
export default G;
