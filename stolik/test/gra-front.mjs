import assert from 'node:assert/strict'; import G, { wart, uklad, najlepszy, wart5, uklad5, przebije5 } from '../gry/front.js'; import { K, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], u = (...t) => uklad(t);
assert.deepEqual([u(K(C, 5), K(C, 6), K(C, 7)), u(K(C, 5), K(D, 5), K(H, 5)), u(K(C, 2), K(C, 9), K(C, 13)), u(K(C, 14), K(D, 2), K(H, 3)), u(K(C, 12), K(D, 13), K(H, 14)), u(K(C, 4), K(D, 4), K(H, 9)), u(K(C, 4), K(D, 6), K(H, 9))], ['poker', 'trójka', 'kolor', 'strit', 'strit', 'para', 'nic']);
assert.ok(wart([K(C, 12), K(D, 13), K(H, 14)]) > wart([K(C, 14), K(D, 2), K(H, 3)])); assert.ok(wart([K(C, 9), K(D, 9), K(H, 2)]) > wart([K(C, 8), K(D, 8), K(H, 14)]));
assert.equal(najlepszy([K(C, 5), K(C, 6)], [K(C, 7), K(D, 9)]), wart([K(C, 5), K(C, 6), K(C, 7)]));
// flaga z dowodem: trójka asów, a przeciwnik ma 2♣ 3♦ i w puli nic na trójkę ani pokera
const nowe = tryb => G.rozdaj(nowyMecz(G, { tryb, cel: 'zwykly' }, 1), los(2));
let s = nowe('2'); s.str[0][0] = [K(C, 14), K(D, 14)]; s.str[1][0] = [K(C, 2), K(D, 3)]; s.rece[0] = [K(H, 14), ...s.rece[0].slice(1)]; s.tura = 0; s.rece[1] = s.rece[1].filter(k => k !== K(P, 14)); s.talia = s.talia.filter(k => k !== K(P, 14) && k !== K(C, 4) && k !== K(D, 4)); G.graj(s, { k: K(H, 14), f: 0 }); assert.equal(s.flaga[0], 0);
// remis układów: wygrywa ten, kto pierwszy dołożył trzecią
s = nowe('2'); s.str[1][1] = [K(C, 9), K(D, 9), K(H, 2)]; s.trzecia[1] = 1; s.str[0][1] = [K(P, 9), K(H, 9)]; s.rece[0][0] = K(C, 2); s.tura = 0; G.graj(s, { k: K(C, 2), f: 1 }); assert.equal(s.flaga[1], 1);
// talia: kładzie przy pierwszej fladze z tym samym kolorem albo rangą
s = nowe('solo'); s.str[1][3] = [K(H, 5)]; s.talia.push(K(H, 9)); s.tura = 1; G.graj(s, 'talia'); assert.deepEqual(s.str[1][3], [K(H, 5), K(H, 9)]);

// Wariant pięć kart: ranking jak w pokerze
const p5 = (...t) => t.map(([c, r]) => K(c, r)), w5 = (...t) => wart5(p5(...t)), u5 = (...t) => uklad5(p5(...t));
const [SF, KAR, FUL, KOL, STR, TRO, DP, PAR, WYS] = [[[C, 5], [C, 6], [C, 7], [C, 8], [C, 9]], [[C, 9], [D, 9], [H, 9], [P, 9], [C, 2]], [[C, 9], [D, 9], [H, 9], [P, 4], [C, 4]], [[C, 2], [C, 5], [C, 9], [C, 11], [C, 13]], [[C, 5], [D, 6], [H, 7], [P, 8], [C, 9]], [[C, 7], [D, 7], [H, 7], [P, 4], [C, 9]], [[C, 7], [D, 7], [H, 4], [P, 4], [C, 9]], [[C, 7], [D, 7], [H, 3], [P, 4], [C, 9]], [[C, 2], [D, 5], [H, 7], [P, 9], [C, 13]]];
assert.deepEqual([SF, KAR, FUL, KOL, STR, TRO, DP, PAR, WYS].map(t => u5(...t)), ['poker', 'kareta', 'ful', 'kolor', 'strit', 'trójka', 'dwie pary', 'para', 'wysoka karta']);
const ws = [SF, KAR, FUL, KOL, STR, TRO, DP, PAR, WYS].map(t => w5(...t)); for (let i = 1; i < ws.length; i++) assert.ok(ws[i - 1] > ws[i], 'kategorie po kolei ' + i);
// strit A-2-3-4-5 (najniższy) i 10-A (najwyższy); poker królewski bije poker 5-9, a koło jest niższe od strita 2-6
assert.equal(u5([C, 14], [D, 2], [H, 3], [P, 4], [C, 5]), 'strit'); assert.equal(u5([C, 10], [D, 11], [H, 12], [P, 13], [C, 14]), 'strit'); assert.equal(u5([C, 12], [D, 13], [H, 14], [P, 2], [C, 3]), 'wysoka karta');
assert.ok(w5([C, 10], [D, 11], [H, 12], [P, 13], [C, 14]) > w5([C, 9], [D, 10], [H, 11], [P, 12], [C, 13])); assert.ok(w5([C, 2], [D, 3], [H, 4], [P, 5], [C, 6]) > w5([C, 14], [D, 2], [H, 3], [P, 4], [C, 5]));
assert.ok(w5([C, 10], [C, 11], [C, 12], [C, 13], [C, 14]) > w5(...SF)); assert.equal(u5([C, 14], [C, 2], [C, 3], [C, 4], [C, 5]), 'poker');
// kickery i dwie pary przeciw dwóm parom
assert.ok(w5([C, 9], [D, 9], [H, 14], [P, 3], [C, 2]) > w5([H, 9], [P, 9], [H, 13], [D, 12], [C, 11])); assert.ok(w5([C, 9], [D, 9], [H, 8], [P, 7], [C, 6]) > w5([H, 9], [P, 9], [H, 8], [D, 7], [D, 5]));
assert.ok(w5([C, 9], [D, 9], [H, 4], [P, 4], [C, 2]) > w5([H, 8], [P, 8], [H, 7], [D, 7], [D, 14])); assert.ok(w5([C, 9], [D, 9], [H, 4], [P, 4], [C, 13]) > w5([H, 9], [P, 9], [H, 4], [D, 4], [D, 12])); assert.ok(w5([C, 9], [D, 9], [H, 5], [P, 5], [C, 2]) > w5([H, 9], [P, 9], [H, 4], [D, 4], [D, 14]));
assert.equal(w5([C, 9], [D, 9], [H, 4], [P, 4], [C, 13]), w5([H, 9], [P, 9], [C, 4], [D, 4], [D, 13])); assert.ok(w5(...FUL) > w5([C, 8], [D, 8], [H, 8], [P, 14], [C, 14])); assert.ok(w5([C, 8], [D, 8], [H, 8], [P, 14], [C, 14]) < w5([C, 9], [D, 9], [H, 9], [P, 2], [C, 2]));
assert.ok(w5([C, 14], [C, 9], [C, 8], [C, 4], [C, 2]) > w5([C, 13], [C, 12], [C, 11], [C, 10], [C, 8])); assert.ok(w5(...KAR) > w5([C, 8], [D, 8], [H, 8], [P, 8], [C, 14]));
// przeciwnik z trzema kartami: z puli trzeba dobrać dwie
const KOLO = w5([C, 14], [D, 2], [H, 3], [P, 4], [C, 5]); assert.equal(przebije5(p5([C, 2], [D, 3], [H, 4]), p5([C, 5], [D, 9]), KOLO), false); assert.equal(przebije5(p5([C, 2], [D, 3], [H, 4]), p5([C, 5], [D, 6]), KOLO), true);
// flaga z dowodem przy pięciu kartach: ful na jednej stronie, przeciwnik z trzema kartami nie ma w puli niczego lepszego
const nowe5 = tryb => G.rozdaj(nowyMecz(G, { tryb, cel: 'zwykly', karty: '5' }, 1), los(2));
s = nowe5('2'); assert.equal(s.K, 5); assert.equal(s.F, 5); assert.equal(s.str[0].length, 5);
s.str[0][0] = p5([C, 14], [D, 14], [H, 14], [P, 13]); s.str[1][0] = p5([C, 2], [D, 3], [H, 5]); s.rece[0][0] = K(C, 13); s.tura = 0; // przeciwnik z dwiema kartami do dobrania nie pobije fula asów
G.graj(s, { k: K(C, 13), f: 0 }); assert.equal(s.flaga[0], 0, 'ful asów królów (A A A K K) z dowodem');
s = nowe5('2'); s.str[1][2] = p5([C, 9], [D, 9], [H, 2], [P, 3], [C, 4]); s.trzecia[2] = 1; s.str[0][2] = p5([H, 9], [P, 9], [C, 2], [D, 3]); s.rece[0][0] = K(P, 4); s.tura = 0; G.graj(s, { k: K(P, 4), f: 2 }); assert.equal(s.flaga[2], 1, 'równe układy: wygrywa ten, kto pierwszy dołożył piątą');
s = nowe5('2'); s.str[1][4] = p5([C, 9], [D, 9], [H, 4], [P, 4], [C, 13]); s.trzecia[4] = 1; s.str[0][4] = p5([H, 9], [P, 9], [H, 4], [D, 4]); s.rece[0][0] = K(P, 14); s.tura = 0; G.graj(s, { k: K(P, 14), f: 4 }); assert.equal(s.flaga[4], 0, 'dwie pary: kicker as bije króla');
