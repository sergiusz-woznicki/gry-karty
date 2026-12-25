// Oceny usera ze Stolika: node info/oceny.mjs. Czyta stan/oceny.json z prywatnego repo (REPO i TOKEN w _ref/.env, poza gitem; tokena nigdy nie wypisuje),
// wpisuje je do info/_kandydaci.txt między „OCENY USERA” a wiersz „ * Zaciąg” i mówi, co się zmieniło. Tylko czyta: w repo usera niczego nie zapisuje.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const kat = new URL('..', import.meta.url), plik = new URL('info/_kandydaci.txt', kat);
const env = Object.fromEntries(readFileSync(new URL('_ref/.env', kat), 'utf8').split(/\r?\n/).map(w => w.match(/^\s*(\w+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map(m => [m[1], m[2].replace(/^(["'])(.*)\1$/, '$2')]));
const repo = (env.REPO || '').replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''); if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !env.TOKEN) throw new Error('_ref/.env: brak REPO (właściciel/nazwa) albo TOKEN');
const o = await fetch(`https://api.github.com/repos/${repo}/contents/stan/oceny.json`, { headers: { authorization: `Bearer ${env.TOKEN}`, accept: 'application/vnd.github.raw+json', 'user-agent': 'stolik' } });
if (!o.ok) throw new Error(`GitHub odpowiedział ${o.status}: ${o.status === 401 ? 'token wygasł albo jest zły' : o.status === 404 ? 'nie ma pliku albo token nie widzi repo' : o.statusText}`);
const { oceny, d = {} } = await o.json(), nazwa = async id => { if (id === 'brydz') return 'Brydż'; for (const k of ['stolik/gry', ...['mumin', 'allin'].map(x => `stolik/spec/${x}`)]) { const f = new URL(`${k}/${id}.js`, kat); if (existsSync(f)) return (await import(f)).default.nazwa; } return id; };
const L = await Promise.all(Object.entries(oceny).filter(([, x]) => x > 0).map(async ([id, x]) => ({ x, n: await nazwa(id) }))), ost = Math.max(0, ...Object.values(d)), dzien = t => t ? new Date(t).toLocaleDateString('sv') : '?';
let t = readFileSync(plik, 'utf8'); const a = t.indexOf('OCENY USERA'), b = t.indexOf(' * Zaciąg', a); if (a < 0 || b < 0) throw new Error('w _kandydaci.txt nie ma sekcji OCENY USERA');
const stare = new Map([...t.slice(a, b).matchAll(/^ ([1-6]): (.+)$/gm)].flatMap(m => m[2].split(', ').filter(n => n !== '-').map(n => [n, +m[1]])));
writeFileSync(plik, t.slice(0, a) + `OCENY USERA (z jego repo; odświeża node info/oceny.mjs; gier ${L.length}, ostatnia zmiana ${dzien(ost)})\n 3 znaczy „mocny środek”, a nie „miernota”.\n` + [6, 5, 4, 3, 2, 1].map(x => ` ${x}: ${L.filter(g => g.x === x).map(g => g.n).sort((p, q) => p.localeCompare(q, 'pl')).join(', ') || '-'}\n`).join('') + t.slice(b));
const nowe = new Map(L.map(g => [g.n, g.x])), zm = [...L.filter(g => stare.get(g.n) !== g.x).map(g => `${g.n}: ${stare.get(g.n) ?? 'bez oceny'} -> ${g.x}`), ...[...stare.keys()].filter(n => !nowe.has(n)).map(n => `${n}: ${stare.get(n)} -> bez oceny`)];
console.log(`Ocen ${L.length}, ostatnia zmiana ${dzien(ost)}. ${zm.length ? 'Zmiany:\n ' + zm.join('\n ') : 'Bez zmian.'}`);
