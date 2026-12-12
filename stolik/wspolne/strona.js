// Strona główna Stolika: przełącznik jasny / ciemny, wyniki przy grach, zapisanie wszystkich gier do gry bez internetu.
import { $, dwaKolory, prefHTML, przelacznik, ustawPref, zmienMotyw } from './ekran.js';
const rysuj = () => { $('nav').innerHTML = `<details class="ust"><summary>Ustawienia</summary><div>${prefHTML()}</div></details>${przelacznik()}`; };
document.addEventListener('change', e => { if (e.target.dataset.pref) { ustawPref(e.target.dataset.pref, e.target.value); dwaKolory(); } });
document.addEventListener('click', e => { if (e.target.closest('[data-a=motyw]')) { zmienMotyw(); rysuj(); } });
for (const a of document.querySelectorAll('main a')) { // gier skończonych i wygranych, zapisane przez stol.js
  const id = a.getAttribute('href').replace('/', ''); if (location.protocol === 'file:') a.href = id + '/index.html';
  let w = []; try { w = JSON.parse(localStorage.getItem(`stolik-${id}-wyniki`)) || []; } catch { /* brak */ } if (w.length) a.querySelector('.nz').insertAdjacentHTML('beforeend', `<small class="wyn">wygrane ${w.filter(x => x.w === true).length} z ${w.length}</small>`);
}
// filtry: w kategorii którykolwiek (mechaniki: wszystkie), między kategoriami wszystkie; zapamiętane w przeglądarce
const KAT = [['czas', 'Czas', ['◔', '◑', '●']], ['tryby', 'Tryb', ['K', 'S', 'C']], ['os', 'Osób', ['1', '2', '3', '4', '5']], ['mech', 'Mechanika', [...new Set([...document.querySelectorAll('main a[data-mech]')].flatMap(a => a.dataset.mech.split(' ').filter(x => x)))].sort()]];
let F = {}; try { F = JSON.parse(localStorage.getItem('stolik-filtry')) || {}; } catch { /* brak */ }
function filtruj() {
  $('filtry').innerHTML = KAT.map(([k, n, v]) => `<span><b>${n}</b> ${v.map(x => `<button class="${k === 'mech' ? 'tag ' : ''}${(F[k] || []).includes(x) ? 'wl' : ''}" data-f="${k}" data-v="${x}">${x}</button>`).join('')}</span>`).join('') + (Object.values(F).some(x => x.length) ? '<button data-f="zero">Wszystkie</button>' : '');
  for (const a of document.querySelectorAll('main a')) a.hidden = KAT.some(([k]) => { const f = F[k] || [], ma = x => (a.dataset[k] || '').split(' ').includes(x); return f.length && !(k === 'mech' ? f.every(ma) : f.some(ma)); }); // mechaniki: wszystkie zaznaczone naraz, reszta: którakolwiek
  for (const s of document.querySelectorAll('main section')) s.hidden = ![...s.querySelectorAll('a')].some(a => !a.hidden);
  try { localStorage.setItem('stolik-filtry', JSON.stringify(F)); } catch { /* bez pamięci */ }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f === 'zero') F = {}; else { const t = F[b.dataset.f] ||= [], i = t.indexOf(b.dataset.v); if (i >= 0) t.splice(i, 1); else t.push(b.dataset.v); } filtruj(); });
filtruj(); rysuj();
if (navigator.serviceWorker && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => [location.href, ...[...document.links].map(a => a.href), ...['licytacja.js', 'gra.js'].map(p => new URL('brydz/' + p, location.href).href)].forEach(u => r.active.postMessage(u.split(/[?#]/)[0]))).catch(() => {});
