// Kapelusz Czarodzieja (Muminki, talia fioletowa): koop 2-4 os, wrzucanie do Kapelusza i wyjmowanie, aż każdy zbierze swoje czwórki. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-kapelusz.txt,
// sim/kapelusz.js (bot jak „gracz pilnujący zapowiedzi” stamtąd). Ręce zakryte, Kapelusz odkryty; bot widzi tylko swoją rękę, Kapelusz, zapowiedzi i to, kto co wrzucał i wyjmował.
import { R, talia, karta, karty, usun, ile_, kart } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const TALIA = talia(7, 14), RANGI = [7, 8, 9, 10, 11, 12, 13, 14], CAP = 3;
const NAZWA = { 7: 'siódemki', 8: 'ósemki', 9: 'dziewiątki', 10: 'dziesiątki', 11: 'walety (Mała Mi)', 12: 'damy (Panna Migotka)', 13: 'króle (Muminek)', 14: 'asy (Muminek z Migotką)' };
const KROT = { 7: '7', 8: '8', 9: '9', 10: '10', 11: 'W', 12: 'D', 13: 'K', 14: 'A' };
const ZAMIANY = ['obłoki', 'kanarki', 'słownik trudnych wyrazów', 'malinowy sok', 'płatki róż', 'bańki mydlane', 'pięć małych ślimaków', 'srebrną tacę'];
const POZ = { 9: 'łatwo (9 rund)', 8: 'normalnie (8 rund)', 7: 'trudno (7 rund)', 6: 'dla Mamusi (6 rund)' };
const ile = (t, r) => { let n = 0; for (const k of t) if (R(k) === r) n++; return n; };
const imie = (s, p) => s.imiona[p], runda = s => Math.min(Math.floor(s.T / s.n) + 1, s.rund);

// --- przebieg ---
function poloz(s, p) { // cztery takie same w ręce: przed siebie
  for (const r of RANGI) if (ile(s.rece[p], r) === 4) { s.rece[p] = s.rece[p].filter(k => R(k) !== r); s.czw.push({ r, p }); s.zd.push(`${p === 0 ? 'Kładziesz' : imie(s, p) + ' kładzie'} cztery ${NAZWA[r]}. Kapelusz zamienił je w ${ZAMIANY[(s.czw.length - 1) % ZAMIANY.length]}`); }
  if (s.czw.length === RANGI.length) { s.koniec = true; s.wygrana = true; s.zd.push(`<b>Wszystkie osiem czwórek odczarowane</b> w rundzie ${runda(s)} z ${s.rund}`); }
}
function wiedza(s, p, r, d) { const W = s.W; if (d > 0) { W[p][r] = Math.max(0, W[p][r]) + 1; return; } // jawne: kto co wrzucił i wyjął (jak W w symulatorze)
  for (let q = 0; q < s.n; q++) if (q !== p && W[q][r] < 0) W[q][r] = 0; W[p][r] = Math.max(0, W[p][r]) - 1 < 0 ? -1 : W[p][r] - 1; }
function koniecTury(s) {
  if (s.koniec) return; s.T++; // bez postoju: ruchy botów zostają w dzienniku do twojego ruchu
  if (s.T % s.n === 0) { const k = s.T / s.n; if (k >= s.rund) { s.koniec = true; s.wygrana = false; s.zd.push(`<b>Zegar się skończył</b>: odczarowanych czwórek ${s.czw.length} z 8`); return; } s.zd.push(`koniec rundy ${k}: zegar, zostało ${ile_(s.rund - k, 'runda', 'rundy', 'rund')}`); }
  Object.assign(s, { tura: (s.tura + 1) % s.n, faza: 'wrzuc', zap: false, wrz: 0 });
}
function ruchy(s) {
  if (s.koniec) return []; const p = s.tura, h = s.rece[p];
  if (s.faza === 'wrzuc') { const L = []; if (!s.zap) for (const r of RANGI) if (s.claim[r] < 0 && ile(h, r)) L.push('z' + r); L.push(...h, 'nie wrzucam'); if (!s.bob && h.length) L.push('bobek'); return L; }
  if (s.faza === 'wyjmij') { const L = s.hat.filter(k => k !== s.wrz); if (s.hat.length <= CAP) L.push('nie wyjmuję'); return L; }
  const L = []; for (const k of h) for (let q = 0; q < s.n; q++) if (q !== p) L.push({ k, q }); L.push('wróć'); return L; // bob
}
function graj(s, r) {
  s.zd = []; s.ruch++; const p = s.tura;
  if (typeof r === 'string' && r[0] === 'z') { s.claim[+r.slice(1)] = p; s.zap = true; return; }
  if (s.faza === 'wrzuc') { if (r === 'bobek') { s.faza = 'bob'; return; } if (r !== 'nie wrzucam') { usun(s.rece[p], r); s.hat.push(r); s.wrz = r; wiedza(s, p, R(r), -1); } s.faza = 'wyjmij'; return; }
  if (s.faza === 'wyjmij') { if (r !== 'nie wyjmuję') { usun(s.hat, r); s.rece[p].push(r); wiedza(s, p, R(r), 1); poloz(s, p); } koniecTury(s); return; }
  if (r === 'wróć') { s.faza = 'wrzuc'; return; }
  usun(s.rece[p], r.k); s.rece[r.q].push(r.k); s.bob = true; poloz(s, r.q); koniecTury(s);
}

// --- bot: gracz pilnujący zapowiedzi z sim/kapelusz.js (claim: 1). Zapowiada rangę, której ma najwięcej; trzyma swoje i niezapowiedziane, wrzuca cudze (najchętniej następnego) ---
function mysl(s, p) {
  const n = s.n, h = s.rece[p], hp = s.faza === 'wyjmij' && s.wrz ? [...h, s.wrz] : h, W = s.W, cnt = r => ile(hp, r);
  const est = (q, r) => { if (q === p) return cnt(r); if (W[q][r] < 0) return 0; const un = 4 - cnt(r) - ile(s.hat, r); let kn = 0; for (let x = 0; x < n; x++) if (x !== p) kn += Math.max(0, W[x][r]);
    const others = [...Array(n).keys()].filter(x => x !== p && W[x][r] >= 0).length || 1; return Math.max(0, W[q][r]) + Math.max(0, un - kn) / others + (W[q][r] > 0 ? .6 : 0); };
  const cel = r => s.claim[r] >= 0 ? s.claim[r] : p, nast = q => (q - p + n) % n === 1;
  const keepv = k => { const r = R(k), t = cel(r); return t === p ? 10 + cnt(r) * 3 : -2 - (nast(t) ? 1.5 : 0) - est(t, r); };
  return { cnt, cel, keepv, nast };
}
const dlaBobka = (s, p, h, cnt, nast) => { if (runda(s) < s.rund) return null; for (const k of h) { const t = s.claim[R(k)]; if (t >= 0 && t !== p && (!nast(t) || t < p) && cnt(R(k)) === 1 && !ile(s.hat, R(k))) return { k, q: t }; } return null; };
export function rada(s) {
  if (s.koniec) return null; const p = s.tura, L = ruchy(s); if (L.length === 1) return L[0]; const h = s.rece[p], { cnt, cel, keepv, nast } = mysl(s, p);
  if (s.faza === 'wrzuc') {
    if (!s.zap) { let b = -1, bv = 0; for (const r of RANGI) if (s.claim[r] < 0) { const v = cnt(r) * 2 + (cnt(r) ? ile(s.hat, r) : 0); if (v > bv) { bv = v; b = r; } } if (b > 0) return 'z' + b; }
    // Bobek (poza symulatorem), tylko w ostatniej rundzie: karta zapowiedziana przez kogoś, kto nie weźmie jej z Kapelusza (nie następny albo już po turze), gdy reszty tej rangi nie widać (u mnie jedna, w Kapeluszu żadna)
    if (!s.bob && dlaBobka(s, p, h, cnt, nast)) return 'bobek';
    let th = null, thv = 0; for (const k of h) { const v = keepv(k); if (v < thv) { thv = v; th = k; } } return th ?? 'nie wrzucam';
  }
  if (s.faza === 'wyjmij') {
    const moze = s.hat.filter(k => k !== s.wrz); let tk = null, tv = .5; for (const k of moze) { const v = keepv(k) < 0 ? -1 : keepv(k); if (v > tv) { tv = v; tk = k; } }
    if (s.hat.length > CAP && tk === null) { let bv = 1e9; for (const k of moze) { const v = (nast(cel(R(k))) ? 5 : 1) - keepv(k) * .01; if (v < bv) { bv = v; tk = k; } } } // pełny: najmniej szkodzi wyjąć cudzą nie dla następnego
    return tk ?? 'nie wyjmuję';
  }
  const b = dlaBobka(s, p, h, cnt, nast); if (b) return b; let x = null, xv = 0; for (const k of h) { const t = cel(R(k)), v = keepv(k); if (t !== p && v < xv) { xv = v; x = { k, q: t }; } } return x ?? 'wróć';
}

// --- napisy ---
const KTO_DAT = (s, q) => q === 0 ? 'tobie' : ['', 'Botowi', 'Lewemu', 'Górnemu', 'Prawemu'][s.n === 2 ? 1 : s.n === 3 && q === 2 ? 4 : q + 1];
function opis(s, r) {
  const p = s.tura; if (typeof r === 'string' && r[0] === 'z') return `zbiera ${NAZWA[+r.slice(1)]}`;
  if (s.faza === 'wrzuc') return r === 'bobek' ? 'woła Bobka' : r === 'nie wrzucam' ? 'nic nie wrzuca' : `wrzuca ${karta(r)} do Kapelusza`;
  if (s.faza === 'wyjmij') return r === 'nie wyjmuję' ? 'nic nie wyjmuje' : `wyjmuje ${karta(r)} z Kapelusza`;
  if (r === 'wróć') return ''; return `Bobek kradnie mu ${p === 0 || r.q === 0 || s.odk ? karta(r.k) : 'zakrytą kartę'} i daje ${KTO_DAT(s, r.q)} prosto do ręki`;
}
const etykieta = (s, r) => typeof r === 'number' ? karta(r) : r[0] === 'z' ? `Zbieram ${KROT[+r.slice(1)]}` : r === 'bobek' ? 'Bobek: daj komuś kartę' : r === 'wróć' ? 'Jednak nie Bobek' : r === 'nie wrzucam' ? 'Nie wrzucam' : r === 'nie wyjmuję' ? 'Nie wyjmuję' : `${karta(r.k)} dla: ${imie(s, r.q)}`;
const zbiera = (s, p) => RANGI.filter(r => s.claim[r] === p);

const G = {
  id: 'kapelusz', nazwa: 'Kapelusz Czarodzieja', krotko: 'Koop: wrzucacie karty do Kapelusza i wyjmujecie, aż każdy zbierze swoje czwórki, zanim skończy się zegar', plik: 'spec-coop-klimat/coop-klimat-muminki-kapelusz.txt', talia: 'fiolet',
  wersja: 'Zapowiedzieć można tylko rangę, którą masz w ręce. Czwórki z rozdania leżą od razu. Kto dostanie czwartą kartę od Bobka, kładzie czwórkę od razu. Bobek raz na grę dla całego stołu; jego karta idzie zakryta (widzi ją tylko dający i biorący). Zaczynasz ty.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'rund', nazwa: 'Zegar', lista: [['8', POZ[8]], ['9', POZ[9]], ['7', POZ[7]], ['6', POZ[6]]] },
    { id: 'rece', nazwa: 'Ręce', lista: [['zakryte', 'zakryte (jak w zasadach)'], ['odkryte', 'odkryte (młodsze dzieci)']] }],
  mecz: o => ({ n: +o.osob, rund: +o.rund, odk: o.rece === 'odkryte', ok: null }),
  rozdaj(m, l) {
    const d = tasuj(TALIA.slice(), l), hat = d.splice(0, 2), rece = Array.from({ length: m.n }, () => []); d.forEach((k, i) => rece[i % m.n].push(k));
    const s = { n: m.n, imiona: m.n === 2 ? ['Ty', 'Bot'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'], rund: m.rund, odk: m.odk, rece, hat, claim: Array(15).fill(-1), W: rece.map(() => Array(15).fill(0)),
      czw: [], T: 0, tura: 0, faza: 'wrzuc', zap: false, wrz: 0, bob: false, pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
    for (let p = 0; p < m.n; p++) poloz(s, p); s.zd = []; return s;
  },
  ruchy, graj, zdarzenia: s => s.zd.slice(), opis, etykieta,
  tokeny: (s, r) => s.n === 2 ? ['k' + r.k] : ['k' + r.k, 'q' + r.q],
  wynik(s) { return { punkty: Array(s.n).fill(s.wygrana ? 1 : 0), opis: `<strong>${s.wygrana ? 'Kapelusz pusty, ręce puste' : `W rękach i w Kapeluszu zostało ${kart(s.rece.flat().length + s.hat.length)}`}</strong>` }; },
  zamknij(m, s) { m.ok = s.wygrana; m.czw = s.czw.length; m.runda = runda(s); },
  koniecMeczu: m => m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? `Wygrana: osiem czwórek w ${m.runda}. rundzie z ${m.rund}` : `Przegrana: czwórek ${m.czw} z 8` },
  tytul: m => `Zegar: ${POZ[m.rund]}`, bezPunktow: true, jednostka: 'szansa na wygraną, w punktach procentowych', testM: 40,
  losuj(s, kto, l) { // nieznane: cudze ręce (rozmiary jawne)
    const d = kopia(s), pula = []; if (s.odk) return d; s.rece.forEach((h, p) => { if (p !== kto) pula.push(...h); }); tasuj(pula, l); let i = 0; s.rece.forEach((h, p) => { if (p !== kto) { d.rece[p] = pula.slice(i, i + h.length); i += h.length; } }); return d; },
  ocena: s => Array(s.n).fill(s.wygrana ? 100 : s.czw.length * 10 - s.T),
  rada: s => rada(s), szybki: (s, L) => rada(s) ?? L[0],
  sam: s => !s.koniec && ruchy(s).length === 1,
  etap: s => s.faza,
  jawny: () => true,
  widok(s, ja, U) {
    const ikR = r => r > 10 ? U.zk({ 11: 'mi', 12: 'mg', 13: 'mu', 14: 'para' }[r]) : '', g = {}, czwo = p => s.czw.filter(c => c.p === p).map(c => KROT[c.r]), panel = p => `${kart(s.rece[p].length)} · zbiera: ${zbiera(s, p).map(r => ikR(r) + KROT[r]).join(', ') || 'nic'}${czwo(p).length ? ` · ${U.zk('czw')} odczarowane: ${czwo(p).join(', ')}` : ''}`;
    const bob = s.faza === 'bob' && U.gram && s.n > 2;
    for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { nazwa: imie(s, p), info: bob ? U.cel('q' + p, `${panel(p)} · dostaje od Bobka`, 'stos') : panel(p), karty: s.odk || s.koniec ? U.tekst(s.rece[p]) : '' };
    const kap = s.hat.length ? `<div class="karty">${s.hat.map(k => U.kz(k)).join(' ')}</div>` : '<div class="opis">pusty</div>';
    const wolne = RANGI.filter(r => s.claim[r] < 0 && !s.czw.some(c => c.r === r)).map(r => ikR(r) + KROT[r]);
    const pyt = s.koniec ? '' : !U.gram ? `${imie(s, s.tura)} ${s.faza === 'wyjmij' ? 'wyjmuje' : 'wrzuca'}.` : s.faza === 'wrzuc' ? `Twoja tura: ${s.zap ? '' : 'możesz zapowiedzieć rangę, '}wrzuć kartę do Kapelusza (dotknij karty w ręce) albo „Nie wrzucam”${s.bob ? '' : '; albo Bobek'}.`
      : s.faza === 'wyjmij' ? (s.hat.length > CAP ? 'W Kapeluszu są cztery karty: jedną musisz wyjąć (nie tę właśnie wrzuconą).' : 'Wyjmij jedną kartę z Kapelusza (nie tę właśnie wrzuconą) albo „Nie wyjmuję”.') : `Bobek: dotknij karty z ręki${s.n > 2 ? ' i gracza, który ją dostanie' : ', dostanie ją Bot'}.`;
    return { info: [`${U.zk('zeg')} runda <b>${runda(s)}</b> z ${s.rund}`, `${U.zk('czw')} czwórki <b>${s.czw.length}</b> z 8`, `${U.zk('bob')} Bobek ${s.bob ? 'użyty' : 'jest'}`, `niezapowiedziane: ${wolne.join(' ') || 'nic'}`], gracze: g,
      srodek: `<div class="opis">${U.zk('kap')} Kapelusz (${s.hat.length}${s.hat.length > CAP ? ', za dużo' : ` z ${CAP}`})</div>${kap}`,
      reka: `<div class="opis">${panel(ja)}</div>${U.reka(s.rece[ja])}`, pytanie: pyt };
  },
  wyjasnij: () => ['Talia: 32 karty, 7 8 9 10 W D K A. Dwie leżą odkryte w Kapeluszu, resztę rozdano. Cel: osiem czwórek (cztery takie same), zanim skończy się zegar.',
    'Tura: 1) wolno zapowiedzieć „zbieram …” (jedna nowa ranga na turę; zapowiedziana jest twoja do końca, dwie osoby nie zbierają tego samego); 2) wolno wrzucić jedną kartę do Kapelusza; 3) wolno wyjąć jedną inną niż właśnie wrzucona. W Kapeluszu zostają najwyżej trzy: gdy są cztery, wyjąć trzeba. Cztery takie same w ręce: leżą przed tobą.',
    'Poza tym, kto co zbiera, o kartach cisza. Runda = każdy raz; po każdej rundzie zegar o jedną kartę krótszy.',
    'Bobek (raz na grę): zamiast wrzucania i wyjmowania dajesz komuś jedną kartę prosto do ręki.',
    'Podpowiedzi: zbieraj to, czego masz najwięcej; wrzucaj to, co zbiera następny; niezapowiedziane trzymaj, aż się wyjaśni.'],
  karty: s => [...s.rece.flat(), ...s.hat, ...s.czw.flatMap(c => [0, 1, 2, 3].map(x => x * 16 + c.r))], zbior: TALIA,
};
export default G;
