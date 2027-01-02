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

// Nagłówek każdej gry: powrót do spisu, tytuł, „?” (dodatkowy), Menu tej gry, jasny / ciemny: ta sama kolejność co na stronie głównej.
const spis = () => location.protocol === 'file:' ? '../index.html' : '../';
export const naglowek = (tytul, info = '', dodatkowy = '', menu = '<button class="menu" data-a="menu">Menu</button>') => `<a class="wroc" href="${spis()}">‹ Stolik</a><b>${tytul}</b>${info}<span class="nav">${dodatkowy}${menu}${przelacznik()}</span>`;

// okna na cały ekran; stanOkien.nr: okno liczone z opóźnieniem nie może przykryć nowszego
// historia: otwarte okno to wpis w historii, wstecz przeglądarki je zamyka; × u góry i Zamknij na dole. Okno otwarte z Menu (podstrona) to drugi wpis:
// wstecz z niego wraca do Menu. Menu na wejściu do gry (strona główna gry) bez wpisu: wstecz z niego wraca do spisu, nie przez stół.
export const stanOkien = { nr: 0 };
let wpisy = 0, cofam = 0, nadMenu = false, poZamknieciu = () => {};
export const poWstecz = f => { poZamknieciu = f; }; // f(co, doMenu): doMenu = wstecz z podstrony Menu (pokaż Menu bez nowego wpisu)
const pchnij = () => { try { history.pushState({ okno: wpisy + 1 }, ''); wpisy++; } catch { /* bez historii */ } };
// Głębiej (Historia -> Mecz -> Rozdanie): okno z d.poprzednia ma własny wpis, wstecz i × wołają tę funkcję, która rysuje stronę pod spodem.
const stos = []; async function wrocNizej() { const { f, y } = stos.pop(); await f(); $('okno').scrollTop = y; }
/** × / Zamknij / Esc: true = wrócono do strony pod spodem */
export function naPoprzednia() { if (!stos.length) return false; if (wpisy) { wpisy--; cofam++; history.back(); } wrocNizej(); return true; }
/** d.wpis: 0 = bez nowego wpisu w historii (Menu na wejściu, powrót do Menu), domyślnie okno ma swój wpis; reszta d idzie do dataset */
export function okno(co, h, d = {}) { const { wpis = 1, poprzednia = null, ...ds } = d, o = $('okno'), y = o.scrollTop, gora = o.dataset.co === co && o.dataset.id === ds.id ? o.scrollTop : 0, zMenu = !o.hidden && o.dataset.co === 'menu' && co !== 'menu';
  stanOkien.nr++; delete o.dataset.id; Object.assign(o.dataset, { co, ...ds }); o.innerHTML = `<div><button class="x" data-a="zamknij" aria-label="Zamknij">×</button>${h}<div class="rzad">${prz('zamknij', 'Zamknij', 1)}</div></div>`; o.hidden = false; o.scrollTop = gora;
  if (typeof history === 'undefined') return; if (poprzednia) { stos.push({ f: poprzednia, y }); pchnij(); return; } if (co === 'menu' && nadMenu) zdejmijPodstrone(); if (zMenu && !nadMenu) { nadMenu = true; pchnij(); } else if (wpis && !wpisy) pchnij(); }
// Esc działa jak wstecz: zamyka otwarte okno (tym samym przyciskiem Zamknij, więc strona odświeża się jak po kliknięciu)
if (typeof document !== 'undefined') document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !$('okno') || $('okno').hidden) return; const z = $('okno').querySelector('[data-a=zamknij]'); if (z) { e.preventDefault(); z.click(); } });
export function zamknijOkno() { const o = $('okno'); naWejsciu = false; stanOkien.nr++; o.hidden = true; o.innerHTML = ''; delete o.dataset.co; delete o.dataset.id; nadMenu = false; stos.length = 0; if (wpisy) { cofam++; const n = wpisy; wpisy = 0; history.go(-n); } }
// stos stron: spis -> Menu na wejściu -> podstrona. × zdejmuje szczyt: z podstrony do Menu, z Menu na wejściu do spisu (nie do stołu); Menu otwarte przy stole zamyka się do stołu
let naWejsciu = false; export const wejscie = () => { naWejsciu = true; };
/** × / Zamknij / Esc na Menu: true = Menu z wejścia, strona wraca do spisu (wstecz, gdy przyszło się ze spisu; inaczej przejście bez nowego wpisu) */
export function doSpisu() { const o = $('okno'); if (!naWejsciu || o.hidden || o.dataset.co !== 'menu') return false; const u = new URL(spis(), location.href).href.split(/[?#]/)[0], r = (document.referrer || '').split(/[?#]/)[0];
  if (r && (r === u || r === u + 'index.html') && history.length > 1) history.back(); else location.replace(u); return true; }
/** zamknięcie podstrony Menu przyciskiem: zdejmuje jej wpis z historii; potem pokaż Menu z { wpis: 0 } */
export function zdejmijPodstrone() { if (!nadMenu) return; nadMenu = false; const n = Math.min(wpisy, stos.length + 1); stos.length = 0; if (n) { wpisy -= n; cofam++; history.go(-n); } }
if (typeof window !== 'undefined' && typeof document !== 'undefined') addEventListener('popstate', () => {
  if (cofam) { cofam--; return; } // nasze własne cofnięcie
  const o = $('okno'); if (!o || o.hidden) { wpisy = 0; return; } const co = o.dataset.co;
  if (stos.length) { wpisy = Math.max(0, wpisy - 1); wrocNizej(); return; }
  if (nadMenu) { nadMenu = false; wpisy = Math.max(0, wpisy - 1); poZamknieciu(co, true); return; }
  wpisy = 0; zamknijOkno(); poZamknieciu(co, false); });

// preferencje wspólne dla całego Stolika (każda strona czyta to samo)
export const PREF = { talia: ['Talia', [['4', 'czterokolorowa'], ['2', 'dwukolorowa: czarne i czerwone']]], licytacja: ['Licytacja', [['pelna', 'pełna tabela'], ['kompakt', 'kompaktowa: wysokość i miano']]], figury: ['Figury', [['pl', 'polskie: A K D W'], ['ang', 'angielskie: A K Q J']]], namysl: ['Namysł bota', [['zwykly', 'zwykły (ok. 1 s)'], ['krotki', 'krótki (poniżej 0,5 s)'], ['dlugi', 'długi (ok. 3 s)']]], przeciwnik: ['Przeciwnik', [['zwykly', 'zwykły'], ['slabszy', 'słabszy: czasem gra gorszy ruch']]], opisy: ['Opisy wrogów', [['tak', 'tak: słowami, co każdy zrobi'], ['nie', 'nie: same znaki']]] };
// litery figur W D K A albo J Q K A: z preferencji (domyślnie polskie; dawne „jak w grze” też daje polskie)
export const figury = () => pref('figury') === 'ang' ? 'JQKA' : 'WDKA';
export const pref = k => { try { const v = localStorage.getItem('stolik-' + k); if (PREF[k][1].some(x => x[0] === v)) return v; } catch { /* brak */ } return PREF[k][1][0][0]; };
export const ustawPref = (k, v) => { try { localStorage.setItem('stolik-' + k, v); } catch { /* do odświeżenia */ } };
// widac(k): które mają tu sens (Menu gry chowa np. Licytację tam, gdzie się nie licytuje)
export const prefHTML = (widac = k => k !== 'opisy') => Object.entries(PREF).filter(([k]) => widac(k)).map(([k, [n, l]]) => `<label class="op"><span>${n}</span><select data-pref="${k}">${l.map(([v, t]) => `<option value="${v}" ${pref(k) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('');
// siła przeciwnika działa w grach Stolika (bot.js, POMYLKI), w brydżu nie; namysł w ms: gry [300, 800, 2500], brydż ma własne
export const slabszy = () => pref('przeciwnik') === 'slabszy', namysl = ([krotki, zwykly, dlugi] = [300, 800, 2500]) => { let test = 0; try { test = +sessionStorage.getItem('test-ms'); } catch { /* brak */ } return test || { krotki, zwykly, dlugi }[pref('namysl')]; }; // test-ms: tylko testy w Chrome
export const dwaKolory = (tak) => document.documentElement.classList.toggle('talia2', tak === undefined ? pref('talia') === '2' : tak);

// Największy rozmiar (--u), przy którym wszystko mieści się na ekranie. W obrębie etapu (klucz) tylko maleje, żeby nic nie skakało.
// Gra z mapą (.przewija): tekst najwyżej 1,2, a całe wolne miejsce dostaje mapa (--mapa: ile razy większe pola); w etapie też tylko maleje, dopóki mapa ma tyle samo pól.
let uKlucz = '', uTeraz = 1, ostatnio = null, mKlucz = '', mTeraz = 2.6;
export function dopasuj(etap) {
  const d = document.documentElement, k = [etap, d.clientWidth, d.clientHeight].join(), miesci = u => { d.style.setProperty('--u', u); return document.body.offsetHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth && [...document.querySelectorAll('#stol > section, #panel')].every(e => e.hidden || e.scrollWidth <= e.clientWidth + 1); };
  const mapa = document.querySelector('.przewija'), skala = m => d.style.setProperty('--mapa', m); if (mapa) skala(1);
  ostatnio = etap; if (k !== uKlucz) { uKlucz = k; uTeraz = mapa ? (d.clientWidth < 560 ? 1.08 : 1.2) : 2.4; }
  while (!miesci(uTeraz) && uTeraz > .5) uTeraz = Math.round((uTeraz - (uTeraz > 1.4 ? .1 : .04)) * 100) / 100;
  if (!mapa) return; const kl = k + mapa.dataset.wym, szer = Math.max(mapa.clientWidth, mapa.scrollWidth); if (kl !== mKlucz) { mKlucz = kl; mTeraz = 2.6; }
  for (skala(mTeraz); mTeraz > 1 && (!miesci(uTeraz) || mapa.scrollWidth > szer); skala(mTeraz)) mTeraz = Math.max(1, Math.round((mTeraz - .05) * 100) / 100);
}
export const pilnujRozmiaru = () => addEventListener('resize', () => ostatnio !== null && dopasuj(ostatnio));

// bez internetu (tylko pod adresem stolika; plik z dysku i tak działa)
export const bezInternetu = (id, pliki = []) => { if (location.protocol !== 'file:' && location.pathname.includes(`/${id}/`) && navigator.serviceWorker) navigator.serviceWorker.register('../sw.js').then(() => navigator.serviceWorker.ready).then(r => [location.href, ...pliki.map(p => new URL(p, location.href).href)].forEach(u => r.active.postMessage(u.split(/[?#]/)[0]))).catch(() => {}); };

// moja ocena gry: 1-5 gwiazdek (brak = 0); wspólna dla strony głównej i Menu gry
export const oceny = () => { try { return JSON.parse(localStorage.getItem('stolik-oceny')) || {}; } catch { return {}; } };
export const gwiazdki = id => { const o = oceny()[id] || 0; return `<span class="oc" role="group" aria-label="Moja ocena" data-gra="${id}">${[1, 2, 3, 4, 5, 6].map(n => `<button class="${o >= n ? 'jest' : ''}" data-gw="${n}" aria-label="Ocena ${n}">${o >= n ? '★' : '☆'}</button>`).join('')}</span>`; };
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const s = e.target.closest('.oc'), b = s && e.target.closest('button'); if (!s || (!b && !s.classList.contains('pyta'))) return; e.preventDefault(); e.stopPropagation(); if (!b) return;
  const id = s.dataset.gra, O = oceny(); for (const x of document.querySelectorAll('.oc.pyta')) if (x !== s) x.outerHTML = gwiazdki(x.dataset.gra);
  if (b.dataset.gw) { const n = +b.dataset.gw; s.outerHTML = `<span class="oc pyta" role="group" aria-label="Potwierdź ocenę" data-gra="${id}" data-nowa="${n}">${O[id] === n ? 'Usunąć ocenę?' : `Ocena ${n}★?`}<button data-gwp="tak">Tak</button><button data-gwp="nie">Nie</button></span>`; return; } // pytanie: ochrona przed przypadkowym klikiem
  if (b.dataset.gwp !== 'tak') { s.outerHTML = gwiazdki(id); return; } const n = +s.dataset.nowa; if (O[id] === n) delete O[id]; else O[id] = n;
  try { localStorage.setItem('stolik-oceny', JSON.stringify(O)); localStorage.setItem('stolik-oceny-d', JSON.stringify({ ...JSON.parse(localStorage.getItem('stolik-oceny-d') || '{}'), [id]: Date.now() })); } catch { /* bez pamięci */ } // -d: kiedy, dla kopii (synchro.js)
  s.outerHTML = gwiazdki(id); document.dispatchEvent(new CustomEvent('ocena', { detail: id }));
}, true);
// znaczniki gry w Menu (z window.DANE, które wstawia build): czas, osoby, tryby, mechaniki, miary, moja ocena
export const znaczniki = (D = window.DANE) => !D || !D.id ? '' : `<p class="znaczniki">${D.czas ? `<span class="cz" title="czas: ◔ do 15 min, ◑ 15-40, ● dłużej">${D.czas}</span> ${esc(D.os)} os · <b title="K kompetytywnie, S solo, C kooperacyjnie">${esc(D.tryby)}</b> ${D.mech.map(([k, o]) => `<span class="tag" title="${esc(o)}">${k}</span>`).join(' ')} ${D.miary ? `<span class="mi" title="los · zasady · strategia, miód">${esc(D.miary)}</span> ` : ''}` : ''}${gwiazdki(D.id)}${D.autor ? `<br>Autor/źródło: ${esc(D.autor)}` : ''}</p>`;
// w Menu pod przyciskami: gry podobne i wersje tematyczne (z window.DANE.pokrewne, liczy build: wspolne/pokrewne.mjs), linki do gier Stolika
export const pokrewne = (D = window.DANE) => { const P = D && D.pokrewne; if (!P || !P.length) return ''; const pl = location.protocol === 'file:'; return `<p class="pokrewne">${P.map(([n, gry]) => `${n}: ${gry.map(([t, h]) => h ? `<a href="${esc(pl ? h + 'index.html' : h)}">${esc(t)}</a>` : esc(t)).join(', ')}.`).join('<br>')}</p>`; };
