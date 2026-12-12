// Tutor: analiza własnych decyzji (karty i odzywki) oraz opis rozdania dla Claude'a. Bez ekranu; używane też przez narzedzia/ w Node.
import { KOLORY, MIEJSCA, PH, dozwolone, los, rozdaj, stanGry, stanLicytacji, strona, zapis, zapisReki } from './gra.js';
import { regulaPL } from './reguly-pl.js'; import { porownaj } from './zapis.js';

const RANGI = '..23456789TJQKA';
export const kod = k => KOLORY[k.s] + RANGI[k.r];
export const zKodu = s => ({ s: KOLORY.indexOf(s[0]), r: RANGI.indexOf(s[1]) });
export const karty = z => (z.match(/../g) || []).map(zKodu);
export const zalTekst = ([a, b]) => a && b ? 'Both' : a ? 'N-S' : b ? 'E-W' : 'None';
export const mojaReka = (p, rozgrywajacy) => p === 2 || (p === 0 && strona(rozgrywajacy) === 0); // gdy gra NS, gracz prowadzi obie ręce

// błąd: karta średnio gorsza o tyle lew (przy nieznanych rękach) albo wyraźnie gorsza w zapisie
const blad = x => x.sr >= 0.3 || (x.pkt >= 60 && x.sr >= 0.1);

/** Analiza rozdania. wykonaj = { licyt(f, ...a), gra(f, ...a) } zwracają { w }. dalej() === false przerywa. */
export async function analizuj(r, { licyt, gra }, { ms = 1500, dalej = () => true, wszystkie = false } = {}) {
  const rece = r.rece || rozdaj(r.ziarno), d = MIEJSCA[r.dealer], zal = zalTekst(r.zal), l = stanLicytacji(r.o, r.dealer), w = { v: 1, karty: [], decyzji: 0, strata: 0, licytacja: [], odzywek: 0, tabela: null, ...(wszystkie ? { wszystkie: [] } : {}) };
  const C = zapisReki(rece[2], [0, 1, 2, 3]);
  for (let i = 0; i < r.o.length; i++) {
    if (((r.dealer + i) & 3) !== 2) continue;
    const przed = r.o.slice(0, i), sys = (await licyt('licytuj', r.system, C, przed, d, zal)).w; w.odzywek++; if (!dalej()) return null;
    if (sys.awaryjna || sys.o === r.o[i]) continue;
    const a = (await licyt('analiza', r.system, C, przed, d, zal)).w, moja = a && a.calls.find(x => x.call_name === r.o[i]), jego = a && a.calls.find(x => x.call_name === sys.o);
    w.licytacja.push({ i, moja: r.o[i], sys: sys.o, ocena: moja ? moja.fit : 'no_rule', braki: moja ? moja.misses : [], znaczy: moja && moja.knowledge_string, regula: moja && moja.rule_name, sysZnaczy: jego && jego.knowledge_string, sysRegula: jego && jego.rule_name });
  }
  w.tabela = (await gra('tabela', rece)).w; if (!dalej()) return null;
  if (l.pas) return w;
  const zakresy = (await licyt('zakresy', r.system, r.o, d, zal)).w.zakresy, zag = karty(r.z), kontrakt = { wysokosc: l.wysokosc, miano: l.miano, kontra: l.kontra, rozgrywajacy: l.rozgrywajacy };
  for (let i = 0; i < zag.length; i++) {
    if (r.samOd !== undefined && r.samOd !== null && i >= r.samOd) break; // dogrywał bot
    const s = stanGry(rece, l.rozgrywajacy, l.miano, zag.slice(0, i)); if (!mojaReka(s.tura, l.rozgrywajacy) || dozwolone(s.zostalo[s.tura], s.lewa).length < 2) continue;
    const { w: p } = await gra('podpowiedz', { rece, zagrania: zag.slice(0, i), kontrakt, poPartii: r.zal[strona(l.rozgrywajacy)], zakresy }, { ms, ziarno: r.ziarno + i }); if (!dalej()) return null;
    const naj = p.karty[0], moja = p.karty.find(x => kod(x.k) === kod(zag[i])), najO = Math.max(...p.karty.map(x => x.otwarte));
    const x = { i, k: kod(zag[i]), lepsza: kod(naj.k), sr: +(naj.lewy - moja.lewy).toFixed(2), pkt: Math.round(naj.zapis - moja.zapis), otw: najO - moja.otwarte };
    w.decyzji++; if (x.sr > 0) w.strata += x.sr; if (blad(x)) w.karty.push(x); if (wszystkie) w.wszystkie.push({ ...x, p: s.tura });
  }
  w.strata = +w.strata.toFixed(1); return w;
}

/** Najlepszy kontrakt strony w otwarte karty (bez kontry) wg tabeli lew [gracz][miano]; przy równym zapisie najwyższy, jaki wychodzi (3♥, nie 1♥ z nadróbkami). */
export function najlepszy(tabela, str, poPartii) {
  let b = null;
  for (const p of [str, str + 2]) for (let m = 0; m < 5; m++) { const t = tabela[p][m]; for (let w = 1; w + 6 <= t; w++) { const z = zapis({ wysokosc: w, miano: m, kontra: 0 }, t, poPartii); if (!b || z > b.z || (z === b.z && p === b.p && m === b.m)) b = { p, m, w, t, z }; } }
  return b;
}

// --- tekst dla Claude'a: zwykłe litery, kolory S H D C, honory A K Q J T ---
const wiedza = w => (w || '').replaceAll('hcp', 'PH').replace('support pts', 'PH z ukladem').replace('NotrumpSystemsOn', '').trim();
export function opisRozdania(r, { odzywki = null } = {}) {
  const rece = r.rece || rozdaj(r.ziarno), l = stanLicytacji(r.o, r.dealer), zag = karty(r.z), a = r.analiza, w = [];
  w.push(`System ${r.system.toUpperCase()}. Ja = S, partner N (bot), przeciwnicy E i W (boty). Rozdaje ${MIEJSCA[r.dealer]}, po partii: ${{ None: 'nikt', 'N-S': 'my', 'E-W': 'oni', Both: 'wszyscy' }[zalTekst(r.zal)]}. Zapis: ${r.rodzaj}. Id ${r.id}, ziarno ${r.ziarno}`);
  w.push('Rece (S.H.D.C): ' + rece.map((h, p) => `${MIEJSCA[p]} ${zapisReki(h, [3, 2, 1, 0])} (${PH(h)} PH)`).join('; '));
  w.push('Licytacja: ' + r.o.map((o, i) => `${MIEJSCA[(r.dealer + i) & 3]} ${o}${odzywki && odzywki[i] && o !== 'P' ? ` [${odzywki[i]}]` : ''}`).join(', '));
  if (l.pas) w.push('Cztery pasy.');
  else {
    w.push(`Kontrakt ${l.kontrakt}${'X'.repeat(l.kontra)} ${MIEJSCA[l.rozgrywajacy]}, wzial ${r.wynik.lew} lew, zapis dla nas ${r.wynik.w}.${strona(l.rozgrywajacy) ? '' : ' Rozgrywalem obie rece N i S.'}`);
    const s = stanGry(rece, l.rozgrywajacy, l.miano, zag); w.push('Gra: ' + s.historia.map((h, i) => `${i + 1}. ${h.lewa.map(x => MIEJSCA[x.p] + ':' + kod(x.k)).join(' ')}`).join(' | '));
    if (r.samOd !== undefined && r.samOd !== null) w.push(`Od lewy ${(r.samOd >> 2) + 1} dogrywal za mnie bot.`);
  }
  if (r.boczne) {
    const b = r.boczne, lb = stanLicytacji(b.o, r.dealer), p = porownaj(r.wynik.w, b);
    w.push(`Boczne stoly (te same karty, cztery boty): ${b.o.join(' ') === r.o.join(' ') ? 'licytacja jak u mnie' : `licytacja ${b.o.join(' ')}`}, ${lb.pas ? 'cztery pasy' : `kontrakt ${lb.kontrakt}${'X'.repeat(lb.kontra)} ${MIEJSCA[lb.rozgrywajacy]}, lew ${b.stoly.map(x => x.lew).join(' ')}`}; zapis dla NS ${b.stoly.map(x => x.w).join(' ')}, srednia ${p.srednia}. Ja ${p.imp > 0 ? '+' : ''}${p.imp} IMP.`);
  }
  if (a) {
    if (a.tabela) w.push('Lewy w otwarte karty (C D H S BA): ' + a.tabela.map((t, p) => MIEJSCA[p] + ' ' + t.join(' ')).join('; '));
    if (a.licytacja.length) w.push('Moje odzywki inne niz system: ' + a.licytacja.map(x => `po "${r.o.slice(0, x.i).join(' ') || '-'}" ja ${x.moja}${x.znaczy ? ` [${wiedza(x.znaczy)}]` : ' [system nie zna]'}, system ${x.sys} [${wiedza(x.sysZnaczy)}${x.sysRegula ? ', ' + x.sysRegula : ''}]`).join('; '));
    if (!l.pas) w.push(`Moje zagrania: ${a.decyzji} decyzji, laczna strata ${a.strata} lewy. ` + (a.karty.length ? 'Gorsze (strata srednia przy nieznanych rekach / w otwarte karty): ' + a.karty.map(x => `lewa ${(x.i >> 2) + 1}: ${x.k}, lepiej ${x.lepsza} (${x.sr}/${x.otw})`).join('; ') : 'Bez wyraznych bledow.'));
  }
  return w.join('\n');
}
// Odwrotność opisRozdania: z tekstu z powrotem rozdanie (analizę trzeba policzyć na nowo).
export function zOpisu(t) {
  const m = (re, co) => { const x = t.match(re); if (!x) throw new Error('W opisie brakuje: ' + co); return x; };
  const dealer = MIEJSCA.indexOf(m(/Rozdaje ([NESW])/, 'Rozdaje')[1]), zal = { nikt: [false, false], my: [true, false], oni: [false, true], wszyscy: [true, true] }[m(/po partii: (nikt|my|oni|wszyscy)/, 'po partii')[1]];
  const wiersz = m(/Rece \(S\.H\.D\.C\): (.*)/, 'Rece')[1], rece = [...MIEJSCA].map(p => { const x = wiersz.match(new RegExp(`(?:^|; )${p} ([AKQJT2-9.]+) \\(`)); if (!x) throw new Error('W opisie brakuje reki ' + p); return x[1].split('.').flatMap((k, i) => [...k].map(c => ({ s: 3 - i, r: RANGI.indexOf(c) }))); });
  if (rece.some(h => h.length !== 13) || new Set(rece.flat().map(kod)).size !== 52) throw new Error('Rece w opisie nie skladaja sie na talie');
  const o = m(/Licytacja: (.*)/, 'Licytacja')[1].replace(/\[[^\]]*\]/g, '').split(',').map(x => x.trim().split(' ')[1]).filter(Boolean), l = stanLicytacji(o, dealer); if (!l.koniec) throw new Error('Licytacja w opisie jest niepelna');
  const gra = t.match(/^Gra: (.*)/m), z = gra ? (gra[1].match(/[NESW]:[CDHS][AKQJT2-9]/g) || []).map(x => x.slice(2)).join('') : '', sam = t.match(/Od lewy (\d+) dogrywal/), id = t.match(/Id ([\w-]+)/), zi = t.match(/ziarno (\d+)/);
  return { id: id ? id[1] : '?', rodzaj: (t.match(/Zapis: ([^.\s]+)/) || [])[1] || '?', system: m(/System ([^\s.]+)/, 'System')[1].toLowerCase(), ziarno: zi ? +zi[1] : 0, rece, dealer, zal, o, z, samOd: sam ? (+sam[1] - 1) * 4 : null, wynik: l.pas ? { lew: 0, w: 0 } : { lew: +m(/wzial (\d+) lew/, 'wzial ... lew')[1], w: +m(/zapis dla nas (-?\d+)/, 'zapis')[1] } };
}
export const REPO = 'sergiusz-woznicki/gry-karty';
export const prosba = tresc => `Uzyj skilla brydz-tutor i omow ze mna to rozdanie brydzowe z aplikacji Czwarty.\n\n${tresc}`;
export const link = (tekst, repa = [REPO]) => `https://claude.ai/code?prompt=${encodeURIComponent(tekst)}&repositories=${repa.map(encodeURIComponent).join(',')}`;

/** Podsumowanie wielu rozdań: co się powtarza. */
export function statystyka(rozdania) {
  const a = rozdania.filter(r => r.analiza && r.rodzaj !== 'cwiczenie'), s = { rozdan: a.length, rozgrywka: [0, 0, 0], obrona: [0, 0, 0], odzywek: 0, inne: 0, imp: [0, 0], reguly: [], kontrakty: [0, 0] }, reg = new Map();
  for (const r of a) {
    const l = stanLicytacji(r.o, r.dealer); s.odzywek += r.analiza.odzywek; s.inne += r.analiza.licytacja.length; if (r.boczne) { s.imp[0]++; s.imp[1] += porownaj(r.wynik.w, r.boczne).imp; }
    for (const x of r.analiza.licytacja) { const n = x.sysRegula || '?', q = reg.get(n) || { regula: n, ile: 0, ostatnie: null }; q.ile++; q.ostatnie = r.id; reg.set(n, q); }
    if (l.pas) continue; const gram = strona(l.rozgrywajacy) === 0, g = gram ? s.rozgrywka : s.obrona; g[0]++; g[1] += r.analiza.strata; g[2] += r.analiza.karty.length;
    if (gram) { s.kontrakty[0]++; if (r.wynik.w > 0) s.kontrakty[1]++; }
  }
  s.reguly = [...reg.values()].sort((x, y) => y.ile - x.ile); return s;
}
export function opisStatystyki(s) {
  const g = (n, x) => !x[0] ? `${n}: 0 rozdan` : `${n}: ${x[0]} rozdan, srednio strata ${(x[1] / x[0]).toFixed(2)} lewy, wyraznych bledow ${x[2]}`;
  return [`Rozdan z analiza: ${s.rozdan}.`, g('Rozgrywka', s.rozgrywka) + `, wygranych kontraktow ${s.kontrakty[1]} z ${s.kontrakty[0]}`, g('Obrona', s.obrona), ...(s.imp[0] ? [`Porownawczy (moj wynik wobec stolow samych botow): ${s.imp[0]} rozdan, razem ${s.imp[1]} IMP`] : []), `Odzywki: ${s.odzywek}, innych niz system ${s.inne}. Najczesciej pominiete: ${s.reguly.slice(0, 8).map(r => `${r.regula} (${regulaPL(r.regula)}) x${r.ile}`).join('; ') || '-'}`].join('\n');
}
