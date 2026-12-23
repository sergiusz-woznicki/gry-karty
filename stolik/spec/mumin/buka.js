// Buka (Muminki, talia fioletowa): Lonely Hearts we dwoje, lewowa przeciw Buce z piramidy kart. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-buka.txt, sim/buka.js.
// Dwie ręce po 13 (moja i bota-partnera), Buka: 26 kart w piramidzie 7-6-7-6. W lewie: wychodzący, drugi, potem Buka dokłada dwie karty według reguł z zasad.
import { S, R, K, talia, karta, usun, ile_, maxPo, minPo } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { losujRece, dowiedz } from '../../wspolne/lewy.js';
const QS = K(3, 12), W = [7, 6, 7, 6], OFF = [0, 7, 13, 20], NP = 26, PROG = [0, 3, 5, 8, 10], MISTRZ = 12, NOC = ['Pierwsza noc', 'Ziemia zamarza', 'Muminek przychodzi z latarką', 'Nafty coraz mniej', 'Lampa gaśnie'], JOK = ['Bobek', 'Hatifnatowie'];
const HISTORIA = 'Tatuś zabrał całą rodzinę na wyspę z latarnią, ale latarnia nie świeciła. Za to co wieczór na brzeg przychodziła Buka. Siadała i patrzyła na lampę naftową, a ziemia pod nią zamarzała na kamień. Wszyscy się jej bali, tylko Muminek chodził na plażę co noc i świecił latarką, choć wiedział, że to nie jemu Buka się przygląda. Kiedy nafta się skończyła, Buka i tak przyszła. Muminek zrozumiał wtedy, że chodziło jej o towarzystwo, nie o światło. Buka zaczęła tańczyć, a piasek pod nią już nie zamarzał.';
const COV = []; for (let r = 0; r < 4; r++) for (let i = 0; i < W[r]; i++) { const c = []; if (r < 3) (W[r] === 7 ? [i - 1, i] : [i, i + 1]).forEach(j => { if (j >= 0 && j < W[r + 1]) c.push(OFF[r + 1] + j); }); COV.push(c); }
const wolna = (b, i) => b[i] >= 0 && COV[i].every(j => b[j] < 0), widac = (s, i) => s.b[i] >= 0 && (s.kn[i] || wolna(s.b, i)), zakryte = s => { const t = []; for (let i = 0; i < NP; i++) if (s.b[i] >= 0 && !s.kn[i] && !wolna(s.b, i)) t.push(i); return t; };
const imie = p => p === 0 ? 'Ty' : p === 1 ? 'Partner' : 'Buka', serca = k => S(k) === 2;
export const LICZ = {}; const lic = k => { LICZ[k] = (LICZ[k] || 0) + 1; }, rzadu = i => OFF.findLastIndex(o => i >= o);
// Buka dokłada k kart: zasady z pliku zasad, remis: rząd bliżej (wyższy numer), potem z prawej
function bukaPlay(s, k) {
  const led = S(s.lewa[0].k), wyniki = [], przed = []; for (let i = 0; i < NP; i++) if (wolna(s.b, i)) przed.push(i);
  for (let q = 0; q < k; q++) {
    const F = []; for (let i = 0; i < NP; i++) if (wolna(s.b, i)) F.push(i); if (!F.length) break; let pick; if (q === 1 && F.some(i => !przed.includes(i))) lic('odkrytaWSrodku');
    const najw = Math.max(...s.lewa.filter(t => S(t.k) === led).map(t => R(t.k))), f = F.filter(i => S(s.b[i]) === led);
    if (f.length) { const hi = f.reduce((x, y) => R(s.b[x]) > R(s.b[y]) ? x : y); if (R(s.b[hi]) > najw) { pick = hi; lic('bijeNajwyzsza'); } else { pick = f.reduce((x, y) => R(s.b[x]) < R(s.b[y]) ? x : y); lic('nieBijeNajnizsza'); } }
    else { const lampa = F.find(i => s.b[i] === QS), kiery = F.filter(i => serca(s.b[i]));
      if (lampa !== undefined) { pick = lampa; lic('lampa'); } else if (kiery.length) { pick = kiery.reduce((x, y) => R(s.b[x]) > R(s.b[y]) ? x : y); lic('najwyzszyKier'); }
      else { const m = Math.min(...F.map(i => R(s.b[i]))), rem = F.filter(i => R(s.b[i]) === m).sort((x, y) => y - x); pick = rem[0]; lic('najnizszaKarta'); if (rem.length > 1) lic(rzadu(rem[0]) !== rzadu(rem[1]) ? 'remisBlizszyRzad' : 'remisZPrawej'); } }
    const c = s.b[pick]; s.b[pick] = -1; s.lewa.push({ p: 2, k: c }); wyniki.push(c); if (serca(c)) s.kiery = 1;
  }
  return wyniki;
}
const dozwolone = (s, p) => { const h = s.rece[p]; if (s.lewa.length) { const f = h.filter(k => S(k) === S(s.lewa[0].k)); return f.length ? f : h; } if (s.kiery) return h; const L = h.filter(k => !serca(k) && k !== QS); return L.length ? L : h; };
const zla = k => k === QS ? 50 : S(k) === 3 && R(k) > 12 ? 20 : R(k); // karta do oddania: najgorsza (jak w sim)
const oddaj = (h) => h.reduce((x, y) => zla(x) >= zla(y) ? x : y);
function kto(s) { const led = S(s.lewa[0].k); let w = s.lewa[0]; for (const t of s.lewa) if (S(t.k) === led && R(t.k) > R(w.k)) w = t; return w; }
const kara = l => l.filter(t => serca(t.k)).length + (l.some(t => t.k === QS) ? 13 : 0);
function po(s) { // po zagraniu karty przez gracza: druga karta, Buka, rozliczenie
  if (s.lewa.length < 2) { s.faza = 'gra'; s.tura = 1 - s.lewa[0].p; return; }
  const kroli = s.lewa.some(t => R(t.k) === 13), dokl = bukaPlay(s, kroli ? 1 : 2); s.zd.push(`Buka dokłada ${dokl.map(karta).join(' i ')}${kroli ? ' (Muminek siedzi przy niej: tylko jedną)' : ''}`);
  const w = kto(s), pen = kara(s.lewa); if (w.p < 2 && s.jk[w.p] && pen > 0) { s.faza = 'joker'; s.tura = w.p; return; } zamknijLewe(s, false);
}
function zamknijLewe(s, joker) {
  const w = kto(s), pen = kara(s.lewa), lewa = s.lewa, wiodl = lewa[0].p; let bierze = w.p, d = 0;
  if (w.p < 2) { if (joker) { s.jk[w.p] = 0; bierze = 2; s.zd.push("lewę zabiera Buka, bez punktów"); } else { d = pen ? -pen : 3; s.pts += d; const he = lewa.filter(t => serca(t.k)).length, lp = lewa.some(t => t.k === QS); s.zd.push(pen ? `${imie(w.p)} bierze ${[he ? ile_(he, 'płomyk', 'płomyki', 'płomyków') : '', lp ? 'lampę' : ''].filter(Boolean).join(' i ')}: ${d}` : 'czysta lewa: +3'); } }
  else s.zd.push(pen ? 'Buka bierze płomyki i lampę, my bez punktów' : 'Buka bierze lewę, bez punktów');
  const as = lewa.find(t => t.p < 2 && R(t.k) === 14), dama = lewa.some(t => t.p < 2 && R(t.k) === 12);
  s.ost = { lewa, bierze, pkt: d }; s.zeszlo.push(...lewa.map(t => t.k)); s.lewa = []; s.wt++; s.pauza++;
  s.nast = as ? as.p : bierze < 2 ? bierze : 1 - wiodl; if (as) s.zd.push(`${imie(as.p)} wyszedł asem: ${as.p === 0 ? 'następną lewę wychodzisz ty' : 'następną lewę wychodzi partner'}`);
  if (s.wt === 13) { s.koniec = true; return; }
  if (dama) { s.faza = 'wymiana'; s.tura = 0; s.zd.push('Panna Migotka: wymiana kart z partnerem po lewie'); return; }
  s.faza = 'gra'; s.tura = s.nast;
}
function zapomnij(s, p, k) { for (const w of s.wie) { const i = w.findIndex(x => x.p === p && x.k === k); if (i >= 0) w.splice(i, 1); } }
const szybkiGra = (s, L, los) => {
  if (L.length === 1) return L[0];
  if (!s.lewa.length) { const ok = L.filter(k => !serca(k) && k !== QS), A = ok.length ? ok : L; return minPo(A, k => R(k) + (serca(k) ? 30 : 0) + los() * 1.5); }
  const led = S(s.lewa[0].k), mx = R(s.lewa[0].k), f = L.filter(k => S(k) === led);
  if (f.length) { const pod = f.filter(k => R(k) < mx); return pod.length ? maxPo(pod, k => R(k)) : minPo(f, k => R(k)); }
  return maxPo(L, zla);
};
const regulaJokera = s => kara(s.lewa) >= 4;
const G = {
  id: 'buka', nazwa: 'Buka', krotko: 'Koop lewowa: kierki przeciw Buce z piramidy kart, pięć nocy (w stronę Lonely Hearts)', plik: 'spec-coop-klimat/coop-klimat-muminki-buka.txt', talia: 'fiolet', v: 1,
  wersja: 'ty i bot-partner, ręce zakryte. Wychodzę pierwszy w każdej nocy. Mała Mi (W): odkrywam zakrytą kartę Buki, którą wskażę (bot odkrywa tę z bliższego rzędu, z prawej). Panna Migotka (D): wymiana po lewie: wybieram kartę do oddania, bot oddaje swoją najgorszą (lampa, potem figury piku, kiery, wysokie), wybory zakryte. Joker: po wziętej lewie z płomykami albo lampą wybieram, czy oddać; lewa idzie wtedy do Buki, więc następną wychodzi ten, kto teraz nie wychodził (chyba że as). Gdy obie osoby zagrają asa, następną wychodzi ten, kto wyszedł. Bot oddaje jokera przy czterech i więcej punktach karnych. Kampania: przegraną noc powtarzamy, dwie przegrane z rzędu cofają do pierwszej; „Mistrzowie” to jedna noc na 12 punktów.',
  opcje: [{ id: 'czesc', nazwa: 'Część', lista: [['1', 'Noc 1: pierwsza noc (0+)'], ['2', 'Noc 2: ziemia zamarza (3+)'], ['3', 'Noc 3: Muminek z latarką (5+)'], ['4', 'Noc 4: nafty coraz mniej (8+)'], ['5', 'Noc 5: lampa gaśnie (10+)'], ['m', 'Mistrzowie (12+)'], ['k', 'Cała kampania (pięć nocy po kolei)']], dom: '1' }],
  mecz: o => { const k = o.czesc === 'k'; return { n: 2, kamp: k, noc: k ? 1 : o.czesc === 'm' ? 5 : +o.czesc, mistrz: o.czesc === 'm', por: 0, proby: [0, 0, 0, 0, 0, 0], pierwszym: 0, razem: 0, cofniecia: 0, ok: null }; },
  nazwy: () => ['Ty', 'Partner', 'Buka'], steruje: (s, p) => s.faza === 'wymiana' ? 0 : p,
  rozdaj(m, los) {
    const d = tasuj(talia(2, 14), los), s = { n: 2, rece: [d.slice(0, 13), d.slice(13, 26)], b: d.slice(26), kn: Array(NP).fill(0), lewa: [], ost: null, tura: 0, nast: 0, wt: 0, pts: 0, kiery: 0, jk: [1, 1], braki: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], wie: [[], []], zeszlo: [], faza: 'gra', prog: m.mistrz ? MISTRZ : PROG[m.noc - 1], noc: m.noc, por: m.por, kamp: m.kamp, mistrz: m.mistrz, pierwsza: m.kamp ? m.noc === 1 && !m.razem : m.nr === 0, ostatnia: m.kamp && m.noc === 5, pauza: 0, koniec: false, zd: [] };
    return s;
  },
  ruchy(s) {
    if (s.koniec) return []; if (s.faza === 'odkryj') return zakryte(s).map(i => ({ a: 'odkryj', i })); if (s.faza === 'joker') return ['Oddaj jokera', 'Zostaw jokera'];
    if (s.faza === 'wymiana') return s.rece[0].slice().sort((a, b) => a - b); return dozwolone(s, s.tura).slice();
  },
  graj(s, r) {
    s.zd = []; const p = s.tura;
    if (s.faza === 'joker') { zamknijLewe(s, r === 'Oddaj jokera'); return; }
    if (s.faza === 'odkryj') { s.kn[r.i] = 1; s.zd.push(`Mała Mi odkrywa kartę Buki: ${karta(s.b[r.i])}`); po(s); return; }
    if (s.faza === 'wymiana') { const y = oddaj(s.rece[1]); usun(s.rece[0], r); usun(s.rece[1], y); s.rece[0].push(y); s.rece[1].push(r); s.braki = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; s.wie = s.wie.map((w, c) => w.filter(x => s.rece[x.p].includes(x.k))); dowiedz(s, 0, 1, r); dowiedz(s, 1, 0, y);
      s.zd.push(`Wymiana: oddajesz ${karta(r)}, dostajesz ${karta(y)}`); s.pauza++; s.faza = 'gra'; s.tura = s.nast; return; }
    usun(s.rece[p], r); zapomnij(s, p, r); if (s.lewa.length) { const c = S(s.lewa[0].k); if (S(r) !== c) s.braki[p][c] = 1; } s.lewa.push({ p, k: r }); if (serca(r)) s.kiery = 1;
    if (R(r) === 11 && zakryte(s).length) { s.faza = 'odkryj'; return; } po(s);
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { const ok = s.pts >= s.prog; return { punkty: [s.pts, s.pts], opis: `<strong>Noc: ${s.pts} pkt (potrzeba ${s.prog}+)${ok ? ': wygrana' : ': przegrana'}</strong>${s.kamp && !ok ? (s.por >= 1 ? '<br>Druga przegrana z rzędu: zaczynacie od pierwszej nocy.' : '<br>Zagrajcie tę noc jeszcze raz.') : ''}` }; },
  zamknij(m, s) {
    const ok = s.pts >= s.prog, noc = m.noc; m.ok = ok; m.ost = noc; m.pts = s.pts; m.razem++;
    if (!m.kamp) return; m.cofniecie = 0;
    if (ok) { if (!m.proby[noc]) m.pierwszym++; m.noc = noc + 1; m.por = 0; } else { m.proby[noc]++; m.por++; if (m.por >= 2) { m.noc = 1; m.por = 0; m.cofniecia++; m.cofniecie = 1; } }
  },
  koniecMeczu(m) {
    if (!m.kamp) return m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? 'Noc wygrana' : 'Noc przegrana' };
    if (m.noc <= 5) return null; return { wygrana: true, tekst: `Kampania skończona w ${m.razem} nocach (najmniej 5), cofnięć do pierwszej nocy: ${m.cofniecia}` };
  },
  tytul: (m, s) => m.mistrz ? 'Mistrzowie (12+)' : `Noc ${s ? s.noc : m.noc}: ${NOC[(s ? s.noc : m.noc) - 1]} (${PROG[(s ? s.noc : m.noc) - 1]}+)`, bezPunktow: true, bezKonca: true, jednostka: 'punktów w nocy', testM: 24,
  zapisHTML: m => m.kamp ? `<p>Kampania: noc ${Math.min(m.noc, 5)} z 5, rozegrane noce ${m.razem}, wygrane za pierwszym razem ${m.pierwszym}, cofnięcia do pierwszej nocy ${m.cofniecia}.</p>` : `<p>${m.mistrz ? 'Mistrzowie' : 'Noc ' + m.noc}${m.nr ? `: ${m.pts} pkt, ${m.ok ? 'wygrana' : 'przegrana'}` : ''}.</p>`,
  ocena: s => [s.pts, s.pts],
  losuj(s, kto, los) { const hid = zakryte(s); return losujRece(G, s, kto, los, { dodatkowe: [{ karty: hid.map(i => s.b[i]), daj: (d, t) => hid.forEach((i, j) => { d.b[i] = t[j]; }) }] }); },
  kandydaci: (s, L) => s.faza === 'odkryj' ? [L[L.length - 1]] : s.faza === 'wymiana' ? [oddaj(s.rece[0])] : L,
  rada(s) {
    if (s.koniec) return null; if (s.faza === 'odkryj') { const L = G.ruchy(s); return L[L.length - 1]; } if (s.faza === 'wymiana') return oddaj(s.rece[0]);
    if (s.faza === 'joker' && s.tura === 1) return regulaJokera(s) ? 'Oddaj jokera' : 'Zostaw jokera'; return null;
  },
  szybki(s, L, los) {
    if (s.faza === 'odkryj') return L[L.length - 1]; if (s.faza === 'wymiana') return oddaj(s.rece[0]); if (s.faza === 'joker') return regulaJokera(s) ? 'Oddaj jokera' : 'Zostaw jokera'; return szybkiGra(s, L, los);
  },
  sam: s => !s.koniec && G.ruchy(s).length === 1, jawny: () => true, etap: s => s.faza,
  tokeny: (s, r) => ['p' + r.i],
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : typeof r === 'string' ? r : `Odkryj kartę Buki`,
  opis(s, r) { if (typeof r === 'number') return s.faza === 'wymiana' ? null : ''; if (typeof r === 'string') return r === 'Oddaj jokera' ? `oddaje jokera (${JOK[s.tura]})` : 'zostawia jokera'; return 'Mała Mi odkrywa kartę Buki'; },
  widok(s, ja, U) {
    const kon = s.koniec, ob = s.faza === 'odkryj' && U.gram, N = ['Ty', 'Partner'], inny = 1 - ja;
    const pole = i => { const c = s.b[i]; if (c < 0) return '<span class="bk-pu"></span>'; if (!widac(s, i)) return ob ? U.cel('p' + i, '▒', 'bk-z') : '<span class="karta bk-z">▒</span>'; return `<span class="karta ${wolna(s.b, i) ? 'bk-w' : 'bk-k'}" title="${wolna(s.b, i) ? 'ręka Buki' : 'odkryta, ale przykryta'}">${karta(c)}</span>`; };
    const piramida = `<div class="bk-pir">${W.map((n, r) => `<div class="bk-r">${Array.from({ length: n }, (_, i) => pole(OFF[r] + i)).join('')}</div>`).join('')}</div>`;
    const wLewie = (l, kl = '') => l.map(t => `<span class="bk-t ${kl}"><small>${t.p === 2 ? `${U.zk('bu')} Buka` : t.p === ja ? 'Ty' : 'Partner'}</small>${karta(t.k)}</span>`).join('');
    const lewa = s.lewa.length ? `<div class="bk-l">${wLewie(s.lewa)}</div>` : s.ost ? `<div class="bk-l bk-o">${wLewie(s.ost.lewa, 'bk-ost')}<small>ostatnia lewa: bierze ${s.ost.bierze === ja ? 'Ty' : s.ost.bierze === 2 ? 'Buka' : 'Partner'}${s.ost.bierze < 2 ? `, ${s.ost.pkt > 0 ? '+' : ''}${s.ost.pkt}` : ''}</small></div>` : '<div class="bk-l"><small>jeszcze nic nie zagrano</small></div>';
    const STYL = '<style>.bk-pir{display:grid;gap:calc(3px*var(--u));margin:calc(3px*var(--u)) auto;justify-items:center}.bk-r{display:flex;gap:calc(3px*var(--u));justify-content:center}.bk-r .karta,.bk-r button.karta{min-width:calc(34px*var(--u));min-height:calc(34px*var(--u));padding:0;font-size:calc(17px*var(--u));display:grid;place-content:center;box-sizing:border-box;border-radius:5px;border:2px solid var(--linia)}.bk-pu{display:inline-block;min-width:calc(34px*var(--u));min-height:calc(34px*var(--u))}.bk-w{border-color:var(--tusz)!important}.bk-k{border-style:dashed!important}.bk-z{background:repeating-linear-gradient(135deg,var(--tlo) 0 4px,var(--linia) 4px 6px)}.bk-r button.cel.bk-z{border-color:var(--tusz)}'
      + '.bk-l{display:flex;flex-wrap:wrap;gap:calc(8px*var(--u));justify-content:center;align-items:center;font-size:calc(24px*var(--u));font-weight:700;min-height:calc(48px*var(--u))}.bk-t small{display:block;font-size:calc(11px*var(--u));font-weight:400;text-align:center}.bk-l>small{flex-basis:100%;text-align:center;font-weight:400;font-size:calc(13px*var(--u))}.bk-ost{opacity:.65}.bk-op summary{cursor:pointer;font-size:calc(14px*var(--u))}.bk-op p{font-size:calc(14px*var(--u));margin:2px 0}</style>';
    const op = s.pierwsza || kon && s.ostatnia ? `<details class="bk-op"${kon && (s.ostatnia || !s.kamp) ? ' open' : ''}><summary>Historia (wg „Tatusia Muminka i morza”)</summary><p>${HISTORIA}</p></details>` : '';
    const jok = p => `${U.zk(p ? 'hat' : 'bob')} ${JOK[p]} ${s.jk[p] ? '✓' : '(użyty)'}`, pen = kara(s.lewa);
    const pyt = !U.gram ? '' : ({ gra: s.lewa.length ? `Dokładasz do ${karta(s.lewa[0].k)}: obowiązek koloru. Zagraj kartę.` : `Wychodzisz${s.kiery ? '' : ' (kierami i lampą jeszcze nie wolno, jeśli masz coś innego)'}. Zagraj kartę.`,
      odkryj: 'Mała Mi (W): dotknij zakrytej karty Buki, którą odkrywasz.', joker: `Wziąłeś lewę z ${[s.lewa.some(t => t.k === QS) ? 'lampą' : '', s.lewa.filter(t => serca(t.k)).length ? ile_(s.lewa.filter(t => serca(t.k)).length, 'płomykiem', 'płomykami', 'płomykami') : ''].filter(Boolean).join(' i ')} (${-pen} pkt). Oddać jokera (${JOK[ja]}): lewę zabierze Buka, a ty nie tracisz punktów?`, wymiana: 'Panna Migotka (D): wymiana po lewie. Dotknij karty z ręki, którą oddajesz partnerowi (zakryte). Od niego dostaniesz jedną.' })[s.faza] || '';
    const g = { [inny]: { nazwa: ja ? 'Partner (ręka zakryta)' : 'Partner', info: `${ile_(s.rece[inny].length, 'karta', 'karty', 'kart')} · joker: ${jok(inny)}` }, [ja]: { nazwa: 'Ty', info: `joker: ${jok(ja)}` } };
    return { info: [`${U.zk('pkt')} punkty <b>${s.pts}</b>, potrzeba ${s.prog}+`, kon ? 'koniec nocy' : `lewa ${s.wt + 1} z 13`, `${U.zk('bu')} Buka: ${s.b.filter(x => x >= 0).length} kart`, s.kamp ? `${U.zk('noc')} noc ${Math.min(s.noc, 5)} z 5` : ''].filter(Boolean), gracze: g,
      srodek: STYL + piramida + `<div class="opis">${U.zk('plo')} płomyk ${U.kolor(2)} −1 · ${U.zk('lam')} lampa ${karta(QS)} −13 · ${U.zk('czy')} czysta lewa +3</div>` + lewa + op, reka: U.reka(s.rece[ja]), pytanie: pyt };
  },
  wyjasnij: () => ['Buka siedzi z kartami w piramidzie. Karta, na której nic nie leży, jest odkryta i należy do ręki Buki; odkryte, ale przykryte karty (przerywana ramka) jeszcze nie.', 'Lewa: wychodzi jedno z was, drugie dokłada, potem Buka dwie karty według reguł: ma kolor i może pobić: najwyższą; ma kolor, nie może: najniższą; nie ma koloru: lampę, potem najwyższy kier, potem najniższą kartę (remis: rząd bliżej was, potem z prawej). Obowiązek koloru, bez atu, as najwyższy.',
    'Punkty wspólne: czysta lewa wasza +3, każdy płomyk (kier) w waszej lewie −1, dama pik (lampa) −13. Lewy Buki nic nie liczą. Kierami i lampą wolno wyjść dopiero, gdy kiery już szły (albo gdy nie masz nic innego).', 'Figury: W (Mała Mi) odkrywa zakrytą kartę Buki, D (Panna Migotka) każe po lewie wymienić się kartą z partnerem, K (Muminek) sprawia, że Buka w tej lewie dokłada tylko jedną kartę, A: następną lewę wychodzi ten, kto zagrał asa.',
    'Joker (raz w nocy, każde ma swojego): wziąłeś lewę z płomykami albo lampą, możesz oddać jokera, a lewę zabiera Buka. O kartach nie rozmawiacie; wolno powiedzieć tylko, czy masz jeszcze jokera (na ekranie widać to u obojga).'],
  karty: s => [...s.rece.flat(), ...s.b.filter(x => x >= 0), ...s.lewa.map(t => t.k), ...s.zeszlo], zbior: talia(2, 14),
};
export default G;
export { bukaPlay, COV, kara, zakryte, wolna, QS };
