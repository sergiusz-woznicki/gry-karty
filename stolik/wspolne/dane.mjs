// Dane gier z info/_spis.txt (dla build.mjs i czwarty/build.mjs): wpisy gier w rodzinach, objaśnienia mechanik, rozbiór linii danych.
import { readFileSync } from 'node:fs';
const SPIS_TXT = new URL('../../info/_spis.txt', import.meta.url);
export const SEK = [], WPISY = []; { let sek = null; for (const w of readFileSync(SPIS_TXT, 'utf8').split(/\r?\n/)) { let m = w.match(/^([B-N])\. (.+?)(?: \((.+)\))?$/); if (m) { sek = { lit: m[1], nazwa: m[2][0] + m[2].slice(1).toLowerCase(), opis: m[3] || '' }; SEK.push(sek); continue; } m = w.match(/^\s*\* (.+?) \[([^\]]+)\]: (.+)$/); if (m && sek) WPISY.push({ nazwa: m[1], plik: m[2], sek: sek.lit, dane: m[3] }); } }
// objaśnienia skrótów mechanik z linii „ * Mechaniki:” (skrót = 2-3 wielkie litery; przecinki bywają w objaśnieniach)
export const MECH = {}; for (const w of readFileSync(SPIS_TXT, 'utf8').split(/\r?\n/)) { const m = w.match(/^\s*\* Mechaniki: (.+)$/); if (m) for (const c of m[1].replace(/\.$/, '').split(/, (?=[A-ZĄĆĘŁŃÓŚŹŻ]{2,3} )/)) { const k = c.match(/^([A-ZĄĆĘŁŃÓŚŹŻ]{2,3}) (.+)$/); if (k) MECH[k[1]] = k[2]; } }
const CZAS = { szybka: '◔', średnia: '◑', długa: '●' };
export function dane(t) { const m = (t || '').match(/^(.+?) os(?: \(.+?\))?, (.+?), (szybka|średnia|długa), ([^.]+)\.(?: ([A-ZĄĆĘŁŃÓŚŹŻ ]+)\.)?(?: Okazje: (\S+)\.)?(?: Miary: ([\d·]+) ([+−-]?\d+))?/); if (!m) return null; return { os: m[1], talia: m[2], czas: CZAS[m[3]], tryby: m[4].trim(), mech: (m[5] || '').trim(), miary: m[7] ? `${m[7]} ${m[8]}` : '' }; }
// to, co pokazuje Menu gry (window.DANE): czas, osoby, tryby, mechaniki z objaśnieniami
export const daneMenu = (id, d) => JSON.stringify(d ? { id, czas: d.czas, os: d.os, tryby: d.tryby, miary: d.miary, mech: d.mech.split(' ').filter(x => x).map(x => [x, MECH[x] || '']) } : { id }).replaceAll('<', '\\u003c');
