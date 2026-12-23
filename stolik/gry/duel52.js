// Duel 52: trzy tory, karty zakryte i odkrywane, każda ranga ma moc; trzy akcje na turę. Zasady: gry/wybrane/inne-duel-52.txt.
import { S, R, talia, karta, usun, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const ZABRANE = { zwykla: 10, szybka: 16, dluga: 0 }, STALE = [8, 9, 10, 11], LIMIT = 60;
const zycie = c => c.odk && R(c.k) === 11 ? 3 : 2;
const nazwaRangi = r => ({ 11: 'W', 12: 'D', 13: 'K', 14: 'A' }[r] || String(r));
const widzi = (c, p) => c.odk || c.widzi.includes(p);
const zywa = (s, c) => !c.baza || !s.talia.length; // karty bazowe: póki jest talia, nie istnieją dla gry
const karty_ = (s, p, t) => s.tory[t][p].filter(c => zywa(s, c));
const wszystkie = (s, p) => [0, 1, 2].flatMap(t => s.tor[t] < 0 ? karty_(s, p, t) : []);
const gdzie = (s, uid) => { for (let t = 0; t < 3; t++) for (let p = 0; p < 2; p++) { const c = s.tory[t][p].find(x => x.u === uid); if (c) return { c, t, p }; } return null; };
const moc = (c, r) => c.odk && R(c.k) === r;
const zamrozona = (s, p, t, c) => s.zamr[p][t] && !moc(c, 9);
const mozeAtakowac = (s, p, t, c) => c.odk && !zamrozona(s, p, t, c) && c.atak < (R(c.k) === 14 && c.tura === s.nr ? 2 : 1);
function celeAtaku(s, p, t) { const L = karty_(s, 1 - p, t), j = L.filter(c => moc(c, 11)); return j.length ? j : L; }
function mozliwoscOdkrycia(s, p) { const L = []; for (let t = 0; t < 3; t++) if (s.tor[t] < 0) for (const c of karty_(s, p, t)) if (!c.odk && !(s.zamr[p][t])) L.push({ c, t }); return L; }

function akcje(s, p) {
  const L = [];
  for (const k of s.rece[p]) for (let t = 0; t < 3; t++) if (s.tor[t] < 0) L.push({ z: k, t });
  for (const { c } of mozliwoscOdkrycia(s, p)) L.push({ o: c.u });
  for (let t = 0; t < 3; t++) {
    if (s.tor[t] >= 0) continue; const moje = karty_(s, p, t).filter(c => mozeAtakowac(s, p, t, c)), cele = celeAtaku(s, p, t);
    for (const a of moje) for (const c of cele) {
      const drugie = moc(a, 10) && !moc(c, 11) ? karty_(s, 1 - p, t).filter(x => x !== c && !moc(x, 9) && !moc(x, 11)) : [];
      if (drugie.length) for (const d of drugie) { if (cele.includes(d) && d.u < c.u) continue; L.push({ a: a.u, c: c.u, d: d.u }); } else L.push({ a: a.u, c: c.u });
    }
    for (let i = 0; i < moje.length; i++) for (let j = i + 1; j < moje.length; j++) if (R(moje[i].k) === R(moje[j].k)) for (const c of cele) L.push({ p: [moje[i].u, moje[j].u], c: c.u });
  }
  return L;
}
function wybory(s) {
  const p = s.tura, w = s.wybor;
  if (w.r === 2) return s.rece[p].map(k => ({ x2: k }));
  if (w.r === 4) return [0, 1, 2].flatMap(t => s.tory[t][1 - p].filter(c => !widzi(c, p) && zywa(s, c)).map(c => ({ x4: c.u })));
  return [...[0, 1, 2].filter(t => t !== w.t && s.tor[t] < 0).flatMap(t => karty_(s, p, t).map(c => ({ xq: c.u }))), 'nic'];
}
function odkryj(s, c, t) { c.odk = true; s.zd.push(`odkryta ${karta(c.k)} na torze ${t + 1}`); if (!c.widzi.includes(0)) c.widzi.push(0); if (!c.widzi.includes(1)) c.widzi.push(1); c.tura = s.nr; s.kolejka.push({ r: R(c.k), t }); }
// wykonuje czekające moce aż do wyboru gracza
function moce(s) {
  const p = s.tura;
  while (s.kolejka.length) {
    const { r, t } = s.kolejka.shift();
    if (r === 2) { if (s.talia.length) s.rece[p].push(s.talia.shift()); if (s.rece[p].length) { s.wybor = { r: 2, t }; return; } }
    else if (r === 4) { s.wybor = { r: 4, t }; if (wybory(s).length) return; s.wybor = null; }
    else if (r === 5) { for (const c of karty_(s, p, t).filter(x => !x.odk)) odkryj(s, c, t); }
    else if (r === 6) { s.zamr[1 - p][t] = 1; s.zd.push(`przeciwnik zamrożony na torze ${t + 1}`); }
    else if (r === 7) { s.zd.push('rany wyleczone'); for (let x = 0; x < 3; x++) for (const c of s.tory[x][p]) c.dmg = 0; }
    else if (r === 12) { s.wybor = { r: 12, t }; if (wybory(s).length > 1) return; s.wybor = null; }
    else if (r === 13) { for (const c of karty_(s, p, t)) if (c.odk && !STALE.includes(R(c.k)) && R(c.k) !== 13) s.kolejka.push({ r: R(c.k), t }); }
    else if (r === 14) { s.akcji++; s.zd.push('dodatkowa akcja'); }
  }
  s.wybor = null;
}
function rani(s, uid, n) {
  const g = gdzie(s, uid); if (!g) return; const { c, t, p } = g; c.dmg += n; const nz = c.odk ? karta(c.k) : 'zakryta'; if (c.dmg < zycie(c)) { s.zd.push(`${nz}: zostaje życia ${zycie(c) - c.dmg}`); return; }
  if (R(c.k) === 3 && !c.odk) { c.odk = true; c.widzi = [0, 1]; c.dmg = 0; s.zd.push(`trójka ${karta(c.k)} wraca odkryta`); return; } // zabita zakryta trójka wraca odkryta
  s.tory[t][p].splice(s.tory[t][p].indexOf(c), 1); s.zgon.push(c.k); s.zd.push(`ginie ${nz}`);
}
function rozstrzygnij(s) {
  for (let t = 0; t < 3; t++) if (s.tor[t] < 0) for (let p = 0; p < 2; p++) { const q = 1 - p; if (!s.tory[t][q].length && s.tory[t][p].length && !s.rece[q].length && !s.talia.length) { s.tor[t] = p; s.zd.push(`<b>tor ${t + 1} zdobywa ${p ? 'Bot' : 'Ty'}</b>`); break; } }
  for (let p = 0; p < 2; p++) if (s.tor.filter(x => x === p).length >= 2) { s.koniec = true; s.zwyc = p; }
}
function koniecTury(s) {
  const p = s.tura; s.zamr[p] = [0, 0, 0]; for (const t of s.tory) for (const c of t[p]) c.atak = 0;
  s.tura = 1 - p; s.nr++; s.akcji = 3; s.pauza++; if (s.talia.length) s.rece[s.tura].push(s.talia.shift()); rozstrzygnij(s);
  if (!s.koniec && s.nr > LIMIT) { s.koniec = true; const n = [0, 1].map(q => s.tor.filter(x => x === q).length + s.tory.filter((tor, t) => s.tor[t] < 0 && tor[q].length > tor[1 - q].length).length); s.zwyc = n[0] > n[1] ? 0 : n[1] > n[0] ? 1 : -1; }
}
const G = {
  id: 'duel52', nazwa: 'Duel 52', krotko: 'Pojedynek na trzech torach: karty zakryte, odkrywane i atakujące, każda ranga ma moc', plik: 'wybrane/inne-duel-52.txt',
  wersja: 'we dwoje z botem (solo wg zasad, 3 i 2×2: tylko przy stole). Zakryta karta ma 2 życia, także walet (jego moc działa po odkryciu). Gdy po 60 turach nikt nie ma dwóch torów, wygrywa ten, kto ma przewagę na większej liczbie.',
  opcje: [{ id: 'gra', nazwa: 'Długość', lista: [['zwykla', 'zwykła: 10 kart odpada'], ['szybka', 'szybka: 16 odpada'], ['dluga', 'długa: cała talia']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) {
    const t = tasuj(talia(), l), tory = [0, 1, 2].map(x => [0, 1].map(p => [{ u: x * 2 + p, k: t.shift(), odk: false, widzi: [], dmg: 0, atak: 0, baza: true, tura: -1 }])), rece = [t.splice(0, 5), t.splice(0, 5)], start = (m.start + m.nr) % 2, zabrane = t.splice(0, ZABRANE[m.o.gra]);
    const s = { tory, rece, talia: t, zabrane, zgon: [], tor: [-1, -1, -1], zamr: [[0, 0, 0], [0, 0, 0]], tura: start, nr: 1, akcji: 2, uid: 6, kolejka: [], wybor: null, zd: [], pauza: 0, koniec: false, zwyc: -1 };
    s.rece[start].push(s.talia.shift()); return s;
  },
  ruchy(s) { if (s.koniec) return []; if (s.wybor) return wybory(s); const L = akcje(s, s.tura); return L.length ? L : ['koniec']; },
  graj(s, x) {
    const p = s.tura; s.zd = []; const log = t => s.zd.push(t), nz = c => c.odk ? karta(c.k) : 'zakrytą';
    if (x === 'koniec') return koniecTury(s);
    if (x === 'nic') s.wybor = null;
    else if (x.x2 !== undefined) { usun(s.rece[p], x.x2); s.zgon.push(x.x2); log('odrzucona karta z ręki'); s.wybor = null; }
    else if (x.x4 !== undefined) { gdzie(s, x.x4).c.widzi.push(p); log(`podejrzana zakryta na torze ${gdzie(s, x.x4) .t + 1}`); s.wybor = null; }
    else if (x.xq !== undefined) { const g = gdzie(s, x.xq), t = s.wybor.t; s.tory[g.t][p].splice(s.tory[g.t][p].indexOf(g.c), 1); s.tory[t][p].push(g.c); log(`${g.c.odk ? karta(g.c.k) : 'zakryta'} z toru ${g.t + 1} na tor ${t + 1}`); s.wybor = null; }
    else {
      s.akcji--;
      if (x.z !== undefined) { usun(s.rece[p], x.z); s.tory[x.t][p].push({ u: s.uid++, k: x.z, odk: false, widzi: [p], dmg: 0, atak: 0, baza: false, tura: -1 }); log(`zakryta karta na tor ${x.t + 1}`); }
      else if (x.o !== undefined) { const g = gdzie(s, x.o); odkryj(s, g.c, g.t); }
      else {
        const napastnicy = (x.p || [x.a]).map(u => gdzie(s, u)), cel = gdzie(s, x.c), a = napastnicy[0].c, t = napastnicy[0].t;
        const osemka = moc(cel.c, 8), ile = x.p ? 2 : moc(a, 9) && moc(cel.c, 11) ? 2 : 1;
        for (const n of napastnicy) n.c.atak++;
        log(`atak na torze ${t + 1}: ${napastnicy.map(n => karta(n.c.k)).join(' i ')} na ${nz(cel.c)}${x.d !== undefined ? ` i ${nz(gdzie(s, x.d).c)}` : ''}`); rani(s, x.c, ile); if (x.d !== undefined) rani(s, x.d, 1);
        if (osemka) for (const n of napastnicy) if (!moc(n.c, 9)) rani(s, n.c.u, 1);
      }
    }
    moce(s); if (s.wybor) return; rozstrzygnij(s); if (s.koniec) return;
    if (s.akcji <= 0) koniecTury(s);
  },
  wynik(s) { const z = s.zwyc; return { punkty: [z === 0 ? 1 : 0, z === 1 ? 1 : 0], opis: `<strong>${z === 0 ? 'Wygrywasz' : z === 1 ? 'Wygrywa bot' : 'Remis'}</strong><br>tory: ${s.tor.map(x => x === 0 ? 'twój' : x === 1 ? 'bota' : '—').join(', ')}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > m.punkty[1] ? true : m.punkty[0] < m.punkty[1] ? false : null, tekst: m.punkty[0] > m.punkty[1] ? 'Wygrana' : m.punkty[0] < m.punkty[1] ? 'Przegrana' : 'Remis' } : null,
  losuj(s, kto, l) {
    const d = kopia(s), q = 1 - kto, ukryte = []; const pula = [...d.talia, ...d.zabrane, ...d.rece[q]];
    for (const tor of d.tory) for (const strona of tor) for (const c of strona) if (!widzi(c, kto)) { ukryte.push(c); pula.push(c.k); }
    tasuj(pula, l); let i = 0; for (const c of ukryte) c.k = pula[i++]; d.rece[q] = pula.slice(i, i += d.rece[q].length); d.zabrane = pula.slice(i, i += d.zabrane.length); d.talia = pula.slice(i); return d;
  },
  ocena(s) {
    let v = 0;
    if (s.koniec) v = s.zwyc === 0 ? 30 : s.zwyc === 1 ? -30 : 0;
    else { for (let t = 0; t < 3; t++) { if (s.tor[t] >= 0) { v += s.tor[t] ? -8 : 8; continue; } const f = p => s.tory[t][p].reduce((a, c) => a + 1 + (c.odk ? .4 : 0) - c.dmg * .5, 0), d = f(0) - f(1); v += Math.sign(d) * Math.min(3, Math.abs(d)); } v += (s.rece[0].length - s.rece[1].length) * .5; }
    return [v, -v];
  },
  szybki(s, L, l) {
    if (L.length === 1 || l() < .15) return L[Math.floor(l() * L.length)];
    const waga = x => {
      if (x === 'nic' || x === 'koniec') return 0; if (x.x2 !== undefined) return 14 - R(x.x2) + l() * 5; if (x.x4 !== undefined || x.xq !== undefined) return l();
      if (x.z !== undefined) return 3 + l() * 3 - karty_(s, s.tura, x.t).length * .5;
      if (x.o !== undefined) return 4 + l() * 3;
      const c = gdzie(s, x.c).c, ile = x.p ? 2 : 1; return (c.dmg + ile >= zycie(c) ? 12 : 6) + (x.d !== undefined ? 1 : 0) - (moc(c, 8) ? 4 : 0) + l();
    };
    return L.reduce((a, b) => waga(b) > waga(a) ? b : a);
  },
  horyzont: 40, testM: 16,
  tokeny: (s, x) => x.z !== undefined ? ['k' + x.z, 'l' + x.t] : x.o !== undefined ? ['u' + x.o, 'odk'] : x.p ? [...x.p.map(u => 'u' + u), 'u' + x.c] : x.a !== undefined ? ['u' + x.a, 'u' + x.c, ...(x.d !== undefined ? ['u' + x.d] : [])] : x.x2 !== undefined ? ['k' + x.x2] : ['u' + (x.x4 ?? x.xq)],
  opis: () => '', zdarzenia: s => s.zd.length ? ['@' + s.zd.join(', ')] : [], // ruch ze skutkami
  etykieta: (s, x) => x === 'koniec' ? 'Koniec tury' : x === 'nic' ? 'Nie przenoszę' : x.z !== undefined ? `${karta(x.z)} zakryta na tor ${x.t + 1}` : x.o !== undefined ? 'Odkrywam' : x.x2 !== undefined ? `Odrzucam ${karta(x.x2)}` : x.x4 !== undefined ? 'Podglądam' : x.xq !== undefined ? 'Przenoszę' : x.d !== undefined ? 'Atakuję dwie' : x.p ? 'Atakuję parą' : 'Atakuję',
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: s => s.wybor ? 'wybor' : 'gra', jednostka: 'przewaga', bezPunktow: true,
  widok(s, ja, U) {
    const b = 1 - ja, kto = U.gram && s.tura === ja;
    const pole = (c, t, p) => {
      const widac = widzi(c, ja), martwa = !zywa(s, c), tresc = widac ? karta(c.k) : martwa ? 'baza' : '?', hp = zycie(c) - c.dmg, pod = `<small>${c.odk ? '' : widac ? 'zakryta ' : ''}${c.dmg ? `♥${hp}` : ''}</small>${widac && (!c.odk || [8, 9, 10, 11].includes(R(c.k))) ? U.moc(c.k) : ''}`; // odkryta: tylko moce, które dalej działają
      const kl = `tk ${c.odk ? 'odk' : 'zak'}${c.dmg ? ' ranna' : ''}`;
      return kto && !martwa && s.tor[t] < 0 ? U.cel('u' + c.u, tresc + pod, kl) : `<span class="${kl}">${tresc}${pod}</span>`;
    };
    const tor = t => `<div class="tor"><div class="strona">${s.tory[t][b].map(c => pole(c, t, b)).join('')}</div>${kto && !s.wybor && s.tor[t] < 0 ? U.cel('l' + t, `Tor ${t + 1}`, 'fl') : `<span class="nrtor">${s.tor[t] >= 0 ? (s.tor[t] === ja ? '✓ twój' : '✗ bota') : `Tor ${t + 1}`}</span>`}<div class="strona">${s.tory[t][ja].map(c => pole(c, t, ja)).join('')}</div>${s.zamr[ja][t] ? '<small>zamrożony (6)</small>' : ''}</div>`;
    const reka = `<div class="karty">${s.rece[ja].slice().sort((x, y) => R(x) - R(y) || S(x) - S(y)).map(k => kto ? U.kz(k) : `<span class="karta">${karta(k)}${U.moc(k)}</span>`).join('')}</div>`;
    const odk = kto && !s.wybor && mozliwoscOdkrycia(s, ja).length ? `<div class="rzad">${U.cel('odk', 'Odkryj', 'kosz')}</div>` : '';
    const pyt = !kto ? '' : s.wybor ? (s.wybor.r === 2 ? 'Dwójka: odrzuć kartę z ręki.' : s.wybor.r === 4 ? 'Czwórka: wskaż zakrytą kartę przeciwnika.' : 'Dama: wskaż swoją kartę z innego toru albo zrezygnuj.') : `Akcje: ${s.akcji}. Zagraj (karta i tor), odkryj (swoja zakryta i Odkryj), atakuj (swoja odkryta i cel).`;
    return { info: [`akcje <b>${s.tura === ja ? s.akcji : 0}</b>`, `talia ${s.talia.length}`], gracze: { [b]: { info: `${ile_(s.rece[b].length, 'karta', 'karty', 'kart')} na ręce` } },
      srodek: `<div class="tory">${[0, 1, 2].map(tor).join('')}</div>`, reka: reka + odk, pytanie: pyt };
  },
  wyjasnij: () => ['W turze: dobierasz kartę i robisz 3 akcje (pierwszy w pierwszej turze 2): zagraj zakrytą, odkryj swoją, zaatakuj odkrytą kartą wroga na tym samym torze.', 'Każda karta ma 2 życia (walet odkryty 3, ♥ pokazuje, ile zostało). Dwie odkryte tej samej rangi mogą atakować razem za 2.', 'Moce: 2 dobierz i odrzuć · 3 zabita zakryta wraca odkryta · 4 podejrzyj · 5 odkryj swoje na torze · 6 wróg na torze nie atakuje i nie odkrywa do końca swojej tury · 7 ulecz swoje · 8 atakujący dostaje 1 · 9 ignoruje 6, 8 i drugi cios 10, waletowi zadaje 2 · 10 rani dwie · W najpierw trzeba zabić jego · D przenieś swoją na tor · K jeszcze raz moce swoich · A +1 akcja.', 'Karty bazowe (baza) ożywają, gdy skończy się talia. Tor wygrywasz, gdy wróg nie ma na nim kart i nie ma już czego dołożyć. Dwa tory: wygrana.'],
  karty: s => [...s.rece.flat(), ...s.talia, ...s.zabrane, ...s.zgon, ...s.tory.flat(2).map(c => c.k)], talia: talia(),
};
export default G;
