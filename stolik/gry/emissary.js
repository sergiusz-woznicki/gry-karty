// The Emissary: osiem królestw, w każdym wygrać dokładnie tyle debat, ile na karcie; doradcy dają moce. Zasady: gry/wybrane/tt-the-emissary.txt.
import { S, R, K, talia, kolor, karta, karty, ile, usun, minPo, maxPo, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { rozdziel } from '../wspolne/lewy.js';
const DOR = { A: 'As, błazen', K: 'Król, kupiec', Q: 'Dama, szpieg', J: 'Walet, przemytnik' }, CO = { A: 'odwróć debatę', K: 'wymień kartę z kolejką', Q: 'odkryj kolejkę', J: 'wymień kartę z sakwą' }, TYT = ['', '', '', '', 'poseł', 'ambasador', 'kanclerz', 'mąż stanu', 'legenda'];
const N9 = 9, gracze = s => s.rece.length, biez = s => s.kolejka[s.t], nast = s => s.t + 3, widac = (s, i) => i < s.t + 3 || s.szpieg || s.cala;
export const bijeW = (s, k, w) => S(k) === S(w) ? R(k) > R(w) : S(k) === s.atu; // k odpowiada na głos władcy w
const wygrana = s => s.gl.some(x => bijeW(s, x.k, biez(s))), brak = s => s.cel - s.wygrane, ktoZaczyna = s => (s.wybiera + s.t) % gracze(s);
function nowaDebata(s) { s.gl = []; s.odwr = false; s.faza = 'debata'; s.tura = ktoZaczyna(s); if (s.tura !== 0 && mozliwi(s).length) { s.faza = 'przed'; s.tura = 0; } }
// doradców używa człowiek (gracz 0), przed debatą
function mozliwi(s) { if (s.gl.length || s.wybor) return []; const d = s.doradcy; return ['A', 'K', 'Q', 'J'].filter(x => d[x] && (x === 'A' ? !s.odwr : x === 'K' ? nast(s) < N9 && (s.cala || !s.szpieg) : x === 'Q' ? (s.cala ? !s.sakwaOdk : !s.szpieg && nast(s) < N9) : s.rece[0].length)); }
const ileDor = s => s.doradcy.A + s.doradcy.K + s.doradcy.Q + s.doradcy.J;
const G = {
  id: 'emissary', nazwa: 'The Emissary', krotko: 'Osiem królestw: w każdym wygraj dokładnie tyle debat, ile trzeba (w stronę The Emissary i For Northwood! Wila Su)', plik: 'wybrane/tt-the-emissary.txt',
  wersja: 'solo albo koop z botem. Kolory królestw po dwa z każdego. Doradców używasz ty (kupiec i przemytnik wymieniają twoją kartę). Wygrana gra: co najmniej 6 królestw.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['1', 'solo'], ['2', 'koop z botem']] }, { id: 'kolejka', nazwa: 'Kolejka władcy', lista: [['3', 'widać trzy karty naprzód'], ['9', 'cała odkryta (łatwiej)']] }],
  mecz(o, l) { const c = tasuj([0, 0, 1, 1, 2, 2, 3, 3], l); return { n: +o.osob, kr: c.map((x, i) => K(x, i + 2)), zdobyte: [], stracone: [], doradcy: { A: 0, K: 0, Q: 0, J: 0 }, zostalo: ['A', 'K', 'Q', 'J'].flatMap(x => [x, x, x, x]), jokery: 2, lista: [] }; }, nazwy: m => m.n === 1 ? ['Ty'] : ['Ty', 'Partner'],
  rozdaj(m, los) {
    const z = tasuj(m.zostalo.slice(), los), nowi = z.splice(0, 2), doradcy = { ...m.doradcy }; for (const x of nowi) doradcy[x]++; const w = new Set(m.kr.concat(m.zdobyte, m.stracone)), t = tasuj(talia(2, 10).filter(k => !w.has(k)), los), rece = Array.from({ length: m.n }, () => t.splice(0, N9)), kolejka = t.splice(0, N9), sakwa = t.shift();
    const s = { n: m.n, rece, kolejka, sakwa, reszta: t, kr: m.kr.slice(), doradcy, nowi, zostalo: z, jokery: m.jokery, cala: m.o.kolejka === '9', szpieg: false, sakwaOdk: false, sakwaZna: -1, znane: [], wybor: null, t: 0, gl: [], ost: null, wygrane: 0, cel: 0, atu: null, krol: null, sug: null, wyniki: [], braki: rece.map(() => [0, 0, 0, 0, 0]), odwr: false, pauza: 0, koniec: false, jok: false, wybiera: m.nr % m.n, faza: 'krolestwo' };
    s.tura = s.wybiera; if (m.n === 2 && s.kr.length > 1) { s.faza = 'sugestia'; s.tura = 1 - s.wybiera; } return s;
  },
  ruchy(s) {
    if (s.faza === 'sugestia') return ['wyżej', 'niżej', 'nic']; if (s.faza === 'krolestwo') return s.kr.map((_, i) => 'R' + i); if (s.faza === 'joker') return ['joker', 'przepada']; if (s.wybor) return s.rece[0].slice();
    if (s.faza === 'przed') return ['dalej', ...mozliwi(s)]; const r = s.rece[s.tura], f = r.filter(k => S(k) === S(biez(s))), L = (f.length ? f : r).slice(); return s.tura === 0 ? [...L, ...mozliwi(s)] : L;
  },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'sugestia') { s.sug = r; s.faza = 'krolestwo'; s.tura = s.wybiera; return; }
    if (s.faza === 'krolestwo') { s.krol = s.kr.splice(+r.slice(1), 1)[0]; s.cel = R(s.krol); s.atu = S(s.krol); nowaDebata(s); return; }
    if (s.faza === 'joker') { s.jok = r === 'joker'; s.koniec = true; return; }
    if (s.wybor) { const x = s.wybor; s.wybor = null; usun(s.rece[0], r); if (x === 'K') { const i = nast(s), k = s.kolejka[i]; s.rece[0].push(k); s.kolejka[i] = r; s.znane.push(i); } else { s.rece[0].push(s.sakwa); s.sakwa = r; s.sakwaZna = 0; } s.braki[0].fill(0); return; }
    if (r === 'dalej') { s.faza = 'debata'; s.tura = ktoZaczyna(s); return; }
    if (typeof r === 'string') { s.doradcy[r]--; if (r === 'A') s.odwr = true; else if (r === 'Q') { if (s.cala) s.sakwaOdk = true; else s.szpieg = true; } else s.wybor = r; return; }
    const w = biez(s); usun(s.rece[p], r); s.gl.push({ p, k: r }); if (S(r) !== S(w)) s.braki[p][S(w)] = 1; if (s.gl.length < gracze(s)) { s.tura = (p + 1) % gracze(s); return; }
    const ok = wygrana(s) !== s.odwr; if (ok) s.wygrane++; s.wyniki.push(ok); s.ost = { w, gl: s.gl, ok, odwr: s.odwr }; s.t++; s.gl = []; if (s.t < N9) { nowaDebata(s); if (s.faza !== 'przed') s.pauza++; return; }
    if (s.wygrane !== s.cel && s.jokery) { s.faza = 'joker'; s.tura = 0; } else s.koniec = true;
  },
  wynik(s) { const ok = s.wygrane === s.cel; return { punkty: Array(s.n).fill(ok ? 1 : 0), opis: `<strong>${karta(s.krol)}: ${ok ? 'królestwo zdobyte' : s.jok ? 'nieudane, ale joker je zatrzymał' : 'królestwo przepadło'}</strong><br>wygranych debat ${s.wygrane} z ${s.cel}` }; },
  // zdobyte królestwo i zachowani doradcy; trudniejsze królestwo warte trochę więcej
  ocena(s) { const ok = s.wygrane === s.cel, r = s.krol ? R(s.krol) : 5, tr = s.n === 1 ? [0, 0, 8, 4, 0, 0, 0, 4, 10, 18][r] : [0, 0, 18, 10, 4, 0, 0, 0, 2, 6][r], z = s.kr.length ? 1 : 0; return Array(s.n).fill((ok ? 100 + tr : s.jok ? 25 : -3 * Math.abs(s.wygrane - s.cel)) + z * (s.doradcy.A * 12 + s.doradcy.K * 8 + s.doradcy.J * 5 + s.doradcy.Q * 3)); },
  zamknij(m, s) { const ok = s.wygrane === s.cel; if (ok) m.zdobyte.push(s.krol); else if (!s.jok) m.stracone.push(s.krol); else m.jokery--; m.kr = ok || !s.jok ? s.kr : s.kr.concat(s.krol).sort((a, b) => R(a) - R(b)); m.doradcy = s.doradcy; m.zostalo = s.zostalo; m.lista.push({ k: s.krol, w: s.wygrane, ok, jok: s.jok }); },
  koniecMeczu(m) { if (m.kr.length) return null; const n = m.zdobyte.length; return { wygrana: n >= 6, tekst: `${ile_(n, 'królestwo', 'królestwa', 'królestw')}${TYT[n] ? ': ' + TYT[n] : ''}` }; },
  losuj(s, kto, los) {
    const d = kopia(s), pula = [], m = []; d.rece.forEach((r, p) => { if (p !== kto) { pula.push(...r); const b = s.braki[p]; m.push({ ile: r.length, moze: b.some(x => x) ? k => !b[S(k)] : null, daj: t => { d.rece[p] = t; } }); } });
    s.kolejka.forEach((k, i) => { if (!widac(s, i) && !(kto === 0 && s.znane.includes(i))) { pula.push(k); m.push({ ile: 1, daj: t => { d.kolejka[i] = t[0]; } }); } }); if (!s.sakwaOdk && !(s.sakwaZna === kto)) { pula.push(s.sakwa); m.push({ ile: 1, daj: t => { d.sakwa = t[0]; } }); }
    pula.push(...s.reszta); d.reszta = rozdziel(pula, m, los); return d;
  },
  szybki(s, L, los) {
    const los_ = t => t[Math.floor(los() * t.length)]; if (s.faza === 'sugestia') return 'nic'; if (s.faza === 'krolestwo') { const x = s.kr.map((k, i) => [Math.abs(R(k) - typowo(s)), 'R' + i]).sort((a, b) => a[0] - b[0]); return x[los() < .8 ? 0 : Math.floor(los() * x.length)][1]; } if (s.faza === 'joker') return 'joker';
    const b = brak(s), zost = N9 - s.t, chce = b > 0 && (b >= zost || los() < .35 + .65 * b / zost), v = k => R(k) + (S(k) === s.atu ? 10 : 0); if (s.wybor) return b / zost > .5 ? minPo(L, v) : maxPo(L, v);
    if (s.faza === 'przed') return los() < .9 || L.length < 2 ? 'dalej' : los_(L); const k = L.filter(x => typeof x === 'number'); if (k.length < L.length && los() < (zost === 1 ? .3 : .05)) return los_(L.slice(k.length)); if (los() < .08) return los_(k);
    const w = biez(s), bij = k.filter(x => bijeW(s, x, w)), nie = k.filter(x => !bijeW(s, x, w)), juz = wygrana(s), cel = chce !== s.odwr; if (juz) return cel || !nie.length ? (b > 1 && !s.odwr ? minPo(k, v) : maxPo(k, v)) : minPo(k, v); if (cel) return bij.length ? minPo(bij, v) : minPo(k, v); return nie.length ? maxPo(nie, v) : maxPo(bij, v);
  },
  kandydaci(s, L) {
    if (s.faza === 'sugestia') { const t = typowo(s), sr = s.kr.reduce((a, k) => a + R(k), 0) / s.kr.length; return [t > sr + .8 ? 'wyżej' : t < sr - .8 ? 'niżej' : 'nic']; }
    if (s.faza === 'krolestwo' && s.sug && s.sug !== 'nic' && L.length > 2) { const r = s.kr.map(R).sort((a, b) => a - b), med = r[(r.length - 1) >> 1]; return L.filter(x => { const v = R(s.kr[+x.slice(1)]); return s.sug === 'wyżej' ? v >= med : v <= med; }); } return L;
  },
  etap: s => s.wybor ? 'wymiana' : s.faza, bezPunktow: true, jednostka: 'zdobyte królestwo = 100, zachowani doradcy po kilka', tytul: m => `Wizyta ${Math.min(m.nr + 1, 10)}`, testM: 40,
  etykieta: (s, r) => r[0] === 'R' ? karta(s.kr[+r.slice(1)]) : r === 'joker' ? 'Joker: królestwo zostaje' : r === 'przepada' ? 'Niech przepadnie' : r === 'dalej' ? 'Dalej' : r === 'nic' ? 'Bez sugestii' : DOR[r] ? `${DOR[r]}${s.doradcy[r] > 1 ? ` ×${s.doradcy[r]}` : ''}: ${CO[r] + (r === 'Q' && s.cala ? ': sakwa' : '')}` : r === 'wyżej' ? 'Wyżej' : 'Niżej',
  opis: (s, r) => s.faza === 'sugestia' ? (r === 'nic' ? 'nic nie sugeruje' : `„${r}”`) : r[0] === 'R' ? `wybiera ${karta(s.kr[+r.slice(1)])}` : DOR[r] ? DOR[r] : null, zapisHTML: m => `<p>Zdobyte <b>${m.zdobyte.length}</b>: ${karty(m.zdobyte)}<br>stracone ${m.stracone.length ? karty(m.stracone) : '0'}, zostało ${m.kr.length ? karty(m.kr) : '0'}</p><table>${m.lista.map((x, i) => `<tr><td>${i + 1}.</td><td>${karta(x.k)}</td><td>${x.w} z ${R(x.k)}</td><td>${x.ok ? 'zdobyte' : x.jok ? 'joker' : 'stracone'}</td></tr>`).join('')}</table>`,
  widok(s, ja, U, m) {
    const gra = s.atu !== null, d = s.doradcy, zna = i => widac(s, i) || (ja === 0 && s.znane.includes(i)), kol = s.kolejka.map((k, i) => i < s.t ? '' : `<span class="${i === s.t ? 'biez' : ''}${zna(i) ? '' : ' tyl'}">${zna(i) ? karta(k) : '?'}</span>`).join(''), dor = ['A', 'K', 'Q', 'J'].filter(x => d[x]).map(x => `<span class="znk">${DOR[x].split(', ')[1]}${d[x] > 1 ? ' ×' + d[x] : ''}${U.moc(K(3, { A: 14, K: 13, Q: 12, J: 11 }[x]))}</span>`).join(' ') || 'nikt';
    const o = s.gl.length || !s.ost ? null : s.ost, g = s.n === 2 ? { [1 - ja]: { nazwa: ja ? 'Ty' : 'Partner', info: ile_(s.rece[1 - ja].length, 'karta', 'karty', 'kart') } } : {}; g[ja] = { info: gra ? '' : '' };
    const glosy = t => t.map(x => `${s.n === 2 ? (x.p === ja ? 'ty ' : 'partner ') : ''}${karta(x.k)}`).join(', ');
    return { info: [gra ? `cel <b>${s.cel}</b>, atu <b>${kolor(s.atu)}</b>` : 'wybór królestwa', ...(gra ? [`wygrane <b>${s.wygrane}</b>, debaty ${s.t} z 9`] : []), `zdobyte ${m.zdobyte.length}`], gracze: g,
      srodek: (s.koniec ? '' : `<div class="kolejka">${kol}</div><div class="opis">${gra && !s.koniec && s.t < N9 ? `kolejka władcy, pierwsza karta to jego głos${s.odwr ? '; <b>ta debata liczy się na odwrót</b>' : ''}` : 'kolejka władcy'}</div>`) + (s.gl.length ? `<div class="wynik">odpowiedzi: ${glosy(s.gl)}</div>` : o ? `<div class="opis">poprzednia debata: władca ${karta(o.w)}, ${s.n === 1 ? 'ty ' : ''}${glosy(o.gl)}: <b>${o.ok ? 'wasza' : 'jego'}</b>${o.odwr ? ' (na odwrót)' : ''}</div>`.replace('wasza', s.n === 1 ? 'twoja' : 'wasza') : '') + `<div class="opis">doradcy: ${dor}${gra ? '' : ` (przyszli ${s.nowi.map(x => DOR[x].split(', ')[1]).join(' i ')})`}; jokery ${s.jokery}${s.sakwaOdk || s.sakwaZna === ja ? `; w sakwie ${karta(s.sakwa)}` : ''}${!gra ? `<br>królestwa: ${karty(s.kr)}` : ''}${s.sug && !gra && s.sug !== 'nic' ? `<br>partner: <b>${s.sug}</b>` : ''}</div>`,
      reka: U.reka(s.rece[ja]), pytanie: s.faza === 'sugestia' ? 'Partner wybiera królestwo. Wolisz większą czy mniejszą liczbę?' : s.faza === 'krolestwo' ? 'Które królestwo? Liczba: ile debat wygrać; kolor: atu.' : s.faza === 'joker' ? `Wygranych ${s.wygrane} z ${s.cel}. Użyć jokera?` : s.wybor ? (s.wybor === 'K' ? `Którą kartę oddajesz za ${zna(nast(s)) ? karta(s.kolejka[nast(s)]) : 'następną zakrytą'}?` : 'Którą kartę oddajesz do sakwy?') : s.faza === 'przed' ? 'Zaczyna partner. Chcesz przedtem użyć doradcy?' : '' };
  },
  wyjasnij: s => [`Królestwo ${s.krol ? karta(s.krol) : ''}: trzeba wygrać dokładnie tyle debat, ile pokazuje liczba (ani mniej, ani więcej). Kolor królestwa to atu.`, 'Debata: pierwsza karta kolejki to głos władcy. Odpowiadacie do koloru; debata wasza, gdy choć jedna karta bije głos (wyższa w kolorze albo atu na nie-atu).', 'Doradcy (każdy raz, przed debatą): błazen odwraca wynik debaty, kupiec wymienia twoją kartę z pierwszą zakrytą w kolejce, szpieg odkrywa kolejkę, przemytnik wymienia twoją kartę z sakwą w ciemno.', 'Joker: po nieudanej wizycie królestwo nie przepada i wraca do rzędu.'],
  karty: s => [...s.rece.flat(), ...s.kolejka, s.sakwa, ...s.reszta, ...(s.ost ? [] : [])].filter(() => true), talia: null,
};
// ile debat ta ręka wygrywa zwykle (bez atu: samo starszeństwo)
const typowo = s => { const r = s.rece[s.tura], x = r.reduce((a, k) => a + (R(k) - 2) / 8, 0); return s.n === 1 ? 1 + x * .95 : 3.2 + x * .75; };
delete G.talia; export default G;
