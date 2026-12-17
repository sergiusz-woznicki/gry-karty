// Strona główna Stolika: przełącznik jasny / ciemny, wyniki i oceny przy grach, filtry, legenda mechanik, zapisanie wszystkich gier do gry bez internetu.
import { $, dwaKolory, esc, gwiazdki, okno, oceny as wczytajOceny, prefHTML, przelacznik, ustawPref, zamknijOkno, zmienMotyw } from './ekran.js';
let MECH = {}; try { MECH = JSON.parse($('mech').textContent); } catch { /* bez objaśnień */ }
let menuOtw = false;
const rysuj = () => { $('nav').innerHTML = `<button class="menu" data-a="pomoc" aria-label="Objaśnienia skrótów">?</button><span class="ust"><button class="menu" data-a="menu" aria-expanded="${menuOtw}">Menu</button><div ${menuOtw ? '' : 'hidden'}><h3>Ustawienia</h3>${prefHTML()}</div></span>${przelacznik()}`; };
const pomoc = () => okno('pomoc', `<h2>Objaśnienia</h2><h3>Czas</h3><p>◔ do 15 min, ◑ 15-40 min, ● dłużej.</p><h3>Tryby</h3><p><b>K</b> kompetytywnie, <b>S</b> solo, <b>C</b> kooperacyjnie (* tryb dopisany).</p><h3>Miary</h3><p>Trzy liczby: los · zasady · strategia, potem miód (jak bardzo wciąga).</p><h3>Moja ocena</h3><p>Gwiazdki przy grze: 1-5, drugi klik w tę samą zeruje. Zapis tylko w tej przeglądarce.</p><h3>Kolejność</h3><p>W grupie najpierw moja ocena (gry bez oceny stoją między 2 a 3 gwiazdkami), potem miód. Nowa ocena przestawia grę przy następnym otwarciu strony.</p><h3>Mechaniki</h3><table>${Object.entries(MECH).map(([k, v]) => `<tr><td><span class="tag">${k}</span></td><td>${v}</td></tr>`).join('')}</table>`);
document.addEventListener('change', e => { if (e.target.dataset.pref) { ustawPref(e.target.dataset.pref, e.target.value); dwaKolory(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'motyw') { zmienMotyw(); rysuj(); } else if (a === 'menu') { menuOtw = !menuOtw; rysuj(); } else if (a === 'pomoc') pomoc(); else if (a === 'zamknij') zamknijOkno(); });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('okno').hidden) return; if (menuOtw) { menuOtw = false; rysuj(); } });
// oceny: 1-5 gwiazdek, brak = 0; tylko w tej przeglądarce
const idGry = a => a.getAttribute('href').split('/')[0];
function oceny(a) { const id = idGry(a), o = wczytajOceny()[id]; if (!a.querySelector('.oc')) (a.querySelector('.dane') || a.querySelector('.nz')).insertAdjacentHTML('beforeend', gwiazdki(id)); a.dataset.ocena = o ? '★' + o : 'bez'; } // gwiazdki w prawej kolumnie; kliknięcie obsługuje ekran.js
for (const a of document.querySelectorAll('main a')) { // gier skończonych i wygranych, zapisane przez stol.js
  const id = idGry(a); if (location.protocol === 'file:') a.href = id + '/index.html';
  let w = []; try { w = JSON.parse(localStorage.getItem(`stolik-${id}-wyniki`)) || []; } catch { /* brak */ } if (w.length) a.querySelector('.nz').insertAdjacentHTML('beforeend', `<small class="wyn">wygrane ${w.filter(x => x.w === true).length} z ${w.length}</small>`);
  for (const t of a.querySelectorAll('.tag')) if (MECH[t.textContent]) t.title = MECH[t.textContent];
  oceny(a);
}
for (const s of document.querySelectorAll('main section')) { const g = s.querySelector('h2').firstChild.textContent.trim(); for (const a of s.querySelectorAll('a')) a.dataset.grupa = g; } // grupa = rozdział strony
// kolejność w grupie: moja ocena, potem miód, potem kolejność ze spisu. Bez oceny = między 2 a 3 gwiazdkami: ocenione na 1-2 spadają pod nieznane. Bez miar (Brydż): przed resztą nieocenionych.
// Tylko raz, przy otwarciu strony: klik w gwiazdkę nie przestawia kafelków pod palcem
{ const O = wczytajOceny(), miod = a => { const m = a.querySelector('.mi')?.textContent.match(/([+−-]?)(\d+)\s*$/); return m ? (m[1] && m[1] !== '+' ? -m[2] : +m[2]) : 99; }, klucz = new Map([...document.querySelectorAll('main a')].map(a => [a, [O[idGry(a)] || 2.5, miod(a)]]));
  for (const s of document.querySelectorAll('main section')) s.append(...[...s.querySelectorAll('a')].sort((a, b) => { const x = klucz.get(a), y = klucz.get(b); return y[0] - x[0] || y[1] - x[1]; })); }
// filtry: w kategorii którykolwiek (mechaniki: wszystkie; grupa: cała nazwa rozdziału), między kategoriami wszystkie; zapamiętane w przeglądarce
const KAT = [['czas', 'Czas', ['◔', '◑', '●']], ['tryby', 'Tryb', ['K', 'S', 'C']], ['os', 'Osób', ['1', '2', '3', '4', '5']], ['ocena', 'Ocena', ['bez', '★1', '★2', '★3', '★4', '★5']], ['grupa', 'Grupa', [...new Set([...document.querySelectorAll('main a')].map(a => a.dataset.grupa))]], ['mech', 'Mechanika', [...new Set([...document.querySelectorAll('main a[data-mech]')].flatMap(a => a.dataset.mech.split(' ').filter(x => x)))].sort()]].filter(k => k[2].length);
let F = {}; try { F = JSON.parse(localStorage.getItem('stolik-filtry' + (document.body.dataset.kol ? '-' + document.body.dataset.kol : ''))) || {}; } catch { /* brak */ }
function filtruj() {
  $('filtry').innerHTML = KAT.map(([k, n, v]) => `<span><b>${n}</b> ${v.map((x, i) => `<button class="${k === 'mech' ? 'tag ' : ''}${(F[k] || []).includes(x) ? 'wl' : ''}" data-f="${k}" data-v="${x}"${k === 'mech' && MECH[x] ? ` title="${esc(MECH[x])}"` : ''}>${x}</button>${i ? '' : '</span>'}`).join('')}`).join('') + (Object.values(F).some(x => x.length) ? '<button data-f="zero">Wszystkie</button>' : '');
  const lm = $('legmech'), zm = (F.mech || []).filter(x => MECH[x]); lm.hidden = !zm.length; lm.textContent = zm.map(x => `${x} ${MECH[x]}`).join(' · ');
  for (const a of document.querySelectorAll('main a')) a.hidden = KAT.some(([k]) => { const f = F[k] || [], ma = x => k === 'grupa' ? a.dataset.grupa === x : (a.dataset[k] || '').split(' ').includes(x); return f.length && !(k === 'mech' ? f.every(ma) : f.some(ma)); }); // mechaniki: wszystkie zaznaczone naraz, reszta: którakolwiek
  for (const s of document.querySelectorAll('main section')) s.hidden = ![...s.querySelectorAll('a')].some(a => !a.hidden);
  try { localStorage.setItem('stolik-filtry' + (document.body.dataset.kol ? '-' + document.body.dataset.kol : ''), JSON.stringify(F)); } catch { /* bez pamięci */ }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f === 'zero') F = {}; else { const t = F[b.dataset.f] ||= [], i = t.indexOf(b.dataset.v); if (i >= 0) t.splice(i, 1); else t.push(b.dataset.v); } filtruj(); });
document.addEventListener('ocena', e => { const a = document.querySelector(`main a[href^="${e.detail}/"], main a[href^="${e.detail}/index.html"]`); if (a) oceny(a); filtruj(); });
filtruj(); rysuj();
if (navigator.serviceWorker && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => [location.href, ...[...document.links].map(a => a.href), ...(document.body.dataset.kol ? [] : ['licytacja.js', 'gra.js'].map(p => new URL('brydz/' + p, location.href).href))].forEach(u => r.active.postMessage(u.split(/[?#]/)[0]))).catch(() => {});
