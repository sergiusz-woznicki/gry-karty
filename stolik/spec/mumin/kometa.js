// Kometa (Muminki, talia z roślinami): koop solo do 4 os, wyścig rosnącymi drogami przed spadającą kometą. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-kometa.txt,
// sim/kometa.js (bot jak gracz z symulatora: przeszukuje do czterech kart na drogi i kartę komety, ocena ev stamtąd). Bot widzi tylko swoją rękę, drogi i kometę.
import { S, R, ZNAK, ranga, sortuj, karta, karty, kart, usun } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { ROSLINY } from '../talie.js';
const TALIA = []; for (let c = 0; c < 4; c++) for (let r = 2; r <= 10; r++) TALIA.push(c * 16 + r); for (let c = 0; c < 4; c++) TALIA.push(c * 16 + 14);
const KTO = ['Muminek', 'Włóczykij', 'Panna Migotka', 'Ryjek'], KOGO = ['Muminka', 'Włóczykija', 'Panny Migotki', 'Ryjka'];
const DL = { n: [5, 5, 4, 4], l: [4, 4, 4, 4], t: [5, 5, 5, 5] }, POZ = { n: 'normalnie (drogi 5 5 4 4)', l: 'łatwo (drogi po 4)', t: 'trudno (drogi po 5)' };
const AS = k => R(k) === 14, PL = k => !!ROSLINY[k], START = 10;
const imie = (s, p) => s.imiona[p], gotowa = (s, q) => s.drogi[q].length >= s.dl[q], wszystkie = s => s.drogi.every((_, q) => gotowa(s, q));
const naDroge = (L, dl, k) => { if (AS(k) || L.length >= dl) return false; if (!L.length) return true; const t = L[L.length - 1]; return R(k) > R(t) && S(k) !== S(t); };
const naKomete = (s, k) => AS(k) || R(k) <= s.lim;
const OCENA = t => t >= 12 ? 'Nikt nie wierzy, że coś leciało.' : t >= 4 ? 'Zdążyliście zjeść ciasto.' : 'W ostatniej chwili.';

// --- przebieg ---
function koniecTury(s) {
  const p = s.tura, h = s.rece[p], nowe = []; while (h.length < s.reka && s.talia.length) { const k = s.talia.pop(); h.push(k); nowe.push(k); }
  if (nowe.length) s.zd.push(p === 0 ? `dobierasz ${karty(nowe)}` : `${imie(s, p)} dobiera ${nowe.length === 1 ? "kartę" : kart(nowe.length)}`); else if (!s.pusta) { s.pusta = true; s.zd.push('talia pusta: gracie dalej z ręki'); }
  Object.assign(s, { tura: (p + 1) % s.n, odp: -1, poloz: 0 }); s.T++;
  if (!ruchy(s).length) uderza(s);
}
function uderza(s) { s.koniec = true; s.wygrana = false; s.zd.push(`<b>Kometa uderza</b>: ${s.tura === 0 ? 'nie masz' : imie(s, s.tura) + ' nie ma'} karty na kometę (${s.lim < START ? `najwyżej ${s.lim}` : 'dowolna'}) ani ruchu na drogi`); }
function ruchy(s) {
  if (s.koniec) return []; const h = s.rece[s.tura], L = [];
  for (const k of h) for (let q = 0; q < 4; q++) if (naDroge(s.drogi[q], s.dl[q], k)) L.push({ k, q });
  if (s.odp >= 0) L.push('koniec'); else { for (const k of h) if (naKomete(s, k)) L.push({ k, q: 'K' }); if (s.harm) L.push('harmonijka'); }
  return L;
}
function graj(s, r) {
  s.zd = []; s.ruch++; const p = s.tura;
  if (r === 'koniec') return koniecTury(s);
  if (r === 'harmonijka') { s.harm = false; s.zd.push('Włóczykij gra komecie na harmonijce: w tej turze kometa czeka'); return koniecTury(s); }
  usun(s.rece[p], r.k);
  if (r.q === 'K') { s.kom.push(r.k); s.lim = AS(r.k) ? START : R(r.k); if (AS(r.k)) s.zd.push('Mała Mi gryzie kometę w ogon: następna karta na niej dowolna'); return koniecTury(s); }
  s.drogi[r.q].push(r.k); s.poloz++;
  if (PL(r.k) && s.odp < 0) { s.odp = r.q; s.zd.push(`${karta(r.k)} to roślina (${ROSLINY[r.k]}): ${KTO[r.q]} odpoczywa, w tej turze kometa czeka`); }
  if (gotowa(s, r.q)) s.zd.push(`droga ${KOGO[r.q]} gotowa`);
  if (wszystkie(s)) { s.koniec = true; s.wygrana = true; s.zd.push(`<b>Wszyscy czworo w jaskini.</b> W talii ${s.talia.length === 1 ? 'została' : 'zostało'} ${kart(s.talia.length)}`); return; }
  if (!ruchy(s).length) uderza(s);
}

// --- bot: gracz z sim/kometa.js (smart, av 8, ap 14, cw 0.4). Do czterech kart na drogi w turze, potem karta komety o najlepszej ocenie;
// harmonijka, gdy nie ma karty na kometę albo najlepsza zbiłaby kometę o 4 i więcej ---
const AV = 8, AP = 14, CW = .4;
function ev(dl, rd, com, h) {
  let v = 0; for (let q = 0; q < 4; q++) { const L = rd[q], need = dl[q] - L.length; if (!need) { v += 8 + dl[q] * 3; continue; } const top = L.length ? R(L[L.length - 1]) : 1, room = 10 - top; v += L.length * 3; if (room < need) v -= 12 * (need - room); v += Math.min(room / need, 3) * 1.2 * (need > 1 ? 1 : .5); }
  v += Math.min(h.filter(c => AS(c) || R(c) <= com).length, 3) * 1.1 + h.filter(AS).length * AV; return v + com * CW;
}
const wolna = (dl, rd, q) => !(q && rd.some((x, i) => i < q && !x.length && dl[i] === dl[q])); // puste drogi tej samej długości są jednakowe: tylko pierwsza
function plan(s) {
  const dl = s.dl, com = s.lim; let best = null, bv = -1e9;
  const rec = (depth, hand, rd, rest, seq) => {
    if (rd.every((L, q) => L.length >= dl[q])) { if (bv < 1e8) { best = { seq: seq.slice(), c: -2 }; bv = 1e8; } return; }
    if (rest) { const v = ev(dl, rd, com, hand); if (v > bv) { bv = v; best = { seq: seq.slice(), c: -1 }; } }
    else for (const c of hand) { if (!AS(c) && R(c) > com) continue; const nc = AS(c) ? START : R(c), nh = hand.filter(x => x !== c); let v = ev(dl, rd, nc, nh); if (AS(c)) v -= AP; if (PL(c)) v -= .8; if (v > bv) { bv = v; best = { seq: seq.slice(), c }; } }
    if (depth >= 4) return;
    for (const c of hand) for (let q = 0; q < 4; q++) { if (!naDroge(rd[q], dl[q], c) || (!rd[q].length && !wolna(dl, rd, q))) continue;
      const n = rd.map(x => x.slice()); n[q].push(c); rec(depth + 1, hand.filter(x => x !== c), n, rest || PL(c), [...seq, [c, q]]); }
  };
  rec(s.poloz, s.rece[s.tura], s.drogi, s.odp >= 0, []);
  if (s.harm && (!best || (best.c >= 0 && !AS(best.c) && com - R(best.c) >= 4))) { // harmonijka: najlepsze drogi bez komety (do trzech kart)
    let b2 = [], v2 = -1e9; const rec2 = (dep, hand, rd, seq) => { const v = ev(dl, rd, com, hand); if (v > v2) { v2 = v; b2 = seq; } if (dep >= 3) return;
      for (const c of hand) for (let q = 0; q < 4; q++) { if (!naDroge(rd[q], dl[q], c) || (!rd[q].length && !wolna(dl, rd, q))) continue; const n = rd.map(x => x.slice()); n[q].push(c); rec2(dep + 1, hand.filter(x => x !== c), n, [...seq, [c, q]]); } };
    rec2(s.poloz, s.rece[s.tura], s.drogi, []); return { seq: b2, c: 'h' };
  }
  return best;
}
export function rada(s) {
  if (s.koniec) return null; const L = ruchy(s); if (L.length === 1) return L[0]; const b = plan(s);
  if (!b) return L[0]; if (b.seq.length) return { k: b.seq[0][0], q: b.seq[0][1] };
  return b.c === 'h' ? 'harmonijka' : b.c === -1 ? 'koniec' : b.c >= 0 ? { k: b.c, q: 'K' } : L[0];
}

// --- napisy ---
function opis(s, r) {
  if (r === 'koniec') return s.poloz > 1 ? 'kończy turę' : ''; if (r === 'harmonijka') return 'woła Włóczykija z harmonijką';
  return r.q === 'K' ? `kładzie ${karta(r.k)} na kometę` : `kładzie ${karta(r.k)} na drogę ${KOGO[r.q]}`;
}
const etykieta = (s, r) => r === 'koniec' ? 'Koniec tury (kometa czeka)' : r === 'harmonijka' ? 'Harmonijka: kometa czeka' : r.q === 'K' ? `${karta(r.k)} na kometę` : `${karta(r.k)}: droga ${KOGO[r.q]}`;
const nast = (s, q) => { const L = s.drogi[q]; if (gotowa(s, q)) return 'gotowa'; if (!L.length) return 'dowolna'; const t = L[L.length - 1]; return `wyżej niż ${R(t)}, nie ${'♣♦♥♠'[S(t)]}`; };

const G = {
  id: 'kometa', nazwa: 'Kometa', krotko: 'Koop: drogi czworga wędrowców rosną, kometa spada; zdążcie do jaskini, zanim zabraknie karty na kometę', plik: 'spec-coop-klimat/coop-klimat-muminki-kometa.txt', talia: 'rosliny',
  wersja: 'Zaczynasz ty. Harmonijkę Włóczykija ma cały stół raz na grę; gra ją ten, czyja kolej, zamiast karty na kometę. Gdy nie masz ani karty na kometę, ani ruchu na drogi, kometa uderza od razu.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['1', 'solo (ręka 6)'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'poziom', nazwa: 'Poziom', lista: [['n', POZ.n], ['l', POZ.l], ['t', POZ.t]] },
    { id: 'rece', nazwa: 'Ręce', lista: [['zakryte', 'zakryte (jak w zasadach)'], ['odkryte', 'odkryte (z dzieckiem)']] }],
  mecz: o => ({ n: +o.osob, poz: o.poziom, odk: o.rece === 'odkryte', ok: null }),
  rozdaj(m, l) {
    const t = tasuj(TALIA.slice(), l), reka = m.n === 1 ? 6 : 5, rece = Array.from({ length: m.n }, () => t.splice(t.length - reka, reka));
    return { n: m.n, imiona: { 1: ['Ty'], 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }[m.n], reka, odk: m.odk, rece, talia: t, dl: DL[m.poz].slice(), drogi: [[], [], [], []], kom: [], lim: START,
      harm: true, odp: -1, poloz: 0, pusta: false, T: 0, tura: 0, pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
  },
  ruchy, graj, zdarzenia: s => s.zd.slice(), opis, etykieta,
  tokeny: (s, r) => ['k' + r.k, r.q === 'K' ? 'kom' : 'd' + r.q],
  wynik(s) { const t = s.talia.length; return { punkty: Array(s.n).fill(s.wygrana ? 1 : 0), opis: `<strong>${s.wygrana ? `Wszyscy w jaskini. ${OCENA(t)}` : 'Kometa uderzyła'}</strong><br>${s.wygrana ? `W talii ${t === 1 ? 'została' : 'zostało'} ${kart(t)}.` : `Na drogach ${kart(s.drogi.flat().length)} z ${s.dl.reduce((a, x) => a + x, 0)}.`}` }; },
  zamknij(m, s) { m.ok = s.wygrana; m.zost = s.talia.length; m.na = s.drogi.flat().length; },
  koniecMeczu: m => m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? `Wygrana, w talii ${kart(m.zost)}` : `Przegrana, na drogach ${kart(m.na)}` },
  tytul: m => `${m.n === 1 ? 'Solo' : `${m.n} osoby`}, ${POZ[m.poz]}`, bezPunktow: true, jednostka: 'szansa na wygraną, w punktach procentowych', testM: 40,
  losuj(s, kto, l) { // nieznane: talia i cudze ręce (rozmiary jawne)
    const d = kopia(s), pula = [...s.talia]; if (!s.odk) s.rece.forEach((h, p) => { if (p !== kto) pula.push(...h); }); tasuj(pula, l); let i = 0;
    if (!s.odk) s.rece.forEach((h, p) => { if (p !== kto) { d.rece[p] = pula.slice(i, i + h.length); i += h.length; } }); d.talia = pula.slice(i); return d; },
  ocena: s => Array(s.n).fill(s.wygrana ? 100 + s.talia.length : s.koniec ? s.drogi.flat().length - 30 : 0),
  rada: s => rada(s), szybki: (s, L) => rada(s) ?? L[0],
  sam: s => !s.koniec && ruchy(s).length === 1,
  etap: s => s.odp >= 0 ? 'odp' : 'tura',
  jawny: () => true,
  widok(s, ja, U) {
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { nazwa: imie(s, p), info: kart(s.rece[p].length), karty: s.odk || s.koniec ? U.tekst(s.rece[p]) : '' };
    const droga = q => `<div class="opis">${U.cel('d' + q, `<b>${KTO[q]}</b> ${s.drogi[q].length}/${s.dl[q]}<small>${nast(s, q)}</small>`, 'stos')} ${karty(s.drogi[q])}</div>`;
    const kom = `<div class="opis">${U.cel('kom', `<b>Kometa</b><small>${s.odp >= 0 ? 'czeka w tej turze' : s.lim < START ? `najwyżej ${s.lim}` : 'dowolna'}</small>`, 'stos')} ${karty(s.kom.slice(-5))}</div>`;
    const kb = k => U.cel('k' + k, `${ranga(R(k))}${ZNAK[S(k)]}${PL(k) ? '<small>❀</small>' : ''}`, `karta k${S(k)}`), h = s.rece[ja];
    const pyt = s.koniec ? '' : !U.gram ? `Kolej: ${imie(s, s.tura)}.` : s.odp >= 0 ? 'Roślina: kometa w tej turze czeka. Połóż jeszcze coś na drogi (karta, potem droga) albo „Koniec tury”.'
      : `Połóż karty na drogi (karta, potem droga), na koniec jedną na kometę (karta, potem Kometa)${s.harm ? ' albo harmonijka' : ''}.`;
    return { info: [`talia <b>${s.talia.length}</b>`, `gotowe drogi <b>${s.drogi.filter((_, q) => gotowa(s, q)).length}</b> z 4`, `harmonijka ${s.harm ? 'jest' : 'użyta'}`], gracze: g,
      srodek: `${kom}${[0, 1, 2, 3].map(droga).join('')}`, reka: `<div class="karty">${sortuj(h).map(kb).join('')}</div>${h.some(PL) ? '<div class="opis"><small>❀ roślina: położona na drogę zatrzymuje kometę w tej turze</small></div>' : ''}`, pytanie: pyt };
  },
  wyjasnij: s => ['Talia: 2-10 i asy (40 kart), bez figur. Ręka 5, solo 6. Cel: drogi czworga wędrowców gotowe, zanim kometa uderzy. Drogi: Muminek i Włóczykij po 5 kart, Panna Migotka i Ryjek po 4 (łatwo wszystkie 4, trudno wszystkie 5).',
    'Tura: 1) na drogi połóż z ręki ile chcesz; pierwsza karta drogi dowolna, każda następna wyższa i innego koloru niż ostatnia; 2) na kometę jedną kartę równą albo niższą niż poprzednia (pierwsza dowolna); nie masz jak: kometa uderza; 3) dobierz do pełnej ręki.',
    'Roślina położona na drogę: kometa w tej turze czeka. As (Mała Mi) tylko na kometę: następna na niej dowolna. Harmonijka Włóczykija raz na grę: kometa czeka.',
    'Cztery drogi gotowe: wygrana od razu. Talia pusta: gracie z ręki. Ocena: ile kart zostało w talii (0-3 w ostatniej chwili, 4-11 zdążyliście zjeść ciasto, 12 i więcej nikt nie wierzy, że coś leciało).',
    'Podpowiedzi: nie zaczynaj drogi od środka; zostaw sobie niską kartę na kometę; asa nie na wszelki wypadek.'],
  karty: s => [...s.rece.flat(), ...s.talia, ...s.drogi.flat(), ...s.kom], zbior: TALIA,
};
export default G;
