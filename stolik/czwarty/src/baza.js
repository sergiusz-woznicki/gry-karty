// Historia rozdań: IndexedDB w przeglądarce, plik (zapisz / wczytaj), opcjonalnie prywatne repo na GitHubie.
let pamiec = null; // gdy IndexedDB niedostępne
const db = new Promise((ok, zle) => { const q = indexedDB.open('czwarty', 1); q.onupgradeneeded = () => q.result.createObjectStore('rozdania', { keyPath: 'id' }); q.onsuccess = () => ok(q.result); q.onerror = () => zle(q.error); q.onblocked = () => zle(new Error('baza zajęta')); }).catch(() => { pamiec = new Map(); return null; });
const tx = async (tryb, f) => { const d = await db; return new Promise((ok, zle) => { const t = d.transaction('rozdania', tryb), q = f(t.objectStore('rozdania')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => zle(t.error); }); };
export const trwala = async () => { await db; return !pamiec; };
export async function zapisz(...r) { await db; if (pamiec) return r.forEach(x => pamiec.set(x.id, x)); await tx('readwrite', s => { r.forEach(x => s.put(x)); }); }
export async function usun(id) { await db; if (pamiec) return pamiec.delete(id); await tx('readwrite', s => { s.delete(id); }); }
/** Dopisuje pola do istniejącego rozdania w jednej transakcji (analiza i boczne stoły kończą się niezależnie); skasowanego nie wskrzesza. */
export async function zmien(id, pola) { await db; if (pamiec) { if (pamiec.has(id)) pamiec.set(id, { ...pamiec.get(id), ...pola }); return; } await tx('readwrite', s => { const q = s.get(id); q.onsuccess = () => { if (q.result) s.put({ ...q.result, ...pola }); }; }); }
// usunięte przez użytkownika: pamiętane, żeby synchronizacja nie ściągnęła ich z GitHuba z powrotem (i skasowała tam przy następnej)
const USUNIETE = 'czwarty-usuniete', usuniete = () => { try { return new Set(JSON.parse(localStorage.getItem(USUNIETE)) || []); } catch { return new Set(); } };
export async function wyrzuc(...id) { const u = usuniete(); id.forEach(x => u.add(x)); try { localStorage.setItem(USUNIETE, JSON.stringify([...u])); } catch { /* bez pamięci: najwyżej wróci z GitHuba */ } for (const x of id) await usun(x); }
export async function wez(id) { await db; return pamiec ? pamiec.get(id) : tx('readonly', s => s.get(id)); }
export async function wszystkie() { await db; const a = pamiec ? [...pamiec.values()] : await tx('readonly', s => s.getAll()); return a.sort((x, y) => x.id < y.id ? -1 : 1); }

const dobry = r => r && typeof r.id === 'string' && Array.isArray(r.o) && typeof r.z === 'string' && Number.isInteger(r.ziarno) && r.wynik;
export const doPliku = async () => JSON.stringify({ czwarty: 1, rozdania: await wszystkie() });
export async function zPliku(tekst) {
  const d = JSON.parse(tekst); if (!d || d.czwarty !== 1 || !Array.isArray(d.rozdania)) throw new Error('to nie jest plik historii Czwartego');
  const mam = new Set((await wszystkie()).map(r => r.id)), nowe = d.rozdania.filter(r => dobry(r) && !mam.has(r.id)); if (nowe.length) await zapisz(...nowe); return nowe.length;
}

// --- GitHub: jedno rozdanie = jeden plik rozdania/<rok-miesiąc>/<id>.json ---
const sciezka = r => `rozdania/${r.id.slice(0, 4)}-${r.id.slice(4, 6)}/${r.id}.json`;
const b64 = s => { const b = new TextEncoder().encode(s); let w = ''; for (const x of b) w += String.fromCharCode(x); return btoa(w); };
async function gh(u, sc, o = {}) {
  const w = await fetch(`https://api.github.com/repos/${u.repo}${sc}`, { ...o, headers: { authorization: `Bearer ${u.token}`, accept: 'application/vnd.github+json', ...(o.headers || {}) } });
  if (w.ok) return w.json();
  const e = new Error({ 401: 'GitHub nie przyjął tokena', 403: 'token nie ma dostępu do tego repo', 404: 'nie widzę repo (nazwa albo dostęp tokena)' }[w.status] || `GitHub: błąd ${w.status}`); e.status = w.status; throw e;
}
export async function sprawdzRepo(u) { const r = await gh(u, ''); if (!r.private) throw new Error('to repo jest publiczne, a historia ma być prywatna'); return r.full_name; }
// wysyła czego brak w repo, ściąga czego brak tutaj; { wyslane, pobrane }
export async function synchronizuj(u) {
  const moje = await wszystkie(); let tam = new Map(), wyslane = 0, pobrane = 0;
  try { const t = await gh(u, '/git/trees/HEAD?recursive=1', { cache: 'no-store' }); tam = new Map(t.tree.filter(x => /^rozdania\/.+\.json$/.test(x.path)).map(x => [x.path.split('/').pop().slice(0, -5), x])); } catch (e) { if (e.status !== 409 && e.status !== 404) throw e; } // puste repo
  for (const r of moje) {
    const jest = tam.get(r.id), pelne = !!r.analiza && (r.rodzaj !== 'porownawczy' || !!r.boczne); if (jest && (r.gh === 2 || !pelne || r.gh === undefined)) continue; // gh: 1 wysłane niepełne (bez analizy albo bocznych stołów), 2 pełne
    const { gh: _, ...tresc } = r;
    await gh(u, '/contents/' + sciezka(r), { method: 'PUT', body: JSON.stringify({ message: `rozdanie ${r.id}`, content: b64(JSON.stringify(tresc)), ...(jest ? { sha: jest.sha } : {}) }) });
    await zmien(r.id, { gh: pelne ? 2 : 1 }); wyslane++;
  }
  const mam = new Set(moje.map(r => r.id)), wyrzucone = usuniete();
  for (const [id, x] of tam) if (wyrzucone.has(id)) await gh(u, '/contents/' + x.path, { method: 'DELETE', body: JSON.stringify({ message: `usunięte ${id}`, sha: x.sha }) });
  for (const [id, x] of tam) if (!mam.has(id) && !wyrzucone.has(id)) { const p = await gh(u, '/git/blobs/' + x.sha), r = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.content.replace(/\s/g, '')), c => c.charCodeAt(0)))); if (dobry(r)) { await zapisz({ ...r, gh: r.analiza ? 2 : 1 }); pobrane++; } }
  return { wyslane, pobrane };
}
