import * as G from './gra.js';

const ZNAK = ['♣', '♦', '♥', '♠', 'BA'], KTO = ['N', 'E', 'S', 'W'], OPIS = ['N (partner)', 'E', 'S (ty)', 'W'];
const $ = id => document.getElementById(id);
const ranga = r => r <= 10 ? String(r) : 'WDKA'[r - 11];
const karta = k => `<span class="k${k.s}">${ranga(k.r)}${ZNAK[k.s]}</span>`;
const odz = o => o === 'P' ? 'pas' : o === 'X' ? 'ktr' : o === 'XX' ? 'rktr' : `${o[0]}${o[1] === 'N' ? 'BA' : `<span class="k${G.KOLORY.indexOf(o[1])}">${ZNAK[G.KOLORY.indexOf(o[1])]}</span>`}`;
const liczba = x => x.toFixed(1).replace('.', ',');
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

// --- wątki (kod osadzony w pliku, spakowany) ---
async function rozpakuj(id) {
  const b = Uint8Array.from(atob($(id).textContent), c => c.charCodeAt(0));
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
function watek(id) {
  let nr = 0; const czeka = new Map();
  const w = rozpakuj(id).then(kod => {
    const w = new Worker(URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })));
    w.onmessage = e => { const c = czeka.get(e.data.id); czeka.delete(e.data.id); e.data.blad ? c[1](new Error(e.data.blad)) : c[0](e.data); };
    w.onerror = e => { for (const c of czeka.values()) c[1](new Error(e.message || 'wątek nie wystartował')); czeka.clear(); };
    return w;
  });
  return (f, ...a) => new Promise((ok, zle) => { const i = ++nr; czeka.set(i, [ok, zle]); w.then(x => x.postMessage({ id: i, f, a }), zle); });
}
const licyt = watek('kod-licytacja'), gra = watek('kod-gra');

// --- stan: rozdanie to numer, ziarno i dwie listy (odzywki, zagrania); reszta jest z tego liczona ---
const PAMIEC = 'czwarty-1';
let T = { nr: 1, ziarno: nowe(), odzywki: [], zagrania: [], system: 'sayc', ms: 1200, wyniki: [], zapisane: false };
try { T = { ...T, ...JSON.parse(localStorage.getItem(PAMIEC) || '{}') }; } catch { /* uszkodzony zapis: nowa gra */ }
function nowe() { return Math.floor(Math.random() * 2 ** 31); }
const zapamietaj = () => { try { localStorage.setItem(PAMIEC, JSON.stringify(T)); } catch { /* bez pamięci też da się grać */ } };
const pomiar = { odzywka: [], zagranie: [], losowan: [] };
let gen = 0, wybrana = -1, info = '', podp = null, zakresy = null, pauza = false, sam = false, optimum = null, blad = '', mysli = false;

const rece = () => rece.z === T.ziarno ? rece.w : (rece.z = T.ziarno, rece.w = G.rozdaj(T.ziarno));
const dealer = () => G.rozdajacy(T.nr);
const zal = () => { const [a, b] = G.zalozenia(T.nr); return a && b ? 'Both' : a ? 'N-S' : b ? 'E-W' : 'None'; };
const C = reka => G.zapisReki(reka, [0, 1, 2, 3]);
const L = () => G.stanLicytacji(T.odzywki, dealer());
const S = () => { const l = L(); return G.stanGry(rece(), l.rozgrywajacy, l.miano, T.zagrania); };
const moj = (p, l) => p === 2 || (p === 0 && G.strona(l.rozgrywajacy) === 0); // gdy gra NS, prowadzisz obie ręce
const dane = l => ({ rece: rece(), zagrania: T.zagrania, kontrakt: { wysokosc: l.wysokosc, miano: l.miano, kontra: l.kontra, rozgrywajacy: l.rozgrywajacy }, poPartii: G.zalozenia(T.nr)[G.strona(l.rozgrywajacy)], zakresy });

// --- przebieg ---
async function dalej() {
  const g = ++gen; podp = null; blad = ''; mysli = false;
  try {
    for (;;) {
      const l = L(); zapamietaj(); rysuj();
      if (!l.koniec) {
        if (l.tura === 2) return;
        mysli = true; rysuj();
        const { w, ms } = await licyt('licytuj', T.system, C(rece()[l.tura]), T.odzywki, KTO[dealer()], zal()); if (g !== gen) return;
        mysli = false; pomiar.odzywka.push(ms); T.odzywki.push(w.o); continue;
      }
      if (l.pas) { koniec(l, 0); return; }
      if (!zakresy) { const { w } = await licyt('zakresy', T.system, T.odzywki, KTO[dealer()], zal()); if (g !== gen) return; zakresy = w.zakresy; }
      const s = S();
      if (s.koniec) { koniec(l, s.lewy[G.strona(l.rozgrywajacy)]); if (optimum === null) { const { w } = await gra('optimum', dane(l)); if (g !== gen) return; optimum = w; rysuj(); } return; }
      if (moj(s.tura, l) && !sam) return;
      if (!s.lewa.length && s.historia.length && !sam && pauza) return; // lewa czeka na obejrzenie
      mysli = true; rysuj();
      let k;
      if (!T.zagrania.length) {
        const { w } = await licyt('wist', T.system, G.zapisReki(rece()[s.tura], [3, 2, 1, 0]), T.odzywki, KTO[dealer()], zal(), KTO[s.tura], l.kontrakt[1]);
        k = { s: G.KOLORY.indexOf(w.karta[0]), r: '..23456789TJQKA'.indexOf(w.karta[1]) };
      } else { const { w } = await gra('zagraj', dane(l), { ms: T.ms }); k = w.k; if (w.n) { pomiar.zagranie.push(w.ms); pomiar.losowan.push(w.n); } }
      if (g !== gen) return; mysli = false; dodaj(k);
    }
  } catch (x) { if (g === gen) { mysli = false; blad = x.message; rysuj(); } }
}
function dodaj(k) { T.zagrania.push(k); podp = null; info = ''; pauza = T.zagrania.length % 4 === 0 && T.zagrania.length < 52; }
function koniec(l, lew) {
  if (T.zapisane) return;
  const w = l.pas ? 0 : G.zapis(l, lew, G.zalozenia(T.nr)[G.strona(l.rozgrywajacy)]) * (G.strona(l.rozgrywajacy) ? -1 : 1);
  T.wyniki.push({ nr: T.nr, ziarno: T.ziarno, system: T.system, o: T.odzywki.slice(), z: T.zagrania.map(k => G.KOLORY[k.s] + '..23456789TJQKA'[k.r]).join(''), kontrakt: l.pas ? 'pasy' : l.kontrakt + 'X'.repeat(l.kontra), kto: l.pas ? '' : KTO[l.rozgrywajacy], lew, w });
  T.zapisane = true; zapamietaj(); rysuj();
}
function rozdanie(nr, ziarno) { Object.assign(T, { nr, ziarno, odzywki: [], zagrania: [], zapisane: false }); zakresy = optimum = null; wybrana = -1; info = ''; pauza = sam = false; dalej(); }
function cofnij() { // do ostatniej własnej decyzji
  sam = false; pauza = false; info = ''; optimum = null; wybrana = -1;
  if (T.zapisane) { T.wyniki.pop(); T.zapisane = false; }
  const l = L();
  if (T.zagrania.length) {
    let n = T.zagrania.length - 1; const czyj = i => G.stanGry(rece(), l.rozgrywajacy, l.miano, T.zagrania.slice(0, i)).tura;
    while (n >= 0 && !moj(czyj(n), l)) n--;
    if (n >= 0) { T.zagrania.length = n; return dalej(); }
    T.zagrania = [];
  }
  let n = T.odzywki.length - 1; while (n >= 0 && ((dealer() + n) & 3) !== 2) n--;
  if (n >= 0) T.odzywki.length = n; zakresy = null; dalej();
}
const moznaCofnac = () => { const l = L(); return T.odzywki.some((_, i) => ((dealer() + i) & 3) === 2) && (l.koniec || T.odzywki.length > 0); };

// --- objaśnienia ---
const poPolsku = w => esc(w || '').replace(/(\d|\+|\?)([CDHS])(?=\s|$|,)/g, (_, a, b) => `${a}<span class="k${G.KOLORY.indexOf(b)}">${ZNAK[G.KOLORY.indexOf(b)]}</span>`)
  .replace('support pts', 'PH z układem').replaceAll('hcp', 'PH').replace('NotrumpSystemsOn', '').replace('Artificial', '(sztuczna)').replace('Forcing', '(forsuje)').replace(/^\? PH,? ?/, '').replace(/^\?$/, 'nic pewnego').trim();
async function objasnij(i) {
  if (!T.odzywki[i]) return;
  wybrana = i; const g = gen, o = T.odzywki[i]; info = `${odz(o)}: …`; rysuj();
  const { w } = await licyt('znaczenie', T.system, T.odzywki.slice(0, i + 1), KTO[dealer()], zal()); if (g !== gen || wybrana !== i) return;
  info = `${odz(o)}: ` + (w ? `${poPolsku(w.wiedza) || 'nic pewnego'}. <small>Reguła: ${esc(w.regula)}</small>` : 'system nie zna tej odzywki w tym miejscu'); rysuj();
}
async function podpowiedz() {
  const l = L(), g = gen; info = 'Liczę…'; rysuj();
  try {
    if (!l.koniec) {
      const { w } = await licyt('licytuj', T.system, C(rece()[2]), T.odzywki, KTO[dealer()], zal()); if (g !== gen) return;
      const z = w.awaryjna ? null : (await licyt('znaczenie', T.system, [...T.odzywki, w.o], KTO[dealer()], zal())).w; if (g !== gen) return;
      podp = { o: w.o }; info = `System: ${odz(w.o)}` + (w.awaryjna ? ' (z bilansu, system nie ma tu reguły)' : z ? `: ${poPolsku(z.wiedza) || 'nic pewnego'}. <small>Reguła: ${esc(z.regula)}</small>` : '');
    } else {
      const { w } = await gra('podpowiedz', dane(l), { ms: T.ms * 2 }); if (g !== gen) return;
      podp = { karty: w.karty }; info = `Pod kartą: ile lew weźmie średnio twoja strona, gdy nie znasz rąk (losowań: ${w.n}); w nawiasie: w otwarte karty.`;
    }
  } catch (x) { info = 'Nie udało się policzyć: ' + esc(x.message); }
  rysuj();
}

// --- ekran ---
function rysujReke(p, l, s) {
  const wKoncu = l.koniec && (l.pas || s.koniec), widac = p === 2 || wKoncu || (s && ((s.dziadekWidoczny && p === s.dziadek) || (p === 0 && moj(0, l) && (l.rozgrywajacy === 0 || s.dziadekWidoczny))));
  const reka = wKoncu ? rece()[p] : s ? s.zostalo[p] : rece()[p], tura = !wKoncu && (s ? s.tura : l.tura) === p, rola = s && !wKoncu ? (p === l.rozgrywajacy ? ' · rozgrywa' : p === s.dziadek ? ' · dziadek' : '') : '';
  let h = `<div class="kto${tura ? ' tura' : ''}">${OPIS[p]}${rola}${wKoncu || p === 2 ? ` · ${G.PH(rece()[p])} PH` : ''}</div>`;
  if (widac) {
    const gram = s && tura && moj(p, l) && !mysli && !sam, ok = gram ? G.dozwolone(reka, s.lewa) : [];
    h += '<div class="karty">' + [3, 2, 0, 1].map(c => {
      const k = reka.filter(x => x.s === c); if (!k.length && p !== 1 && p !== 3 && !wKoncu) return '';
      return `<div class="kolor"><b class="k${c}">${ZNAK[c]}</b>` + (k.length ? k.map(x => {
        if (p === 1 || p === 3 || wKoncu) return `<span class="k${c}">${ranga(x.r)}</span>`;
        const moze = ok.some(y => G.taSama(x, y)), q = podp && podp.karty && moze && podp.karty.find(y => G.taSama(y.k, x));
        return `<button class="karta k${c}${gram && !moze ? ' nie' : ''}${q && podp.karty[0].zapis - q.zapis < 0.01 ? ' naj' : ''}" data-k="${c},${x.r}" ${moze ? '' : 'aria-disabled="true"'}>${ranga(x.r)}${q ? `<small>${liczba(q.lewy)}<br>(${q.otwarte})</small>` : ''}</button>`;
      }).join('') : '–') + '</div>';
    }).join('') + '</div>';
  } else if (p !== 0 || s) h += `<div>${reka.length} ${reka.length === 1 ? 'karta' : reka.length < 5 && reka.length ? 'karty' : 'kart'}</div>`;
  $(KTO[p]).innerHTML = h; $(KTO[p]).classList.toggle('odkryte', wKoncu);
}
function tabelaLicytacji() {
  const d = dealer(), kol = [3, 0, 1, 2], pola = [...Array(kol.indexOf(d)).fill(null), ...T.odzywki.map((o, i) => [o, i])]; if (!L().koniec) pola.push('?');
  let h = `<table class="licyt"><tr>${kol.map(p => `<th>${KTO[p]}</th>`).join('')}</tr>`;
  for (let i = 0; i < pola.length; i += 4) h += '<tr>' + [0, 1, 2, 3].map(j => { const x = pola[i + j]; return `<td>${!x ? '' : x === '?' ? '?' : `<button data-o="${x[1]}" class="${x[1] === wybrana ? 'wybrana' : ''}">${odz(x[0])}</button>`}</td>`; }).join('') + '</tr>';
  return h + '</table>';
}
function rysuj() {
  const l = L(), s = l.koniec && !l.pas ? S() : null, [a, b] = G.zalozenia(T.nr), suma = T.wyniki.reduce((x, y) => x + y.w, 0), kon = l.koniec && (l.pas || s.koniec);
  $('gora').innerHTML = `<b>Rozdanie ${T.nr}</b><span>rozdaje ${KTO[dealer()]}</span><span>po partii: ${a && b ? 'wszyscy' : a ? 'wy' : b ? 'oni' : 'nikt'}</span>`
    + (s ? `<span>kontrakt <b>${odz(l.kontrakt)}${[' ', ' ktr ', ' rktr '][l.kontra]}${KTO[l.rozgrywajacy]}</b></span><span>lewy wy <b>${s.lewy[0]}</b>, oni <b>${s.lewy[1]}</b></span>` : '') + `<button class="menu" data-a="menu">Menu</button>`;
  for (const p of [0, 1, 2, 3]) rysujReke(p, l, s);
  let c = '';
  if (kon) c = wynik(l, s, suma);
  else if (!s) c = tabelaLicytacji();
  else {
    const ost = !s.lewa.length && s.historia.length ? s.historia.at(-1) : null, pokaz = ost ? ost.lewa : s.lewa;
    c = '<div class="lewa">' + [0, 1, 2, 3].map(p => { const x = pokaz.find(y => y.p === p); return `<span class="${ost && ost.bierze === p ? 'bierze' : ''}" style="grid-area:${'nesw'[p]}">${x ? karta(x.k) : s.tura === p && !ost ? '?' : ''}</span>`; }).join('') + '</div>';
    if (ost) c += `<div class="info">Lewę ${T.zagrania.length / 4} bierze ${KTO[ost.bierze]}.</div>`;
  }
  $('srodek').innerHTML = c;
  // panel
  let h = blad ? `<div class="info"><b>Coś poszło nie tak:</b> ${esc(blad)} <button data-a="ponow">Spróbuj jeszcze raz</button></div>` : '';
  h += `<div class="info">${info || (mysli ? (pomiar.odzywka.length || l.koniec ? `${KTO[s ? s.tura : l.tura]} myśli…` : 'Wczytuję, pierwszy raz trwa to kilka sekund. N, E, W myśli…'.replace('N, E, W', KTO[l.tura])) : !l.koniec && l.tura === 2 ? 'Twoja odzywka. Dotknij odzywki w tabeli, żeby zobaczyć jej znaczenie.' : s && !kon && moj(s.tura, l) ? `Grasz z ręki ${KTO[s.tura]}.` : '')}</div>`;
  if (!l.koniec) {
    const moja = l.tura === 2 && !mysli, p = (o, t) => `<button data-b="${o}" ${moja && G.wolno(T.odzywki, dealer(), o) ? '' : 'disabled'} class="${podp && podp.o === o ? 'naj' : ''}">${t}</button>`, od = l.kontrakt ? l.wysokosc + (l.miano === 4 ? 1 : 0) : 1;
    h += '<div class="odzywki">' + [1, 2, 3, 4, 5, 6, 7].filter(w => w >= od).map(w => [0, 1, 2, 3, 4].map(m => p(w + G.KOLORY[m], odz(w + G.KOLORY[m]))).join('')).join('') + '</div><div class="odzywki dol">' + p('P', 'pas') + p('X', 'kontra') + p('XX', 'rekontra') + '</div>';
  }
  const prz = (a, t, g) => `<button data-a="${a}" class="${g ? 'glowny' : ''}">${t}</button>`, moja = !mysli && !kon && (l.koniec ? moj(s.tura, l) : l.tura === 2);
  h += '<div class="rzad">' + (kon ? prz('nastepne', 'Następne rozdanie', 1) + prz('powtorz', 'To samo jeszcze raz') : '')
    + (s && !kon && pauza && !moj(s.tura, l) && !sam ? prz('dalej', 'Dalej', 1) : '') + (moja ? prz('podpowiedz', 'Podpowiedź') : '') + (moznaCofnac() && !mysli ? prz('cofnij', 'Cofnij') : '')
    + (s && !kon && moja ? prz('licytacja', 'Licytacja') + prz('sam', 'Dograj za mnie') : '') + '</div>';
  $('panel').innerHTML = h;
}
function wynik(l, s, suma) {
  const w = T.wyniki.at(-1)?.w ?? 0; let h = '<div class="wynik">';
  if (l.pas) h += '<strong>Cztery pasy</strong>';
  else { const lew = s.lewy[G.strona(l.rozgrywajacy)], r = lew - l.wysokosc - 6; h += `<strong>${odz(l.kontrakt)}${['', ' ktr', ' rktr'][l.kontra]} ${KTO[l.rozgrywajacy]}: ${r === 0 ? 'swoje' : r > 0 ? `+${r}` : `bez ${-r}`}</strong><br>lew ${lew}${optimum === null ? '' : `, w otwarte karty ${optimum}`}`; }
  return h + `<br>wynik dla was: <b>${w > 0 ? '+' : ''}${w}</b>, razem: <b>${suma > 0 ? '+' : ''}${suma}</b></div>` + tabelaLicytacji();
}
const sred = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
function okno(h) { $('okno').innerHTML = `<div>${h}<div class="rzad"><button class="glowny" data-a="zamknij">Zamknij</button></div></div>`; $('okno').hidden = false; }
function zamknijOkno() { $('okno').hidden = true; $('okno').innerHTML = ''; }
function oknoLicytacji() { okno(`<h2 id="olic">Licytacja</h2>${tabelaLicytacji()}<div class="info">${info}</div>`); }
function menu() {
  const m = [sred(pomiar.odzywka), sred(pomiar.zagranie), sred(pomiar.losowan)];
  okno(`<h2>Czwarty</h2><p>Brydż: ty (S) i trzy boty. System: SAYC. A = as, K = król, D = dama, W = walet, BA = bez atu, PH = punkty honorowe.</p>
<label>Namysł bota w rozgrywce: <select id="ms">${[[500, 'krótki (0,5 s)'], [1200, 'zwykły (1,2 s)'], [3000, 'długi (3 s)']].map(([v, t]) => `<option value="${v}" ${v === T.ms ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
<p>Wyniki (dla was, na rozdanie):</p><table><tr><th>Nr</th><th>Kontrakt</th><th>Lew</th><th>Wynik</th></tr>${T.wyniki.slice(-12).reverse().map(x => `<tr><td>${x.nr}</td><td>${x.kto ? `${odz(x.kontrakt.slice(0, 2))}${x.kontrakt.length > 2 ? ' ktr' : ''} ${x.kto}` : 'pasy'}</td><td>${x.kto ? x.lew : ''}</td><td>${x.w}</td></tr>`).join('')}</table>
<div class="rzad"><button data-a="nastepne">Nowe rozdanie</button><button data-a="zeruj">Zacznij od rozdania 1, wyzeruj wyniki</button></div>
<p><small>Pomiar na tym urządzeniu: ${m[0] === null ? 'jeszcze brak' : `odzywka ${m[0]} ms${m[1] === null ? '' : `, zagranie ${m[1]} ms, losowań ${m[2]}`}`}. Wersja ${window.WERSJA}.</small></p>`);
}
const A = {
  menu, podpowiedz, cofnij, ponow: dalej, dalej() { pauza = false; dalej(); }, nastepne() { zamknijOkno(); rozdanie(T.nr + 1, nowe()); }, powtorz() { rozdanie(T.nr, T.ziarno); },
  zamknij() { zamknijOkno(); rysuj(); }, zeruj() { zamknijOkno(); T.wyniki = []; rozdanie(1, nowe()); }, licytacja: oknoLicytacji, sam() { sam = true; pauza = false; dalej(); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.a) return A[d.a]();
  if (d.o !== undefined) { objasnij(+d.o).then(() => { if ($('olic')) oknoLicytacji(); }); return; }
  if (d.b) { const l = L(); if (l.tura !== 2 || !G.wolno(T.odzywki, dealer(), d.b)) return; T.odzywki.push(d.b); info = ''; wybrana = -1; return dalej(); }
  if (d.k) { const l = L(); if (!l.koniec || l.pas || mysli || sam) return; const s = S(), [c, r] = d.k.split(',').map(Number), k = { s: c, r }, p = KTO.indexOf(b.closest('section').id); if (s.koniec || p !== s.tura || !moj(p, l) || !G.dozwolone(s.zostalo[p], s.lewa).some(x => G.taSama(x, k))) return; dodaj(k); dalej(); }
});
document.addEventListener('change', e => { if (e.target.id === 'ms') { T.ms = +e.target.value; zapamietaj(); } });
window.czwarty = { stan: () => T, licyt, gra, rozdanie }; // do testów
dalej();
// bez internetu (tylko pod adresem stolika; plik z dysku i tak działa)
if (location.protocol !== 'file:' && location.pathname.includes('/czwarty/') && navigator.serviceWorker) navigator.serviceWorker.register('../sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage(location.href.split(/[?#]/)[0])).catch(() => {});
