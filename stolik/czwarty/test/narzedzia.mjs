// Narzędzia tutora: node test/narzedzia.mjs. Uruchamia je tak jak Claude i sprawdza, co wypisały.
import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import * as T from '../src/tutor.js'; import { rozdaj } from '../src/gra.js'; import { licyt, gra } from '../narzedzia/silnik.mjs';
const u = (a, input) => { const w = spawnSync(process.execPath, ['narzedzia/tutor.mjs', ...a], { encoding: 'utf8', input }); return { t: w.stdout + w.stderr, kod: w.status }; };
const ma = (w, kod, ...re) => { assert.equal(w.kod, kod, w.t); assert.ok(!/\n +at /.test(w.t), w.t); for (const x of re) assert.match(w.t, x); };
const opis = readFileSync('test/opis.txt', 'utf8');
ma(u(['rozdanie', 'test/opis.txt']), 0, /S 2BA: 20-21 PH/, /S +10 10 +7 +6 +8/, /wziął 10, w otwarte karty 8; dla mnie 430/, /lewa 4 S: W♦, lepiej A♦.*wyraźny błąd/);
ma(u(['rozdanie', 'test/opis-dogrywka.txt']), 0, /po partii: nikt/, /NS \(bez kontry\): 3♥ N, 9 lew, 140/, /EW \(bez kontry\): 2♣ E, 8 lew, 90/, /Od lewy 1 grał za mnie bot/, /0 decyzji/); // żadnej własnej karty
ma(u(['karta', '-', '4'], opis), 0, /Lewa 4, gra N/, /W♦.*<- zagrana/); ma(u(['karta', 'test/opis.txt', '1', 'w']), 0, /gra W.*\n[^]*4♥.*<- zagrana/);
ma(u(['odzywka', 'AK942.K7.Q83.J52', 'N', 'nikt', 'P P']), 0, /system: 1♠/); ma(u(['odzywka', '-.AQJ1053.KQJ4.K83', 'S', 'NS']), 0, /system: 1♥/);
for (const [a, re] of [[[], /rozdanie <plik>/], [['karta', 'test/opis.txt', '14'], /1-13/], [['odzywka', 'AK9', 'N', 'nikt'], /13 kart/], [['odzywka', 'AK942.K7.Q83.J52', 'N', 'nikt', '1S 1H'], /Niedozwolona/], [['historia', 'nie-ma'], /Nie ma/], [['rozdanie', 'nie-ma'], /Nie ma/]]) ma(u(a), 1, re);
ma(u(['rozdanie', '-'], opis.replace('T84.', 'T8.').replace('K3.Q53', 'K.Q53')), 1, /talie/); ma(u(['rozdanie', '-'], 'cos innego'), 1, /brakuje/);
// opis <-> historia
const r = { ...T.zOpisu(opis), rece: undefined, id: '20261211-000002-r01', rodzaj: 'rober', ziarno: 602 }; assert.deepEqual(rozdaj(602).map(h => h.map(T.kod)), T.zOpisu(opis).rece.map(h => h.map(T.kod))); r.analiza = await T.analizuj(r, { licyt, gra }, { ms: 100 });
r.rodzaj = 'porownawczy'; r.boczne = { o: r.o, stoly: [{ z: r.z, lew: 8, w: -50 }, { z: r.z, lew: 9, w: 400 }, { z: r.z, lew: 8, w: -50 }] };
mkdirSync('test/tmp/rozdania/2026-12', { recursive: true }); writeFileSync('test/tmp/rozdania/2026-12/a.json', JSON.stringify(r)); writeFileSync('test/tmp/plik.json', JSON.stringify({ czwarty: 1, rozdania: [r] }));
ma(u(['historia', 'test/tmp/rozdania', 'test/tmp/plik.json']), 0, /^Rozdań 1:/, /Rozgrywka: 1 rozdan/, /Obrona: 0 rozdan/, /Porownawczy.*razem 8 IMP/); assert.match(T.opisRozdania(r), /Boczne stoly .*lew 8 9 8.*srednia 100. Ja \+8 IMP/); ma(u(['rozdanie', '-'], u(['opis', 'test/tmp/plik.json', r.id]).t), 0, /wziął 10/);
rmSync('test/tmp/rozdania', { recursive: true }); rmSync('test/tmp/plik.json'); console.log('narzędzia OK');
