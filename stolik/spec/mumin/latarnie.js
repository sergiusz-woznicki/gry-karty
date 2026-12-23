// Latarnie (Muminki, obie talie): koop budowania talii 1-2 os przeciw Buce, kampania siedmiu nocy. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-latarnie.txt,
// sim/latarnie.js (bot jak gracz stamtąd). Silnik i ekran ze starego Zaciągu (git show 842867e^:stolik/gry/zaciag.js), z poprawkami z nowego: ruch bota raz w dzienniku
// razem z zakupami, „wszystko działa” zawsze do wyboru, latarnia gaśnie tylko, gdy Buka siada. Karty: fioletowa talia bez dopisku, roślinna + DRUGA (W = Tatuś zamiast Małej Mi).
import { S, R, K, ZNAK, ranga, karta, karty, kart, usun, DRUGA } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const PL = k => k >= DRUGA, koszt = k => R(k) > 10 ? 6 : R(k), MAXC = 30, ODK = 5, RODZ = ['latarnia', 'spiżarnia', 'ciepło', 'światło'];
const POST = k => R(k) === 13 ? 'Muminek' : R(k) === 12 ? 'Panna Migotka' : R(k) === 11 ? (PL(k) ? 'Tatuś' : 'Mała Mi') : '';
const nazwa = k => POST(k) ? `${karta(k)} (${POST(k)})` : karta(k);
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const CHLOD = { 1: 75, 2: 60 }, PRZ = { w: 'Włóczykij', r: 'Ryjek', h: 'Hatifnatowie', b: 'Bobek' };
const przyjaciele = noc => ['w', 'r', 'h', 'b'].slice(0, Math.min(4, noc - 1));
const NOCE = [
  ['Wyspa', 'Tatuś Muminka postanowił, że rodzina potrzebuje prawdziwego życia: wypłynęli z Doliny na wyspę daleko na morzu, na której stoi latarnia. Latarnia jest zgaszona, a w środku nikt nie mieszka. Już pierwszej nocy Muminek zobaczył na plaży ciemny kształt. Buka siedziała tam, gdzie kończyło się światło jego latarki, i patrzyła. Piasek pod nią skrzypiał od szronu.'],
  ['Harmonijka', 'Rano na brzegu leżał kawałek drewna z wyrytym znakiem Włóczykija. Włóczykij nigdy nie mówi, dokąd idzie, ale czasem przychodzi, kiedy jest potrzebny. Wieczorem z mgły dobiegła melodia. Buka przestała się kołysać i słuchała.'],
  ['To, co przynosi morze', 'Ryjek przypłynął w beczce. Twierdził, że to był wyłącznie przypadek i że wszystko, co wyrzuciło morze, należy do niego. Tatuś mierzył latarnię i zapisywał w notesie, dlaczego nie świeci. Mamusia zaczęła malować na ścianie kwiaty, bo prawdziwe na tej wyspie nie chcą rosnąć.'],
  ['Burza', 'Nad morzem stanęła burza, a z nią przypłynęła łódź pełna Hatifnatów. Szukają burzy tak, jak inni szukają domu. Przez całą noc wyspa świeciła od błyskawic, a Buka siedziała na brzegu dziwnie spokojna.'],
  ['Rybak', 'Na drugim końcu wyspy mieszka samotny Rybak. Muminek zaniósł mu tort, a Bobek, który nie wiadomo skąd się wziął, schował się Rybakowi w kapeluszu. Tej nocy Muminek postawił latarkę na kamieniu, zamiast nieść ją ze sobą. Buka podeszła bliżej niż kiedykolwiek.'],
  ['Konik morski', 'Muminek zakochał się w świetle księżyca na wodzie i w konikach morskich, które śmieją się z niego, bo jest taki okrągły. Myślał o nich tak długo, że zapomniał o latarce. Mała Mi przypomniała mu, kto na niego czeka na brzegu, i nie powiedziała tego miło.'],
  ['Światło', 'Tatuś znalazł w notesie to, czego szukał: latarnia nie świeci, bo nikt jej nie zapalił. Wspiął się na górę z zapałkami. Tej samej nocy Muminek po raz ostatni zaniósł latarkę na plażę. Buka usiadła przy świetle, a potem zaczęła się kołysać, powoli, z boku na bok, i nucić.'],
];
const TYTULY = { 3: 'Buka przestała przychodzić z daleka', 4: 'Buka przychodzi i patrzy na światło', 5: 'trawa pod Buką już nie zamarza', 6: 'Muminek się jej nie boi', 7: 'Buka jest ciepła' };
const KAMP = { '7': [1, 2, 3, 4, 5, 6, 7], '3': [1, 4, 7], '1': [1] };

export function sila(t) { const P = [0, 0, 0, 0]; for (let c = 0; c < 4; c++) { const n = t.filter(k => S(k) === c && R(k) <= 10).map(R), f = t.some(k => S(k) === c && R(k) > 10); if (!n.length && !f) continue; P[c] = n.length ? (Math.max(...n) + n.length - 1) * (f ? 2 : 1) : 1; } return P; }
const kolory = s => [0, 2, 3].filter(c => s.reka.some(k => S(k) === c));
const palR = g => g.pal === null ? 0 : R(g.pal);
const nowaLat = s => { const k = s.reka.filter(x => S(x) === 0 && R(x) <= 10 && R(x) >= 3).sort((a, b) => R(b) - R(a))[0], g = s.g[s.tura]; return k !== undefined && R(k) > palR(g) ? k : null; };

// --- przebieg ---
function dobierz(s, p, n) { const g = s.g[p], nowe = []; for (let i = 0; i < n; i++) { if (!g.talia.length) { if (!g.zuz.length) break; g.talia = tasuj(g.zuz, losS(s)); g.zuz = []; } const k = g.talia.pop(); s.reka.push(k); nowe.push(k); } return nowe; }
function uzupelnij(s) { while (s.rynek.length < ODK && s.mtalia.length) { s.rynek.push(s.mtalia.pop()); s.spod = Math.min(s.spod, s.mtalia.length); } }
function poczatek(s) {
  const p = s.tura; s.reka = []; dobierz(s, p, 5); const uz = [0, 0, 0, 0];
  for (;;) { const c = [0, 1, 2, 3].find(c => !uz[c] && s.reka.filter(k => S(k) === c).length >= 2); if (c === undefined) break; uz[c] = 1; if (!dobierz(s, p, 1).length) break; }
  Object.assign(s, { dzialy: [], mig: 0, mi: false, hat: false, harm: false, ryj: false, kupione: [], zostaje: [], zloto: 0, dzial: null, faza: 'figury' }); figury(s);
}
function figury(s) { // postacie robią swoje po kolei; Migotka i Tatuś czekają na wybór
  for (;;) { const k = s.reka.find(x => R(x) > 10 && !s.dzialy.includes(x)); if (k === undefined) { s.faza = 'zloto'; return; }
    if (R(k) === 13) { s.dzialy.push(k); const n = dobierz(s, s.tura, 1); s.zd.push(n.length ? `Muminek przyprowadza: ${nazwa(n[0])}` : 'Muminek: nie ma już kogo przyprowadzić'); continue; }
    if (R(k) === 11 && !PL(k)) { s.dzialy.push(k); if (!s.mi) s.zd.push('Mała Mi: światło w tej turze przejdzie przez mgłę'); s.mi = true; continue; }
    if (R(k) === 12) { s.dzialy.push(k); s.mig++; continue; } // Migotka patrzy na koniec tury, tuż przed Buką (jak w sim/latarnie.js)
    if (!s.g[s.tura].zuz.length) { s.dzialy.push(k); s.zd.push('Tatuś: w zużytych nic nie ma'); continue; } s.akt = k; s.faza = 'tatus'; return; }
}
function dzialaj(s, mask) {
  const p = s.tura, g = s.g[p], P = sila(s.reka); let zl = P[1]; const z = [];
  for (const c of [0, 2, 3]) if (mask >> c & 1) { zl += s.reka.filter(k => S(k) === c).length; P[c] = 0; z.push(c); }
  s.zostaje = s.reka.slice(); const w = [];
  if (P[0]) { const k = nowaLat(s); if (k !== null) { if (g.pal !== null) g.zuz.push(g.pal); w.push(`latarnia ${nazwa(k)}${g.pal !== null ? ` zamiast ${karta(g.pal)}` : ''}`); g.pal = k; usun(s.zostaje, k); } }
  if (P[2]) { const d = Math.min(MAXC, s.cieplo + P[2]) - s.cieplo; s.cieplo += d; w.push(`ciepło +${d}${d < P[2] ? ` (z ${P[2]}, więcej niż 30 nie ma)` : ''}`); }
  let L = P[3] + (s.hat ? 5 : 0);
  if (L) { if (s.mi) { s.chlod -= L; w.push(`światło ${L}${s.mgla ? ' przez mgłę (Mała Mi)' : ''}: chłód −${L}`); }
    else if (L > s.mgla) { s.chlod -= L - s.mgla; w.push(s.mgla ? `światło ${L} rozwiewa mgłę ${s.mgla}: chłód −${L - s.mgla}` : `światło ${L}: chłód −${L}`); s.mgla = 0; }
    else w.push(`światło ${L} nie przebija mgły ${s.mgla}`); }
  s.zloto = zl; s.dzial = { P: sila(s.reka), z }; w.push(`spiżarnia ${zl}`); s.zd.push(w.join(', '));
  if (s.chlod <= 0) { s.chlod = 0; s.koniec = true; s.wygrana = true; s.zd.push('<b>Buka tańczy.</b> Noc wygrana'); return; }
  s.faza = 'kupno';
}
function buka(s) {
  const g = s.g[s.tura]; if (s.harm) { s.zd.push('Buka słucha harmonijki i nic nie odkrywa'); return; }
  if (!s.mtalia.length) { s.koniec = true; s.wygrana = false; s.zd.push('<b>Talia Buki się skończyła</b>: Buka zostaje do świtu'); return; }
  const k = s.mtalia.pop(), v = Math.min(10, R(k)), c = S(k); s.spod = Math.min(s.spod, s.mtalia.length); s.out.push(k); s.ost = k; let t;
  if (c === 3) { const l = palR(g), d = Math.max(0, v - l); s.cieplo -= d; t = `Buka siada (${karta(k)}): ciepło −${d}${l ? `, latarnia ${karta(g.pal)} zatrzymała ${Math.min(l, v)} i gaśnie` : ''}`; if (g.pal !== null) { g.zuz.push(g.pal); g.pal = null; } }
  else if (c === 2) { s.chlod += v; t = `Buka marznie (${karta(k)}): chłód +${v}`; }
  else if (c === 0) { t = v > s.mgla ? `mgła z morza (${karta(k)}) gęstnieje do ${v}` : `mgła z morza (${karta(k)}) słabsza od tej, która wisi (${s.mgla})`; s.mgla = Math.max(s.mgla, v); }
  else if (s.rynek.length) { const m = Math.max(...s.rynek.map(koszt)), x = s.rynek.find(y => koszt(y) === m); usun(s.rynek, x); s.out.push(x); uzupelnij(s); t = `szron na wyspie (${karta(k)}): ${nazwa(x)} zamarza`; }
  else t = `szron na wyspie (${karta(k)}): wyspa pusta`;
  s.zd.push(t); if (s.cieplo <= 0) { s.koniec = true; s.wygrana = false; s.zd.push('<b>Ciepło domu się skończyło</b>: wszystko zamarza'); }
}
function koniecTury(s) {
  const g = s.g[s.tura]; g.zuz.push(...s.zostaje, ...s.kupione); s.reka = []; s.zostaje = []; s.kupione = [];
  if (s.mig && !s.harm && s.mtalia.length) { s.faza = 'migotka'; return; } poBuce(s);
}
function poBuce(s) {
  buka(s); if (s.koniec) return; s.T++; if (s.T > 300) { s.koniec = true; s.wygrana = false; return; }
  s.tura = (s.tura + 1) % s.n; poczatek(s);
}
function ruchy(s) {
  if (s.koniec) return []; const J = s.J;
  if (s.faza === 'migotka') return ['zostaw', 'spod'];
  if (s.faza === 'tatus') return [...new Set(s.g[s.tura].zuz), 'nic'];
  if (s.faza === 'zloto') { const k = kolory(s), L = []; for (let m = 0; m < 16; m++) if (!(m & 2) && [0, 2, 3].every(c => !(m >> c & 1) || k.includes(c))) L.push('z' + m); if (J.h && !s.hat) L.push('hatif'); if (J.b && s.mgla) L.push('bobek'); return L; }
  if (s.faza === 'kupno') { if (s.ryj) return s.rynek.slice(); const L = s.rynek.filter(x => koszt(x) <= s.zloto); if (J.r && s.rynek.length) L.push('ryjek'); L.push('koniec'); return L; }
  const L = [...new Set(s.zostaje), 'nie']; if (J.w && !s.harm) L.push('wloczykij'); return L;
}
function graj(s, r) {
  s.zd = []; s.ruch++;
  if (s.faza === 'migotka') { const t = s.mtalia.pop(); if (r === 'spod') { s.mtalia.unshift(t); s.spod++; } else s.mtalia.push(t); s.mig--; if (r === 'spod' && s.mig && s.mtalia.length > 1) return; s.mig = 0; s.faza = 'buka'; return poBuce(s); }
  if (s.faza === 'tatus') { s.dzialy.push(s.akt); s.akt = null; if (r !== 'nic') { usun(s.g[s.tura].zuz, r); s.reka.push(r); } s.faza = 'figury'; return figury(s); }
  if (r === 'hatif') { s.J.h = 0; s.hat = true; return; } if (r === 'bobek') { s.J.b = 0; s.mgla = 0; return; }
  if (r === 'ryjek') { s.ryj = true; return; } if (r === 'wloczykij') { s.J.w = 0; s.harm = true; return; }
  if (s.faza === 'zloto') return dzialaj(s, +r.slice(1));
  if (s.faza === 'kupno') { if (r === 'koniec') { s.faza = 'wyrzuc'; return; } if (s.ryj) { s.ryj = false; s.J.r = 0; } else s.zloto -= koszt(r); usun(s.rynek, r); s.kupione.push(r); uzupelnij(s); return; }
  if (r !== 'nie') { usun(s.zostaje, r); s.out.push(r); } koniecTury(s);
}

// --- bot: gracz z sim/latarnie.js ---
function maska(s) {
  const g = s.g[s.tura], P = sila(s.reka); let m = 0;
  for (const c of kolory(s)) { const n = s.reka.filter(k => S(k) === c).length;
    const uzyj = c === 0 ? P[0] >= 3 && palR(g) < P[0] : c === 2 ? MAXC - s.cieplo >= P[2] * .7 && P[2] > n : P[3] > (s.mi ? 0 : s.mgla) && (P[3] > n + 1 || s.chlod <= P[3]);
    if (!uzyj) m |= 1 << c; }
  return m;
}
export function rada(s) {
  if (s.koniec) return null; const L = ruchy(s), g = s.g[s.tura], J = s.J; if (L.length === 1) return L[0];
  if (s.faza === 'migotka') { const t = s.mtalia[s.mtalia.length - 1]; return (S(t) === 3 || S(t) === 2) && R(t) >= 8 && s.mtalia.length > 1 ? 'spod' : 'zostaw'; }
  if (s.faza === 'tatus') return g.zuz.slice().sort((a, b) => R(b) - R(a) || a - b)[0];
  if (s.faza === 'zloto') { const m = maska(s), light = m & 8 ? 0 : sila(s.reka)[3];
    if (J.h && !s.hat && s.chlod - light <= 5 && s.chlod - light > 0) return 'hatif';
    if (J.b && s.mgla >= 6 && !s.mi && light + (s.hat ? 5 : 0)) return 'bobek'; return 'z' + m; }
  if (s.faza === 'kupno') { const W = [2, 3, 2, 3], war = x => W[S(x)] * (R(x) > 10 ? 7 : R(x));
    if (s.ryj) return s.rynek.reduce((a, x) => koszt(x) > koszt(a) ? x : a);
    if (L.includes('ryjek') && s.rynek.some(x => R(x) >= 9) && s.T > 3 * s.n) return 'ryjek';
    let b = 'koniec', bv = 2; for (const x of L) if (typeof x === 'number' && war(x) > bv) { bv = war(x); b = x; } return b; }
  if (L.includes('wloczykij') && s.cieplo <= 12) return 'wloczykij';
  const k = s.zostaje.filter(c => R(c) <= 2 && !(S(c) === 1 && s.T < 7 * s.n)).sort((a, b) => R(a) - R(b))[0];
  return k !== undefined && g.talia.length + g.zuz.length + s.zostaje.length + s.kupione.length > 7 ? k : 'nie';
}

// --- napisy ---
function etykieta(s, r) {
  if (r === 'zostaw') return 'Zostaw na wierzchu'; if (r === 'spod') return 'Pod spód'; if (r === 'nic') return 'Nic nie biorę';
  if (r === 'hatif') return 'Hatifnatowie: +5 światła'; if (r === 'bobek') return `Bobek: mgła ${s.mgla} znika`; if (r === 'ryjek') return 'Ryjek: karta za darmo'; if (r === 'wloczykij') return 'Włóczykij: Buka nie odkrywa';
  if (r === 'koniec') return 'Koniec zapraszania'; if (r === 'nie') return 'Nic nie odsyłam';
  if (typeof r === 'number') return s.faza === 'kupno' ? (s.ryj ? `Ryjek przynosi ${nazwa(r)}` : `Zaproś ${nazwa(r)} (${koszt(r)})`) : s.faza === 'tatus' ? `Tatuś: ${nazwa(r)} na rękę` : `Odeślij ${nazwa(r)} na zawsze`;
  const m = +r.slice(1), z = [0, 2, 3].filter(c => m >> c & 1); return z.length ? `W spiżarnię: ${z.map(c => ZNAK[c]).join(' ')}` : 'Wszystko działa';
}
function opis(s, r) {
  if (s.faza === 'migotka') { const t = s.mtalia[s.mtalia.length - 1]; return `Panna Migotka: wierzch talii Buki ${karta(t)}, ${r === 'spod' ? 'pod spód' : 'zostaje'}`; }
  if (s.faza === 'tatus') return r === 'nic' ? 'Tatuś: nic ze zużytych' : `Tatuś bierze ze zużytych ${nazwa(r)}`;
  if (r === 'hatif') return 'Hatifnatowie: +5 światła w tej turze'; if (r === 'bobek') return `Bobek wynosi mgłę ${s.mgla}`; if (r === 'ryjek') return 'woła Ryjka';
  if (r === 'wloczykij') return 'Włóczykij gra na harmonijce: Buka w tej turze nie odkryje karty';
  if (s.faza === 'zloto') { const z = [0, 2, 3].filter(c => +r.slice(1) >> c & 1); return `zagrywa ${karty(s.reka.slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)))}${z.length ? `; w spiżarnię ${z.map(c => ZNAK[c]).join(' ')}` : ''}`; }
  if (s.faza === 'kupno') return r === 'koniec' ? (s.kupione.length ? 'koniec zapraszania' : 'nikogo nie zaprasza') : s.ryj ? `Ryjek przynosi z wyspy ${nazwa(r)}` : `zaprasza ${nazwa(r)} za ${koszt(r)}`;
  return r === 'nie' ? 'nic nie odsyła' : `odsyła ${nazwa(r)} na zawsze`;
}
const kb = (U, k, kl = '') => U.cel('k' + k, `${ranga(R(k))}${ZNAK[S(k)]}${R(k) === 11 ? `<small>${PL(k) ? 'Tatuś' : 'Mi'}</small>` : ''}`, `karta k${S(k)} ${kl}`);

const G = {
  id: 'latarnie', nazwa: 'Latarnie', krotko: 'Koop budowania talii 1-2 os: ogrzewacie Bukę światłem, latarnie i ciepło domu chronią; kampania siedmiu nocy (w stronę Zaciągu)', plik: 'spec-coop-klimat/coop-klimat-muminki-latarnie.txt', talia: 'fiolet',
  wersja: 'Ty grasz fioletową talią, bot roślinną (solo: fioletowa). Siłę kolorów liczy aplikacja; ty decydujesz, co idzie w spiżarnię, kogo zapraszasz i co odsyłasz. Postacie robią swoje od razu po dobraniu ręki (Muminek dobiera sam), tylko Panna Migotka na koniec tury, tuż przed Buką; Hatifnatowie i Bobek przed zagraniem, Ryjek przy zapraszaniu, Włóczykij na końcu tury. Przyjaciół macie wspólnych, każdego raz na noc.',
  opcje: [{ id: 'gracze', nazwa: 'Gracze', lista: [['2', 'we dwoje z botem'], ['solo', 'solo']] }, { id: 'kampania', nazwa: 'Kampania', lista: [['7', 'siedem nocy'], ['3', 'krócej: noce 1, 4 i 7'], ['1', 'jedna noc, bez przyjaciół']] }],
  mecz: o => ({ n: o.gracze === 'solo' ? 1 : 2, noce: KAMP[o.kampania], i: 0, wyniki: [] }),
  nazwy: m => m.n === 1 ? ['Ty'] : ['Ty', 'Bot'],
  rozdaj(m, l) {
    const noc = m.noce[m.i], mk = []; for (const d of [0, DRUGA]) for (let c = 0; c < 4; c++) for (let r = 3; r <= 13; r++) mk.push(K(c, r) + d);
    const mt = [...tasuj(mk.filter(k => R(k) > 6), l), ...tasuj(mk.filter(k => R(k) <= 6), l)], start = d => [0, 1, 2, 3].flatMap(c => [K(c, 1) + d, K(c, 2) + d]);
    const J = {}; for (const x of przyjaciele(noc)) J[x] = 1;
    const s = { n: m.n, noc, nr: m.i, ile: m.noce.length, g: Array.from({ length: m.n }, (_, p) => ({ talia: tasuj(start(p ? DRUGA : 0), l), zuz: [], pal: null })), mtalia: mt, spod: 0, rynek: [], out: [],
      reka: [], zostaje: [], kupione: [], dzialy: [], zloto: 0, dzial: null, faza: 'figury', akt: null, cieplo: MAXC, chlod: CHLOD[m.n] + 4 * (noc - 1), mgla: 0, J, mi: false, hat: false, harm: false, ryj: false,
      ost: null, ziarno: Math.floor(l() * 1e9), tura: 0, T: 0, pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
    s.chlod0 = s.chlod; uzupelnij(s); poczatek(s); s.zd = []; return s;
  },
  ruchy, graj, zdarzenia: s => s.zd.slice(), opis, etykieta,
  sam: s => !s.koniec && ruchy(s).length === 1,
  wynik(s) { const ok = !!s.wygrana; return { punkty: Array(s.n).fill(ok ? 1 : 0), ok, opis: `<strong>Noc ${s.noc}. ${NOCE[s.noc - 1][0]}: ${ok ? 'Buka zatańczyła' : 'Buka została do świtu'}</strong><br>${ok ? `ciepło domu ${s.cieplo}, w talii Buki ${kart(s.mtalia.length)}` : `chłodu Buki zostało ${s.chlod} z ${s.chlod0}`}` }; },
  zamknij(m, s, w) { m.wyniki.push([s.noc, w.ok]); m.i++; m.punkty = Array(m.n).fill(m.wyniki.filter(x => x[1]).length); },
  koniecMeczu(m) { if (m.i < m.noce.length) return null; const n = m.wyniki.filter(x => x[1]).length;
    return { wygrana: n * 2 > m.noce.length, tekst: m.noce.length === 1 ? (n ? 'Buka zatańczyła' : 'Buka została do świtu') : `Buka zatańczyła ${n} ${n === 1 ? 'raz' : 'razy'} na ${m.noce.length}${m.noce.length === 7 && TYTULY[n] ? `: ${TYTULY[n]}` : ''}.${n === 7 ? ' Latarnia na wyspie świeci, a piasek jest ciepły.' : ' Buka wróci za rok. Ona zawsze wraca.'}` }; },
  punktyNazwa: (m, i) => i ? '' : `Buka zatańczyła <b>${m.wyniki.filter(x => x[1]).length}</b>`,
  zapisHTML: m => `<p>Noce: ${m.wyniki.map(([n, ok]) => `${n}${ok ? '✓' : '✗'}`).join(' ') || 'jeszcze żadna'}${m.i < m.noce.length ? `; teraz noc ${m.noce[m.i]}` : ''}</p>`,
  tytul: m => m.i < m.noce.length ? `Noc ${m.noce[m.i]}. ${NOCE[m.noce[m.i] - 1][0]}` : 'Koniec kampanii', bezPunktow: false, jednostka: 'noc', testM: 12,
  losuj(s, kto, l) { // nieznane: kolejność talii graczy i talii Buki (3-6 na wierzchu, znane: wierzch przy Migotce i to, co poszło pod spód)
    const d = kopia(s); for (const g of d.g) tasuj(g.talia, l); const top = s.faza === 'migotka' ? d.mtalia.pop() : undefined, dol = d.mtalia.slice(0, s.spod), x = d.mtalia.slice(s.spod);
    d.mtalia = [...dol, ...tasuj(x.filter(k => R(k) > 6), l), ...tasuj(x.filter(k => R(k) <= 6), l)]; if (top !== undefined) d.mtalia.push(top); d.ziarno = Math.floor(l() * 1e9); return d; },
  ocena: s => Array(s.n).fill(s.koniec ? (s.wygrana ? 100 + s.cieplo : -s.chlod) : (s.cieplo / MAXC - s.chlod / s.chlod0) * 50),
  rada: s => rada(s), szybki: (s, L) => rada(s) ?? L[0],
  etap: s => s.faza, jawny: () => true,
  tokeny: (s, r) => ['k' + r],
  widok(s, ja, U) {
    const moja = s.tura === ja && !s.koniec && U.gram, P = sila(s.reka), lat = p => s.g[p].pal !== null ? karta(s.g[p].pal) : '—';
    const pan = p => `${U.zk('z0')} latarnia ${lat(p)} · talia ${s.g[p].talia.length}, zużyte ${s.g[p].zuz.length}`;
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { nazwa: 'Bot', info: pan(p), karty: s.tura === p && !s.koniec ? karty(s.dzial ? s.zostaje : s.reka) : '' };
    const stan = `<div class="wynik">${U.zk('bu')}${U.zk('ch')} chłód Buki <b>${Math.max(0, s.chlod)}</b> · ${U.zk('z2')} ciepło domu <b>${Math.max(0, s.cieplo)}</b>${s.mgla ? ` · ${U.zk('mg_')} mgła <b>${s.mgla}</b>` : ''}</div>`;
    const wysp = `<div class="opis">${U.zk('wy')} wyspa</div><div class="karty">${s.rynek.map(k => U.cel('k' + k, `${ranga(R(k))}${ZNAK[S(k)]}<small>${koszt(k)}</small>`, `karta k${S(k)}`)).join('')}</div>`;
    const mig = s.faza === 'migotka' ? `<div class="opis">Panna Migotka: wierzch talii Buki ${nazwa(s.mtalia[s.mtalia.length - 1])}</div>` : '';
    const tat = s.faza === 'tatus' && s.tura === ja ? `<div class="opis">twoje zużyte</div><div class="karty">${[...new Set(s.g[ja].zuz)].sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => kb(U, k)).join('')}</div>` : '';
    const sil = s.reka.length && s.tura === ja ? `<div class="opis">${[3, 1, 2, 0].filter(c => s.reka.some(k => S(k) === c)).map(c => `${ZNAK[c]} ${U.zk('z' + c)} ${RODZ[c]} ${c === 0 ? (s.faza === 'zloto' || s.faza === 'figury' ? (nowaLat(s) !== null ? karta(nowaLat(s)) : '—') : '') : P[c]}${s.dzial && s.dzial.z.includes(c) ? ' (w spiżarnię)' : ''}`).join(', ')}${s.mi ? ' · Mała Mi: przez mgłę' : ''}${s.hat ? ' · Hatifnatowie +5' : ''}${s.faza === 'kupno' || s.faza === 'wyrzuc' ? ` · spiżarnia ${s.zloto}` : ''}</div>` : '';
    const moje = s.tura === ja && !s.koniec ? (s.dzial ? s.zostaje : s.reka) : [];
    const reka = `<div class="opis">${pan(ja)}</div><div class="karty">${moje.slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => kb(U, k)).join('')}</div>${s.kupione.length && s.tura === ja ? `<div class="opis">zaproszone: ${karty(s.kupione)}</div>` : ''}`;
    const pyt = s.koniec ? '' : !moja ? 'Kolej: Bot.' : s.faza === 'migotka' ? 'Panna Migotka: zostawić tę kartę na wierzchu talii Buki czy położyć pod spód?' : s.faza === 'tatus' ? 'Tatuś: którą kartę ze zużytych weźmiesz na rękę?'
      : s.faza === 'zloto' ? 'Które kolory w spiżarnię?' : s.faza === 'kupno' ? (s.ryj ? 'Ryjek: dotknij karty na wyspie (za darmo).' : `Spiżarnia ${s.zloto}: dotknij karty na wyspie albo koniec.`) : 'Odesłać na zawsze jedną zagraną kartę? Potem Buka.';
    const przy = Object.keys(PRZ).filter(x => x in s.J).map(x => U.zk({ h: 'hat', w: 'wl', r: 'ry', b: 'bob' }[x]) + ' ' + (s.J[x] ? PRZ[x] : `<s>${PRZ[x]}</s>`));
    return { info: [...(s.ile > 1 ? [`noc ${s.nr + 1} z ${s.ile}`] : []), `talia Buki ${s.mtalia.length}`, ...(przy.length ? [`przyjaciele: ${przy.join(', ')}`] : [])], gracze: g,
      srodek: `${s.ruch === 0 && s.tura === 0 ? `<div class="opis"><i>${NOCE[s.noc - 1][1]}</i></div>` : ''}${stan}${mig}${wysp}${tat}${sil}`, reka, pytanie: pyt };
  },
  wyjasnij: s => ['Ręka: 5 kart, +1 za każdy kolor, którego masz co najmniej dwie (raz na kolor). Zagrywasz całą. Siła koloru: najwyższa liczba + 1 za każdą inną jego liczbę; figury podwajają raz; same figury: 1.',
    '♦ spiżarnia: zapraszasz karty z wyspy (koszt = liczba, figura 6), idą na zużyte. ♠ światło: zmniejsza chłód Buki. ♥ ciepło domu, najwyżej 30. Kolor poza ♦ możesz zamienić w spiżarnię: każda jego karta to 1.',
    '♣ latarnia: twoja najwyższa ♣ od 3 do 10 staje przed tobą, gdy jest wyższa od stojącej (stara na zużyte). Gdy Buka siada w twojej turze, latarnia zatrzymuje tyle chłodu, ile ma, i gaśnie.',
    'Mgła: światło silniejsze od mgły rozwiewa ją i grzeje tylko nadwyżką; słabsze nic nie robi. Postacie: K Muminek dobiera kartę, D Panna Migotka na koniec tury ogląda wierzch talii Buki (może pod spód), W Mała Mi (fioletowa): światło przez mgłę, W Tatuś (roślinna): karta ze zużytych na rękę.',
    'Po turze możesz odesłać na zawsze jedną zagraną kartę. Potem Buka odkrywa kartę (figura 10): ♠ siada (ciepło spada, minus latarnia), ♥ marznie (chłód rośnie), ♣ mgła (wyższa zostaje), ♦ szron: najdroższa karta wyspy zamarza.',
    'Wygrana: chłód 0. Przegrana: ciepło 0 albo koniec talii Buki. Przyjaciele (wspólni, raz na noc, od nocy 2 po jednym): Włóczykij (Buka nie odkrywa), Ryjek (karta z wyspy za darmo), Hatifnatowie (+5 światła), Bobek (mgła znika). Kampania: noce coraz zimniejsze (+4 chłodu).'],
  karty: s => [...s.g.flatMap(g => [...g.talia, ...g.zuz, ...(g.pal !== null ? [g.pal] : [])]), ...(s.dzial ? s.zostaje : s.reka), ...s.kupione, ...s.rynek, ...s.mtalia, ...s.out],
  zbior: s => { const t = []; for (const d of [0, DRUGA]) for (let c = 0; c < 4; c++) for (let r = 3; r <= 13; r++) t.push(K(c, r) + d); for (let p = 0; p < (s ? s.n : 2); p++) for (let c = 0; c < 4; c++) t.push(K(c, 1) + p * DRUGA, K(c, 2) + p * DRUGA); return t; },
};
export default G;
