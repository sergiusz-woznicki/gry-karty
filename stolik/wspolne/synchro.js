// Kopia na GitHubie: stan gier w prywatnym repo użytkownika, przede wszystkim jako kopia zapasowa. Jedna gra = jeden plik stan/<id>.json (rozdanie, wyniki),
// stan/oceny.json, stan/brydz.json; rozdania brydża osobno (czwarty/src/baza.js). Ustawień wyglądu, namysłu bota, sortowania i filtrów tu nie ma i ma nie być.
// Historia meczów: historia/<id>/<rok-miesiąc>.json (historia.js), poza stan/, którego format zna też starsza wersja aplikacji.
// Stan bez pamiętania, co wysłano: zgodność poznaje się po sumie pliku (ta sama, którą liczy git). Różne: scalenie. Wyniki się sumują, z dwóch rozdań zostaje to z późniejszym ruchem gracza (T.d).
import { $, esc, okno, prz } from './ekran.js'; import * as H from './historia.js';
const POL = 'stolik-github', BRYDZ = 'czwarty-2';
const czytaj = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, pisz = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch { /* bez pamięci */ } };
export const polaczenie = () => czytaj(POL); // { repo, token }, tylko w tej przeglądarce

// --- GitHub ---
export const doB64 = s => { let w = ''; for (const x of new TextEncoder().encode(s)) w += String.fromCharCode(x); return btoa(w); }, zB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
export async function gh(u, sc, o = {}) {
  let w; try { w = await fetch(`https://api.github.com/repos/${u.repo}${sc}`, { cache: 'no-store', ...o, headers: { authorization: `Bearer ${u.token}`, accept: 'application/vnd.github+json' } }); } catch { const e = new Error('brak połączenia z GitHubem'); e.siec = true; throw e; }
  if (w.ok) return w.json();
  const e = new Error({ 401: 'GitHub nie przyjął tokena (zły albo wygasł)', 403: 'token nie ma dostępu do tego repo', 404: 'nie widzę repo (nazwa albo dostęp tokena)' }[w.status] || `GitHub: błąd ${w.status}`); e.status = w.status; throw e;
}
/** pliki w repo: Map ścieżka -> { path, sha }; puste repo = pusta */
export async function drzewo(u) { try { return new Map((await gh(u, '/git/trees/HEAD?recursive=1')).tree.map(x => [x.path, x])); } catch (e) { if (e.status !== 409 && e.status !== 404) throw e; return new Map(); } }
export const pobierz = async (u, sha) => JSON.parse(zB64((await gh(u, '/git/blobs/' + sha)).content));
export const wyslij = (u, sc, tresc, opis, sha) => gh(u, '/contents/' + sc, { method: 'PUT', body: JSON.stringify({ message: opis, content: doB64(tresc), ...(sha ? { sha } : {}) }) });
const suma = async t => { const b = new TextEncoder().encode(t), n = new TextEncoder().encode(`blob ${b.length}\0`), c = new Uint8Array(n.length + b.length); c.set(n); c.set(b, n.length); return [...new Uint8Array(await crypto.subtle.digest('SHA-1', c))].map(x => x.toString(16).padStart(2, '0')).join(''); };

// --- stan gry w przeglądarce <-> treść pliku ---
const LOKALNE = { brydz: ['ust', 'boczne', 'ileGrup'] }, pola = id => LOKALNE[id] || ['ms'], klucz = id => id === 'brydz' ? BRYDZ : 'stolik-' + id; // pola, które zostają na urządzeniu
const bez = (o, p) => Object.fromEntries(Object.entries(o).filter(([k]) => !p.includes(k)));
function lokalny(id) {
  if (id === 'oceny') { const oceny = czytaj('stolik-oceny') || {}, d = czytaj('stolik-oceny-d') || {}; return Object.keys(oceny).length || Object.keys(d).length ? scalOceny({ oceny, d }, { oceny: {}, d: {} }) : null; }
  const t = czytaj(klucz(id)), T = t && (t.m || t.gra) && t.d !== 0 ? bez(t, pola(id)) : null, wyniki = czytaj(klucz(id) + '-wyniki') || [], usuniete = czytaj(klucz(id) + '-usuniete') || []; // d = 0: świeży stół, nikt nie grał
  return T || wyniki.length || usuniete.length ? scalGre({ T, wyniki, usuniete }, { T: null, wyniki: [], usuniete: [] }) : null;
}
function zapiszLokalny(id, x) {
  if (id === 'oceny') { pisz('stolik-oceny', x.oceny); pisz('stolik-oceny-d', x.d); return; }
  const k = klucz(id), t = czytaj(k) || {}; if (x.T) pisz(k, { ...x.T, ...Object.fromEntries(pola(id).filter(p => p in t).map(p => [p, t[p]])) });
  if (x.wyniki.length || czytaj(k + '-wyniki')) pisz(k + '-wyniki', x.wyniki); if (x.usuniete.length) pisz(k + '-usuniete', x.usuniete);
}
// równy czas: dłuższy zapis (te same ruchy gracza, boty zaszły dalej); zapis sprzed kopii nie ma czasu, ale ktoś w nim grał
const pozniejszy = (a, b) => !a || !b ? a || b : ((a.d ?? 1) - (b.d ?? 1) || JSON.stringify(a).length - JSON.stringify(b).length) > 0 ? a : b;
function scalGre(a, b) {
  const usuniete = [...new Set([...a.usuniete, ...b.usuniete])].sort(), w = new Map(); for (const x of [...b.wyniki, ...a.wyniki]) if (!usuniete.includes(x.d)) w.set(x.d + '|' + x.t, w.get(x.d + '|' + x.t) || x);
  return { T: pozniejszy(a.T, b.T), wyniki: [...w].sort((x, y) => x[0] < y[0] ? -1 : 1).map(x => x[1]).slice(-300), usuniete };
}
function scalOceny(a, b) {
  const w = { oceny: {}, d: {} }; for (const id of [...new Set([a, b].flatMap(x => [...Object.keys(x.oceny), ...Object.keys(x.d)]))].sort()) {
    const da = a.d[id] || 0, db = b.d[id] || 0, o = da > db ? a.oceny[id] : db > da ? b.oceny[id] : b.oceny[id] || a.oceny[id]; if (o) w.oceny[id] = o; if (da || db) w.d[id] = Math.max(da, db); }
  return w;
}
export const scal = (id, a, b) => !a || !b ? a || b : id === 'oceny' ? scalOceny(a, b) : scalGre(a, b);
function zapisane() { // wszystkie gry, które mają tu stan
  const w = new Set(['oceny', 'brydz']); for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), m = k.match(/^stolik-(.+?)(-wyniki|-usuniete)?$/); if (!m) continue; const x = m[2] ? null : czytaj(k); if (m[2] || (x && Array.isArray(x.ruchy) && x.m)) w.add(m[1]); }
  return [...w];
}
/** Kasuje stan wszystkich gier na tym urządzeniu (rozdania, zapisy, wyniki, oceny, historia brydża); ustawienia i połączenie zostają. Repo nietykane: nie zostawia śladów usunięcia, więc nic tam nie zniknie. */
async function wyczysc() {
  for (const id of zapisane()) { if (id === 'oceny') continue; const k = klucz(id), t = czytaj(k), u = t && Object.fromEntries((id === 'brydz' ? ['ust'] : ['ms']).filter(p => p in t).map(p => [p, t[p]])); for (const x of [k, k + '-wyniki', k + '-usuniete']) localStorage.removeItem(x); if (u) pisz(k, u); }
  for (const k of ['stolik-oceny', 'stolik-oceny-d', 'czwarty-1', 'czwarty-usuniete', ...Object.keys(localStorage).filter(k => k.startsWith('kopia-stolik-'))]) localStorage.removeItem(k); await H.wyczysc();
  await new Promise((ok, zle) => { const q = indexedDB.open('czwarty', 1); q.onupgradeneeded = () => q.result.createObjectStore('rozdania', { keyPath: 'id' }); q.onerror = () => zle(q.error); q.onsuccess = () => { const d = q.result, t = d.transaction('rozdania', 'readwrite'); t.objectStore('rozdania').clear(); t.oncomplete = () => { d.close(); ok(); }; t.onerror = () => zle(t.error); }; }); // baza z czwarty/src/baza.js
}
// z dwóch różnych gier na stole zostaje jedna: druga (rozpoczęta, niedokończona) idzie do historii
async function odloz(id, a, zostaje) { if (id === 'oceny' || id === 'brydz') return; for (const T of a) if (T && T.ziarno !== zostaje.ziarno && (!T.id || T.id !== zostaje.id) && !T.zapis && T.d !== 0 && (T.ruchy.length || T.m.nr)) await H.zapisz(H.zeStolu(id, T)); }
async function stanGier(u, ids, tam) { // ids: tylko te; bez nich wszystkie, stąd i z repo
  const pobrane = []; let wyslane = 0;
  const lista = ids || [...new Set([...zapisane(), ...[...tam.keys()].map(p => p.match(/^stan\/([\w-]+)\.json$/)?.[1]).filter(Boolean)])];
  for (const [i, id] of lista.entries()) { postep('gry', i + 1, lista.length);
    const sc = `stan/${id}.json`, x = tam.get(sc); let moje = lokalny(id), t = JSON.stringify(moje); if (x ? moje && await suma(t) === x.sha : !moje) continue;
    if (x) { const r = await pobierz(u, x.sha); moje = lokalny(id); t = JSON.stringify(moje); const razem = scal(id, moje, r); await odloz(id, [moje && moje.T, r.T], razem.T || {}); if (JSON.stringify(razem) !== t) { zapiszLokalny(id, razem); pobrane.push(id); t = JSON.stringify(razem); } if (await suma(t) === x.sha) continue; } // odczyt po pobraniu: ruch zrobiony w międzyczasie nie ginie
    await wyslij(u, sc, t, `stan ${id}`, x && x.sha); wyslane++;
  }
  return { wyslane, pobrane };
}

// historia: pobiera pliki o innej sumie niż ostatnio zgodna, potem wysyła zmienione tutaj (albo nieobecne w repo)
async function historiaGier(u, ids, tam) {
  const gra = p => p.split('/')[1], chce = p => /^historia\/[\w-]+\/\d{4}-\d\d\.json$/.test(p) && (!ids || ids.includes(gra(p))); const znane = new Map((await H.pliki()).map(x => [x.p, x])), pobrane = new Set(); let wyslane = 0;
  const nowe = [...tam].filter(([p, x]) => chce(p) && znane.get(p)?.sha !== x.sha);
  for (const [i, [p, x]] of nowe.entries()) { postep('historia, pobieranie', i + 1, nowe.length); await H.zRepo(p, x.sha, await pobierz(u, x.sha)); pobrane.add(gra(p)); }
  for (const id of ids || zapisane()) if (id !== 'oceny' && id !== 'brydz') await H.przenies(id, czytaj(klucz(id) + '-wyniki') || []);
  const zmienione = (await H.pliki()).filter(({ p, n, ok }) => chce(p) && !(tam.has(p) && n === ok));
  for (const [i, { p, n }] of zmienione.entries()) { postep('historia, wysyłanie', i + 1, zmienione.length); const x = tam.get(p), t = await H.tresc(p), s = await suma(t); if (!x || x.sha !== s) { await wyslij(u, p, t, `historia ${gra(p)}`, x && x.sha); wyslane++; } await H.wyslany(p, s, n); }
  return { wyslane, pobrane: [...pobrane] };
}

// --- przebieg ---
const postep = (co, i, n) => { stan.info = `Synchronizuję… ${co} ${i}/${n}`; odswiezOkno(); }; // pierwszy raz trwa długo: osobny plik i zapis na każdą grę
export const stan = { trwa: 0, info: '', blad: '' }; // blad: wymaga działania (token, repo), brak internetu nim nie jest
const poKolei = f => navigator.locks ? navigator.locks.request('stolik-synchro', f) : f(); // także między kartami przeglądarki
/** ids: które gry (bez: wszystkie); przed(u): dodatkowa praca na początku, zwraca { wyslane, pobrane }. Wynik: { wyslane, pobrane: [id], historia: [id gier z pobraną historią], przed } albo null (nie połączone, nie udało się) */
export async function synchro(ids, przed) {
  if (!polaczenie()) return null; stan.trwa++; stan.info = 'Synchronizuję…'; odswiezOkno();
  try { return await poKolei(async () => { const u = polaczenie(); if (!u) return null; const p = przed ? await przed(u) : null, tam = await drzewo(u), w = await stanGier(u, ids, tam), h = await historiaGier(u, ids, tam), n = (p ? p.wyslane : 0) + w.wyslane + h.wyslane, m = (p ? p.pobrane : 0) + w.pobrane.length + h.pobrane.length; stan.blad = ''; stan.info = `Zgodne z GitHubem (${new Date().toLocaleTimeString('pl').slice(0, 5)}), wysłane ${n}, pobrane ${m}.`; return { ...w, historia: h.pobrane, przed: p }; }); }
  catch (e) { stan.info = `Nie udało się: ${e.message}. Dane na tym urządzeniu są bezpieczne, następna próba sama.`; stan.blad = e.siec || e.status === 409 || e.status === 422 ? '' : e.message; return null; } // 409, 422: ktoś zapisał w tej samej chwili
  finally { stan.trwa--; odswiezOkno(); }
}

// --- okno „Kopia na GitHubie” (strona główna); akcje: co = odśwież stronę po synchronizacji ---
const odswiezOkno = () => { if ($('gh-stan')) $('gh-stan').textContent = stan.info; };
export function oknoKopii() {
  const u = polaczenie(); okno('github', `<h2>Kopia na GitHubie</h2><p>Nieobowiązkowe. Gry z całą historią i oceny trafiają do twojego prywatnego repo: kopia zapasowa, a przy okazji ten sam stan na kilku urządzeniach. Dzieje się to samo: po wejściu, po rozdaniu i przy wyjściu. Ustawienia i filtry zostają na urządzeniu.</p>
${u ? `<p>Repo: <b>${esc(u.repo)}</b>. <span id="gh-stan">${esc(stan.info)}</span></p><div class="rzad lewo">${prz('gh-teraz', 'Synchronizuj')}${prz('gh-odlacz', 'Odłącz')}</div>` : `<ol><li>Załóż na GitHubie prywatne repo, np. <b>stolik-kopia</b>.</li><li>Na GitHubie: Settings, Developer settings, Fine-grained tokens. Dostęp tylko do tego repo, uprawnienie Contents: Read and write, najlepiej bez daty wygaśnięcia.</li><li>Wpisz repo i token tutaj, na każdym urządzeniu raz. Token zostaje w tej przeglądarce.</li></ol>
<label>Repo (właściciel/nazwa): <input id="gh-repo" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="nazwa/stolik-kopia"></label><label>Token: <input id="gh-token" type="password" autocomplete="off"></label><div class="rzad lewo">${prz('gh-polacz', 'Połącz')}</div><p id="gh-info"></p>`}<h3>Wyczyść to urządzenie</h3><p>${u ? 'Kasuje tu stan wszystkich gier i pobiera go od nowa z repo.' : 'Kasuje tu stan wszystkich gier. Na dodatkowym urządzeniu zrób to przed połączeniem: wtedy nic z niego nie trafi do repo, tylko pobierze to, co tam jest.'}</p><div class="rzad lewo">${prz('gh-czysc', 'Wyczyść')}</div>`);
}
export const akcjeKopii = co => ({
  github: oknoKopii, 'gh-teraz': () => co(), 'gh-odlacz'() { okno('odlacz', `<h2>Odłączyć kopię?</h2><p>Repo ${esc(polaczenie()?.repo || '')} i token znikną z tej przeglądarki: żeby połączyć znowu, trzeba wpisać token od nowa. Gry zostają i tu, i w repo, ale nowe nie będą wysyłane.</p><div class="rzad lewo">${prz('gh-odlacz-tak', 'Tak, odłącz')}${prz('github', 'Nie')}</div>`); },
  'gh-odlacz-tak'() { try { localStorage.removeItem(POL); } catch { /* bez pamięci */ } stan.info = stan.blad = ''; oknoKopii(); },
  'gh-czysc'() { okno('czysc', `<h2>Wyczyścić to urządzenie?</h2><p>Znikną stąd rozpoczęte gry, historia i oceny wszystkich gier, także brydża. Ustawienia zostają. ${polaczenie() ? 'Repo zostaje nietknięte i zaraz wszystko z niego wróci; przepadnie tylko to, czego jeszcze nie wysłano.' : 'To urządzenie nie ma kopii: tych danych nie da się przywrócić.'} Zamknij najpierw inne karty ze Stolikiem.</p><div class="rzad lewo">${prz('gh-czysc-tak', 'Tak, wyczyść')}${prz('github', 'Nie')}</div><p id="gh-info"></p>`); },
  async 'gh-czysc-tak'() { try { await poKolei(wyczysc); location.reload(); } catch (e) { $('gh-info').textContent = `Nie udało się: ${e.message}.`; } },
  async 'gh-polacz'() {
    const u = { repo: $('gh-repo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''), token: $('gh-token').value.trim() }; $('gh-info').textContent = 'Sprawdzam…';
    try { if (!/^[\w.-]+\/[\w.-]+$/.test(u.repo) || !u.token) throw new Error('podaj repo jako właściciel/nazwa oraz token'); const r = await gh(u, ''); if (!r.private) throw new Error('to repo jest publiczne, a kopia ma być prywatna'); pisz(POL, { ...u, repo: r.full_name }); stan.info = ''; oknoKopii(); await co(); } catch (e) { if ($('gh-info')) $('gh-info').textContent = `Nie udało się: ${e.message}.`; }
  } });
