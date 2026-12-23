// Dane gier z info/_spis.txt (dla build.mjs i czwarty/build.mjs): wpisy gier w rodzinach, objaśnienia mechanik, rozbiór linii danych.
import { readFileSync } from 'node:fs';
const SPIS_TXT = new URL('../../info/_spis.txt', import.meta.url);
export const SEK = [], WPISY = []; { let sek = null; for (const w of readFileSync(SPIS_TXT, 'utf8').split(/\r?\n/)) { let m = w.match(/^([B-Q])\. (.+?)(?: \((.+)\))?$/); if (m) { sek = { lit: m[1], nazwa: m[2][0] + m[2].slice(1).toLowerCase(), opis: m[3] || '' }; SEK.push(sek); continue; } m = w.match(/^\s*\* (.+?) \[([^\]]+)\]: (.+)$/); if (m && sek) WPISY.push({ nazwa: m[1], plik: m[2], sek: sek.lit, dane: m[3] }); } }
// objaśnienia skrótów mechanik z linii „ * Mechaniki:” (skrót = 2-3 wielkie litery; przecinki bywają w objaśnieniach)
export const MECH = {}; for (const w of readFileSync(SPIS_TXT, 'utf8').split(/\r?\n/)) { const m = w.match(/^\s*\* Mechaniki: (.+)$/); if (m) for (const c of m[1].replace(/\.$/, '').split(/, (?=[A-ZĄĆĘŁŃÓŚŹŻ]{2,3} )/)) { const k = c.match(/^([A-ZĄĆĘŁŃÓŚŹŻ]{2,3}) (.+)$/); if (k) MECH[k[1]] = k[2]; } }
// „Autor/źródło: X (rok), Y.” -> ['X', 'Y']; kropka po inicjale (R. Rix) nie kończy pola
export const autorzy = t => { const m = (t || '').match(/Autor\/źródło: (.+?)(?<! \p{Lu})\.(?: |$)/u); return m ? m[1].replace(/ \([^)]*\)/g, '').split(', ').map(x => x === 'autor nieznany' ? '- (nieznany)' : x) : []; }, OSOBA = x => !/^(gra tradycyjna|pomysł własny|- \(nieznany\))$/.test(x);
const CZAS = { szybka: '◔', średnia: '◑', długa: '●' };
export function dane(t) { const m = (t || '').match(/^(.+?) os(?: \(.+?\))?, (.+?), (szybka|średnia|długa), ([^.]+)\.(?: ([A-ZĄĆĘŁŃÓŚŹŻ ]+)\.)?(?: Okazje: (\S+)\.)?(?: Miary: ([\d·]+) ([+−-]?\d+))?/); if (!m) return null; return { os: m[1], talia: m[2], czas: CZAS[m[3]], tryby: m[4].trim(), mech: (m[5] || '').trim(), miary: m[7] ? `${m[7]} ${m[8]}` : '', autor: autorzy(t) }; }
// to, co pokazuje Menu gry (window.DANE): czas, osoby, tryby, mechaniki z objaśnieniami; linki: pliki zasad w tekście -> adres (pokrewne.mjs, zasadyGry)
export const daneMenu = (id, d, pokrewne = [], linki = {}) => JSON.stringify(d ? { id, czas: d.czas, os: d.os, tryby: d.tryby, miary: d.miary, autor: (d.autor || []).join(', '), mech: d.mech.split(' ').filter(x => x).map(x => [x, MECH[x] || '']), pokrewne, linki } : { id, pokrewne, linki }).replaceAll('<', '\\u003c');
// wpis gry w info/_spis.txt: po pliku zasad, potem po nazwie
const norm = x => x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const wpisGry = G => { const plik = G.plik.split('/').pop().replace('.txt', ''), kand = WPISY.filter(w => w.plik === plik); return kand.find(x => norm(x.nazwa) === norm(G.nazwa)) || kand.find(x => norm(x.nazwa).startsWith(norm(G.nazwa)) || norm(G.nazwa).startsWith(norm(x.nazwa))) || kand[0]; };
