// Spades: piki zawsze atu, pary zapowiadają lewy, kara za wpadkę i za worki. Zasady: gry/wybrane/tt-spades.txt.
import { S, R, talia, karta, usun, ile, ile_, lew as lewT } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { nowaGraLewowa, poloz, doKoloru, rozdziel, szybkaKarta, srodekLewy } from '../wspolne/lewy.js';

const PIK = 3, druz = (s, p) => s.n === 4 ? p % 2 : p, D = n => n === 4 ? 2 : n;
/** Wycena ręki w lewach (z zasad: A i K po lewie, dama w trójce pół, piki od czwartego). */
export function wycena(h) {
  const dl = c => ile(h, k => S(k) === c); let v = 0;
  for (const k of h) { const c = S(k), r = R(k), d = dl(c); if (r === 14) v += 1; else if (r === 13 && (c === PIK ? d >= 2 : d >= 2 && d <= 5)) v += .9; else if (r === 12 && d === 3) v += .5; }
  v += Math.max(0, dl(PIK) - 3); if (dl(PIK) >= 3) for (const c of [0, 1, 2]) if (dl(c) <= 1) v += .5; return v;
}
const nullowa = h => !h.some(k => R(k) >= 13) && ile(h, k => S(k) === PIK) <= 3 && !h.some(k => S(k) === PIK && R(k) > 9) && wycena(h) < .6;
const zapowiedz = (s, p) => { const h = s.rece[p]; if (nullowa(h)) return 'null'; return 'z' + Math.max(1, Math.min(13, Math.round(wycena(h) * (s.n === 3 ? 1.1 : .95)))); };
/** Kontrakt i lewy drużyny d: { k: suma zapowiedzi, l: lewy liczone do kontraktu, n: lewy graczy z nullem, nulle: [p] }. */
export function stan(s, d) {
  let k = 0, l = 0, n = 0; const nulle = [];
  for (let p = 0; p < s.n; p++) if (druz(s, p) === d) { if (s.zap[p] === 'null') { nulle.push(p); n += s.lewy[p]; } else { k += s.zap[p] || 0; l += s.lewy[p]; } }
  return { k, l, n, nulle };
}
/** Punkty drużyny za rozdanie: { pkt, worki (nowy stan), opis }. */
export function rozlicz(s, d, prosta, worki) {
  const { k, l, n, nulle } = stan(s, d), ok = l >= k, nad = (ok ? l - k : 0) + n; let pkt = k ? (prosta ? (ok ? k : -k) : (ok ? 10 * k : -10 * k)) : 0; pkt += prosta ? -nad : nad;
  for (const p of nulle) pkt += (s.lewy[p] ? -1 : 1) * (prosta ? 10 : 100);
  let w = worki + (prosta ? 0 : nad); if (w >= 10) { pkt -= 100; w -= 10; }
  return { pkt, worki: w, opis: `${k ? `${l} z ${k}` : ''}${nulle.length ? ` null ${nulle.map(p => s.lewy[p] ? '✗' : '✓').join('')}` : ''}${nad ? `, nadróbki ${nad}` : ''}` };
}
function legalne(s) {
  let L = doKoloru({}, s); if (s.lewa.length) return L; const h = s.rece[s.tura];
  if (s.pierwsza !== null && h.includes(s.pierwsza)) return [s.pierwsza];
  if (!s.zlamane) { const nie = L.filter(k => S(k) !== PIK); if (nie.length) return nie; } return L;
}
const chce = (s, p) => { if (s.zap[p] === 'null') return false; const { k, l } = stan(s, druz(s, p)); return l < k; };
const G = {
  id: 'spades', nazwa: 'Spades', krotko: 'Piki zawsze atu: w parach zapowiadacie lewy, wpadka boli, nadróbki się zbierają', plik: 'wybrane/tt-spades.txt',
  wersja: '4 os w parach (z botem-partnerem), 3 os każdy sobie, 2 os z dociąganiem. Gry przeciw automie (kartami) zastępują boty.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['4', '4, w parach'], ['3', '3'], ['2', '2, z dociąganiem']] }, { id: 'cel', nazwa: 'Punktacja', lista: [['500', 'do 500'], ['300', 'krótko, do 300'], ['40', 'prosta, do 40']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob), worki: Array(D(+o.osob)).fill(0) }), nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Partner', 'Prawy'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Bot'],
  rozdaj(m, l) {
    const n = m.n, t = tasuj(talia(), l), rozd = (m.start + m.nr) % n; let rece, stos = [], zbite = [], pierwsza = null;
    if (n === 2) { rece = [[], []]; stos = t; } else { const ile_k = n === 4 ? 13 : 17; rece = Array.from({ length: n }, () => t.splice(0, ile_k)); zbite = t; }
    if (n === 3) pierwsza = Math.min(...rece.flat().filter(k => S(k) === 0));
    const s = nowaGraLewowa(rece, PIK, (rozd + 1) % n);
    return Object.assign(s, { n, rozd, stos, zbite, pierwsza, widzial: [[], []], zap: Array(n).fill(null), zlamane: false, cel: +m.o.cel, worki: m.worki.slice(), faza: n === 2 ? 'ciag' : 'zapowiedz' });
  },
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'ciag') return ['bierz', 'nie']; if (s.faza === 'zapowiedz') return ['null', ...Array.from({ length: s.rece[0].length }, (_, i) => 'z' + (i + 1)).slice(0, 13)]; return legalne(s); },
  automat: s => !s.koniec && s.tura && s.faza === 'zapowiedz' ? zapowiedz(s, s.tura) : null,
  graj(s, x) {
    const p = s.tura;
    if (s.faza === 'ciag') { const k = s.stos.shift(); s.widzial[p].push(k); if (x === 'bierz') { s.rece[p].push(k); const o = s.stos.shift(); s.widzial[p].push(o); s.zbite.push(o); } else { s.zbite.push(k); s.rece[p].push(s.stos.shift()); } s.tura = 1 - p; s.pauza++; if (!s.stos.length) { s.faza = 'zapowiedz'; s.tura = (s.rozd + 1) % 2; } return; }
    if (s.faza === 'zapowiedz') { s.zap[p] = x === 'null' ? 'null' : +x.slice(1); s.tura = (p + 1) % s.n; if (s.zap.every(z => z !== null)) { s.faza = 'gra'; s.tura = (s.rozd + 1) % s.n; if (s.pierwsza !== null) { const trefle = s.rece.flat().filter(k => S(k) === 0); s.pierwsza = Math.min(...trefle); s.tura = s.rece.findIndex(r => r.includes(s.pierwsza)); } } return; }
    if (S(x) === PIK) s.zlamane = true; s.pierwsza = null;
    if (poloz(G, s, x) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  wynik(s) {
    const prosta = s.cel === 40, W = Array.from({ length: D(s.n) }, (_, d) => rozlicz(s, d, prosta, s.worki[d])), punkty = Array.from({ length: s.n }, (_, p) => W[druz(s, p)].pkt), N = G.nazwy(s);
    return { punkty, worki: W.map(x => x.worki), opis: W.map((x, d) => `${s.n === 4 ? (d ? 'Oni' : 'Wy') : N[d]}: <strong>${x.pkt > 0 ? '+' : ''}${x.pkt}</strong> (${x.opis})`).join('<br>') };
  },
  zamknij(m, s, w) { m.worki = w.worki; },
  koniecMeczu(m) {
    const p = m.punkty.slice(0, D(m.n)), naj = Math.max(...p); if (naj < +m.o.cel || p.filter(x => x === naj).length > 1) return null; const ja = p[0] === naj;
    return { wygrana: ja, tekst: `${ja ? 'Wygrana' : 'Przegrana'} ${p.join(' : ')}` };
  },
  punktyNazwa: (m, i) => m.n === 4 ? (i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`) : `${m.n === 2 ? ['Ty', 'Bot'][i] : ['Ty', 'Lewy', 'Prawy'][i]} <b>${m.punkty[i]}</b>`,
  losuj(s, kto, l) {
    const d = kopia(s), widac = new Set([...s.rece[kto], ...s.zeszlo, ...(s.n === 2 ? s.widzial[kto] : [])]), pula = talia().filter(k => !widac.has(k));
    const wierzch = s.faza === 'ciag' && s.tura === kto ? s.stos[0] : null; if (wierzch !== null) pula.splice(pula.indexOf(wierzch), 1);
    const M = []; d.rece.forEach((r, p) => { if (p !== kto) { const br = s.braki[p]; M.push({ ile: r.length, moze: br.some(x => x) ? k => !br[S(k)] : null, daj: t => { d.rece[p] = t; } }); } });
    const zbite = s.n === 2 ? s.zbite.filter(k => !s.widzial[kto].includes(k)).length : 0, stale = s.n === 2 ? s.zbite.filter(k => s.widzial[kto].includes(k)) : [];
    if (s.n === 2) M.push({ ile: d.stos.length - (wierzch === null ? 0 : 1), daj: t => { d.stos = wierzch === null ? t : [wierzch, ...t]; } }, { ile: zbite, daj: t => { d.zbite = [...stale, ...t]; } });
    else M.push({ ile: d.zbite.length, daj: t => { d.zbite = t; } });
    rozdziel(pula, M, l); return d;
  },
  ocena(s) {
    const prosta = s.cel === 40, v = Array.from({ length: D(s.n) }, (_, d) => rozlicz(s, d, prosta, s.worki[d])).map(x => x.pkt / (prosta ? 1 : 10));
    return Array.from({ length: s.n }, (_, p) => v[druz(s, p)] - v.reduce((a, b, d) => a + (d === druz(s, p) ? 0 : b), 0) / (v.length - 1));
  },
  szybki(s, L, l) {
    if (s.faza === 'ciag') { const k = s.stos[0]; return R(k) >= 12 || (S(k) === PIK && R(k) >= 6) || l() < .15 ? 'bierz' : 'nie'; }
    if (s.faza === 'zapowiedz') return zapowiedz(s, s.tura);
    return szybkaKarta(G, s, L, l, { chce: chce(s, s.tura), razem: (a, b) => druz(s, a) === druz(s, b) });
  },
  bezDziennika: true, etap: s => s.faza, jednostka: 'punkty (dziesiątki)', testM: 16,
  etykieta: (s, x) => x === 'bierz' ? 'Biorę' : x === 'nie' ? 'Nie biorę' : x === 'null' ? 'Null' : x.slice(1),
  widok(s, ja, U) {
    const gr = {}, lic = s.faza !== 'gra', zap = p => s.zap[p] === null ? '' : s.zap[p] === 'null' ? 'null' : `zapowiada ${s.zap[p]}`;
    for (let p = 0; p < s.n; p++) if (p !== ja) gr[p] = { rola: s.n === 4 && p % 2 === ja % 2 ? 'twoja para' : '', info: s.faza === 'ciag' ? ile_(s.rece[p].length, 'karta', 'karty', 'kart') : lic ? zap(p) || '…' : `${lewT(s.lewy[p])} / ${s.zap[p] === 'null' ? 'null' : s.zap[p]}` };
    const druzyny = Array.from({ length: D(s.n) }, (_, d) => { const t = stan(s, d); return `${s.n === 4 ? (d === ja % 2 ? 'wy' : 'oni') : G.nazwy(s)[d]} <b>${t.l}${t.n ? '+' + t.n : ''}</b>/${t.k}`; });
    const srodek = s.faza === 'ciag' ? (s.tura === ja && U.gram ? `<div class="wynik">Wierzch: <span class="duza">${karta(s.stos[0])}</span></div>` : '<div class="opis">Bot dociąga.</div>') + `<div class="opis">w talii ${s.stos.length}</div>` : s.faza === 'zapowiedz' ? `<div class="wynik">Zapowiedzi, po kolei od lewej rozdającego.</div>` : srodekLewy(s, U, s.n, ja);
    return { info: lic ? [s.faza === 'ciag' ? 'dociąganie' : 'zapowiedzi', 'atu ♠'] : [...druzyny, s.zlamane ? 'piki otwarte' : 'atu ♠'], gracze: gr, srodek,
      reka: (s.faza === 'ciag' || lic ? '' : `<div class="opis">${lewT(s.lewy[ja])} / ${s.zap[ja]}</div>`) + U.reka(s.rece[ja]),
      pytanie: !U.gram ? '' : s.faza === 'ciag' ? 'Bierzesz tę kartę? Jeśli nie, musisz wziąć następną.' : s.faza === 'zapowiedz' ? 'Ile lew weźmiesz? Null: ani jednej.' : s.pierwsza !== null && !s.lewa.length ? 'Pierwsze wyjście: najniższy trefl.' : 'Twój ruch.' };
  },
  wyjasnij: () => ['Piki są zawsze atu. Do koloru trzeba dołożyć, bić nie trzeba. Pikiem nie wychodzi się, póki ktoś go nie zrzucił.', 'Kontrakt pary to suma zapowiedzi: wykonany 10 za lewę i 1 za nadróbkę, niewykonany −10 za lewę. Każde 10 nadróbek (worki): −100.', 'Null: obiecujesz zero lew, +100 albo −100. Lewy gracza z nullem nie liczą się do kontraktu partnera.', 'Prosta punktacja: tyle, ile zapowiedziane; nadróbka −1; wpadka minus zapowiedź; null 10.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.zbite, ...s.stos], talia: talia(),
};
export default G;
