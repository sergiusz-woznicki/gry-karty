// Zielnik Paszczaka (Muminki, talia z roślinami): osiem roślin, na każdej wycieczce wziąć dokładnie tyle lew, ile pokazuje roślina; towarzysze dają moce.
// Zasady: gry/spec-coop-klimat/coop-klimat-muminki-zielnik.txt, sim/zielnik.js. Silnik jak w The Emissary (gry/emissary.js), rośliny stałe z talie.js.
import { S, R, K, talia, kolor, karta, karty, usun, minPo, maxPo, ile_ } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { rozdziel } from '../../wspolne/lewy.js'; import { ROSLINY } from '../talie.js';
const DOR = { A: 'Mała Mi', K: 'Muminek', Q: 'Panna Migotka', J: 'Tatuś' }, CO = { A: 'ta lewa na odwrót', K: 'wymień kartę z następną zakrytą ścieżki', Q: 'odkryj całą ścieżkę', J: 'wymień kartę z kapeluszem w ciemno' }, TYT = ['', '', '', '', 'bukiecik', 'zielnik (łatwy)', 'wystawa', 'Paszczak wzruszony', 'nowy gatunek'];
const PLANTY = Object.keys(ROSLINY).map(Number), TALIA = talia(2, 10).filter(k => !ROSLINY[k]), N9 = 9, gracze = s => s.rece.length, biez = s => s.sciezka[s.t], nast = s => s.t + 3, widac = (s, i) => i < s.t + 3 || s.szpieg || s.cala;
const nazwaR = k => `${karta(k)} ${ROSLINY[k]}`, joker = j => j > 1 ? 'Włóczykij' : 'Ryjek';
export const bijeW = (s, k, w) => S(k) === S(w) ? R(k) > R(w) : S(k) === s.atu; // k odpowiada na kartę ścieżki w
const wygrana = s => s.gl.some(x => bijeW(s, x.k, biez(s))), brak = s => s.cel - s.wygrane, ktoZaczyna = s => (s.wybiera + s.t) % gracze(s);
function nowaLewa(s) { s.gl = []; s.odwr = false; s.faza = 'lewa'; s.tura = ktoZaczyna(s); if (s.tura !== 0 && mozliwi(s).length) { s.faza = 'przed'; s.tura = 0; } }
// towarzyszy używa gracz 0 (wspólna decyzja), przed lewą
function mozliwi(s) { if (s.gl.length || s.wybor) return []; const d = s.doradcy; return ['A', 'K', 'Q', 'J'].filter(x => d[x] && (x === 'A' ? !s.odwr : x === 'K' ? nast(s) < N9 && (s.cala || !s.szpieg) : x === 'Q' ? (s.cala ? !s.sakwaOdk : !s.szpieg && nast(s) < N9) : s.rece[0].length)); }
const G = {
  id: 'zielnik', nazwa: 'Zielnik Paszczaka', krotko: 'Osiem roślin: na każdej wycieczce weź dokładnie tyle lew, ile pokazuje roślina (w stronę The Emissary i For Northwood!)', plik: 'spec-coop-klimat/coop-klimat-muminki-zielnik.txt', talia: 'rosliny',
  wersja: 'solo albo koop z botem. Towarzyszy (Mała Mi, Muminek, Panna Migotka, Tatuś) używam ja: wspólna decyzja, bot się zgadza; Muminek i Tatuś wymieniają moją kartę. Jokery Włóczykij i Ryjek: „Włóczykij” pierwszy, potem „Ryjek”; wybiera tylko ja, po nieudanej wycieczce. Wygrana gra: od sześciu roślin w zielniku. Ręce odkryte tylko we dwoje.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['1', 'solo'], ['2', 'koop z botem']] }, { id: 'sciezka', nazwa: 'Ścieżka', lista: [['3', 'widać trzy karty naprzód'], ['9', 'cała ścieżka odkryta (łatwiej)'], ['9o', 'cała ścieżka i ręce odkryte (najłatwiej)']] }],
  mecz(o, l) { return { n: +o.osob, kr: PLANTY.slice().sort((a, b) => R(a) - R(b)), zdobyte: [], stracone: [], doradcy: { A: 0, K: 0, Q: 0, J: 0 }, zostalo: tasuj(['A', 'K', 'Q', 'J'].flatMap(x => [x, x, x, x]), l), jokery: 2, lista: [] }; }, nazwy: m => m.n === 1 ? ['Ty'] : ['Ty', 'Partner'],
  rozdaj(m, los) {
    const z = m.zostalo.slice(), nowi = z.splice(0, 2), doradcy = { ...m.doradcy }; for (const x of nowi) doradcy[x]++; const t = tasuj(TALIA.slice(), los), rece = Array.from({ length: m.n }, () => t.splice(0, N9)), sciezka = t.splice(0, N9), kapelusz = t.shift();
    const s = { n: m.n, rece, sciezka, kapelusz, reszta: t, kr: m.kr.slice(), doradcy, nowi, zostalo: z, jokery: m.jokery, cala: m.o.sciezka !== '3', otw: m.o.sciezka === '9o' && m.n === 2, szpieg: false, sakwaOdk: false, sakwaZna: -1, znane: [], wybor: null, t: 0, gl: [], ost: null, wygrane: 0, cel: 0, atu: null, krol: null, sug: null, wyniki: [], zeszlo: [], braki: rece.map(() => [0, 0, 0, 0, 0]), odwr: false, pauza: 0, koniec: false, jok: false, wybiera: m.nr % m.n, faza: 'roslina' };
    s.tura = s.wybiera; if (m.n === 2 && s.kr.length > 1) { s.faza = 'sugestia'; s.tura = 1 - s.wybiera; } return s;
  },
  ruchy(s) {
    if (s.faza === 'sugestia') return ['wyżej', 'niżej', 'nic']; if (s.faza === 'roslina') return s.kr.map((_, i) => 'R' + i); if (s.faza === 'joker') return ['joker', 'przepada']; if (s.wybor) return s.rece[0].slice();
    if (s.faza === 'przed') return ['dalej', ...mozliwi(s)]; const r = s.rece[s.tura], f = r.filter(k => S(k) === S(biez(s))), L = (f.length ? f : r).slice(); return s.tura === 0 ? [...L, ...mozliwi(s)] : L;
  },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'sugestia') { s.sug = r; s.faza = 'roslina'; s.tura = s.wybiera; return; }
    if (s.faza === 'roslina') { s.krol = s.kr.splice(+r.slice(1), 1)[0]; s.cel = R(s.krol); s.atu = S(s.krol); nowaLewa(s); return; }
    if (s.faza === 'joker') { s.jok = r === 'joker'; s.koniec = true; return; }
    if (s.wybor) { const x = s.wybor; s.wybor = null; usun(s.rece[0], r); if (x === 'K') { const i = nast(s), k = s.sciezka[i]; s.rece[0].push(k); s.sciezka[i] = r; s.znane.push(i); } else { s.rece[0].push(s.kapelusz); s.kapelusz = r; s.sakwaZna = 0; } s.braki[0].fill(0); return; }
    if (r === 'dalej') { s.faza = 'lewa'; s.tura = ktoZaczyna(s); return; }
    if (typeof r === 'string') { s.doradcy[r]--; if (r === 'A') s.odwr = true; else if (r === 'Q') { if (s.cala) s.sakwaOdk = true; else s.szpieg = true; } else s.wybor = r; return; }
    const w = biez(s); usun(s.rece[p], r); s.zeszlo.push(r); s.gl.push({ p, k: r }); if (S(r) !== S(w)) s.braki[p][S(w)] = 1; if (s.gl.length < gracze(s)) { s.tura = (p + 1) % gracze(s); return; }
    const ok = wygrana(s) !== s.odwr; if (ok) s.wygrane++; s.wyniki.push(ok); s.ost = { w, gl: s.gl, ok, odwr: s.odwr }; s.t++; s.gl = []; if (s.t < N9) { nowaLewa(s); if (s.faza !== 'przed') s.pauza++; return; }
    if (s.wygrane !== s.cel && s.jokery) { s.faza = 'joker'; s.tura = 0; } else s.koniec = true;
  },
  wynik(s) { const ok = s.wygrane === s.cel; return { punkty: Array(s.n).fill(ok ? 1 : 0), opis: `<strong>${nazwaR(s.krol)}: ${ok ? 'do zielnika' : s.jok ? 'nieudana, ale roślina wraca do rzędu' : 'nieznaleziona'}</strong><br>wziętych lew ${s.wygrane} z ${s.cel}` }; },
  // roślina w zielniku i zachowani towarzysze; trudniejsza roślina warta trochę więcej
  ocena(s) { const ok = s.wygrane === s.cel, r = s.krol ? R(s.krol) : 5, tr = s.n === 1 ? [0, 0, 8, 4, 0, 0, 0, 4, 10, 18][r] : [0, 0, 18, 10, 4, 0, 0, 0, 2, 6][r], z = s.kr.length ? 1 : 0; return Array(s.n).fill((ok ? 100 + tr : s.jok ? 25 : -3 * Math.abs(s.wygrane - s.cel)) + z * (s.doradcy.A * 12 + s.doradcy.K * 8 + s.doradcy.J * 5 + s.doradcy.Q * 3)); },
  zamknij(m, s) { const ok = s.wygrane === s.cel; if (ok) m.zdobyte.push(s.krol); else if (!s.jok) m.stracone.push(s.krol); else m.jokery--; m.kr = ok || !s.jok ? s.kr : s.kr.concat(s.krol).sort((a, b) => R(a) - R(b)); m.doradcy = s.doradcy; m.zostalo = s.zostalo; m.lista.push({ k: s.krol, w: s.wygrane, ok, jok: s.jok, nowi: s.nowi.length }); },
  koniecMeczu(m) { if (m.kr.length) return null; const n = m.zdobyte.length; return { wygrana: n >= 6, tekst: `${ile_(n, 'roślina', 'rośliny', 'roślin')} w zielniku${TYT[n] ? ': ' + TYT[n] : ''}` }; },
  losuj(s, kto, los) {
    const d = kopia(s), pula = [], m = []; d.rece.forEach((r, p) => { if (p !== kto && !s.otw) { pula.push(...r); const b = s.braki[p]; m.push({ ile: r.length, moze: b.some(x => x) ? k => !b[S(k)] : null, daj: t => { d.rece[p] = t; } }); } });
    s.sciezka.forEach((k, i) => { if (!widac(s, i) && !(kto === 0 && s.znane.includes(i))) { pula.push(k); m.push({ ile: 1, daj: t => { d.sciezka[i] = t[0]; } }); } }); if (!s.sakwaOdk && !(s.sakwaZna === kto)) { pula.push(s.kapelusz); m.push({ ile: 1, daj: t => { d.kapelusz = t[0]; } }); }
    pula.push(...s.reszta); d.reszta = rozdziel(pula, m, los); return d;
  },
  szybki(s, L, los) {
    const los_ = t => t[Math.floor(los() * t.length)]; if (s.faza === 'sugestia') return 'nic'; if (s.faza === 'roslina') { const x = s.kr.map((k, i) => [Math.abs(R(k) - typowo(s)), 'R' + i]).sort((a, b) => a[0] - b[0]); return x[los() < .8 ? 0 : Math.floor(los() * x.length)][1]; } if (s.faza === 'joker') return 'joker';
    const b = brak(s), zost = N9 - s.t, chce = b > 0 && (b >= zost || los() < .35 + .65 * b / zost), v = k => R(k) + (S(k) === s.atu ? 10 : 0); if (s.wybor) return b / zost > .5 ? minPo(L, v) : maxPo(L, v);
    if (s.faza === 'przed') return los() < .9 || L.length < 2 ? 'dalej' : los_(L); const k = L.filter(x => typeof x === 'number'); if (k.length < L.length && los() < (zost === 1 ? .3 : .05)) return los_(L.slice(k.length)); if (los() < .08) return los_(k);
    const w = biez(s), bij = k.filter(x => bijeW(s, x, w)), nie = k.filter(x => !bijeW(s, x, w)), juz = wygrana(s), cel = chce !== s.odwr; if (juz) return cel || !nie.length ? (b > 1 && !s.odwr ? minPo(k, v) : maxPo(k, v)) : minPo(k, v); if (cel) return bij.length ? minPo(bij, v) : minPo(k, v); return nie.length ? maxPo(nie, v) : maxPo(bij, v);
  },
  kandydaci(s, L) {
    if (s.faza === 'sugestia') { const t = typowo(s), sr = s.kr.reduce((a, k) => a + R(k), 0) / s.kr.length; return [t > sr + .8 ? 'wyżej' : t < sr - .8 ? 'niżej' : 'nic']; }
    if (s.faza === 'roslina' && s.sug && s.sug !== 'nic' && L.length > 2) { const r = s.kr.map(R).sort((a, b) => a - b), med = r[(r.length - 1) >> 1]; return L.filter(x => { const v = R(s.kr[+x.slice(1)]); return s.sug === 'wyżej' ? v >= med : v <= med; }); } return L;
  },
  etap: s => s.wybor ? 'wymiana' : s.faza, bezPunktow: true, jednostka: 'roślina w zielniku = 100, zachowani towarzysze po kilka', tytul: m => `Wycieczka ${Math.min(m.nr + 1, 10)}`, testM: 60,
  etykieta: (s, r) => r[0] === 'R' ? nazwaR(s.kr[+r.slice(1)]) : r === 'joker' ? `${joker(s.jokery)}: roślina wraca do rzędu` : r === 'przepada' ? 'Niech przepadnie' : r === 'dalej' ? 'Dalej' : r === 'nic' ? 'Bez sugestii' : DOR[r] ? `${DOR[r]}${s.doradcy[r] > 1 ? ` ×${s.doradcy[r]}` : ''}: ${CO[r] + (r === 'Q' && s.cala ? ': kapelusz' : '')}` : r === 'wyżej' ? 'Wyżej' : 'Niżej',
  opis: (s, r) => s.faza === 'sugestia' ? (r === 'nic' ? 'nic nie sugeruje' : `„${r}”`) : r[0] === 'R' ? `wybiera ${nazwaR(s.kr[+r.slice(1)])}` : DOR[r] ? DOR[r] : null,
  zapisHTML: m => `<p>W zielniku <b>${m.zdobyte.length}</b>: ${karty(m.zdobyte)}<br>nieznalezione ${m.stracone.length ? karty(m.stracone) : '0'}, zostało ${m.kr.length ? karty(m.kr) : '0'}</p><table>${m.lista.map((x, i) => `<tr><td>${i + 1}.</td><td>${karta(x.k)}</td><td>${x.w} z ${R(x.k)}</td><td>${x.ok ? 'do zielnika' : x.jok ? 'wraca' : 'nieznaleziona'}</td></tr>`).join('')}</table>`,
  widok(s, ja, U, m) {
    const gra = s.atu !== null, d = s.doradcy, zna = i => widac(s, i) || (ja === 0 && s.znane.includes(i)), kol = s.sciezka.map((k, i) => i < s.t ? '' : `<span class="${i === s.t ? 'biez' : ''}${zna(i) ? '' : ' tyl'}">${zna(i) ? karta(k) : '?'}</span>`).join(''), dor = ['A', 'K', 'Q', 'J'].filter(x => d[x]).map(x => `<span class="znk">${U.zk({ A: 'mi', K: 'mu', Q: 'mg', J: 'ta' }[x])} ${DOR[x]}${d[x] > 1 ? ' ×' + d[x] : ''}${U.moc(K(3, { A: 14, K: 13, Q: 12, J: 11 }[x]))}</span>`).join(' ') || 'nikt';
    const o = s.gl.length || !s.ost ? null : s.ost, g = s.n === 2 ? { [1 - ja]: { nazwa: ja ? 'Ty' : 'Partner', info: ile_(s.rece[1 - ja].length, 'karta', 'karty', 'kart'), karty: s.otw && !s.koniec ? U.tekst(s.rece[1 - ja]) : '' } } : {}; g[ja] = { info: '' };
    const glosy = t => t.map(x => `${s.n === 2 ? (x.p === ja ? 'ty ' : 'partner ') : ''}${karta(x.k)}`).join(', ');
    return { info: [gra ? `${U.zk('ro')} cel <b>${s.cel}</b>, atu <b>${kolor(s.atu)}</b>` : `${U.zk('ro')} wybór rośliny`, ...(gra ? [`wzięte <b>${s.wygrane}</b>, lewa ${Math.min(s.t + 1, N9)} z 9`] : []), `${U.zk('ziel')} w zielniku ${m.zdobyte.length}`], gracze: g,
      srodek: (s.koniec ? '' : `<div class="kolejka">${kol}</div><div class="opis">${gra && !s.koniec && s.t < N9 ? `${U.zk('sc')} ścieżka, pierwsza karta to wyjście lasu${s.odwr ? '; <b>ta lewa liczy się na odwrót</b>' : ''}` : `${U.zk('sc')} ścieżka`}</div>`) + (s.gl.length ? `<div class="wynik">odpowiedzi: ${glosy(s.gl)}</div>` : o ? `<div class="opis">poprzednia lewa: wyjście ${karta(o.w)}, ${s.n === 1 ? 'ty ' : ''}${glosy(o.gl)}: <b>${o.ok ? (s.n === 1 ? 'twoja' : 'wasza') : 'lasu'}</b>${o.odwr ? ' (na odwrót)' : ''}</div>` : '') + `<div class="opis">towarzysze: ${dor}${gra ? '' : ` (przyszli ${s.nowi.length ? s.nowi.map(x => DOR[x]).join(' i ') : 'żadni, zostali tylko ci z poprzednich wycieczek'})`}; jokery ${s.jokery - (s.jok ? 1 : 0)}${s.sakwaOdk || s.sakwaZna === ja ? `; w kapeluszu ${karta(s.kapelusz)}` : ''}${!gra ? `<br>rośliny w rzędzie: ${s.kr.map(nazwaR).join(', ')}` : ''}${s.sug && !gra && s.sug !== 'nic' ? `<br>partner: <b>${s.sug}</b>` : ''}</div>`,
      reka: U.reka(s.rece[ja]), pytanie: s.faza === 'sugestia' ? 'Partner wybiera roślinę. Wolisz większą czy mniejszą liczbę?' : s.faza === 'roslina' ? 'Którą roślinę? Liczba: ile lew wziąć; kolor: atu.' : s.faza === 'joker' ? `Wzięte lewy: ${s.wygrane} z ${s.cel}. ${joker(s.jokery)}: roślina wraca do rzędu?` : s.wybor ? (s.wybor === 'K' ? `Którą kartę oddajesz za ${zna(nast(s)) ? karta(s.sciezka[nast(s)]) : 'następną zakrytą'}?` : 'Którą kartę oddajesz do kapelusza?') : s.faza === 'przed' ? 'Zaczyna partner. Chcesz przedtem użyć towarzysza?' : '' };
  },
  wyjasnij: s => [`Roślina ${s.krol ? nazwaR(s.krol) : ''}: trzeba wziąć dokładnie tyle lew, ile pokazuje liczba (ani mniej, ani więcej). Kolor rośliny to atu.`, 'Lewa: pierwsza karta ścieżki to wyjście lasu. Odpowiadacie do koloru; lewa wasza, gdy choć jedna karta bije wyjście (wyższa w kolorze albo atu na nie-atu).', 'Towarzysze (każdy raz, przed lewą): Mała Mi odwraca wynik lewy, Muminek wymienia twoją kartę z następną zakrytą na ścieżce, Panna Migotka odkrywa ścieżkę (gdy cała odkryta: kapelusz), Tatuś wymienia twoją kartę z kapeluszem w ciemno.', 'Włóczykij i Ryjek: każdy raz na grę, po nieudanej wycieczce. Roślina nie przepada, zostaje w rzędzie.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.sciezka, s.kapelusz, ...s.reszta], zbior: TALIA,
};
// ile lew ta ręka wygrywa zwykle (bez atu: samo starszeństwo)
const typowo = s => { const r = s.rece[s.tura], x = r.reduce((a, k) => a + (R(k) - 2) / 8, 0); return s.n === 1 ? 1 + x * .95 : 3.2 + x * .75; };
export default G;
