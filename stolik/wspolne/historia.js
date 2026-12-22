// Historia meczów wszystkich gier (bez brydża, który ma własną bazę): IndexedDB, nie localStorage (tam ok. 5 MB na cały Stolik). Ekrany: stol.js, kopia na GitHubie: synchro.js.
// Mecz: { gra, id, v, o, d, roz: [rozdanie], k }; id zaczyna się od daty początku (stąd miesiąc), d: ostatni ruch gracza, k: wynik końcowy { d, w, t, p } (d jak w starych wynikach) albo null.
// Rozdanie: { m, z, r, p }: stan meczu przed nim, ziarno, ruchy, punkty meczu po nim (bez p: niedokończone). Każde ma własne m, więc otwiera się samo, także gdy innych brakuje.
// Skasowany mecz: { gra, id, x: 1 }, żeby nie wrócił z kopii. Dawny wynik bez rozdań: mecz z pustym roz, id = jego d.
const BAZA = 'stolik-historia'; let bazaP = null, pamiec = null; // pamiec: gdy IndexedDB niedostępne
const baza = () => bazaP ||= new Promise((ok, zle) => { const q = indexedDB.open(BAZA, 1); q.onupgradeneeded = () => { q.result.createObjectStore('mecze', { keyPath: ['gra', 'id'] }); q.result.createObjectStore('pliki', { keyPath: 'p' }); }; q.onsuccess = () => ok(q.result); q.onerror = () => zle(q.error); }).catch(() => { pamiec = { mecze: new Map(), pliki: new Map() }; return null; });
const klucz = (co, x) => co === 'mecze' ? x.gra + '/' + x.id : x.p;
/** f(s): s.wez(sklep, klucz, co_dalej), s.zapisz(sklep, x), wszystko w jednej transakcji */
async function tx(f) {
  const d = await baza(); if (!d) { f({ wez: (co, k, g) => g(pamiec[co].get([].concat(k).join('/'))), zapisz: (co, x) => pamiec[co].set(klucz(co, x), x) }); return; }
  await new Promise((ok, zle) => { const t = d.transaction(['mecze', 'pliki'], 'readwrite'); t.oncomplete = () => ok(); t.onerror = t.onabort = () => zle(t.error); f({ wez: (co, k, g) => { const q = t.objectStore(co).get(k); q.onsuccess = () => g(q.result); }, zapisz: (co, x) => { t.objectStore(co).put(x); } }); });
}
async function czytaj(co, zakres) { const d = await baza(); if (!d) return [...pamiec[co].values()]; return new Promise((ok, zle) => { const q = d.transaction(co).objectStore(co).getAll(zakres); q.onsuccess = () => ok(q.result); q.onerror = () => zle(q.error); }); }
const zGry = async (gra, miesiac = '') => { const a = await czytaj('mecze', typeof IDBKeyRange === 'undefined' ? undefined : IDBKeyRange.bound([gra, miesiac], [gra, miesiac + '\uffff'])); return a.filter(x => x.gra === gra && x.id.startsWith(miesiac)); };

// --- scalanie: mecz z późniejszym ruchem wygrywa w całości, z drugiego tylko wcześniejsze rozdania, których tu brak; skasowany zostaje skasowany ---
const nr = r => r.m.nr;
export function scal(a, b) {
  if (!a || !b) return a || b; if (a.x || b.x) return { gra: a.gra, id: a.id, x: 1 };
  const ja = JSON.stringify(a), jb = JSON.stringify(b); if (ja === jb) return a;
  const [w, z] = (a.d - b.d || ja.length - jb.length || (ja < jb ? 1 : -1)) > 0 ? [a, b] : [b, a], maks = Math.max(-1, ...w.roz.map(nr)), brak = z.roz.filter(r => nr(r) < maks && !w.roz.some(q => nr(q) === nr(r)));
  return brak.length ? { ...w, roz: [...w.roz, ...brak].sort((p, q) => nr(p) - nr(q)) } : w;
}
// --- plik kopii = jedna gra i miesiąc; n: numer ostatniej zmiany tutaj, ok: numer ostatnio zgodnej z repo, sha: suma w repo ---
export const plikMeczu = x => `historia/${x.gra}/${x.id.slice(0, 4)}-${x.id.slice(4, 6)}.json`;
const zmieniony = (s, p) => s.wez('pliki', p, q => s.zapisz('pliki', { ok: 0, sha: '', ...q, p, n: ((q && q.n) || 0) + 1 }));
const wpisz = (s, x, f) => s.wez('mecze', [x.gra, x.id], q => { const w = f(q); if (!w || (q && JSON.stringify(q) === JSON.stringify(w))) return; s.zapisz('mecze', w); zmieniony(s, plikMeczu(w)); });
export const pliki = () => czytaj('pliki');
/** mecze z repo do bazy; plik zostaje do sprawdzenia: scalony może mieć więcej niż repo */
export const zRepo = (p, sha, mecze) => tx(s => { s.wez('pliki', p, q => s.zapisz('pliki', { n: 1, ...q, p, sha, ok: -1 })); for (const x of mecze) if (x && typeof x.id === 'string' && plikMeczu(x) === p && (x.x || Array.isArray(x.roz))) s.wez('mecze', [x.gra, x.id], q => { s.zapisz('mecze', scal(q, x)); }); });
export const wyslany = (p, sha, n) => tx(s => s.wez('pliki', p, q => s.zapisz('pliki', { ...q, sha, ok: n })));
export async function tresc(p) { const [, gra, m] = p.split('/'); return JSON.stringify((await zGry(gra, m.slice(0, 4) + m.slice(5, 7))).sort((a, b) => a.id < b.id ? -1 : 1)); }

// --- mecz ze stanu stołu T (stol.js) ---
const kopia = x => JSON.parse(JSON.stringify(x));
export const noweId = d => `${new Date(d || Date.now()).toLocaleString('sv').replace(/[-:]/g, '').replace(' ', '-')}-${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`;
export const idStarego = T => `${noweId(T.d || 1).slice(0, 15)}-${(T.ziarno >>> 0).toString(36)}`; // gra zaczęta przed historią: na każdym urządzeniu to samo
export const zeStolu = (gra, T, k = null) => kopia({ gra, id: T.id || idStarego(T), v: T.v, o: T.o, d: T.d ?? 1, roz: [{ m: T.m, z: T.ziarno, r: T.ruchy, ...(T.gotowe && T.m2 ? { p: T.m2.punkty } : {}) }], k });
/** stół T dopisany do znanego meczu: podmienia swoje rozdanie, wcześniejsze zostają */
export const dopisz = (stary, x) => !stary ? x : stary.x ? stary : { ...x, roz: [...stary.roz.filter(r => nr(r) < nr(x.roz[0])), ...x.roz] };
export const zapisz = x => tx(s => wpisz(s, x, q => q && !q.x && q.d > x.d ? null : dopisz(q, x)));
export const skasuj = a => tx(s => { for (const x of a) wpisz(s, x, () => ({ gra: x.gra, id: x.id, x: 1 })); });
/** dawne wyniki (localStorage) jako mecze bez rozdań; wynik z polem m ma już swój mecz */
export async function przenies(gra, wyniki) { const b = wyniki.filter(w => !w.m); if (b.length) await tx(s => { for (const w of b) wpisz(s, zWyniku(gra, w), q => q ? null : zWyniku(gra, w)); }); }
const zWyniku = (gra, w) => ({ gra, id: w.d, v: 0, o: w.o || {}, d: 0, roz: [], k: { d: w.d, w: w.w, t: w.t, p: w.p } });
/** mecze gry od najnowszego; wyniki, usuniete: z localStorage (stan wspólny ze starszą wersją aplikacji) */
export async function lista(gra, wyniki = [], usuniete = []) {
  const a = (await zGry(gra)).filter(x => !x.x && !(x.k && usuniete.includes(x.k.d))), pelne = new Set(a.filter(x => x.k && x.roz.length).map(x => x.k.d)), b = a.filter(x => x.roz.length || !pelne.has(x.k?.d)), sa = new Set(b.map(x => x.k && x.k.d));
  return [...b, ...wyniki.filter(w => !sa.has(w.d)).map(w => zWyniku(gra, w))].sort((x, y) => kiedy(x) < kiedy(y) ? 1 : -1);
}
export const kiedy = x => x.k ? x.k.d : noweId(x.d > 1 ? x.d : 0).slice(0, 15); // koniec meczu, a niedokończonego ostatni ruch
export async function wyczysc() { const d = await baza(); if (!d) { pamiec.mecze.clear(); pamiec.pliki.clear(); return; } await new Promise((ok, zle) => { const t = d.transaction(['mecze', 'pliki'], 'readwrite'); t.objectStore('mecze').clear(); t.objectStore('pliki').clear(); t.oncomplete = () => ok(); t.onerror = () => zle(t.error); }); }
