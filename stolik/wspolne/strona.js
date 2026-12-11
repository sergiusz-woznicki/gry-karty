// Strona główna Stolika: przełącznik jasny / ciemny, wyniki przy grach, zapisanie wszystkich gier do gry bez internetu.
import { $, przelacznik, zmienMotyw } from './ekran.js';
const rysuj = () => { $('nav').innerHTML = przelacznik(); };
document.addEventListener('click', e => { if (e.target.closest('[data-a=motyw]')) { zmienMotyw(); rysuj(); } });
for (const a of document.querySelectorAll('main a')) { // gier skończonych i wygranych, zapisane przez stol.js
  const id = a.getAttribute('href').replace('/', ''); if (location.protocol === 'file:') a.href = id + '/index.html';
  let w = []; try { w = JSON.parse(localStorage.getItem(`stolik-${id}-wyniki`)) || []; } catch { /* brak */ } if (w.length) a.insertAdjacentHTML('afterbegin', `<small>wygrane ${w.filter(x => x.w === true).length} z ${w.length}</small>`);
}
rysuj();
if (navigator.serviceWorker && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => [location.href, ...[...document.links].map(a => a.href)].forEach(u => r.active.postMessage(u.split(/[?#]/)[0]))).catch(() => {});
