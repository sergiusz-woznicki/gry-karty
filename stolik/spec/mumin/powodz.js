// Powódź (Muminki, obie talie): Russian Bank koop we dwoje, każdy swoja talia (ty fioletowa, bot roślinna + DRUGA), ręka zakryta, woda rośnie; kampania sześciu rozdziałów.
// Zasady: gry/spec-coop-klimat/coop-klimat-muminki-powodz.txt, sim/powodz.js (bot = gracz „smart” stamtąd; woda w symulatorze liczona w turach pojedynczych: W = 2 × kreski).
import { S, R, karta, karty, kart, usun, talia, DRUGA } from '../../wspolne/karty.js'; import { tasuj, los } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const czer = k => S(k) === 1 || S(k) === 2, gora = c => c[c.length - 1], KTO = ['Ty', 'Bot'], LIMIT = 30;
const ROZ = [
  { W: 30, nazwa: 'Ciemny las', tekst: 'Był koniec sierpnia, a Muminek i Mamusia szli przez wielki las, w którym słońce nigdy nie dochodziło do ziemi. Szukali miejsca na dom przed zimą i szukali Tatusia, który kiedyś odszedł z Hatifnatami i nie wrócił.' },
  { W: 28, J: 'r', nazwa: 'Małe zwierzątko', tekst: 'Pod korzeniem siedziało małe, przestraszone zwierzątko i oznajmiło, że idzie z nimi, bo w lesie jest za ciemno na jedno. Przez całą drogę mówiło, że jest głodne i że wszystko, co znajdzie, należy do niego. Dochodzi Ryjek.' },
  { W: 25, H: 6, J: 'r', nazwa: 'Dziewczynka w tulipanie', tekst: 'W środku wielkiego tulipana znaleźli dziewczynkę o niebieskich włosach. Tulippa świeciła tak jasno, że las przestał być straszny. Ręka 6 zamiast 5.' },
  { W: 29, zap: 14, J: 'r', nazwa: 'Ogród ze słodyczy', tekst: 'W grocie mieszkał starszy pan, który zbudował sobie ogród ze słodyczy. Małe zwierzątko chciało zostać na zawsze. Mamusia pomyślała, że od słodyczy można się zgubić tak samo jak w ciemnym lesie. Zapas 14 zamiast 12.' },
  { W: 25, J: 'rh', nazwa: 'Burza', tekst: 'Na morzu złapała ich burza. W błyskawicach Muminek zobaczył łódkę pełną białych, milczących postaci. Hatifnatowie! Tatuś musiał być gdzieś blisko. Dochodzą Hatifnatowie.' },
  { W: 24, J: 'rhwb', nazwa: 'Powódź', tekst: 'Rano po burzy cały świat był pod wodą. Na drzewie siedział Tatuś, mokry i nieszczęśliwy, w domu, który woda zabrała z miejsca. Z daleka dobiegała melodia harmonijki. Dochodzą Włóczykij i Bobek.' },
];
const TYTULY = { 3: 'dotarliście do morza', 4: 'Tatuś usłyszał, że go szukacie', 5: 'dom już na was czeka', 6: 'cała rodzina razem w Dolinie' };
const PRZ = { r: 'Ryjek', h: 'Hatifnatowie', b: 'Bobek', w: 'Włóczykij' };
const TAL = [talia(1, 13), talia(1, 13).map(k => k + DRUGA)];
const figura = k => R(k) === 13 ? 'Muminek' : R(k) === 12 ? 'Panna Migotka' : R(k) === 11 ? (k >= DRUGA ? 'Tatuś' : 'Mała Mi') : '';
const naz = k => figura(k) ? `${karta(k)} (${figura(k)})` : karta(k);

// --- reguły ---
const bazaOK = (s, k) => s.b[2 * S(k)] === R(k) - 1 || s.b[2 * S(k) + 1] === R(k) - 1;
const kolOK = (c, k) => !c.length || (R(gora(c)) === R(k) + 1 && czer(gora(c)) !== czer(k));
const losS = s => los(s.ziarno = (s.ziarno * 1103515245 + 12345) >>> 0);
function dobierz(s, p, n) { const g = s.g[p], nowe = []; for (let i = 0; i < n; i++) { if (!g.talia.length) { if (!g.odrz.length) break; g.talia = tasuj(g.odrz, losS(s)); g.odrz = []; s.zd.push(`${p ? 'Bot tasuje' : 'tasujesz'} swoje odrzucone: nowa talia`); } const k = g.talia.pop(); g.reka.push(k); nowe.push(k); } return nowe; }
function zrodla(s) { const g = s.g[s.tura], Z = []; if (g.zapas.length) Z.push([gora(g.zapas), 'z']); for (const k of g.reka) Z.push([k, 'r']); s.k.forEach((c, i) => { if (c.length) Z.push([gora(c), 'c' + i]); }); return Z; }
function ruchy(s) {
  if (s.koniec) return []; const p = s.tura, g = s.g[p], L = [];
  if (s.mig) return s.mig.map(k => ({ mig: k }));
  if (!s.odl) {
    for (const [k, z] of zrodla(s)) { if (bazaOK(s, k)) L.push({ k, z, d: 'b' }); if (z[0] === 'c' && s.przel >= LIMIT) continue; let pusta = false;
      s.k.forEach((c, i) => { if ('c' + i === z) return; if (!c.length) { if (!pusta && !(z[0] === 'c' && s.k[+z.slice(1)].length === 1)) { pusta = true; L.push({ k, z, d: 'c' + i }); } } else if (kolOK(c, k)) L.push({ k, z, d: 'c' + i }); }); }
    if (s.mi) s.k.forEach((c, i) => { for (let j = 0; j < c.length - 1; j++) if (bazaOK(s, c[j])) L.push({ k: c[j], z: 'm' + i, d: 'b' }); });
    if (s.J.r && s.g[1 - p].zapas.length) L.push('ryjek'); if (s.J.b && g.zapas.length > 1) L.push('bobek'); if (s.J.h) s.k.forEach((c, i) => { if (c.length) L.push('hat' + i); });
  }
  if (s.odl < 2) for (const k of g.reka) L.push({ k, z: 'r', d: 'o' });
  if (s.J.w && s.woda) L.push('wloczykij'); L.push('koniec'); return L;
}
function moc(s, k) { const p = s.tura, g = s.g[p], r = R(k), kto = p ? 'Bot' : '';
  if (r === 13) { const n = dobierz(s, p, 1); s.zd.push(n.length ? `Muminek: ${p ? 'Bot dobiera kartę' : `dobierasz ${karta(n[0])}`}` : 'Muminek: talia i odrzucone puste, nic do dobrania'); }
  else if (r === 12) { if (!g.talia.length && g.odrz.length) { g.talia = tasuj(g.odrz, losS(s)); g.odrz = []; } const t = g.talia.splice(-3).reverse(); if (t.length) { s.mig = t; if (!p) s.zd.push(`Panna Migotka: oglądasz ${karty(t)}, jedną weź na rękę`); } else s.zd.push('Panna Migotka: talia pusta'); }
  else if (r === 11 && k < DRUGA) { s.mi = true; s.zd.push(`Mała Mi: w tej turze ${p ? 'Bot może' : 'możesz'} raz wziąć dowolną kartę z kolumny prosto na bazę`); }
  else if (r === 11) { if (g.odrz.length) { const x = g.odrz.pop(); g.reka.push(x); s.zd.push(`Tatuś: ${kto || 'bierzesz'}${kto ? ' bierze' : ''} ${karta(x)} z odrzuconych na rękę`); } else s.zd.push('Tatuś: odrzucone puste'); }
}
function wygrana(s) { if (!s.g[0].zapas.length && !s.g[1].zapas.length) { s.koniec = true; s.wygrana = true; s.zd.push(`<b>Rozdział ${s.roz} wygrany</b>: oba zapasy puste, znaleźliście drogę`); } }
function koniecTury(s) {
  const p = s.tura, g = s.g[p], n = dobierz(s, p, Math.max(0, s.H - g.reka.length)); if (n.length) s.zd.push(p ? `Bot dobiera ${n.length === 1 ? "kartę" : kart(n.length)}` : `dobierasz ${karty(n)}`);
  if (p) { s.woda++; s.zd.push(`woda rośnie: ${s.woda} z ${s.W}`); if (s.woda >= s.W) { s.koniec = true; s.wygrana = false; s.zd.push(`<b>Woda was zatrzymuje</b>: w zapasach zostało ${kart(s.g[0].zapas.length + s.g[1].zapas.length)}`); return; } }
  Object.assign(s, { tura: 1 - p, odl: 0, mi: false, przel: 0, kroki: 0 }); s.pauza++;
}
function graj(s, x) {
  s.zd = []; s.ruch++; s.kroki++; const p = s.tura, g = s.g[p];
  if (x === 'koniec') return koniecTury(s);
  if (x === 'wloczykij') { s.J.w = 0; s.woda = Math.max(0, s.woda - 2); s.zd.push(`Włóczykij gra na harmonijce: woda ${s.woda} z ${s.W}`); return; }
  if (x === 'ryjek') { s.J.r = 0; const k = s.g[1 - p].zapas.pop(); g.reka.push(k); s.zd.push(`Ryjek bierze ${karta(k)} z zapasu ${p ? 'twojego' : 'Bota'} na rękę ${p ? 'Bota' : 'twoją'}`); return wygrana(s); }
  if (x === 'bobek') { s.J.b = 0; const k = g.zapas.pop(); g.zapas.unshift(k); s.zd.push(`Bobek chowa ${karta(k)} pod spód zapasu`); return; }
  if (typeof x === 'string') { const i = +x.slice(3), c = s.k[i].splice(0); s.J.h = 0; g.talia.unshift(...c.reverse()); s.zd.push(`Hatifnatowie: kolumna ${i + 1} (${kart(c.length)}) pod spód talii ${p ? 'Bota' : 'twojej'}`); return; }
  if (x.mig !== undefined) { s.mig.forEach(k => { if (k !== x.mig) g.talia.unshift(k); }); g.reka.push(x.mig); s.mig = null; if (p) s.zd.push('Panna Migotka: Bot ogląda trzy karty swojej talii, jedną bierze na rękę'); return; }
  if (x.d === 'o') { usun(g.reka, x.k); g.odrz.push(x.k); s.odl++; return; }
  const k = x.k; if (x.z === 'z') g.zapas.pop(); else if (x.z === 'r') usun(g.reka, k); else if (x.z[0] === 'm') { usun(s.k[+x.z.slice(1)], k); s.mi = false; } else { s.k[+x.z.slice(1)].pop(); if (x.d[0] === 'c') s.przel++; }
  if (x.d === 'b') { const i = s.b[2 * S(k)] === R(k) - 1 ? 2 * S(k) : 2 * S(k) + 1; s.b[i]++; s.baza.push(k); } else s.k[+x.d.slice(1)].push(k);
  if (x.z === 'z' || x.z === 'r') if (figura(k)) moc(s, k);
  wygrana(s);
}

// --- bot: gracz „smart” z sim/powodz.js, ruch po ruchu: bazy (zapas, ręka, kolumny), zapas na kolumnę, Mała Mi, kolumna na kolumnę gdy coś odsłania, ręka pod zapas;
// utknął: Bobek, Hatifnatowie, Ryjek; Włóczykij przed ostatnią kreską; odkłada dwie najmniej przydatne (gdy ręka pełna) ---
function przydatna(s, k) { if (bazaOK(s, k)) return 10; if (s.k.some(c => c.length && kolOK(c, k))) return 5; return -Math.abs(7 - R(k)) * .1; }
export function rada(s) {
  if (s.koniec) return null; const L = ruchy(s), p = s.tura, g = s.g[p], ma = x => L.some(y => JSON.stringify(y) === JSON.stringify(x));
  if (s.mig) return { mig: s.mig.reduce((a, k) => przydatna(s, k) > przydatna(s, a) ? k : a) };
  if (s.J.w && s.woda >= s.W - 1 && p === 1) return 'wloczykij';
  if (!s.odl && s.kroki < 200) {
    const zt = [0, 1].map(q => gora(s.g[q].zapas)).filter(k => k !== undefined), pod = c => zt.some(z => R(z) === R(c) - 1 && czer(z) !== czer(c));
    if (g.zapas.length && bazaOK(s, gora(g.zapas))) return { k: gora(g.zapas), z: 'z', d: 'b' };
    for (const k of g.reka) if (bazaOK(s, k)) return { k, z: 'r', d: 'b' };
    for (let i = 0; i < 8; i++) if (s.k[i].length && bazaOK(s, gora(s.k[i]))) return { k: gora(s.k[i]), z: 'c' + i, d: 'b' };
    if (g.zapas.length) { const k = gora(g.zapas); let i = s.k.findIndex(c => c.length && kolOK(c, k)); if (i < 0) i = s.k.findIndex(c => !c.length); if (i >= 0) return { k, z: 'z', d: 'c' + i }; }
    if (s.mi) { const m = L.find(x => x.z && x.z[0] === 'm'); if (m) return m; }
    if (s.przel < LIMIT) for (let i = 0; i < 8; i++) { const c = s.k[i]; if (!c.length) continue; const k = gora(c), u = c[c.length - 2];
      for (let j = 0; j < 8; j++) if (j !== i && s.k[j].length && kolOK(s.k[j], k) && (c.length === 1 || (u !== undefined && (bazaOK(s, u) || pod(u))))) return { k, z: 'c' + i, d: 'c' + j }; }
    for (const k of g.reka) if (pod(k)) for (let j = 0; j < 8; j++) if (s.k[j].length && kolOK(s.k[j], k)) return { k, z: 'r', d: 'c' + j };
    const pusta = s.k.some(c => !c.length);
    if (ma('bobek') && !pusta) return 'bobek';
    if (s.J.h && !pusta) { let m = 0; for (let i = 1; i < 8; i++) if (s.k[i].length < s.k[m].length) m = i; return 'hat' + m; }
    if (ma('ryjek') && s.g[1 - p].zapas.length > 2) return 'ryjek';
  }
  if (s.odl < 2 && g.reka.length && g.reka.length >= s.H - s.odl) { const k = g.reka.reduce((a, x) => przydatna(s, x) < przydatna(s, a) ? x : a); return { k, z: 'r', d: 'o' }; }
  return 'koniec';
}

// --- napisy ---
const gdzie = d => d === 'b' ? 'na bazę' : d === 'o' ? 'na odrzucone' : `na kolumnę ${+d.slice(1) + 1}`;
const skad = z => z === 'z' ? 'z zapasu ' : z === 'r' ? 'z ręki ' : z[0] === 'm' ? `(Mała Mi) spod kolumny ${+z.slice(1) + 1} ` : `z kolumny ${+z.slice(1) + 1} `;
function opis(s, x) {
  if (x === 'koniec') return 'kończy turę'; if (x === 'wloczykij') return 'woła Włóczykija'; if (x === 'ryjek') return 'woła Ryjka'; if (x === 'bobek') return 'woła Bobka';
  if (typeof x === 'string') return 'woła Hatifnatów'; if (x.mig !== undefined) return s.tura ? '' : `bierze ${karta(x.mig)}`;
  return x.d === 'o' ? `odkłada ${karta(x.k)} na odrzucone` : `kładzie ${skad(x.z)}${naz(x.k)} ${gdzie(x.d)}`;
}
function etykieta(s, x) {
  if (x === 'koniec') return 'Koniec tury'; if (x === 'wloczykij') return 'Włóczykij: woda −2'; if (x === 'ryjek') return `Ryjek: ${karta(gora(s.g[1 - s.tura].zapas))} z zapasu partnera`;
  if (x === 'bobek') return 'Bobek: wierzch zapasu pod spód'; if (typeof x === 'string') return `Hatifnatowie: kolumna ${+x.slice(3) + 1}`;
  if (x.mig !== undefined) return `Weź ${karta(x.mig)}`; return `${karta(x.k)} ${gdzie(x.d)}`;
}

const G = {
  id: 'powodz', nazwa: 'Powódź', krotko: 'Koop we dwoje: pasjans, każdy swój zapas kłopotów, wspólne bazy i kolumny, woda rośnie; kampania sześciu rozdziałów (w stronę Russian Bank)', plik: 'spec-coop-klimat/coop-klimat-muminki-powodz.txt', talia: 'dwie', dwaKolory: () => true,
  wersja: 'Grasz talią fioletową, Bot roślinną (❀ i podpis „talia roślinna” na jego kartach). Ręka Bota zakryta. Odkładanie na odrzucone kończy ruchy na stole w tej turze. Przyjaciół wołacie w swojej turze (Bot: gdy utknie; Włóczykija przed ostatnią kreską wody). Najwyżej 30 przełożeń z kolumny na kolumnę w turze.',
  opcje: [{ id: 'start', nazwa: 'Rozdział', lista: ROZ.map((r, i) => [String(i + 1), i ? `od rozdziału ${i + 1}. ${r.nazwa}` : 'od rozdziału 1 (cała kampania)']) }, { id: 'zakres', nazwa: 'Ile', lista: [['kampania', 'do szóstego'], ['krocej', 'krócej: rozdziały 1, 3 i 6'], ['jeden', 'tylko ten rozdział']] }],
  mecz: o => { const kol = o.zakres === 'krocej' ? [1, 3, 6].filter(x => x >= +o.start) : o.zakres === 'jeden' ? [+o.start] : [1, 2, 3, 4, 5, 6].filter(x => x >= +o.start); return { n: 2, kol: kol.length ? kol : [+o.start], i: 0, od: +o.start, roz: [] }; },
  nazwy: () => KTO,
  rozdaj(m, l) {
    const nr = m.kol[m.i], E = ROZ[nr - 1], J = {}; for (const c of E.J || '') J[c] = 1;
    const g = [0, 1].map(p => { const t = tasuj(TAL[p].slice(), l); return { zapas: t.splice(0, E.zap || 12), kol: t.splice(0, 4), reka: t.splice(0, E.H || 5), talia: t, odrz: [] }; });
    const s = { n: 2, roz: nr, W: E.W, H: E.H || 5, J, g, k: [...g[0].kol, ...g[1].kol].map(k => [k]), b: Array(8).fill(0), baza: [], woda: 0, mi: false, mig: null, odl: 0, przel: 0, kroki: 0,
      ziarno: Math.floor(l() * 2 ** 31), tura: 0, pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
    for (const x of g) delete x.kol; return s;
  },
  ruchy, graj, zdarzenia: s => s.zd.slice(), opis, etykieta, jawny: () => true,
  tokeny: (s, x) => x.mig !== undefined ? ['k' + x.mig] : [`k${x.k}`, x.d === 'b' ? 'b' + S(x.k) : x.d],
  wynik(s) { const ok = !!s.wygrana, z = s.g[0].zapas.length + s.g[1].zapas.length; return { punkty: [ok ? 1 : 0, ok ? 1 : 0], ok, opis: `<strong>Rozdział ${s.roz}. ${ROZ[s.roz - 1].nazwa}: ${ok ? 'wygrany' : 'przegrany'}</strong><br>${ok ? `woda ${s.woda} z ${s.W}` : `w zapasach zostało ${kart(z)}`}` }; },
  zamknij(m, s, w) { m.roz.push([s.roz, w.ok, s.g[0].zapas.length + s.g[1].zapas.length]); m.i++; m.punkty = [0, 1].map(() => m.roz.filter(x => x[1]).length); },
  koniecMeczu(m) { if (m.i < m.kol.length) return null; const n = m.roz.filter(x => x[1]).length, ost = m.roz.at(-1)[1];
    if (m.kol.length === 1) return { wygrana: ost, tekst: ost ? 'Rozdział wygrany' : 'Rozdział przegrany' };
    return { wygrana: ost, tekst: `Wygranych rozdziałów: ${n} z ${m.roz.length}${m.kol.length === 6 && TYTULY[n] ? ` (${TYTULY[n]})` : ''}. ${ost && m.roz.at(-1)[0] === 6 ? 'Woda opadła, a dom osiadł w zielonej dolinie. Tak powstała Dolina Muminków.' : 'Dom wciąż płynie. Spróbujcie od rozdziału, który się nie udał.'}` }; },
  punktyNazwa: (m, i) => i ? '' : `wygrane rozdziały <b>${m.roz.filter(x => x[1]).length}</b>`,
  zapisHTML: m => `<p>Rozdziały: ${m.roz.map(([r, ok, z]) => `${r}${ok ? '✓' : `✗ (zapasy ${z})`}`).join(' ') || 'jeszcze żaden'}${m.i < m.kol.length ? `; teraz ${m.kol[m.i]}` : ''}</p>`,
  tytul: m => m.i < m.kol.length ? `Rozdział ${m.kol[m.i]}. ${ROZ[m.kol[m.i] - 1].nazwa}` : 'Koniec kampanii', bezPunktow: false, jednostka: 'rozdział', testM: 6,
  losuj(s, kto, l) { const d = kopia(s); for (const [q, g] of d.g.entries()) { const zak = g.zapas.slice(0, -1), ukr = q === kto ? [] : g.reka, pula = tasuj([...zak, ...g.talia, ...ukr], l);
      g.zapas = [...pula.splice(0, zak.length), ...g.zapas.slice(-1)]; if (q !== kto) g.reka = pula.splice(0, ukr.length); g.talia = pula; } return d; },
  ocena: s => { const v = s.wygrana ? 100 : -(s.g[0].zapas.length + s.g[1].zapas.length); return [v, v]; },
  rada: s => rada(s), szybki: (s, L) => rada(s) ?? L[0],
  sam: s => !s.koniec && ruchy(s).length === 1,
  etap: s => s.mig ? 'Migotka' : s.odl ? 'odkładanie' : 'ruchy',
  widok(s, ja, U) {
    const o = 1 - ja, g = s.g[ja], go = s.g[o], L = U.gram ? ruchy(s) : [], ob = L.filter(x => typeof x === 'object' && x.k !== undefined), src = new Set(ob.map(x => x.k)), dst = new Set(ob.map(x => x.d === 'b' ? 'b' + S(x.k) : x.d));
    const kk = k => src.has(k) ? U.kz(k) : `<span class="karta pole">${karta(k)}${U.moc(k)}</span>`;
    const bazy = s.b.map((v, i) => { const x = i >> 1, t = 'b' + x, h = v ? karta(x * 16 + v) : '<small>·</small>'; return dst.has(t) ? U.cel(t, h, 'stos mala') : `<span class="karta pole mala">${h}</span>`; }).join('');
    const kol = s.k.map((c, i) => `<div class="otk">${c.map((k, j) => j === c.length - 1 || src.has(k) ? kk(k) : `<span class="karta odk">${karta(k)}</span>`).join('')}${dst.has('c' + i) ? U.cel('c' + i, '<small>▼</small>', 'dol') : ''}</div>`).join('');
    const zap = (x, moj) => x.zapas.length ? (moj ? kk(gora(x.zapas)) : `<span class="karta pole">${karta(gora(x.zapas))}</span>`) : '<small>pusty</small>';
    const prz = Object.keys(s.J).map(c => `${U.zk({ h: 'hat', w: 'wl', r: 'ry', b: 'bob' }[c])} ${PRZ[c]} ${s.J[c] ? '✓' : '·'}`).join(', ');
    const pyt = s.koniec ? '' : s.tura !== ja ? 'Kolej: Bot.' : s.mig ? 'Panna Migotka: dotknij karty, którą bierzesz na rękę; reszta pod spód talii.' : s.odl ? `Odłóż jeszcze ${2 - s.odl === 1 ? 'jedną kartę' : 'karty'} (karta, potem odrzucone) albo „Koniec tury”.`
      : `Ruchy: karta (wierzch zapasu, z ręki albo wierzch kolumny), potem baza albo kolumna${s.mi ? '; Mała Mi: jedna karta spod kolumny prosto na bazę' : ''}. Potem do dwóch kart na odrzucone i „Koniec tury”.`;
    return { info: [`rozdział <b>${s.roz}</b>`, `${U.zk('wo')} woda <b>${s.woda}</b> z ${s.W}`, `${U.zk('za')} twój zapas <b>${g.zapas.length}</b>`, `talia ${g.talia.length}`, ...(prz ? [prz] : ['przyjaciół jeszcze nie ma'])],
      gracze: { [o]: { nazwa: 'Bot', info: `ręka ${go.reka.length}, talia ${go.talia.length}`, karty: `<div class="karty"><small>zapas ${go.zapas.length}</small> ${zap(go, false)} <small>odrzucone ${go.odrz.length}</small> ${go.odrz.length ? `<span class="karta pole">${karta(gora(go.odrz))}</span>` : '—'}${s.koniec ? ` <small>ręka</small> ${karty(go.reka)}` : ''}</div>` } },
      srodek: `${s.ruch === 0 ? `<div class="opis"><i>${ROZ[s.roz - 1].tekst}</i></div>` : ''}<div class="karty">${bazy}</div><div class="ot">${kol}</div>`,
      reka: `<div class="karty"><small>zapas ${g.zapas.length}</small> ${zap(g, true)} <small>odrzucone ${g.odrz.length}</small> ${dst.has('o') ? U.cel('o', g.odrz.length ? karta(gora(g.odrz)) : '<small>odrzuć</small>', 'stos') : g.odrz.length ? `<span class="karta pole">${karta(gora(g.odrz))}</span>` : '—'}</div>`
        + (s.mig && s.tura === ja ? `<div class="karty"><small>${U.zk('mg')} Migotka:</small> ${s.mig.map(k => U.kz(k)).join('')}</div>` : '') + `<div class="karty">${g.reka.slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(kk).join('')}</div>`, pytanie: pyt };
  },
  wyjasnij: s => ['Każde ma swój zapas kłopotów (wierzch odkryty), rękę i talię. Bazy (dwie na kolor, od asa do króla) i osiem kolumn są wspólne. Oba zapasy puste: rozdział wygrany.',
    'Tura: ruchy, ile chcesz: wierzch swojego zapasu, karta z ręki albo wierzch kolumny na bazę albo na kolumnę (o jeden niżej, przeciwna barwa; pustą zajmuje dowolna). Potem do dwóch kart z ręki na swoje odrzucone, dobierz do pełnej ręki (talia pusta: przetasuj odrzucone). Po turach obojga woda rośnie o kreskę; limit: przegrana.',
    'Figury z ręki albo z zapasu: K Muminek: dobierz kartę. D Panna Migotka: obejrzyj trzy wierzchnie karty talii, jedną weź, resztę pod spód. W fioletowy Mała Mi: w tej turze raz dowolna karta z kolumny prosto na bazę. W roślinny Tatuś: wierzch odrzuconych na rękę.',
    'Przyjaciele, każdy raz w rozdziale: Ryjek: wierzch zapasu partnera na swoją rękę. Hatifnatowie: cała kolumna pod spód twojej talii. Bobek: wierzch zapasu pod spód zapasu. Włóczykij: woda −2.',
    'O stole mówcie, ile chcecie; o ręce nie wolno. Kampania: 3 wygrane dotarliście do morza, 4 Tatuś usłyszał, 5 dom czeka, 6 cała rodzina razem w Dolinie.'],
  karty: s => [...s.g.flatMap(g => [...g.zapas, ...g.talia, ...g.odrz, ...g.reka]), ...(s.mig || []), ...s.k.flat(), ...s.baza], zbior: [...TAL[0], ...TAL[1]],
};
export default G;
