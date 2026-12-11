// Skat oficerski: we dwoje, każdy gra z ośmiu stosików „odkryta na zakrytej”. Zasady: gry/wybrane/tt-skat-oficerski.txt.
import { S, R, talia, kolor, lew as lewT, ile, oczka, silaSkat, koniecPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { nowaGraLewowa, poloz, doKoloru, szybkaKarta, szybkaNaOczka, srodekLewy } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj, wyzsze, zOdz, odz, punktyPB, opisKontraktu, ostatnieOdzywki, wycena, rozsadne, szybkaOdzywka } from '../wspolne/licytacja.js';
const T32 = talia(7), WALET = [3, 0, 1, 2], MIANA = 'CDHSN';
// stos[p][i] = [wierzch | null, spód | null]; rece[p] = wierzchy, z nich się gra
const ustaw = s => { s.rece = s.stos.map(t => t.map(x => x[0]).filter(x => x !== null)); }, nazwa = s => s.ramsch ? 'Ramsch' : s.atu === 4 ? (s.lewy_ ? 'BA' : 'Grand') : kolor(s.atu);
const widac = (s, p) => s.faza !== 'atu' ? 8 : p === s.namer ? 4 : s.namer === 1 - s.rozd ? 0 : 4; // ile stosików wyłożono do chwili nazywania atu
const WAGI = [[7.95, .53, .11, .49, .4, .22], [8.16, 0, 0, .47, .41, .19]], WAGIB = [[0, -.57, -.07, -.45, -.4, -.3], [0, 0, 0, -.47, -.39, -.28]], wyceniacz = s => m => wycena(s.rece[s.tura], m, WAGI) + wycena(s.rece[1 - s.tura], m, WAGIB); // widać też osiem kart przeciwnika
const G = {
  id: 'oficer', nazwa: 'Skat oficerski', krotko: 'Skat we dwoje z ośmiu stosików: zagrana karta odsłania następną', plik: 'wybrane/tt-skat-oficerski.txt',
  wersja: 'na oczka (do 10 punktów) albo na lewy z licytacją (do 100). Bez Arlekina i Admirała. Stosiki z kartą pod spodem mają grubszą dolną krawędź.',
  opcje: [{ id: 'wersja', nazwa: 'Wersja', lista: [['lewy', 'na lewy, z licytacją'], ['oczka', 'na oczka, jak skat']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }),
  kolorKarty: (s, k) => !s.lewy_ && R(k) === 11 && s.atu !== null ? s.atu : S(k), silaKarty: (s, k) => s.lewy_ ? R(k) : R(k) === 11 ? 20 + WALET[S(k)] : silaSkat(k),
  rozdaj(m, los) {
    const t = tasuj(T32.slice(), los), rozd = (m.start + m.nr) & 1, l = m.o.wersja === 'lewy', s = nowaGraLewowa([[], []], null, 1 - rozd);
    Object.assign(s, { stos: [0, 1].map(p => Array.from({ length: 8 }, (_, i) => [t[p * 16 + i * 2], t[p * 16 + i * 2 + 1]])), rozd, lewy_: l, namer: 1 - rozd, nazwal: null, ramsch: false, oczka: [0, 0], K: 0, faza: l ? 'licytacja' : 'atu' }); if (l) s.lic = nowaLicytacja(); ustaw(s); return s;
  },
  ruchy: s => s.faza === 'licytacja' ? ['pas', ...wyzsze(s.lic, 8, 16)] : s.faza === 'atu' ? [...MIANA, 'pas'] : doKoloru(G, s),
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'licytacja') { const w = licytuj(s, r, 2); if (w === 'pasy') s.koniec = s.pasy = true; if (w === 'kontrakt') { const { p: q, o } = s.lic.ost, z = zOdz(o); Object.assign(s, { faza: 'gra', rozgrywa: q, K: z.w, atu: z.m, tura: q }); } return; }
    if (s.faza === 'atu') { if (r !== 'pas') Object.assign(s, { faza: 'gra', atu: MIANA.indexOf(r), nazwal: p }); else if (p === 1 - s.rozd) s.namer = s.tura = s.rozd; else Object.assign(s, { faza: 'gra', atu: 4, ramsch: true, tura: 1 - s.rozd }); return; }
    s.stos[p].find(x => x[0] === r)[0] = null; const w = poloz(G, s, r); if (w < 0) return; for (const x of s.ost.lewa) s.oczka[w] += oczka(x.k);
    for (const t of s.stos) for (const x of t) if (x[0] === null && x[1] !== null) { x[0] = x[1]; x[1] = null; } for (const b of s.braki) b.fill(0); ustaw(s); if (!s.rece[0].length) s.koniec = true;
  },
  wynik(s) {
    const N = ['Ty', 'Bot'], punkty = [0, 0]; if (s.pasy) return { punkty, opis: '<strong>Same pasy</strong><br>rozdaje się jeszcze raz' };
    if (s.lewy_) { const q = s.rozgrywa, lw = s.lewy[q], [r, o] = punktyPB(s.K, lw); punkty[q] = r; punkty[1 - q] = o; return { punkty, opis: `<strong>${s.K}${odz('1' + MIANA[s.atu]).slice(1)} ${N[q].toLowerCase()}: ${opisKontraktu(s.K, lw)}</strong><br>${lewT(lw)}, punkty ${punkty.join(' : ')}` }; }
    const [a, b] = s.oczka, w = s.ramsch ? (a === b ? -1 : a < b ? 0 : 1) : a === b ? 1 - s.nazwal : a > b ? 0 : 1, x = 1 - w; if (w >= 0) punkty[w] = s.ramsch ? 2 : !s.lewy[x] ? 4 : s.oczka[x] < 30 ? 3 : 2;
    return { punkty, opis: `<strong>${nazwa(s)}: ${w < 0 ? 'po równo' : `${N[w]} +${punkty[w]}`}</strong><br>oczka ${a} : ${b}${s.ramsch ? ' (wygrywa mniej)' : ''}` };
  },
  zamknij(m, s) { if (s.pasy) { m.historia.pop(); m.nr--; m.start ^= 1; } }, koniecMeczu: m => koniecPartii(m, m.o.wersja === 'lewy' ? 100 : 10),
  losuj(s, kto, los) { // zakryte są wszystkie spody, także własne; przed nazwaniem atu także to, czego jeszcze nie rozdano
    const d = kopia(s), pula = [], gdzie = []; d.stos.forEach((t, p) => t.forEach((x, i) => { if (x[1] !== null) { pula.push(x[1]); gdzie.push([x, 1]); } if (x[0] !== null && i >= widac(s, p)) { pula.push(x[0]); gdzie.push([x, 0]); } })); tasuj(pula, los); gdzie.forEach(([x, j], i) => { x[j] = pula[i]; }); ustaw(d); return d;
  },
  szybki(s, L, los) {
    const p = s.tura, r = s.faza === 'atu' ? s.stos[p].slice(0, 4).map(x => x[0]) : s.rece[p];
    if (s.faza === 'licytacja') return szybkaOdzywka(L, wyceniacz(s), los); if (s.faza === 'atu') { const dl = c => ile(r, k => S(k) === c), naj = [0, 1, 2, 3].reduce((a, b) => dl(b) > dl(a) ? b : a); return ile(r, k => R(k) === 11) + dl(naj) < 3 && los() < .5 ? 'pas' : MIANA[naj]; }
    return s.lewy_ ? szybkaKarta(G, s, L, los, { chce: s.rozgrywa === p ? s.lewy[p] < s.K : true }) : s.ramsch ? szybkaKarta(G, s, L, los, { chce: false }) : szybkaNaOczka(G, s, L, los, { wart: oczka });
  },
  kandydaci: (s, L) => s.faza === 'licytacja' ? rozsadne(L, wyceniacz(s), 1.5) : L,
  kolumny: s => s.faza === 'licytacja' ? 5 : 0, etap: s => s.faza, etykieta: (s, r) => s.faza === 'atu' ? (r === 'pas' ? 'pas' : r === 'N' ? 'Grand (atu tylko walety)' : kolor(MIANA.indexOf(r))) : odz(r),
  opis: (s, r) => s.faza === 'licytacja' ? odz(r) : s.faza === 'atu' ? (r === 'pas' ? 'nie nazywa atu' : `atu ${G.etykieta(s, r)}`) : null,
  widok(s, ja, U) {
    const b = 1 - ja, lic = s.faza === 'licytacja', rzedy = (p, klik) => `<div class="stosy${klik ? '' : ' obce'}">${s.stos[p].map((x, i) => i >= widac(s, p) ? '<span class="tyl">?</span>' : x[0] === null ? `<span class="${x[1] === null ? 'pusty' : 'tyl'}">${x[1] === null ? '' : '?'}</span>` : klik ? U.kz(x[0], x[1] === null ? '' : 'pod') : `<span class="karta k${S(x[0])}${x[1] === null ? '' : ' pod'}">${U.karta(x[0]).replace(/<[^>]+>/g, '')}</span>`).join('')}</div>`;
    const inf = p => lic ? ostatnieOdzywki(s, p) : s.faza === 'atu' ? '' : `${lewT(s.lewy[p])}${s.lewy_ ? '' : `, <b>${s.oczka[p]}</b> oczek`}`, rola = p => s.lewy_ ? (s.rozgrywa === p ? 'rozgrywa' : '') : s.nazwal === p ? 'nazywał atu' : '';
    return { info: [lic || s.pasy ? 'licytacja' : s.faza === 'atu' ? 'wybór atu' : s.lewy_ ? `kontrakt <b>${s.K}${odz('1' + MIANA[s.atu]).slice(1)}</b>` : `${s.atu === 4 ? '' : 'atu '}<b>${nazwa(s)}</b>`, ...(s.lewy_ && s.faza === 'gra' ? [`lewy <b>${s.lewy[s.rozgrywa]}</b> z ${s.K}`] : [])], gracze: { [b]: { rola: rola(b), info: inf(b), karty: s.koniec && !s.pasy ? '' : rzedy(b, false) }, [ja]: { rola: rola(ja), info: inf(ja) } },
      srodek: s.faza === 'gra' ? srodekLewy(s, U, 2, ja) : s.faza === 'atu' && s.rozd === s.tura ? '<div class="wynik">Przeciwnik nie nazwał atu.</div>' : '', reka: s.koniec && !s.pasy ? '' : rzedy(ja, true), pytanie: lic ? 'Ile z 16 lew weźmiesz i w jakim atu?' : s.faza === 'atu' ? 'Nazwij atu, widząc tylko te cztery karty.' : s.ramsch ? 'Ramsch: wygrywa, kto zbierze mniej oczek.' : '' };
  },
  karty: s => [...s.stos.flat(2).filter(x => x !== null), ...s.zeszlo], talia: T32,
};
export default G;
