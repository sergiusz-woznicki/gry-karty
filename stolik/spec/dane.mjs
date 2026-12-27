// Dane gier kolekcji do spisu: z linii „ * Nazwa [muminki-xxx] (z ...): 1-4 os, 25 min. Opis.” w gry/spec-coop-klimat/coop-klimat-karty.txt
import { readFileSync } from 'node:fs';
// mechaniki i miary: info/_spis.txt, rozdział O („... [coop-klimat-muminki-xxx]: ... Mechaniki: LEW MOC. Miary: 2·2·4 +4.”)
const MM = new Map([...readFileSync(new URL('../../info/_spis.txt', import.meta.url), 'utf8').matchAll(/\[coop-klimat-(?:muminki|allin)-(\w+)\]: .*Mechaniki: ([^.]+)\. Miary: ([\d·]+ [+-]\d+)/g)].map(x => [x[1], { mech: x[2], miary: x[3] }]));
const TXT = new URL('../../gry/spec-coop-klimat/coop-klimat-karty.txt', import.meta.url);
export const GRY = [];
{ let grupa = ''; for (const w of readFileSync(TXT, 'utf8').split(/\r?\n/)) {
    if (/^[A-ZĄĆĘŁŃÓŚŹŻ][^*]*$/.test(w) && !/^\d\./.test(w) && w.length < 40 && !/[.:]\s*$/.test(w.replace(/^All In: Predictions$/, ''))) grupa = w.trim();
    const m = w.match(/^ \* (.+?) \[(muminki|allin)-(\w+)\](?: \((.+?)\))?: (?:(\d(?:-\d)?) os, )?(.+)$/); if (!m) continue;
    const [, nazwa, kol, id, z, os, reszta] = m, zdanie = reszta.split(/\.\s/)[0], opis = reszta.slice(zdanie.length + 1).trim().replace(/\.$/, ''), liczby = (zdanie.match(/\d+/g) || []).map(Number), min = liczby[liczby.length - 1];
    const czas = /dni|nocy|etap|rozdział|wiecz|×|\bx\b|kampani|sezon/.test(zdanie + opis) || !min ? '●' : min <= 20 ? '◔' : min <= 40 ? '◑' : '●';
    GRY.push({ id, kol: kol === 'muminki' ? 'mumin' : 'allin', nazwa, z: z || '', grupa: kol === 'allin' ? 'All In' : grupa, os: os || '1-4', czas, czasTxt: zdanie, opis: opis || zdanie, tryby: os === '1' ? 'S' : os && os[0] === '1' || !os ? 'C S' : 'C', mech: '', miary: '', ...MM.get(id) }); } }
export const dane = id => GRY.find(g => g.id === id);
