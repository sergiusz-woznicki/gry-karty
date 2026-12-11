// Wspólne dla wszystkich gier Stolika: teksty, okna, jasny i ciemny, dopasowanie rozmiaru do ekranu. Wygląd: styl.css.
export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const liczba = x => x.toFixed(1).replace('.', ','), zZnakiem = x => `${x > 0 ? '+' : ''}${x}`;
export const odmiana = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
export const prz = (a, t, g, d = '') => `<button data-a="${a}" ${d} class="${g ? 'glowny' : ''}">${t}</button>`;
export const stempel = () => new Date().toLocaleString('sv').replace(/[-:]/g, '').replace(' ', '-'); // 20261211-170501

// jasny / ciemny: wspólne dla całego Stolika (każda strona czyta to samo), domyślnie jasny
export const ciemny = () => document.documentElement.classList.contains('ciemny');
const SLONCE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>', KSIEZYC = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
export const przelacznik = () => `<button class="motyw" data-a="motyw" role="switch" aria-checked="${ciemny()}" aria-label="Tryb ciemny"><span class="${ciemny() ? '' : 'jest'}">${SLONCE}</span><span class="${ciemny() ? 'jest' : ''}">${KSIEZYC}</span></button>`;
export function zmienMotyw() { const c = document.documentElement.classList.toggle('ciemny'); try { localStorage.setItem('stolik-motyw', c ? 'ciemny' : 'jasny'); } catch { /* tylko do odświeżenia */ } }

// Nagłówek każdej gry: to, co wspólne dla całego Stolika (powrót do spisu, jasny / ciemny), i Menu tej gry.
const spis = () => location.protocol === 'file:' ? '../index.html' : '../';
export const naglowek = (tytul, info = '', dodatkowy = '') => `<a class="wroc" href="${spis()}">‹ Stolik</a><b>${tytul}</b>${info}<span class="nav">${przelacznik()}${dodatkowy}<button class="menu" data-a="menu">Menu</button></span>`;

// okna na cały ekran; stanOkien.nr: okno liczone z opóźnieniem nie może przykryć nowszego
export const stanOkien = { nr: 0 };
export function okno(co, h, d = {}) { const o = $('okno'), gora = o.dataset.co === co && o.dataset.id === d.id ? o.scrollTop : 0; stanOkien.nr++; delete o.dataset.id; Object.assign(o.dataset, { co, ...d }); o.innerHTML = `<div>${h}<div class="rzad">${prz('zamknij', 'Zamknij', 1)}</div></div>`; o.hidden = false; o.scrollTop = gora; }
export function zamknijOkno() { const o = $('okno'); stanOkien.nr++; o.hidden = true; o.innerHTML = ''; delete o.dataset.co; delete o.dataset.id; }

// Największy rozmiar (--u), przy którym wszystko mieści się na ekranie. W obrębie etapu (klucz) tylko maleje, żeby nic nie skakało.
let uKlucz = '', uTeraz = 1, ostatnio = null;
export function dopasuj(etap) {
  const d = document.documentElement, k = [etap, d.clientWidth, d.clientHeight].join(), miesci = u => { d.style.setProperty('--u', u); return document.body.offsetHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth; };
  ostatnio = etap; if (k !== uKlucz) { uKlucz = k; uTeraz = 1.3; }
  while (!miesci(uTeraz) && uTeraz > .5) uTeraz = Math.round((uTeraz - .04) * 100) / 100;
}
export const pilnujRozmiaru = () => addEventListener('resize', () => ostatnio !== null && dopasuj(ostatnio));

// bez internetu (tylko pod adresem stolika; plik z dysku i tak działa)
export const bezInternetu = id => { if (location.protocol !== 'file:' && location.pathname.includes(`/${id}/`) && navigator.serviceWorker) navigator.serviceWorker.register('../sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage(location.href.split(/[?#]/)[0])).catch(() => {}); };
