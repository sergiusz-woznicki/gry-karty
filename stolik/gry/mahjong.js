// Mahjong pasjans (solo, otwarty): pary wolnych kart tej samej rangi, schowek. Zasady: gry/wybrane/solo-mahjong-pasjans.txt, sim/mj-pasjans.js.
import { R, talia, karta, kart } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
const SCH = { normalny: 1, latwo: 2, trudno: 0 };
// wolna: wierzchnia karta kolumny skrajnej albo takiej, której sąsiad (lewy lub prawy) nie jest wyższy
const wolne = h => { const n = h.length, f = []; for (let c = 0; c < n; c++) if (h[c] && (c === 0 || c === n - 1 || h[c - 1] <= h[c] || h[c + 1] <= h[c])) f.push(c); return f; };
const wys = s => s.k.map(x => x.length), gora = (s, c) => s.k[c][s.k[c].length - 1];
function ruchyM(s) { const f = wolne(wys(s)), L = [];
  for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (R(gora(s, f[i])) === R(gora(s, f[j]))) L.push({ t: 'p', a: gora(s, f[i]), b: gora(s, f[j]) });
  for (const c of f) for (const x of s.sch) if (R(x) === R(gora(s, c))) L.push({ t: 'c', a: gora(s, c), b: x });
  if (s.sch.length < s.C) for (const c of f) L.push({ t: 's', a: gora(s, c) }); return L; }
const zdejmij = (s, k) => { for (const c of s.k) if (c[c.length - 1] === k) { c.pop(); return; } throw new Error('karta nie jest wierzchnia'); };
const zostalo = s => s.k.reduce((a, c) => a + c.length, 0) + s.sch.length;
// solver z symulatora (DFS, pamięć stanów): pierwszy ruch rozwiązania albo null
function rozwiaz(s, LIM = 60000) { const seen = new Set(); let n = 0; const st = { k: s.k.map(c => c.slice()), sch: s.sch.slice(), C: s.C };
  const rec = () => { if (!zostalo(st)) return true; if (++n > LIM) return null; const key = wys(st).join(',') + '|' + st.sch.map(R).sort().join(','); if (seen.has(key)) return false; seen.add(key);
    const M = ruchyM(st).sort((a, b) => (a.t === 's') - (b.t === 's')); for (const m of M) { const k0 = st.k.map(c => c.slice()), s0 = st.sch.slice(); graj(st, m); const r = rec(); st.k = k0; st.sch = s0; if (r) return [m]; if (r === null) return null; } return false; };
  const r = rec(); return r && r !== true ? r[0] : null; }
function graj(s, m) { zdejmij(s, m.a); if (m.t === 'p') zdejmij(s, m.b); else if (m.t === 'c') s.sch.splice(s.sch.indexOf(m.b), 1); else s.sch.push(m.a); }
const G = {
  id: 'mahjong', nazwa: 'Mahjong pasjans', krotko: 'Solo, otwarty: zdejmujesz pary wolnych kart tej samej rangi', plik: 'wybrane/solo-mahjong-pasjans.txt',
  wersja: 'pełne zasady. Podpowiedź szuka rozwiązania do końca (gdy się da).',
  opcje: [{ id: 'poziom', nazwa: 'Poziom', lista: [['normalny', 'normalnie: 1 schowek'], ['latwo', 'łatwo: 2 schowki'], ['trudno', 'trudno: bez schowka (nie każde rozdanie da się rozwiązać)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const t = tasuj(talia(), l), s = { n: 1, C: SCH[m.o.poziom], k: Array.from({ length: 13 }, (_, i) => t.slice(i * 4, i * 4 + 4)), sch: [], zdj: [], ost: null, tura: 0, pauza: 0, koniec: false, wygrana: false }; return s; },
  ruchy: s => s.koniec ? [] : ruchyM(s),
  graj(s, m) { graj(s, m); s.ost = m; if (m.t !== 's') s.zdj.push(m.a, m.b); if (!zostalo(s)) { s.koniec = true; s.wygrana = true; } else if (!ruchyM(s).length) s.koniec = true; },
  wynik(s) { const z = zostalo(s); return { punkty: [-z], opis: s.wygrana ? '<strong>Wygrana</strong>: stół pusty' : `<strong>Koniec</strong>: brak ruchów, zostało ${kart(z)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Zostało ${kart(-m.punkty[0])}` } : null,
  losuj: s => JSON.parse(JSON.stringify(s)), jawna: true,
  rada: s => rozwiaz(s),
  ocena: s => [s.wygrana ? 10 : -zostalo(s)],
  // rozsądny gracz z symulatora: patrzy ruch naprzód (ile par i wolnych kart potem)
  szybki(s, L, l) { let b = L[0], bv = -1e9; for (const m of L) { const d = { k: s.k.map(c => c.slice()), sch: s.sch.slice(), C: s.C }; graj(d, m); const v = ruchyM(d).filter(x => x.t !== 's').length * 2 + wolne(wys(d)).length - d.sch.length * 3 + (m.t === 's' ? -6 : m.t === 'c' ? 4 : 0) + l(); if (v > bv) { bv = v; b = m; } } return b; },
  tokeny: (s, m) => m.t === 's' ? ['k' + m.a, 'schowek'] : ['k' + m.a, 'k' + m.b],
  etykieta: (s, m) => m.t === 's' ? `${karta(m.a)} do schowka` : `para ${karta(m.a)} ${karta(m.b)}${m.t === 'c' ? ' (ze schowka)' : ''}`, opis: (s, m) => G.etykieta(s, m),
  potwierdz: (s, m) => m.t === 's' ? 'Do schowka' : 'Zdejmij parę',
  etap: () => 'gra', bezPunktow: true, bezDziennika: true, jednostka: 'karty, które zostały (minus)', tytul: () => 'Mahjong pasjans', testM: 4,
  widok(s, ja, U) {
    const f = new Set(wolne(wys(s))), kol = s.k.map((c, i) => `<div class="mjk">${c.map((k, j) => j === c.length - 1 && f.has(i) ? U.kz(k) : `<span class="karta odk">${karta(k)}</span>`).join('') || '<span class="karta pusta">·</span>'}</div>`).join('');
    const sch = s.C ? `<div class="opis">schowek (${s.sch.length}/${s.C})</div><div class="karty">${s.sch.map(k => U.kz(k)).join('')}${U.gram && s.sch.length < s.C ? U.cel('schowek', 'do schowka', 'kosz') : ''}</div>` : '';
    return { info: [`zostało <b>${zostalo(s)}</b>`, s.C ? `schowek ${s.sch.length}/${s.C}` : 'bez schowka'], srodek: `<div class="mj">${kol}</div>`, reka: sch,
      pytanie: s.koniec ? '' : 'Zdejmij dwie wolne karty tej samej rangi (wolne da się kliknąć).' };
  },
  wyjasnij: () => ['13 kolumn, wszystko odkryte. Na wąskim ekranie kolumny leżą jako wiersze: wierzchnia karta z prawej.', '<b>Wolna</b>: wierzchnia karta kolumny skrajnej albo takiej, której sąsiad (lewy lub prawy, na wąskim ekranie: wiersz nad lub pod) ma tyle samo kart lub mniej.', 'Ruch: zdejmij dwie wolne karty tej samej rangi (kolor obojętny).', '<b>Schowek</b>: wolną kartę wolno tam odłożyć; schodzi tylko w parze z wolną kartą tej samej rangi.', 'Wygrana: stół i schowek puste.'],
  karty: s => [...s.k.flat(), ...s.sch, ...s.zdj], talia: talia(),
};
export default G;
