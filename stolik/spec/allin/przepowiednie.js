// Przepowiednie (All In: Predictions, koop lewowa 3 os albo 2 os + automa): zapowiedź ile lew z 9 składasz z trzech odłożonych kart; wspólnie liczycie trafienia w 9 wieczorach.
// Zasady: gry/spec-coop-klimat/coop-klimat-allin-przepowiednie.txt; wzór: gry/ninety.js; silnik i bot: sim/przepowiednie.js (step, det, score, mc, nnBid), automa: sim/solo.js (autoF).
// Moneta: lewa wzięta kartą z M przez gracza (nie automę) daje wspólny żeton; dwa żetony ratują pudło o jedną lewę (pytanie do gracza 0 po wieczorze).
import { S, R, K, BA, talia, kolor, karta, karty, usun, ile_, lew as lewT, maxPo } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, srodekLewy, dowiedz } from '../../wspolne/lewy.js'; import { symbole, ikony } from '../talie.js'; import { rekaSym } from './pomoc.js';
const T36 = talia(6), WART = [3, 0, 2, 1], ATU = [1, 3, 2, 0], IMION = { 3: ['Ty', 'Lewy', 'Prawy'], 2: ['Ty', 'Bot', 'Automa'] }, PROG = { normalny: [16, 11], latwy: [14, 9], trudny: [18, 13] }, NAZ_POZ = { normalny: 'normalnie', latwy: 'łatwo', trudny: 'trudno' };
const zap = t => t.reduce((a, k) => a + WART[S(k)], 0), maM = k => symbole(k).includes('M'), imie = (s, p) => s.imiona[p], pokazM = y => y.includes('M') ? 'M' : '';
const trojki = h => { const w = []; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) for (let k = j + 1; k < h.length; k++) w.push([h[i], h[j], h[k]].sort((a, b) => a - b)); return w; };
const kolumny = (h, n) => { const c = Array.from({ length: n }, () => []); h.forEach((x, i) => c[i % n].push(x)); return c.filter(x => x.length); };
// odłożenie trzech kart (nnBid z symulatora): zapowiedź ma się zgadzać z tym, ile lew obiecują pozostałe karty; atu wzmacnia wysokie
function odloz(h, atu) {
  const v = c => { const r = R(c); return S(c) === atu ? (r >= 12 ? .95 : r >= 9 ? .6 : .4) : r === 14 ? .8 : r === 13 ? .5 : r === 12 ? .25 : r === 11 ? .1 : 0; }; let best = null, bs = -1e9;
  for (const t of trojki(h)) { const b = zap(t); let e = 0, pewne = 0; for (const c of h) if (!t.includes(c)) { e += v(c); pewne += Math.abs(v(c) - .5); } const sc = -Math.abs(e - b) * 2 + pewne; if (sc > bs) { bs = sc; best = t; } } return best;
}
// automa (sim/solo.js autoF): chce lewy, póki nie ma tylu, ile zapowiedziała; wychodzi najwyższym atu (bez atu najwyższą), dokłada najniższą, która bije; nie chce: najniższą nie-atu, dokłada najwyższą, która nie bije. Podmianka: zagląda pod wybraną kartę.
function karciaAutoma(s) {
  const cols = s.kol, atu = s.atu, tops = cols.map(c => c[0]), cnt = [0, 0, 0, 0, 0]; for (const x of tops) cnt[S(x)]++;
  const chce = s.lewy[s.auto] < s.zap[s.auto], tc = c => R(c) + (S(c) === atu ? 20 : 0), bije = (a, b) => S(a) === S(b) ? R(a) > R(b) : S(a) === atu; let val, led = -1;
  if (!s.lewa.length) val = !chce ? c => -tc(c) : c => (S(c) === atu ? 1000 : 0) + R(c) * 10;
  else { led = S(s.lewa[0].k); let w = s.lewa[0]; for (const t of s.lewa) if (t !== w && bije(t.k, w.k)) w = t; const sh = c => -cnt[S(c)] * .1; val = chce ? c => bije(c, w.k) ? 1000 - tc(c) : -tc(c) + sh(c) : c => bije(c, w.k) ? -1000 + tc(c) : tc(c); }
  let L = led >= 0 ? tops.filter(c => S(c) === led) : tops; const idzie = L.length > 0 && led >= 0; if (!L.length) L = tops;
  let b = L[0]; for (const x of L) if (val(x) > val(b)) b = x; const col = cols.find(c => c[0] === b);
  if (col.length > 1) { const p = col[1]; if ((!idzie || S(p) === led) && val(p) > val(b)) return p; } return b;
}
// gracz „rozsądny” z sim/engine.js (heur) do dogrywania; chce lewy, póki ma mniej, niż zapowiedział
const niska = (t, atu) => minK(t, c => R(c) + (S(c) === atu ? 20 : 0)), wysoka = (t, atu) => maxPo(t, c => R(c) + (S(c) === atu ? 20 : 0)), minK = (t, f) => maxPo(t, x => -f(x));
function odrzuc(Lg, h, atu, led) { if (S(Lg[0]) === led) return niska(Lg, atu); const cnt = [0, 0, 0, 0, 0]; for (const c of h) cnt[S(c)]++; return minK(Lg, c => R(c) + (S(c) === atu ? 30 : 0) + cnt[S(c)] * .3 + (R(c) === 13 && cnt[S(c)] > 1 ? 3 : 0)); }
function rozsadny(s, p) {
  const h = s.rece[p], atu = s.atu, chce = s.lewy[p] < s.zap[p], tr = s.lewa, bije = (a, b) => S(a) === S(b) ? R(a) > R(b) : S(a) === atu;
  if (!tr.length) { if (!chce) return niska(h, atu); const cnt = [0, 0, 0, 0, 0]; for (const c of h) cnt[S(c)]++; const as = h.find(c => R(c) === 14 && S(c) !== atu); if (as !== undefined) return as; let b = null, bv = -1; for (const c of h) { if (S(c) === atu) continue; const v = cnt[S(c)] * 3 + (R(c) === 13 ? 1 : 0) - R(c) * .1; if (v > bv) { bv = v; b = c; } } return b ?? wysoka(h, atu); }
  const led = S(tr[0].k), Lg = doKoloru(G, s, h); if (Lg.length === 1) return Lg[0]; let w = tr[0]; for (const t of tr) if (t !== w && bije(t.k, w.k)) w = t; const ost = tr.length === s.rece.length - 1, W = Lg.filter(c => bije(c, w.k));
  if (chce) { if (W.length) return ost ? niska(W, atu) : W.some(c => S(c) === led) ? wysoka(W, atu) : niska(W, atu); return odrzuc(Lg, h, atu, led); }
  const Lo = Lg.filter(c => !bije(c, w.k)); if (Lo.length) return wysoka(Lo, atu); return ost ? wysoka(Lg, atu) : niska(Lg, atu);
}
const polityka = (s, p) => s.auto === p ? karciaAutoma(s) : rozsadny(s, p);
// koniec wieczoru: trafienia, które się liczą do atu (także automy), i do wyniku (bez automy); ratunki żetonami
function koniecWieczoru(s) { const gr = [0, 1, 2].filter(p => p !== s.auto); s.raw = [0, 1, 2].filter(p => s.lewy[p] === s.zap[p]).length; s.hity = gr.filter(p => s.lewy[p] === s.zap[p]).length; s.bliskie = gr.filter(p => Math.abs(s.lewy[p] - s.zap[p]) === 1); s.ratowani = []; nastRatunek(s); }
function nastRatunek(s) { const m = s.bliskie.filter(p => !s.ratowani.includes(p)); if (s.tok >= 2 && m.length) { if (s.sim) { s.tok -= 2; s.ratowani.push(m[0]); s.hity++; return nastRatunek(s); } s.faza = 'ratunek'; s.tura = 0; return; } s.koniec = true; s.faza = 'koniec'; }
const G = {
  id: 'przepowiednie', nazwa: 'Przepowiednie', krotko: 'Koop: trzy wróżki, zapowiedź lew z odłożonych kart, dziewięć wieczorów, monety ratują pudło (w stronę Ninety-Nine)', plik: 'spec-coop-klimat/coop-klimat-allin-przepowiednie.txt', talia: 'allin',
  wersja: 'Atu na następny wieczór zależy od przepowiedni spełnionych przed ratunkiem monetami (tak w symulatorze), a trafienia automy liczą się do atu. Ratunek żetonami: po wieczorze pyta gracz 0 (wspólna decyzja). Moneta tylko, gdy lewę bierze karta z M (nie karta automy). Wychodzi po kolei kolejna osoba (pierwszy wieczór losowa). Zapowiedzi widać po odłożeniu, odłożone karty zostają zakryte do końca wieczoru. Automa: bot gra za nią według reguł z zasad (podmianka: zagląda pod wybraną kartę). Rozmowa o kartach to umowa przy stole.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['3', '3 osoby (ty i dwa boty)'], ['2', '2 osoby + automa (ty, bot i automa)']] }, { id: 'poziom', nazwa: 'Poziom (próg wygranej)', lista: [['normalny', 'normalnie: 16 trafień (2 os: 11)'], ['latwy', 'łatwo: 14 (2 os: 9)'], ['trudny', 'trudno: 18 (2 os: 13)']] }],
  mecz: (o, l) => ({ n: 3, n2: o.osob === '2', prog: PROG[o.poziom][o.osob === '2' ? 1 : 0], start: Math.floor(l() * 3), tok: 0, raw: null, lista: [] }), nazwy: m => IMION[m.n2 ? 2 : 3], steruje: (s, p) => s.faza === 'ratunek' ? 0 : p,
  rozdaj(m, los) {
    const t = tasuj(T36.slice(), los), H = [0, 1, 2].map(p => t.slice(p * 12, p * 12 + 12)), p1 = (m.start + m.nr) % 3, a = m.n2 ? 2 : -1, rece = H.map(h => h.slice());
    const s = Object.assign(nowaGraLewowa(rece, m.raw === null ? BA : ATU[m.raw], 0), { faza: 'odloz', odl: [[], [], []], zap: [null, null, null], auto: a, kol: null, tok: m.tok, pierwszy: p1, rozdane: H.map(h => h.slice()), imiona: IMION[m.n2 ? 2 : 3], hity: 0, raw: 0, bliskie: [], ratowani: [], zd: [], wie: [[], [], []], poprz: m.raw, prog: m.prog, trafione: m.punkty ? m.punkty[0] : 0 });
    if (a >= 0) { s.rece[a] = H[a].slice(0, 9); s.odl[a] = H[a].slice(9); s.zap[a] = 3; s.kol = kolumny(s.rece[a], 3); jawneAutomy(s); s.tura = 0; }
    return s;
  },
  ruchy(s) {
    if (s.koniec) return []; if (s.faza === 'ratunek') return [...s.bliskie.filter(p => !s.ratowani.includes(p)).map(p => ({ a: 'rat', p })), 'nikogo']; if (s.faza === 'odloz') return trojki(s.rece[s.tura]).map(k => ({ a: 'odl', k }));
    if (s.tura === s.auto) { const t = s.kol.map(c => c[0]), idzie = s.lewa.length ? t.filter(c => S(c) === S(s.lewa[0].k)) : []; return idzie.length ? idzie : t; } return doKoloru(G, s);
  },
  graj(s, r) {
    s.zd = []; const p = s.tura;
    if (s.faza === 'ratunek') { if (r === 'nikogo') { s.koniec = true; s.faza = 'koniec'; s.zd.push('Bez ratunku żetonami'); } else { s.tok -= 2; s.ratowani.push(r.p); s.hity++; s.zd.push(`Dwa żetony: przepowiednia ${imie(s, r.p) === 'Ty' ? 'twoja' : `gracza ${imie(s, r.p)}`} chybiona o jedną lewę liczy się jak trafiona (żetonów ${s.tok})`); nastRatunek(s); } return; }
    if (s.faza === 'odloz') { for (const k of r.k) { usun(s.rece[p], k); s.odl[p].push(k); } s.zap[p] = zap(r.k); if (p === 0) s.zd.push(`Odkładasz trzy karty: zapowiedź ${s.zap[0]}`);
      const q = [1, 2, 3].map(d => (p + d) % 3).find(x => s.odl[x].length < 3); if (q === undefined) { s.faza = 'gra'; s.tura = s.pierwszy; s.zd.push(`Zapowiedzi: ${[0, 1, 2].map(x => `${imie(s, x)} ${s.zap[x]}`).join(', ')}${s.tok ? `; żetonów ${s.tok}` : ''}`); } else s.tura = q; return; }
    const w = poloz(G, s, r); if (s.auto >= 0) { s.braki[s.auto] = [0, 0, 0, 0, 0]; if (p === s.auto) { const c = s.kol.findIndex(x => x.includes(r)); if (c >= 0) { s.kol[c].splice(s.kol[c].indexOf(r), 1); if (!s.kol[c].length) s.kol.splice(c, 1); } } jawneAutomy(s); }
    if (w < 0) return; const wk = s.ost.lewa.find(x => x.p === w).k; if (w !== s.auto && maM(wk)) { s.tok++; s.zd.push(`Lewę bierze karta z monetą: wspólny żeton (${s.tok})`); }
    if (!s.rece[w].length) koniecWieczoru(s);
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) {
    const n = s.zap.map((z, p) => `${imie(s, p)}: ${s.lewy[p]} z ${z}${p === s.auto ? ' (automa)' : s.lewy[p] === z ? ' ✓' : s.ratowani.includes(p) ? ' ✓ (żetony)' : ''}`);
    return { punkty: [s.hity, 0, 0], opis: `<strong>${s.hity === 0 ? 'Żadnej trafionej przepowiedni' : `Trafione: ${s.hity}`}</strong><br>${n.join(', ')}<br>przepowiedni spełnionych (do atu): ${s.raw}; żetonów ${s.tok}` };
  },
  zamknij(m, s) { m.tok = s.tok; m.raw = s.raw; m.lista.push(s.hity); },
  koniecMeczu(m) { if (m.nr < 9) return null; const w = m.punkty[0]; return { wygrana: w >= m.prog, tekst: `Trafionych przepowiedni ${w} (próg ${m.prog}, ${m.n2 ? 'z 18' : 'z 27'})` }; },
  tytul: (m, s) => `Wieczór ${m.nr + 1} z 9`, bezPunktow: true, jednostka: 'trafienia w wieczorze', testM: 30,
  ocena: s => Array(3).fill(s.hity + s.tok * .15),
  potwierdz: (s, r) => `Odłóż: zapowiedź ${zap(r.k)}`,
  automat(s, los) { if (s.koniec || s.faza !== 'gra' || s.tura !== s.auto) return null; return karciaAutoma(s); },
  // nieznane: cudze ręce i odłożone karty (poza wierzchnimi kartami automy); zachowuje braki koloru
  losuj(s, kto, los) {
    const sw = kopia(s); if (s.auto >= 0) sw.wie = [0, 1, 2].map(() => s.kol.map(c => ({ p: s.auto, k: c[0] })));
    const d = losujRece(G, sw, kto, los, { dodatkowe: [0, 1, 2].filter(p => p !== kto && s.odl[p].length).map(p => ({ karty: s.odl[p], daj: (x, t) => { x.odl[p] = t; } })) }); d.wie = [[], [], []];
    if (s.auto >= 0 && kto !== s.auto) { const tops = s.kol.map(c => c[0]), skryte = d.rece[s.auto].filter(k => !tops.includes(k)); let i = 0; d.kol = s.kol.map(c => [c[0], ...c.slice(1).map(() => skryte[i++])]); if (s.auto >= 0) jawneAutomy(d); } return d;
  },
  rada(s, los) {
    if (s.koniec) return null; const L = G.ruchy(s), p = s.tura, zn = x => L.find(r => JSON.stringify(r) === JSON.stringify(x)) ?? L[0];
    if (s.faza === 'ratunek') return L[0]; if (s.faza === 'odloz') return zn({ a: 'odl', k: odloz(s.rece[p], s.atu) });
    if (L.length === 1) return L[0]; const tot = L.map(() => 0), N = 24;
    for (let n = 0; n < N; n++) { const d = G.losuj(s, p, los); d.sim = 1; L.forEach((c, i) => { const x = kopia(d); G.graj(x, c); for (let g = 0; g < 60 && !x.koniec; g++) G.graj(x, polityka(x, x.tura)); tot[i] += x.hity + x.tok * .15; }); }
    let b = 0; tot.forEach((t, i) => { if (t > tot[b]) b = i; }); return L[b];
  },
  szybki(s, L, los) { if (s.faza === 'ratunek') return L[0]; if (s.faza === 'odloz') return L.find(r => JSON.stringify(r.k) === JSON.stringify(odloz(s.rece[s.tura], s.atu))) ?? L[0]; const c = polityka(s, s.tura); return L.includes(c) ? c : L[0]; },
  etap: s => s.faza,
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : r === 'nikogo' ? 'Nikogo' : r.a === 'rat' ? `Ratuj: ${imie(s, r.p)}` : `Odłóż ${karty(r.k)}`,
  tokeny: (s, r) => typeof r === 'object' && r.a === 'odl' ? r.k.map(k => 'k' + k) : null,
  opis(s, r) { if (s.faza === 'odloz') return s.tura === 0 ? '' : 'odkłada trzy zakryte karty'; if (s.faza === 'ratunek') return r === 'nikogo' ? 'nikogo nie ratuje' : `ratuje: ${imie(s, r.p)}`; return null; },
  jawny: () => true,
  zapisHTML: m => `<p>Trafione przepowiednie: <b>${m.punkty[0]}</b> (próg ${m.prog}); wieczory: ${m.lista.join(', ') || '-'}; żetonów ${m.tok}.</p>`,
  widok(s, ja, U, m) {
    const N = s.imiona, gram = U.gram, z = s.faza === 'odloz', g = {}, ko = s.koniec;
    const kol = x => `<div class="karty">${s.kol.map(c => `<span class="uklad">${karta(c[0])}${c.length > 1 ? `<small>+${c.length - 1}</small>` : ''}</span>`).join('')}</div>`;
    for (let p = 0; p < 3; p++) if (p !== ja) g[p] = { info: z ? (s.odl[p].length === 3 || p === s.auto ? 'zapowiedź gotowa' : 'czeka') : `${U.zk('zap')} zapowiedź <b>${s.zap[p]}</b> · ${lewT(s.lewy[p])}${ko && p === s.auto ? ' (automa)' : ''}`, karty: ko ? '<div class="karty">' + s.rozdane[p].map(k => karta(k)).join(' ') + '</div>' : p === s.auto ? kol() : '', rola: p === s.auto ? 'automa' : '' };
    const odl = s.odl[ja].length === 3 || z && s.odl[ja].length ? `odłożone: ${karty(s.odl[ja])}` : '';
    return { info: [`${U.zk('noc')} wieczór <b>${Math.min(9, m.nr + 1)}</b> z 9`, `atu <b>${kolor(s.atu)}</b>${s.atu < 4 ? U.zk('k' + s.atu) : ''}`, `${U.zk('traf')} trafienia <b>${m.punkty[0]}</b> (próg ${s.prog})`, `${U.zk('mon')} żetony <b>${s.tok}</b>`], gracze: { ...g, [ja]: { info: z ? '' : `${U.zk('zap')} zapowiedź <b>${s.zap[ja]}</b> · ${lewT(s.lewy[ja])}${odl ? ` · ${odl}` : ''}` } },
      srodek: z ? `<div class="wynik">Odłóż trzy karty: ich klany to twoja zapowiedź (liczba lew z 9).<br>${[1, 3, 2, 0].map((c, i) => `${kolor(c)}${U.zk('k' + c)} ${i}`).join(' &nbsp; ')}<br><small>Karta z ${ikony('M')}: wzięta lewa tą kartą daje żeton. Dwa żetony ratują pudło o jedną lewę.</small></div>` : `${srodekLewy(s, U, 3, ja)}${s.faza === 'ratunek' ? `<div class="opis">Pudło o jedną lewę: ${s.bliskie.filter(p => !s.ratowani.includes(p)).map(p => `${N[p]} (${s.lewy[p]} z ${s.zap[p]})`).join(', ')}.</div>` : ''}<div class="opis"><small>Zapowiedzi: ${[0, 1, 2].map(p => `${N[p]} ${s.zap[p]}`).join(', ')}. Karta z ${ikony('M')} daje żeton, gdy bierze lewę.</small></div>`,
      reka: ko ? `<div class="karty">${s.rozdane[ja].map(k => karta(k)).join(' ')}</div>` : rekaSym(U, s.rece[ja], gram && (z || s.faza === 'gra'), pokazM),
      pytanie: z ? (s.tura === ja ? `Dotknij trzech kart do odłożenia (teraz ${zap(U.zazn.map(t => +t.slice(1)))}), potem „Odłóż”.` : '') : s.faza === 'ratunek' ? `Masz ${s.tok} żetony: dwa ratują pudło o jedną lewę. Kogo ratujesz?` : '' };
  },
  wyjasnij: () => ['Każda wróżka (ty i dwie pozostałe osoby przy stole) dostaje 12 kart i odkłada 3 zakryte: ich klany to jej zapowiedź, ile z 9 lew weźmie. Klany: skarabeusz (♦) 0, zegar (♠) 1, maska (♥) 2, drzewo (♣) 3. Zapowiedzi są jawne, odłożone karty zakryte.', 'Gra bez rozmów o kartach. Obowiązek klanu, bez obowiązku bicia, as najstarszy. Wychodzi po kolei kolejna osoba. Atu: pierwszy wieczór bez, potem zależnie od liczby spełnionych przepowiedni: 0 skarabeusz, 1 zegar, 2 maska, 3 drzewo.', 'Liczycie wspólnie przepowiednie spełnione dokładnie w 9 wieczorach. Moneta: lewa wzięta kartą z ◎ daje wspólny żeton (nie karta automy). Dwa żetony ratują przepowiednię chybioną o jedną lewę (po wieczorze). Żetony zostają na następne wieczory.', 'Dwie osoby: trzecia ręka to automa: 3 karty na bok bez oglądania, 9 w trzy kolumny po 3, wierzchnie odkryte, zawsze zapowiada 3. Chce lewy, póki nie ma 3, potem nie chce; jej trafienia liczą się do atu, nie do wyniku. Próg: łatwo 9, normalnie 11, trudno 13 (z 18). Trzy osoby: 14 / 16 / 18 (z 27).'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.odl.flat()], zbior: T36,
};
// wierzchnie karty kolumn automy są znane wszystkim (dla losowania: bot ich nie miesza)
function jawneAutomy(s) { if (s.auto < 0) return; for (const q of [0, 1, 2]) for (const c of s.kol) if (!s.wie[q].some(x => x.k === c[0])) dowiedz(s, q, s.auto, c[0]); }
export default G;
