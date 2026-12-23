// Strona główna Stolika: przełącznik jasny / ciemny, wyniki i oceny przy grach, filtry, legenda mechanik, zapisanie wszystkich gier do gry bez internetu.
import { $, dwaKolory, esc, gwiazdki, okno, oceny as wczytajOceny, prefHTML, przelacznik, ustawPref, prz, zamknijOkno, zmienMotyw } from './ekran.js'; import { akcjeKopii, stan as kopia, synchro } from './synchro.js';
let MECH = {}; try { MECH = JSON.parse($('mech').textContent); } catch { /* bez objaśnień */ }
let menuOtw = false;
const rysuj = () => { $('nav').innerHTML = `<button class="menu" data-a="pomoc" aria-label="Objaśnienia skrótów">?</button><span class="ust"><button class="menu" data-a="menu" aria-expanded="${menuOtw}">Menu</button><div ${menuOtw ? '' : 'hidden'}><h3>Ustawienia</h3>${prefHTML()}<p>${prz('github', 'Kopia na GitHubie')}</p></div></span>${przelacznik()}`; };
const pomoc = () => okno('pomoc', `<h2>Objaśnienia</h2><h3>Czas</h3><p>◔ do 15 min, ◑ 15-40 min, ● dłużej.</p><h3>Tryby</h3><p><b>K</b> kompetytywnie, <b>S</b> solo, <b>C</b> kooperacyjnie (* tryb dopisany).</p><h3>Miary</h3><p>Trzy liczby: los · zasady · strategia, potem miód (jak bardzo wciąga).</p><h3>Moja ocena</h3><p>Gwiazdki przy grze: 1-5, drugi klik w tę samą zeruje.</p><h3>Kolejność</h3><p>Do trzech poziomów sortowania; pierwsza dzieli stronę na części. Strzałka: ↑ od najmniejszej, ↓ od największej. Gry bez oceny stoją na dole. Nowa ocena przestawia grę przy następnym otwarciu strony albo po zmianie sortowania.</p><h3>Mechaniki</h3><table>${Object.entries(MECH).sort((x, y) => x[0].localeCompare(y[0], 'pl')).map(([k, v]) => `<tr><td><span class="tag">${k}</span></td><td>${v}</td></tr>`).join('')}</table>`);
document.addEventListener('change', e => { if (e.target.dataset.pref) { ustawPref(e.target.dataset.pref, e.target.value); dwaKolory(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'motyw') { zmienMotyw(); rysuj(); } else if (a === 'menu') { menuOtw = !menuOtw; rysuj(); } else if (a === 'pomoc') pomoc(); else if (a === 'zamknij') zamknijOkno(); else if (KOPIA[a]) { if (menuOtw) { menuOtw = false; rysuj(); } KOPIA[a](); } });
// kopia na GitHubie: wszystkie gry po wejściu na stronę i po powrocie na nią; błąd, z którym trzeba coś zrobić (np. token wygasł), widać u góry
async function kopiuj() { const w = await synchro(); $('synchro').hidden = !kopia.blad; $('synchro').textContent = kopia.blad && `Kopia na GitHubie nie działa: ${kopia.blad}. Menu, Kopia na GitHubie.`; if (w && w.pobrane.length) { for (const a of document.querySelectorAll('main a')) { wyniki(a); oceny(a, true); } filtruj(); } }
const KOPIA = akcjeKopii(kopiuj); document.addEventListener('visibilitychange', kopiuj); document.addEventListener('ocena', () => synchro(['oceny']));
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('okno').hidden) return; if (menuOtw) { menuOtw = false; rysuj(); } });
// oceny: 1-5 gwiazdek, brak = 0
const idGry = a => a.getAttribute('href').split('/')[0];
function oceny(a, nowe) { const id = idGry(a), o = wczytajOceny()[id]; if (nowe) a.querySelector('.oc')?.remove(); if (!a.querySelector('.oc')) (a.querySelector('.dane') || a.querySelector('.nz')).insertAdjacentHTML('beforeend', gwiazdki(id)); a.dataset.ocena = o ? '★' + o : 'bez'; } // gwiazdki w prawej kolumnie; kliknięcie obsługuje ekran.js
function wyniki(a) { // gier skończonych i wygranych, zapisane przez stol.js
  let w = []; try { w = JSON.parse(localStorage.getItem(`stolik-${idGry(a)}-wyniki`)) || []; } catch { /* brak */ } a.querySelector('.wyn')?.remove(); if (w.length) a.querySelector('.nz').insertAdjacentHTML('beforeend', `<small class="wyn">wygrane ${w.filter(x => x.w === true).length} z ${w.length}</small>`);
}
for (const a of document.querySelectorAll('main a')) {
  const id = idGry(a); if (location.protocol === 'file:') a.href = id + '/index.html';
  wyniki(a);
  for (const t of a.querySelectorAll('.tag')) if (MECH[t.textContent]) t.title = MECH[t.textContent];
  oceny(a);
}
// sortowanie: do trzech poziomów, pierwszy robi nagłówki; zapamiętane w przeglądarce. Grupa = rozdział strony, porządek jak w spisie
// Układa przy otwarciu strony i po zmianie sortowania; klik w gwiazdkę nie przestawia kafelków pod palcem
const KOL = document.body.dataset.kol ? '-' + document.body.dataset.kol : '', KAFLE = [...document.querySelectorAll('main section')].flatMap((s, i) => [...s.querySelectorAll('a')].map(a => { const h = s.querySelector('h2'), m = a.querySelector('.mi')?.textContent.match(/(\d)·(\d)·(\d)\s*([+−-]?)(\d+)/); a.dataset.grupa = h.firstChild.textContent.trim(); return { a, h: h.innerHTML, grupa: i, czas: '◔◑●'.indexOf(a.dataset.czas || '-'), los: m ? +m[1] : null, zasady: m ? +m[2] : null, strategia: m ? +m[3] : null, miod: m ? (/[−-]/.test(m[4]) ? -m[5] : +m[5]) : null }; }));
// klucz: nazwa, kierunek na start (1 rosnąco, -1 malejąco), nagłówek. Gry bez oceny (0) zawsze na dole, w każdą stronę
const KLUCZE = { grupa: ['grupa', 1, x => x.h], ocena: ['ocena', -1, x => !x.ocena ? 'Bez oceny' : '★'.repeat(x.ocena)], los: ['los', 1, x => `Los ${x.los}`], zasady: ['zasady', 1, x => `Zasady ${x.zasady}`], strategia: ['strategia', -1, x => `Strategia ${x.strategia}`], miod: ['miód', -1, x => `Miód ${x.miod > 0 ? '+' : x.miod < 0 ? '−' : ''}${Math.abs(x.miod)}`], czas: ['czas', 1, x => ['◔ do 15 min', '◑ 15-40 min', '● dłużej'][x.czas]] };
const DOMYSLNE = [['grupa', 1], ['ocena', -1], ['miod', -1]]; let P = DOMYSLNE; try { const x = JSON.parse(localStorage.getItem('stolik-sort' + KOL)); if (Array.isArray(x) && x.length === 3 && x.every(y => Array.isArray(y) && (!y[0] || Object.hasOwn(KLUCZE, y[0])) && Math.abs(y[1]) === 1)) P = x; } catch { /* brak */ }
function uloz() {
  const O = wczytajOceny(), S = P.filter(x => x[0]); if (!S.length) S.push(DOMYSLNE[0]); for (const x of KAFLE) x.ocena = O[idGry(x.a)] || 0;
  const brak = S[0][0] === 'grupa' ? -1 : 1, por = (x, y) => { for (const [k, d] of S) { const a = x[k], b = y[k]; if (a === b) continue; if (k === 'ocena' && (!a || !b)) return a ? -1 : 1; if (a === null || b === null) return a === null ? brak : -brak; return (a - b) * d; } return 0; }; // bez miar: w swojej grupie pierwszy, poza tym na końcu
  const [k] = S[0], main = document.querySelector('main'), stare = [...main.querySelectorAll('section')]; let s = null, ost; if (!KAFLE.length) return;
  for (const x of KAFLE.slice().sort(por)) { if (!s || x[k] !== ost) { s = document.createElement('section'); s.innerHTML = `<h2>${x[k] === null ? 'Bez miar' : KLUCZE[k][2](x)}</h2>`; main.append(s); ost = x[k]; } s.append(x.a); }
  for (const x of stare) x.remove();
}
$('filtry').insertAdjacentHTML('afterend', '<div id="sort"></div>');
function rysujSort() { $('sort').innerHTML = P.map(([k, d], i) => `<span>${i ? 'potem' : '<b>Sortuj</b>'} <select data-sort="${i}" aria-label="Sortowanie, poziom ${i + 1}">${[['', '-'], ...Object.entries(KLUCZE).map(([x, y]) => [x, y[0]])].map(([x, n]) => `<option value="${x}"${x === k ? ' selected' : ''}>${n}</option>`).join('')}</select>${k ? `<button data-kier="${i}" title="Odwróć kolejność" aria-label="${d > 0 ? 'rosnąco' : 'malejąco'}, odwróć">${d > 0 ? '↑' : '↓'}</button>` : ''}</span>`).join(''); }
function sortuj(i, w) { P = P.map((x, j) => j === i ? w : x); try { localStorage.setItem('stolik-sort' + KOL, JSON.stringify(P)); } catch { /* bez pamięci */ } rysujSort(); uloz(); filtruj(); }
document.addEventListener('change', e => { const i = e.target.dataset.sort; if (!i) return; const k = e.target.value; sortuj(+i, [k, k ? KLUCZE[k][1] : 1]); document.querySelector(`[data-sort="${i}"]`).focus(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-kier]'); if (!b) return; const i = +b.dataset.kier; sortuj(i, [P[i][0], -P[i][1]]); document.querySelector(`[data-kier="${i}"]`).focus(); });
uloz(); rysujSort();
// filtry: w kategorii którykolwiek (mechaniki: wszystkie; grupa: cała nazwa rozdziału), między kategoriami wszystkie; zapamiętane w przeglądarce
const KAT = [['czas', 'Czas', ['◔', '◑', '●']], ['tryby', 'Tryb', ['K', 'S', 'C']], ['os', 'Osób', ['1', '2', '3', '4', '5']], ['ocena', 'Ocena', ['bez', '★1', '★2', '★3', '★4', '★5']], ['grupa', 'Grupa', [...new Set(KAFLE.map(x => x.a.dataset.grupa))]], ['mech', 'Mechanika', [...new Set([...document.querySelectorAll('main a[data-mech]')].flatMap(a => a.dataset.mech.split(' ').filter(x => x)))].sort()]].filter(k => k[2].length);
let F = {}; try { F = JSON.parse(localStorage.getItem('stolik-filtry' + (document.body.dataset.kol ? '-' + document.body.dataset.kol : ''))) || {}; } catch { /* brak */ } const Z_AUTOR = (F.autor || [])[0]; for (const k of Object.keys(F)) F[k] = (F[k] || []).filter(x => KAT.find(y => y[0] === k)?.[2].includes(x)); // zapamiętane, a już nieistniejące (np. dawna grupa)
const AUT = (() => { const c = new Map(); for (const a of document.querySelectorAll('main a[data-autor]')) for (const x of a.dataset.autor.split('|')) if (x) c.set(x, (c.get(x) || 0) + 1); return [...c].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'pl')); })(); // autorzy: od największej liczby gier, przy równej alfabetycznie
if (!AUT.some(x => x[0] === Z_AUTOR)) F.autor = []; else F.autor = [Z_AUTOR];
function filtruj() {
  $('filtry').innerHTML = KAT.map(([k, n, v]) => `<span><b>${n}</b> ${v.map((x, i) => `<button class="${k === 'mech' ? 'tag ' : ''}${(F[k] || []).includes(x) ? 'wl' : ''}" data-f="${k}" data-v="${x}"${k === 'mech' && MECH[x] ? ` title="${esc(MECH[x])}"` : ''}>${x}</button>${i ? '' : '</span>'}`).join('')}`).join('') + (AUT.length ? `<span><b>Autor</b> <select id="autor" aria-label="Autor albo źródło"><option value="">wszyscy</option>${AUT.map(([x, n]) => `<option value="${esc(x)}"${(F.autor || [])[0] === x ? ' selected' : ''}>${esc(x)} (${n})</option>`).join('')}</select></span>` : '') + (Object.values(F).some(x => x.length) ? '<button data-f="zero">Wszystkie</button>' : '');
  const lm = $('legmech'), zm = (F.mech || []).filter(x => MECH[x]); lm.hidden = !zm.length; lm.textContent = zm.map(x => `${x} ${MECH[x]}`).join(' · ');
  for (const a of document.querySelectorAll('main a')) a.hidden = ((F.autor || []).length > 0 && !(a.dataset.autor || '').split('|').includes(F.autor[0])) || KAT.some(([k]) => { const f = F[k] || [], ma = x => k === 'grupa' ? a.dataset.grupa === x : (a.dataset[k] || '').split(' ').includes(x); return f.length && !(k === 'mech' ? f.every(ma) : f.some(ma)); }); // mechaniki: wszystkie zaznaczone naraz, reszta: którakolwiek
  for (const s of document.querySelectorAll('main section')) s.hidden = ![...s.querySelectorAll('a')].some(a => !a.hidden);
  try { localStorage.setItem('stolik-filtry' + (document.body.dataset.kol ? '-' + document.body.dataset.kol : ''), JSON.stringify(F)); } catch { /* bez pamięci */ }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f === 'zero') F = {}; else { const t = F[b.dataset.f] ||= [], i = t.indexOf(b.dataset.v); if (i >= 0) t.splice(i, 1); else t.push(b.dataset.v); } filtruj(); });
document.addEventListener('change', e => { if (e.target.id !== 'autor') return; F.autor = e.target.value ? [e.target.value] : []; filtruj(); $('autor').focus(); });
document.addEventListener('ocena', e => { const a = document.querySelector(`main a[href^="${e.detail}/"], main a[href^="${e.detail}/index.html"]`); if (a) oceny(a); filtruj(); });
filtruj(); rysuj(); kopiuj();
if (navigator.serviceWorker && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => [location.href, ...[...document.links].map(a => a.href), ...(document.body.dataset.kol ? [] : ['licytacja.js', 'gra.js'].map(p => new URL('brydz/' + p, location.href).href))].forEach(u => r.active.postMessage(u.split(/[?#]/)[0]))).catch(() => {});
