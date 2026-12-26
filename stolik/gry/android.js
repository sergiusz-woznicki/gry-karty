// Android Whist (Tuomas Korppi, 2014), 2 os: wist, w którym partnerem jest android sterowany poleceniami. Zasady: gry/wybrane/tt-android-whist.txt, pomiary: sim/android.mjs.
// Miejsca: 0 ty, 1 android Bota, 2 twój android, 3 Bot. Człowiek widzi swoją rękę i androida rywala. Kolejność s.kier: rozdajesz ty +1, rozdaje Bot -1; wychodzi android z lewej rozdającego (zawsze android rywala rozdającego).
// Polecenia: przy dokladaniu nisko | bij | wysoko; na wyjściu, po błędzie i gdy brak koloru jest znany: 'n0'..'n3' (najniższa w kolorze), 'w0'..'w3' (najwyższa), 'nk', 'wk' (najkrótszy nieatutowy), 'nd', 'wd' (najdłuższy); 'jedyna': ostatnia karta.
// s.nie[p]: karty, których android na pewno nie ma, bo inaczej wykonałby polecenie innym zagraniem. s.blad: nieudane polecenia w tym ruchu.
import { R, S, karta, kolor, lew, maxPo, minPo, pkt, talia } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { bierze, bije, doKoloru, dowiedz, losujRece, nowaGraLewowa, poloz, srodekLewy, szybkaKarta } from '../wspolne/lewy.js';
const TAL = talia(), KOL = [3, 2, 0, 1], android = p => p === 1 || p === 2, czyj = p => p === 1 ? 3 : p === 2 ? 0 : p, pary = s => [s.lewy[0] + s.lewy[2], s.lewy[1] + s.lewy[3]], NAZ = ['Ty', 'Android Bota', 'Twój android', 'Bot'];
const poKolorze = r => /^[nw]/.test(r) && r.length === 2, kolorowe = r => /^[nw]\d$/.test(r), wKolorze = c => TAL.filter(k => S(k) === c);
/** Co android zrobi na polecenie: { k: karta albo null (błąd), nie: karty, których po tym na pewno nie ma }. */
export function wykonaj(s, r, h = s.rece[s.tura]) {
  const skraj = (c, wys) => { const f = h.filter(k => S(k) === c), k = f.length ? (wys ? maxPo : minPo)(f, R) : null; return { k, nie: wKolorze(c).filter(x => k === null || (wys ? R(x) > R(k) : R(x) < R(k))) }; };
  if (r === 'jedyna') return { k: h[0], nie: [] };
  if (poKolorze(r)) { const wys = r[0] === 'w'; if (kolorowe(r)) return skraj(+r[1], wys); const dl = r[1] === 'd', n = [0, 1, 2, 3].map(c => h.filter(k => S(k) === c).length), K = [0, 1, 2, 3].filter(c => n[c] && (dl || c !== s.atu)); if (!K.length) return { k: null, nie: [] }; const m = (dl ? Math.max : Math.min)(...K.map(c => n[c])), T = K.filter(c => n[c] === m); return T.length === 1 ? skraj(T[0], wys) : { k: null, nie: [] }; }
  const c = S(s.lewa[0].k), f = h.filter(k => S(k) === c), naj = bierze(G, s).k, bijace = k => bije(G, s, k, naj); if (r === 'nisko') return f.length ? skraj(c, false) : { k: null, nie: wKolorze(c) };
  const puste = f.length ? [] : wKolorze(c), b = (f.length ? f : h).filter(bijace); if (b.length) { const k = (r === 'bij' ? minPo : maxPo)(b, R); return { k, nie: [...puste, ...wKolorze(S(k)).filter(x => bijace(x) && (r === 'bij' ? R(x) < R(k) : R(x) > R(k)))] }; }
  if (f.length) { const x = skraj(c, false); return { k: x.k, nie: [...x.nie, ...wKolorze(c).filter(bijace)] }; } return { k: null, nie: [...puste, ...TAL.filter(k => S(k) === s.atu && bijace(k))] };
}
/** Karty, które z punktu widzenia człowieka J może mieć jego android: niewidziane, bez wykluczonych. */
export function mozliwe(s, J) { const q = J === 0 ? 2 : 1, inny = 3 - J, wid = new Set([...s.zeszlo, ...s.rece[J], ...s.rece[3 - q], ...s.wie[J].filter(x => x.p === inny).map(x => x.k)]); return TAL.filter(k => !wid.has(k) && !s.nie[q].includes(k)); }
const brak = (s, p, c) => !!s.braki[p][c]; // znany wszystkim
function dopisz(s, p, nie) { for (const k of nie) if (!s.nie[p].includes(k)) s.nie[p].push(k); for (let c = 0; c < 4; c++) if (!s.braki[p][c] && wKolorze(c).every(k => s.nie[p].includes(k) || s.zeszlo.includes(k))) s.braki[p][c] = 1; }
function poKarcie(s, k) { poloz(G, s, k); s.blad = []; if (!s.rece.some(r => r.length)) s.koniec = true; }
const OPIS = { nisko: 'nisko', bij: 'przebij', wysoko: 'wysoko', nk: '↓ najkrótszy', wk: '↑ najkrótszy', nd: '↓ najdłuższy', wd: '↑ najdłuższy', jedyna: 'ostatnia karta' }, polecenie = r => OPIS[r] || `${r[0] === 'n' ? '↓' : '↑'} ${kolor(+r[1])}`;
const G = {
  id: 'android', nazwa: 'Android Whist', krotko: 'Wist we dwoje: twoim partnerem jest android. Nie widzisz jego kart, wydajesz mu polecenia. Widzisz za to androida rywala', plik: 'wybrane/tt-android-whist.txt',
  wersja: 'pełne zasady, do 5 albo 7 punktów. Stolik pamięta, jakich kart twój android na pewno nie ma.',
  opcje: [{ id: 'do', nazwa: 'Gra do', lista: [['5', '5 punktów'], ['7', '7 punktów'], ['1', 'jedno rozdanie']] }],
  mecz: (o, l) => ({ n: 4, start: Math.floor(l() * 4) }), nazwy: () => NAZ,
  rozdaj(m, l) { const t = tasuj(TAL.slice(), l), roz = (m.start + m.nr) & 1 ? 3 : 0, kier = roz === 0 ? 1 : 3, s = nowaGraLewowa([0, 13, 26, 39].map(i => t.slice(i, i + 13)), S(t[roz * 13]), (roz + kier) % 4); Object.assign(s, { roz, kier, odkryta: t[roz * 13], blad: [], nie: [[], [], [], []], zd: [], bledy: 0 }); s.wie = [[], [], [], []]; dowiedz(s, 3 - roz, roz, s.odkryta); return s; },
  steruje: (s, p) => czyj(p), nastepny: (s, p) => (p + s.kier) % 4,
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura; if (!android(p)) return doKoloru(G, s); if (s.rece[p].length === 1) return ['jedyna'];
    const c = s.lewa.length ? S(s.lewa[0].k) : -1, doklada = c >= 0 && !s.blad.length; if (doklada && !brak(s, p, c)) return ['nisko', 'bij', 'wysoko'];
    const K = KOL.filter(x => !brak(s, p, x)), L = [...K.map(x => 'n' + x), ...K.map(x => 'w' + x), 'nk', 'wk', 'nd', 'wd'].filter(r => !s.blad.includes(r)); if (!L.length) return ['n' + S(s.rece[p][0])]; /* tylko w próbie bota, gdy wylosowana ręka przeczy wykluczeniom */ return doklada && !brak(s, p, s.atu) && c !== s.atu ? ['bij', 'wysoko', ...L] : L;
  },
  graj(s, r) {
    s.zd = []; if (typeof r === 'number') return poKarcie(s, r); const p = s.tura, { k, nie } = wykonaj(s, r), kto = NAZ[p]; dopisz(s, p, nie);
    if (k === null) { s.bledy++; s.blad.push(r); if (r === 'bij' || r === 'wysoko') s.blad.push(r === 'bij' ? 'wysoko' : 'bij'); else if (!kolorowe(r) && r !== 'nisko') s.blad.push((r[0] === 'n' ? 'w' : 'n') + r[1]); s.zd.push(`${kto}: „${polecenie(r)}”, <b>błąd</b>: ${powod(s, r)}`); return; }
    s.zd.push(`${kto}: ${r === 'jedyna' ? '' : `„${polecenie(r)}”, `}${karta(k)}`); poKarcie(s, k);
  },
  zdarzenia: s => s.zd, opis: (s, r) => typeof r === 'string' ? '' : null, jawny: (s, r) => typeof r === 'string', sam: s => G.ruchy(s)[0] === 'jedyna',
  wynik(s) { const [a, b] = pary(s), x = Math.max(0, a - 6), y = Math.max(0, b - 6); return { punkty: [x, y, 0, 0], opis: `<strong>Lewy ${a} : ${b}</strong><br>${x ? `dla ciebie ${pkt(x)}` : `dla Bota ${pkt(y)}`}` }; },
  punktyNazwa: (m, i) => i > 1 ? '' : `${i ? 'Bot' : 'Ty'} <b>${m.punkty[i]}</b>`,
  koniecMeczu(m) { const [a, b] = m.punkty; return Math.max(a, b) < +m.o.do ? null : { wygrana: a > b, tekst: `${a > b ? 'Wygrana' : 'Przegrana'} ${a} : ${b}` }; },
  losuj: (s, p, l) => { const J = czyj(p); return losujRece(G, s, J, l, { widoczne: [J === 0 ? 1 : 2], moze: q => s.nie[q].length ? k => !s.nie[q].includes(k) : null }); },
  ocena(s) { const [a, b] = pary(s); return [a - b, b - a, a - b, b - a]; },
  szybki(s, L, l) {
    if (typeof L[0] === 'number') return szybkaKarta(G, s, L, l, { razem: (a, b) => (a + b) % 2 === 0 }); if (L.length === 1) return L[0]; if (l() < .1) return L[Math.floor(l() * L.length)];
    if (s.lewa.length && !s.blad.length && L.includes('bij')) { const w = bierze(G, s).p, ost = s.lewa.length === 3, razem = w % 2 === s.tura % 2; if (razem && (ost || l() < .7)) { if (L.includes('nisko')) return 'nisko'; } else return ost || l() < .5 ? 'bij' : 'wysoko'; }
    const k = s.lewa.length ? minPo(s.rece[s.tura], x => R(x) + (S(x) === s.atu ? 30 : 0)) : szybkaKarta(G, s, s.rece[s.tura], l, { losowosc: 0, razem: (a, b) => (a + b) % 2 === 0 }), f = s.rece[s.tura].filter(x => S(x) === S(k)), r = (!s.lewa.length && k === maxPo(f, R) ? 'w' : 'n') + S(k); return L.includes(r) ? r : L[Math.floor(l() * L.length)];
  },
  etykieta: (s, r) => { const x = polecenie(r); return x[0].toUpperCase() + x.slice(1); }, kolumny: s => { const L = s.koniec ? [] : G.ruchy(s); return typeof L[0] === 'string' && L.length > 3 ? 4 : 0; },
  etap: s => android(s.tura) ? (s.blad.length ? 'blad' : s.lewa.length ? 'polecenie' : 'wyjscie') : 'gra',
  widok(s, ja, U) {
    const J = czyj(ja), moj = J === 0 ? 2 : 1, ich = 3 - moj, inny = 3 - J, [a, b] = pary(s), kon = s.koniec, M = kon ? [] : mozliwe(s, J), gracze = {}, cz = p => s.tura === p && !kon, zwis = p => s.roz === p ? 'rozdaje' : '';
    gracze[ich] = { nazwa: NAZ[ich], rola: '', info: '', karty: U.tekst(s.rece[ich]) }; gracze[inny] = { nazwa: NAZ[inny], rola: zwis(inny), info: kon ? '' : `${s.rece[inny].length} kart${s.wie[J].some(x => x.p === inny) ? `, ma ${karta(s.odkryta)}` : ''}` };
    gracze[moj] = { nazwa: NAZ[moj], rola: '', info: kon ? '' : `${s.rece[moj].length} z tych kart:`, karty: kon ? '' : U.tekst(M) };
    const P = cz(moj) && U.gram, c = s.lewa.length ? S(s.lewa[0].k) : -1;
    return { info: [`atu ${kolor(s.atu)}`, `lewy ty <b>${J === 0 ? a : b}</b>, bot <b>${J === 0 ? b : a}</b>`], gracze, srodek: srodekLewy(s, U, 4, ja), reka: kon ? U.tekst(s.rece[J]) : U.reka(s.rece[J]),
      pytanie: !U.gram ? '' : !P ? 'Twoja karta.' : s.blad.length ? 'Błąd. Powiedz androidowi, z jakiego koloru ma zagrać: ↓ najniższą, ↑ najwyższą.' : c < 0 ? 'Twój android wychodzi. Z jakiego koloru: ↓ najniższą, ↑ najwyższą?' : brak(s, moj, c) ? `Twój android nie ma ${kolor(c)}. Wydaj polecenie.` : 'Polecenie dla twojego androida:' };
  },
  wyjasnij: s => ['Ty i twój android gracie razem, naprzeciw siebie. Karty jego kolegi po fachu, androida Bota, widzisz. Bot tak samo widzi twojego androida.', '<b>Nisko</b>: najniższa karta w kolorze wyjścia. <b>Przebij</b>: najniższa, która bije lewę, także atutem, gdy nie ma koloru. <b>Wysoko</b>: najwyższa, która bije. Gdy nie może przebić, dokłada najniższą do koloru.', 'Gdy polecenia nie da się wykonać, android zgłasza błąd (słyszą to obaj) i trzeba wskazać kolor. Przy znanym braku koloru można to zrobić od razu.', '↓ to najniższa, ↑ najwyższa karta z koloru. <b>Najkrótszy</b>: kolor bez atutów, w którym ma najmniej kart. <b>Najdłuższy</b>: każdy, także atu. Przy równej długości jest błąd.', 'Przy twoim androidzie widać karty, które może jeszcze mieć. Reszta niewidzianych jest na pewno u Bota.', 'Za każdą lewę ponad 6 jest punkt.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo], talia: TAL,
};
const powod = (s, r) => r === 'nisko' ? `nie ma ${kolor(S(s.lewa[0].k))}` : kolorowe(r) ? `nie ma ${kolor(+r[1])}` : poKolorze(r) ? (r[1] === 'd' ? 'dwa najdłuższe kolory są równe' : 'nie ma jednego najkrótszego') : `nie ma ${kolor(S(s.lewa[0].k))} ani czym przebić`;
export default G;
