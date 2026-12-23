// Cuttle: pojedynek do 21; karta to punkty, działanie albo trwały efekt. Zasady: gry/wybrane/inne-cuttle.txt (wg pagat.com).
import { S, R, K, karta, talia, usun, ZNAK, ranga, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const nazwa = k => ranga(R(k)) + ZNAK[S(k)], CEL = [21, 14, 10, 7, 5];
const DZIAL = { 1: 'as: wszystkie punkty z gry', 2: 'dwójka: trwała z gry', 3: 'trójka: karta z odrzuconych', 4: 'czwórka: przeciwnik odrzuca 2', 5: 'piątka: dobierz 2', 6: 'szóstka: wszystkie trwałe z gry', 7: 'siódemka: zagraj wierzch talii', 9: 'dziewiątka: trwała wraca na rękę' };
const kontrola = t => t.j.length ? t.j.at(-1).p : t.wl, punkty = (s, p) => s.pkt.filter(t => kontrola(t) === p).reduce((a, t) => a + R(t.k), 0), cel = (s, p) => CEL[Math.min(4, s.trw[p].filter(k => R(k) === 13).length)];
const okulary = (s, p) => s.jawne || s.trw[p].some(k => R(k) === 8);
// cele działań na jedną kartę (2, 9, W): przy królowej przeciwnika tylko królowe
const chroni = (s, q) => s.trw[q].some(k => R(k) === 12);
function celeTrwale(s, p) { const q = 1 - p, o = []; for (const k of s.trw[q]) if (!chroni(s, q) || R(k) === 12) o.push(k); if (!chroni(s, q)) for (const t of s.pkt) for (const j of t.j) if (j.p === q) o.push(j.k); return o; }
function opcje(s, p, k) {
  const r = R(k), q = 1 - p, o = [];
  if (r <= 10) { o.push({ k, a: 'pkt' }); for (const t of s.pkt) if (kontrola(t) === q && (r > R(t.k) || r === R(t.k) && S(k) > S(t.k))) o.push({ k, a: 'zat', c: t.k }); }
  if (r === 1 && s.pkt.length) o.push({ k, a: 'A' }); if (r === 2) for (const c of celeTrwale(s, p)) o.push({ k, a: '2', c }); if (r === 3) for (const c of s.odrz) o.push({ k, a: '3', c });
  if (r === 4 && s.rece[q].length) o.push({ k, a: '4' }); if (r === 5 && s.talia.length) o.push({ k, a: '5' }); if (r === 6 && (s.trw[0].length || s.trw[1].length || s.pkt.some(t => t.j.length))) o.push({ k, a: '6' }); if (r === 7 && s.talia.length) o.push({ k, a: '7' });
  if (r === 9) for (const c of celeTrwale(s, p)) o.push({ k, a: '9', c });
  if (r === 8) o.push({ k, a: '8' }); if (r === 11 && !chroni(s, q)) for (const t of s.pkt) if (kontrola(t) === q) o.push({ k, a: 'J', c: t.k }); if (r === 12) o.push({ k, a: 'Q' }); if (r === 13) o.push({ k, a: 'K' });
  return o;
}
function zdejmijJ(s, c) { for (const t of s.pkt) { const i = t.j.findIndex(j => j.k === c); if (i >= 0) { t.j.splice(i, 1); return true; } } return false; }
function wynikDzialania(s, e) { // e: { p, k, a, c }
  const p = e.p, q = 1 - p;
  if (e.a === 'A') { for (const t of s.pkt) s.odrz.push(t.k, ...t.j.map(j => j.k)); s.pkt = []; }
  if (e.a === '2') { if (!zdejmijJ(s, e.c)) usun(s.trw[q], e.c); s.odrz.push(e.c); }
  if (e.a === '9') { const wl = zdejmijJ(s, e.c) ? q : (usun(s.trw[q], e.c), q); s.rece[wl].push(e.c); s.znane[wl].push(e.c); s.zamr[wl] = e.c; }
  if (e.a === '3') { usun(s.odrz, e.c); s.rece[p].push(e.c); s.znane[p].push(e.c); }
  if (e.a === '5') for (let i = 0; i < 2 && s.talia.length; i++) s.rece[p].push(s.talia.pop());
  if (e.a === '6') { for (const x of [0, 1]) { s.odrz.push(...s.trw[x]); s.trw[x] = []; } for (const t of s.pkt) { s.odrz.push(...t.j.map(j => j.k)); t.j = []; } }
  if (e.a === '4') { const n = Math.min(2, s.rece[q].length); if (n) { s.faza = 'odrzuc4'; s.ile4 = n; s.tura = q; return true; } }
  if (e.a === '7') { s.siodemka = s.talia.pop(); s.faza = 'siedem'; s.tura = p; return true; }
  return false;
}
const zReki_ = (s, p, k) => { usun(s.rece[p], k); const i = s.znane[p].indexOf(k); if (i >= 0) s.znane[p].splice(i, 1); };
function sprawdz(s) { for (const p of [s.tura, 1 - s.tura]) if (punkty(s, p) >= cel(s, p)) { s.koniec = true; s.wygral = p; return true; } return false; }
function koniecTury(s, p) { if (sprawdz(s)) return; s.zamr[p] = null; s.faza = 'tura'; s.tura = 1 - p; s.pauza++; }
function zagraj(s, p, r, zReki) {
  const q = 1 - p; if (zReki) zReki_(s, p, r.k); s.ost = { p, ...r };
  if (r.a === 'pkt') { s.pkt.push({ k: r.k, wl: p, j: [] }); return koniecTury(s, p); }
  if (r.a === 'zat') { const i = s.pkt.findIndex(t => t.k === r.c), t = s.pkt[i]; s.pkt.splice(i, 1); s.odrz.push(r.k, t.k, ...t.j.map(j => j.k)); return koniecTury(s, p); }
  if (r.a === '8' || r.a === 'Q' || r.a === 'K') { s.trw[p].push(r.k); return koniecTury(s, p); }
  if (r.a === 'J') { s.pkt.find(t => t.k === r.c).j.push({ k: r.k, p }); return koniecTury(s, p); }
  s.efekt = { p, k: r.k, a: r.a, c: r.c }; s.kontry = 0; s.faza = 'kontra'; s.tura = q;
}
const G = {
  id: 'cuttle', nazwa: 'Cuttle', krotko: 'Pojedynek do 21: karta to punkty, działanie albo trwały efekt (w stronę Race for the Galaxy)', plik: 'wybrane/inne-cuttle.txt',
  wersja: 'we dwoje z botem, ręce jawne (zakryte z okularami w opcji). Kontrę dwójką aplikacja proponuje zaraz po każdym działaniu (gdy nie masz dwójki, idzie dalej sama). Dziewiątka: trwała wraca na rękę i nie wolno jej zagrać w następnej turze. Bez wariantu w parach.',
  opcje: [{ id: 'start', nazwa: 'Talia', lista: [['pelna', 'pełna'], ['lagodny', 'łagodny start: bez W i 8']] }, { id: 'rece', nazwa: 'Ręce', lista: [['jawne', 'jawne od początku'], ['zakryte', 'zakryte (ósemka: okulary)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) { const t = tasuj(talia(1, 13).filter(k => m.o.start !== 'lagodny' || (R(k) !== 11 && R(k) !== 8)), l), d = (m.start + m.nr) & 1, z = 1 - d, rece = [[], []]; rece[d] = t.splice(0, 6); rece[z] = t.splice(0, 5);
    return { n: 2, jawne: m.o.rece !== 'zakryte', rece, talia: t, odrz: [], pkt: [], trw: [[], []], zamr: [null, null], znane: [[], []], faza: 'tura', efekt: null, kontry: 0, ile4: 0, siodemka: null, pasy: 0, ost: null, tura: z, wygral: null, pauza: 0, koniec: false }; },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p];
    if (s.faza === 'kontra') return [...h.filter(k => R(k) === 2).map(k => ({ kontra: k })), 'nie'];
    if (s.faza === 'odrzuc4') return h.slice();
    if (s.faza === 'siedem') { const o = opcje(s, p, s.siodemka); return o.length ? o : ['odrzuc7']; }
    const L = [s.talia.length ? 'dobierz' : 'pas']; for (const k of h) if (k !== s.zamr[p]) L.push(...opcje(s, p, k)); return L;
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p;
    if (s.faza === 'kontra') { if (r !== 'nie') { zReki_(s, p, r.kontra); s.odrz.push(r.kontra); s.kontry++; s.ost = { p, kontra: r.kontra }; s.tura = q; return; }
      const e = s.efekt; s.efekt = null; s.odrz.push(e.k); s.ostEfekt = { ...e, udane: s.kontry % 2 === 0 }; if (s.kontry % 2 === 0 && wynikDzialania(s, e)) return; return koniecTury(s, e.p); }
    if (s.faza === 'odrzuc4') { zReki_(s, p, r); s.odrz.push(r); if (--s.ile4 > 0 && s.rece[p].length) return; return koniecTury(s, q); }
    if (s.faza === 'siedem') { const k = s.siodemka; s.siodemka = null; s.faza = 'tura'; if (r === 'odrzuc7') { s.odrz.push(k); return koniecTury(s, p); } return zagraj(s, p, r, false); }
    if (r === 'dobierz') { s.rece[p].push(s.talia.pop()); s.pasy = 0; s.ost = { p, a: 'dobierz' }; return koniecTury(s, p); }
    if (r === 'pas') { s.pasy++; s.ost = { p, a: 'pas' }; if (s.pasy >= 3) { s.koniec = true; s.wygral = -1; return; } return koniecTury(s, p); }
    s.pasy = 0; zagraj(s, p, r, true);
  },
  sam: s => s.faza === 'kontra' && !s.rece[s.tura].some(k => R(k) === 2),
  wynik(s) { const w = s.wygral; return { punkty: w < 0 ? [0, 0] : [w ? -1 : 1, w ? 1 : -1], opis: `<strong>${w < 0 ? 'Remis: trzy pasy' : w ? 'Wygrywa bot' : 'Wygrywasz'}</strong><br>punkty ${punkty(s, 0)}/${cel(s, 0)} : ${punkty(s, 1)}/${cel(s, 1)}` }; },
  koniecMeczu: m => { if (!m.nr) return null; const p = m.punkty[0]; return { wygrana: p > 0 ? true : p < 0 ? false : null, tekst: p > 0 ? 'Wygrana' : p < 0 ? 'Przegrana' : 'Remis' }; },
  losuj(s, kto, l) { const d = kopia(s), q = 1 - kto; if (okulary(s, kto)) { tasuj(d.talia, l); return d; } const zn = s.rece[q].filter(k => s.znane[q].includes(k)), pula = tasuj([...s.rece[q].filter(k => !zn.includes(k)), ...s.talia], l); d.rece[q] = [...zn, ...pula.splice(0, s.rece[q].length - zn.length)]; d.talia = pula; return d; },
  ocena(s) { if (s.koniec) return G.wynik(s).punkty; const v = Math.tanh((punkty(s, 0) / cel(s, 0) - punkty(s, 1) / cel(s, 1)) * 2.5 + (s.rece[0].length - s.rece[1].length) * .05) * .9; return [v, -v]; }, horyzont: 40,
  szybki(s, L, l) {
    if (s.faza === 'kontra') return L.length > 1 && l() < .6 ? L[0] : 'nie'; if (s.faza === 'odrzuc4') return L.reduce((a, b) => R(b) < R(a) ? b : a);
    const p = s.tura, o = L.filter(x => typeof x === 'object'); if (!o.length || l() < .1) return L[Math.floor(l() * L.length)];
    const brak = cel(s, p) - punkty(s, p), v = r => r.a === 'pkt' ? R(r.k) * (R(r.k) >= brak ? 5 : 1) : r.a === 'zat' ? R(r.c) * 1.2 - R(r.k) * .3 : r.a === 'K' ? 7 : r.a === 'J' ? R(r.c) * 1.3 : r.a === 'Q' ? 3 : r.a === 'A' ? s.pkt.reduce((a, t) => a + (kontrola(t) === p ? -R(t.k) : R(t.k)), 0) : r.a === '5' ? 4 : r.a === '7' ? 3 : r.a === '2' || r.a === '9' ? 5 : 2;
    return o.reduce((a, b) => v(b) + l() > v(a) + l() ? b : a);
  },
  tokeny: (s, r) => typeof r === 'number' ? ['k' + r] : r.kontra ? ['k' + r.kontra] : typeof r === 'object' ? [...(s.faza === 'siedem' ? [] : ['k' + r.k]), 'a' + r.a, ...(r.c !== undefined ? ['c' + r.c] : [])] : null,
  etap: s => s.faza, bezDziennika: true, jednostka: 'punkty', testM: 40, bezPunktow: true,
  opis: (s, r) => typeof r === 'number' ? `odrzucona ${karta(r)}` : r.kontra ? `kontra ${karta(r.kontra)}` : r === 'dobierz' ? 'dobrana karta' : r === 'pas' ? 'pas' : r === 'nie' ? '' : r === 'odrzuc7' ? `odrzucona ${karta(s.siodemka)}` : opisR(r), jawny: () => true,
  zdarzenia: (s, r) => r === 'nie' && s.ostEfekt ? [`${karta(s.ostEfekt.k)} ${s.ostEfekt.udane ? 'działa' : 'skontrowana'}${s.siodemka !== null ? `, z talii ${karta(s.siodemka)}` : ''}`] : [],
  etykieta(s, r) { if (typeof r === 'number') return `Odrzuć ${nazwa(r)}`; if (r.kontra) return `Kontra ${nazwa(r.kontra)}`; return { dobierz: 'Dobierz', pas: 'Pas', nie: 'Bez kontry', odrzuc7: 'Odrzuć (nie da się zagrać)' }[r] || opisR(r); },
  potwierdz: (s, r) => opisR(r),
  wyjasnij: s => ['W turze jedno: dobierz, zagraj kartę punktową (A-10 za swoją wartość), działanie albo trwałą. Wygrywa, kto ma tyle punktów, ile cel (21; z królami mniej: 14, 10, 7, 5).', 'Zatopienie: twoja punktowa bije wyższą (albo tą samą rangą w starszym kolorze ♣ < ♦ < ♥ < ♠) punktową przeciwnika; obie odpadają.', 'Działania (karta odpada): A wszystkie punkty z gry; 2 trwała przeciwnika z gry, albo kontra działania; 3 karta z odrzuconych na rękę; 4 przeciwnik odrzuca 2; 5 dobierz 2; 6 wszystkie trwałe z gry; 7 zagraj wierzch talii; 9 trwała przeciwnika wraca na rękę.', 'Trwałe: 8 okulary (widzisz rękę przeciwnika); W przejmuje punktową przeciwnika; D chroni twoje karty przed 2, 9 i W; K obniża twój cel.', 'Klikanie: karta, potem rodzaj zagrania (przycisk pod ręką), potem cel na stole.'],
  widok(s, ja, U) {
    const q = 1 - ja, ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, moja = s.tura === ja && !s.koniec, L = moja ? G.ruchy(s) : [];
    const ptk = p => s.pkt.filter(t => kontrola(t) === p).map(t => U.cel('c' + t.k, `${nazwa(t.k)}${t.j.length ? `<small>${t.j.map(j => ranga(R(j.k)) + ZNAK[S(j.k)]).join(' ')}</small>` : ''}`, `karta k${S(t.k)}`)).join('');
    const trw = p => [...s.trw[p].map(k => U.cel('c' + k, nazwa(k) + U.moc(k), `karta k${S(k)}`)), ...s.pkt.flatMap(t => t.j.filter(j => j.p === p).map(j => U.cel('c' + j.k, `${nazwa(j.k)}<small>na ${nazwa(t.k)}</small>`, `karta k${S(j.k)}`)))].join('');
    const strona = p => `<div class="opis">${p === ja ? 'twoje' : 'bota'} punkty <b>${punkty(s, p)}</b> / ${cel(s, p)}</div><div class="karty">${ptk(p) || '·'}</div><div class="karty">${trw(p)}</div>`;
    const g = { [q]: { info: `ręka ${s.rece[q].length}${okulary(s, ja) || s.koniec ? `: ${s.rece[q].map(ka).join(' ')}` : ''}` }, [ja]: { info: s.jawne ? 'ręce jawne' : okulary(s, q) ? 'bot widzi twoją rękę (okulary)' : '' } };
    const akcje = moja && s.faza !== 'kontra' && s.faza !== 'odrzuc4' ? [...new Set(L.filter(x => typeof x === 'object' && x.a).map(x => x.a))].map(a => U.cel('a' + a, { pkt: 'Punkty', zat: 'Zatop', A: 'A: usuń wszystkie punktowe', 2: '2: usuń trwałą', 3: '3: weź z odrzuconych', 4: '4: bot odrzuca 2', 5: '5: dobierz 2', 6: '6: usuń wszystkie trwałe', 7: '7: zagraj wierzch talii', 9: '9: trwała wraca na rękę', 8: '8: okulary', J: 'W: przejmij punktową', Q: 'D: ochrona', K: 'K: niższy cel' }[a])).join('') : '';
    const odrz = moja && L.some(x => x.a === '3') ? `<div class="opis">odrzucone:</div><div class="karty">${s.odrz.map(k => U.cel('c' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>` : s.odrz.length ? `<div class="opis">odrzucone ${s.odrz.length}, wierzch ${ka(s.odrz.at(-1))}</div>` : '';
    const sr = `${strona(q)}<hr>${s.siodemka !== null ? `<div class="wynik">z talii: <b>${ka(s.siodemka)}</b> ${U.moc(s.siodemka)}</div>` : ''}<hr>${strona(ja)}${odrz}`;
    const reka = s.koniec ? '' : `${akcje ? `<div class="rzad">${akcje}</div>` : ''}<div class="karty">${s.rece[ja].slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)).map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}${k === s.zamr[ja] ? ' nie' : ''}`)).join('')}</div>`;
    const pyt = !moja ? '' : s.faza === 'kontra' ? 'Kontrujesz dwójką?' : s.faza === 'odrzuc4' ? `Odrzuć ${s.ile4 === 2 ? 'dwie karty' : 'jeszcze jedną kartę'}.` : s.faza === 'siedem' ? 'Zagraj kartę z talii (rodzaj zagrania, potem cel).' : 'Karta, rodzaj zagrania, cel; albo dobierz.';
    return { info: [`talia ${s.talia.length}`], gracze: g, srodek: sr, reka, pytanie: pyt };
  },
};
function opisR(r) { const n = { pkt: 'punkty', zat: 'zatapia', 8: 'okulary', J: 'przejmuje', Q: 'królowa', K: 'król' }[r.a] || DZIAL[r.a] || DZIAL[R(r.k)]; return `${nazwa(r.k)}: ${n}${r.c !== undefined ? ` ${nazwa(r.c)}` : ''}`; }
export default G;
