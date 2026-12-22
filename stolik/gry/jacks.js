// Jacks' Dream (Ákos Plesznivy): otwarty pasjans, czwórki od asa do ósemki i cztery walety do położenia spać. Zasady: gry/wybrane/solo-jacks-dream.txt, sim/jacks.mjs.
import { R, K, talia, karta, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
// kolumna: lista rzeczy od spodu; rzecz: { g: [karty jednej wartości] } | { p: karta } (poduszka, zakryta) | { j: walet }
const BEZ = 120, WALETY = [0, 1, 2, 3].map(x => K(x, 11)), LICZBY = talia(1, 8), gora = c => c[c.length - 1];
const zJ = c => c.some(x => x.j !== undefined), lozko = c => c.length === 3 && c[0].p !== undefined && c[1].j !== undefined && c[2].p !== undefined;
function doloz(s, c, x) { const t = gora(c); if (x.g && t && t.g && R(t.g[0]) === R(x.g[0])) { t.g.push(...x.g); if (t.g.length === 4) { const [p, ...r] = t.g; c[c.length - 1] = { p }; s.odl.push(...r); } } else c.push(x); }
const moznaJ = (s, c) => !zJ(c) || (s.o.trudnosc !== 'trudniej' && gora(c).p !== undefined);
function ruchyJ(s, solver) {
  const L = [], pusta = s.k.findIndex(c => !c.length);
  if (s.reka.length) s.k.forEach((c, d) => { if (moznaJ(s, c) && (!solver || c.length || d === pusta)) L.push({ z: -1, d }); });
  s.k.forEach((c, z) => { const x = gora(c); if (x) s.k.forEach((e, d) => { if (d === z) return; const t = gora(e);
    if (!t) { if (!solver || (c.length > 1 && d === pusta)) L.push({ z, d }); return; }
    if (x.j !== undefined ? moznaJ(s, e) : t.j !== undefined || (x.g && t.g && R(t.g[0]) === R(x.g[0]))) L.push({ z, d }); }); });
  return L; }
function grajJ(s, { z, d }) { if (z < 0) s.k[d].push({ j: s.reka.shift() }); else doloz(s, s.k[d], s.k[z].pop()); }
const poduszek = s => s.k.reduce((a, c) => a + c.filter(x => x.p !== undefined).length, 0), spia = s => s.k.filter(lozko).length;
const wygrana = s => spia(s) === 4 && !s.reka.length;
const znak = x => x.p !== undefined ? 'P' : x.j !== undefined ? 'J' : R(x.g[0]) + (x.g.length > 1 ? 'x' + x.g.length : ''), klucz = (s, sort) => { const c = s.k.map(x => x.map(znak).join('.')); return (sort ? c.sort() : c).join('|'); };
// szukanie drogi: najpierw najlepiej wyglądające ustawienia, z pamięcią; droga zostaje, żeby podpowiedź nie liczyła od nowa
const oc = s => { let w = 3 * poduszek(s) + 1.5 * s.reka.length; for (const c of s.k) { if (!c.length) w += 2; c.forEach((x, i) => { if (x.g) w += (x.g.length - 1) * .7; else if (x.j !== undefined) w -= .3 * i; }); if (c.length > 1 && c[0].p !== undefined && c[1].j !== undefined) w += lozko(c) ? 3 : 1; } return w; };
const DROGA = new Map();
export function rozwiaz(s0, LIM = 40000) {
  const kd = x => x.o.trudnosc + klucz(x), k0 = kd(s0); if (DROGA.has(k0)) return DROGA.get(k0); const kub = new Map(), byl = new Set([klucz(s0, true)]); let max = -1e9, n = 0;
  const wstaw = (s, g, od, m) => { const v = Math.round(4 * (oc(s) - g * .06)); if (!kub.has(v)) kub.set(v, []); kub.get(v).push({ s, g, od, m }); max = Math.max(max, v); }; wstaw({ o: s0.o, k: kopia(s0.k), reka: s0.reka.slice(), odl: [] }, 0, null, null);
  for (;;) { while (max > -400 && !kub.get(max)?.length) max--; if (max <= -400 || ++n > LIM) return null; const w = kub.get(max).pop();
    for (const m of ruchyJ(w.s, true)) { const y = { o: s0.o, k: kopia(w.s.k), reka: w.s.reka.slice(), odl: [] }; grajJ(y, m); const q = klucz(y, true); if (byl.has(q)) continue; byl.add(q);
      if (!wygrana(y)) { wstaw(y, w.g + 1, w, m); continue; }
      const dr = [m]; for (let x = w; x.od; x = x.od) dr.unshift(x.m); if (DROGA.size > 5000) DROGA.clear(); const t = kopia(s0); for (const r of dr) { DROGA.set(kd(t), r); grajJ(t, r); } return dr[0]; } } }
const G = {
  id: 'jacks', nazwa: 'Jacks\' Dream', krotko: 'Spokojny pasjans na odkrytych kartach: z czwórek robisz poduszki i kładziesz spać cztery walety', plik: 'wybrane/solo-jacks-dream.txt',
  wersja: 'pełne zasady. Podpowiedź szuka drogi do końca (gdy ją znajdzie). 120 ruchów bez nowej poduszki kończy rozdanie.',
  opcje: [{ id: 'trudnosc', nazwa: 'Trudność', lista: [['zwykla', 'zwykła'], ['trudniej', 'trudniej: w kolumnie najwyżej jeden walet']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const t = tasuj(LICZBY.slice(), l), s = { n: 1, o: m.o, k: [[], [], [], [], []], reka: WALETY.slice(), odl: [], tura: 0, pauza: 0, koniec: false, wygrana: false, ost: null, bez: 0 };
    t.forEach((k, i) => doloz(s, s.k[i < 30 ? i % 5 : i === 30 ? 0 : 4], { g: [k] })); return s; },
  ruchy: s => s.koniec ? [] : ruchyJ(s),
  graj(s, m) { const p = poduszek(s); grajJ(s, m); s.ost = m; s.bez = poduszek(s) > p ? 0 : s.bez + 1; if (wygrana(s)) s.koniec = s.wygrana = true; else if (s.bez >= BEZ || !ruchyJ(s).length) s.koniec = true; },
  wynik(s) { const z = 4 - spia(s); return { punkty: [s.wygrana ? 0 : -Math.max(1, z)], opis: s.wygrana ? '<strong>Wygrana</strong>: wszyscy śpią' : `<strong>Koniec</strong>: ${s.bez >= BEZ ? `${BEZ} ruchów bez nowej poduszki` : 'brak ruchów'}, ${ile_(poduszek(s), 'poduszka', 'poduszki', 'poduszek')} z 8, śpi ${spia(s)} z 4` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Nie śpi ${-m.punkty[0]} z 4` } : null,
  losuj: s => kopia(s), jawna: true, rada: s => rozwiaz(s), ocena: s => [s.wygrana ? 20 : poduszek(s) + spia(s)],
  szybki(s, L, l) { const b = L.filter(m => m.z >= 0 && gora(s.k[m.z]).g && gora(s.k[m.d])?.g), z = b.length ? b : l() < .8 ? L.filter(m => m.z >= 0) : L; return (z.length ? z : L)[Math.floor(l() * (z.length || L.length))]; },
  tokeny: (s, m) => [m.z < 0 ? 'reka' : 'z' + m.z, 'c' + m.d],
  etykieta(s, m) { const x = m.z < 0 ? { j: s.reka[0] } : gora(s.k[m.z]); return `${x.g ? x.g.map(karta).join(' ') : x.j !== undefined ? karta(x.j) : 'poduszka'}${m.z < 0 ? ' z ręki' : ''} na ${s.k[m.d].length ? '' : 'pustą '}kolumnę ${m.d + 1}`; }, opis: (s, m) => G.etykieta(s, m),
  bezPunktow: true, bezDziennika: true, jednostka: 'walety, które nie śpią (minus)', testM: 4,
  widok(s, ja, U) {
    const L = U.gram ? ruchyJ(s) : [], zr = new Set(L.map(m => m.z)), dok = new Set(L.map(m => m.d));
    const rzecz = (x, akt, i) => { const h = x.g ? x.g.map(karta).join(' ') : x.j !== undefined ? karta(x.j) : 'zzz', kl = `karta ${x.p !== undefined ? 'podusz' : x.j !== undefined ? 'walet' : ''}`; return akt && zr.has(i) ? U.cel('z' + i, h, kl) : `<span class="${kl}">${h}</span>`; };
    const kol = s.k.map((c, i) => `<div class="otk">${c.map((x, j) => rzecz(x, j === c.length - 1, i)).join('')}${dok.has(i) ? U.cel('c' + i, `<small>${c.length ? '▼' : 'pusta'}</small>`, 'dol') : c.length ? '' : '<span class="karta pusta">·</span>'}</div>`).join('');
    return { info: [`poduszki <b>${poduszek(s)}</b> : 8`, `śpią <b>${spia(s)}</b> : 4`, ...(s.bez >= 60 ? [`bez poduszki <b>${s.bez}</b>/${BEZ}`] : [])],
      srodek: `<div class="ot jacks">${kol}</div>`, reka: s.reka.length ? `<div class="karty">${zr.has(-1) ? U.cel('reka', s.reka.map(karta).join(' ') + '<small>walet z ręki</small>') : s.reka.map(karta).join(' ')}</div>` : '',
      pytanie: s.koniec ? '' : 'Kliknij wierzch kolumny albo walety, potem miejsce (▼).' }; },
  wyjasnij: () => ['Karty tej samej wartości leżące razem to stos: przenosi się go w całości, na kartę tej samej wartości, na waleta albo na pustą kolumnę.', 'Cztery karty jednej wartości zamieniają się w poduszkę (zzz). Poduszkę kładziesz tylko na waleta albo na pustą kolumnę; na poduszkę wolno położyć tylko waleta.', 'Walet z ręki idzie na dowolną kolumnę bez waleta albo na poduszkę i już nie wraca. Na waleta można położyć wszystko oprócz drugiego waleta. W trudniejszej grze w kolumnie jest najwyżej jeden walet.', 'Wygrana: cztery kolumny, w każdej od spodu poduszka, walet, poduszka.'],
  karty: s => [...s.k.flat().flatMap(x => x.g || [x.p ?? x.j]), ...s.reka, ...s.odl], talia: [...LICZBY, ...WALETY],
};
export default G;
