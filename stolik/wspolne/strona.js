// Strona główna Stolika: przełącznik jasny / ciemny, wyniki i oceny przy grach, filtry, legenda mechanik, zapisanie wszystkich gier do gry bez internetu.
import { $, dwaKolory, esc, okno, prefHTML, przelacznik, ustawPref, zamknijOkno, zmienMotyw } from './ekran.js';
let MECH = {}; try { MECH = JSON.parse($('mech').textContent); } catch { /* bez objaśnień */ }
let menuOtw = false;
const rysuj = () => { $('nav').innerHTML = `<button class="menu" data-a="pomoc" aria-label="Objaśnienia skrótów">?</button><span class="ust"><button class="menu" data-a="menu" aria-expanded="${menuOtw}">Menu</button><div ${menuOtw ? '' : 'hidden'}><h3>Ustawienia</h3>${prefHTML()}</div></span>${przelacznik()}`; };
const pomoc = () => okno('pomoc', `<h2>Objaśnienia</h2><h3>Czas</h3><p>◔ do 15 min, ◑ 15-40 min, ● dłużej.</p><h3>Tryby</h3><p><b>K</b> kompetytywnie, <b>S</b> solo, <b>C</b> kooperacyjnie (* tryb dopisany).</p><h3>Miary</h3><p>Trzy liczby: los · zasady · strategia, potem miód (jak bardzo wciąga).</p><h3>Moja ocena</h3><p>Gwiazdki przy grze: 1-5, drugi klik w tę samą zeruje. Zapis tylko w tej przeglądarce.</p><h3>Mechaniki</h3><table>${Object.entries(MECH).map(([k, v]) => `<tr><td><span class="tag">${k}</span></td><td>${v}</td></tr>`).join('')}</table>`);
document.addEventListener('change', e => { if (e.target.dataset.pref) { ustawPref(e.target.dataset.pref, e.target.value); dwaKolory(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'motyw') { zmienMotyw(); rysuj(); } else if (a === 'menu') { menuOtw = !menuOtw; rysuj(); } else if (a === 'pomoc') pomoc(); else if (a === 'zamknij') zamknijOkno(); });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('okno').hidden) zamknijOkno(); else if (menuOtw) { menuOtw = false; rysuj(); } });
// oceny: 1-5 gwiazdek, brak = 0; tylko w tej przeglądarce
let O = {}; try { O = JSON.parse(localStorage.getItem('stolik-oceny')) || {}; } catch { /* brak */ }
const gwiazdki = id => [1, 2, 3, 4, 5].map(n => `<button class="${O[id] >= n ? 'jest' : ''}" data-o="${n}" aria-label="Ocena ${n}">${O[id] >= n ? '★' : '☆'}</button>`).join('');
const idGry = a => a.getAttribute('href').replace('/', '');
function oceny(a) { const id = idGry(a); let o = a.querySelector('.oc'); if (!o) { o = document.createElement('span'); o.className = 'oc'; o.setAttribute('role', 'group'); o.setAttribute('aria-label', 'Moja ocena'); a.querySelector('.nz').append(o); } o.innerHTML = gwiazdki(id); a.dataset.ocena = O[id] ? '★' + O[id] : 'bez'; }
for (const a of document.querySelectorAll('main a')) { // gier skończonych i wygranych, zapisane przez stol.js
  const id = idGry(a); if (location.protocol === 'file:') a.href = id + '/index.html';
  let w = []; try { w = JSON.parse(localStorage.getItem(`stolik-${id}-wyniki`)) || []; } catch { /* brak */ } if (w.length) a.querySelector('.nz').insertAdjacentHTML('beforeend', `<small class="wyn">wygrane ${w.filter(x => x.w === true).length} z ${w.length}</small>`);
  for (const t of a.querySelectorAll('.tag')) if (MECH[t.textContent]) t.title = MECH[t.textContent];
  oceny(a);
}
// filtry: w kategorii którykolwiek (mechaniki: wszystkie), między kategoriami wszystkie; zapamiętane w przeglądarce
const KAT = [['czas', 'Czas', ['◔', '◑', '●']], ['tryby', 'Tryb', ['K', 'S', 'C']], ['os', 'Osób', ['1', '2', '3', '4', '5']], ['mech', 'Mechanika', [...new Set([...document.querySelectorAll('main a[data-mech]')].flatMap(a => a.dataset.mech.split(' ').filter(x => x)))].sort()], ['ocena', 'Ocena', ['bez', '★1', '★2', '★3', '★4', '★5']]];
let F = {}; try { F = JSON.parse(localStorage.getItem('stolik-filtry')) || {}; } catch { /* brak */ }
function filtruj() {
  $('filtry').innerHTML = KAT.map(([k, n, v]) => `<span><b>${n}</b> ${v.map(x => `<button class="${k === 'mech' ? 'tag ' : ''}${(F[k] || []).includes(x) ? 'wl' : ''}" data-f="${k}" data-v="${x}"${k === 'mech' && MECH[x] ? ` title="${esc(MECH[x])}"` : ''}>${x}</button>`).join('')}</span>`).join('') + (Object.values(F).some(x => x.length) ? '<button data-f="zero">Wszystkie</button>' : '');
  const lm = $('legmech'), zm = (F.mech || []).filter(x => MECH[x]); lm.hidden = !zm.length; lm.textContent = zm.map(x => `${x} ${MECH[x]}`).join(' · ');
  for (const a of document.querySelectorAll('main a')) a.hidden = KAT.some(([k]) => { const f = F[k] || [], ma = x => (a.dataset[k] || '').split(' ').includes(x); return f.length && !(k === 'mech' ? f.every(ma) : f.some(ma)); }); // mechaniki: wszystkie zaznaczone naraz, reszta: którakolwiek
  for (const s of document.querySelectorAll('main section')) s.hidden = ![...s.querySelectorAll('a')].some(a => !a.hidden);
  try { localStorage.setItem('stolik-filtry', JSON.stringify(F)); } catch { /* bez pamięci */ }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f === 'zero') F = {}; else { const t = F[b.dataset.f] ||= [], i = t.indexOf(b.dataset.v); if (i >= 0) t.splice(i, 1); else t.push(b.dataset.v); } filtruj(); });
document.addEventListener('click', e => { const b = e.target.closest('.oc button'); if (!b) return; e.preventDefault(); e.stopPropagation(); const a = b.closest('a'), id = idGry(a), n = +b.dataset.o; if (O[id] === n) delete O[id]; else O[id] = n; try { localStorage.setItem('stolik-oceny', JSON.stringify(O)); } catch { /* bez pamięci */ } oceny(a); filtruj(); });
filtruj(); rysuj();
if (navigator.serviceWorker && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => [location.href, ...[...document.links].map(a => a.href), ...['licytacja.js', 'gra.js'].map(p => new URL('brydz/' + p, location.href).href)].forEach(u => r.active.postMessage(u.split(/[?#]/)[0]))).catch(() => {});
