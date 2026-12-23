// Noc świętojańska (Muminki, talia z roślinami): Front koop przeciw Strażnikowi parku, trzykartowe układy o siedem tabliczek. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-park.txt, sim/park.js.
// Miejsca: 0 ty, 1 Strażnik (automat: odkrywa wierzch talii), 2 bot-partner. Strona graczy 0, Strażnika 1.
import { S, R, K, talia, karta, usun, ile_ } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { ROSLINY } from '../talie.js';
const F = 7, ROSL = new Set(Object.keys(ROSLINY).map(Number)), WSZ = talia(2, 14);
const NOCE = [{ n: 'Tabliczki', reka: 5, fr: 0, cel: 0, opis: 'wygrana: 4 tabliczki albo 3 sąsiednie', t: 'Powódź zabrała Muminkom dom aż do lasu, a Włóczykij poszedł przodem i trafił do parku. W parku wszędzie stały tabliczki: NIE WOLNO SIEDZIEĆ NA TRAWIE, ZAKAZ PALENIA, ŚMIAĆ SIĘ I GWIZDAĆ ZABRANIA SIĘ. Strażnik parku pilnował, żeby nikt nie skakał, a Strażniczka, żeby nikt nie rósł krzywo. Włóczykij nie znosił tabliczek od zawsze. Wyciągnął z kieszeni woreczek z nasionami Hatifnatów.' },
  { n: 'Strażnik się złości', reka: 5, fr: 0, cel: 5, opis: 'do końca, 5 tabliczek', t: 'Pierwsza tabliczka wyleciała z ziemi z cichym "plop". Strażnik usłyszał i obszedł park trzy razy. Nad ranem wbił nowe, jeszcze większe.' },
  { n: 'Strażniczka', reka: 4, fr: 0, cel: 5, opis: 'ręka 4, do końca, 5 tabliczek', t: 'Strażniczka nie śpi. Zagląda w każdy krzak, a gdy coś widzi, krzyczy na męża. Trzeba trzymać w rękach mniej, żeby niczego nie zgubić.' },
  { n: 'Nasiona kiełkują', reka: 5, fr: 1, cel: 6, opis: 'dochodzą Włóczykij i Hatifnatowie, do końca, 6 tabliczek', t: 'W trawie zaczęło coś trzeszczeć. Spod ziemi wychodziły białe, miękkie Hatifnaty, z każdego nasiona po jednym, i były naelektryzowane jak burza. Włóczykij usiadł na dachu domku Strażnika i zagrał na harmonijce.' },
  { n: 'Noc świętojańska', reka: 4, fr: 1, cel: 6, opis: 'ręka 4, przyjaciele obaj, do końca, 6 tabliczek', t: 'Była najkrótsza noc w roku. Hatifnatowie świecili w całym parku, Strażnik uciekał przed nimi, a jego guziki iskrzyły. Ostatnie tabliczki padały jedna po drugiej. Z krzaków wyszły leśne dzieci, dwadzieścioro czworo, które Strażnik trzymał w parku, i poszły za Włóczykijem.' }];
const EPILOG = 'Jeśli wygraliście piątą noc: w parku nie ma już żadnej tabliczki. Leśne dzieci jedzą placki w trawie, na której wolno siedzieć, a Włóczykij nie wie, co z nimi zrobić, bo nigdy nie chciał mieć nikogo na głowie. Trzeba będzie im zrobić teatr.';
export function val(cs) { const r = cs.map(R).sort((a, b) => b - a), fl = cs.every(c => S(c) === S(cs[0])); let st = r[0] - r[1] === 1 && r[1] - r[2] === 1, top = r[0]; if (!st && r[0] === 14 && r[1] === 3 && r[2] === 2) { st = true; top = 3; }
  const tri = r[0] === r[2], pr = r[0] === r[1] || r[1] === r[2]; if (st && fl) return 5e5 + top; if (tri) return 4e5 + r[0]; if (fl) return 3e5 + r[0] * 256 + r[1] * 16 + r[2]; if (st) return 2e5 + top; if (pr) return 1e5 + r[1] * 16 + (r[0] === r[1] ? r[2] : r[0]); return r[0] * 256 + r[1] * 16 + r[2]; }
const UKL = ['nic', 'para', 'strit', 'kolor', 'trójka', 'poker'], uklad = t => UKL[Math.floor(val(t) / 1e5)];
export function najlepszy(czesc, pula) { const k = 3 - czesc.length; if (!k) return val(czesc); let b = -1; const n = pula.length; if (k === 1) { for (let i = 0; i < n; i++) b = Math.max(b, val([...czesc, pula[i]])); return b; } for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) b = Math.max(b, val([...czesc, pula[i], pula[j]])); return b; }
function pot(p) { if (!p.length) return 2.2; if (p.length === 3) return Math.floor(val(p) / 1e5) + (val(p) % 1e5) / 4000; const r = p.map(R), fl = p.every(c => S(c) === S(p[0])); if (p.length === 1) return 2 + r[0] / 20; const d = Math.abs(r[0] - r[1]); let v = .8 + Math.max(...r) / 30; if (d === 0) v = 3.8; else if (fl && d <= 2) v = 4.2 - d * .3; else if (fl) v = 3; else if (d <= 2) v = 2.4 - d * .2; return v + Math.max(...r) / 40; }
const otwarta = (s, f) => s.wl[f] < 0, miejsce = (s, f) => otwarta(s, f) && s.str[0][f].length < 3, nasiono = (s, f) => s.str[0][f].length < 3 && s.str[0][f].some(c => ROSL.has(c));
const stol = s => s.str.flat(2);
function dowod(s, f, p) { const M = s.str[0][f], T = s.str[1][f]; if (!otwarta(s, f) || M.length !== 3 || T.length === 3 || !T.length) return false; const w = new Set([...stol(s), ...s.rece[p]]); return najlepszy(T, WSZ.filter(k => !w.has(k))) <= val(M); }
function rozlicz(s, f) { const A = s.str[0][f], B = s.str[1][f]; if (!otwarta(s, f) || A.length < 3 || B.length < 3) return; const a = val(A), b = val(B); s.wl[f] = a > b ? 0 : b > a ? 1 : s.tr[f]; s.zd.push(`Tabliczka ${f + 1}: ${uklad(A)} ${s.wl[f] === 0 ? 'bije' : 'przegrywa z'} układem Strażnika (${uklad(B)}), ${s.wl[f] === 0 ? 'wyrwana' : 'zostaje w ziemi'}`); }
function stan(s) { // wygrana, przegrana albo trwa
  const mine = s.wl.map(x => x === 0), open = s.wl.filter(x => x < 0).length, ours = mine.filter(Boolean).length; let ok, mozna;
  if (!s.cel) { ok = ours >= 4 || [0, 1, 2, 3, 4].some(i => mine[i] && mine[i + 1] && mine[i + 2]); mozna = ours + open >= 4 || [0, 1, 2, 3, 4].some(i => [0, 1, 2].every(j => s.wl[i + j] !== 1)); } else { ok = ours >= s.cel; mozna = ours + open >= s.cel; }
  return ok ? true : mozna && open ? null : false; }
function koniec(s) { const w = stan(s); if (w !== null) { s.koniec = true; s.wygrana = w; } else if (!mozeKtos(s)) { s.koniec = true; s.wygrana = false; } }
const polozenia = (s, p) => { const L = []; for (let f = 0; f < F; f++) if (miejsce(s, f)) for (const k of s.rece[p]) L.push({ a: 'poloz', k, f }); return L; };
const mozeKtos = s => [0, 2].some(p => polozenia(s, p).length);
function doreka(s, p) { while (s.rece[p].length < s.reka[p] && s.talia.length) s.rece[p].push(s.talia.pop()); }
function koniecTury(s) { const p = s.tura; doreka(s, p); s.nast = p === 0 ? 2 : 0; s.tura = 1; s.faza = 'straznik'; }
function wybierz(s, c) { // tabliczka Strażnika: pierwsza od lewej, gdzie jego karty mają ten sam kolor albo rangę; potem po kolei od ostatniej; omija nasiona
  const m = f => otwarta(s, f) && s.str[1][f].length < 3; for (let f = 0; f < F; f++) { const g = s.str[1][f]; if (m(f) && g.length && !nasiono(s, f) && g.every(x => S(x) === S(c) || R(x) === R(c))) return f; }
  const dost = []; for (let i = 0; i < F; i++) { const f = (s.ap + i) % F; if (m(f)) dost.push(f); } return dost.find(f => !nasiono(s, f)) ?? dost[0] ?? -1; }
function straznik(s) {
  s.pauza++; if (s.wlocz) { s.wlocz = 0; if (s.talia.length) { const c = s.talia.pop(); s.talia.unshift(c); s.zd.push(`Strażnik odkrywa ${karta(c)}, ale Włóczykij gra na dachu: karta idzie pod spód talii`); } else s.zd.push('Włóczykij gra, Strażnik nic nie kładzie'); }
  else if (!s.talia.length) s.zd.push('Talia pusta: Strażnik nic nie kładzie, gracie z ręki'); else { const c = s.talia.pop(), f = wybierz(s, c); if (f < 0) { s.talia.unshift(c); s.zd.push(`Strażnik odkrywa ${karta(c)}: nie ma gdzie położyć, karta idzie pod spód`); } else { s.str[1][f].push(c); s.ap = (f + 1) % F; if (s.str[1][f].length === 3 && s.tr[f] < 0) s.tr[f] = 1; s.ostatnie = [{ k: c, f }]; s.zd.push(`Strażnik odkrywa ${karta(c)} i kładzie przy tabliczce ${f + 1}`); rozlicz(s, f); } }
  s.tura = s.nast; s.faza = 'ruch'; koniec(s); if (!s.koniec && !polozenia(s, s.tura).length) { s.tura = s.tura === 0 ? 2 : 0; }
}
const G = {
  id: 'park', nazwa: 'Noc świętojańska', krotko: 'Koop przeciw Strażnikowi: trzykartowe układy o siedem tabliczek, pięć nocy (na podstawie Frontu)', plik: 'spec-coop-klimat/coop-klimat-muminki-park.txt', talia: 'rosliny', v: 1,
  wersja: 'Ty i bot-partner, ręce zakryte. Przyjaciele (noce 4-5) są wspólni, raz w nocy: używa ich ten, czyja tura, w swoim ruchu przed położeniem karty. Panna Migotka: oglądasz dwie wierzchnie karty i wybierasz, którą dobierzesz; druga idzie do Strażnika. Wcześniejsze wyrwanie tabliczki („Wyrwij”) to ruch: dowód liczony z kart na stole i z ręki wyrywającego (kart partnera nie znam), tylko gdy Strażnik ma już 1-2 karty. Wyrwana tabliczka nie przyjmuje już kart Strażnika. Strażnik zaczyna od tabliczki obok ostatniej, także po dopasowaniu. Noc 1: tylko ty wygrywasz 4 tabliczkami albo 3 sąsiednimi; „do końca”: koniec, gdy wynik jest przesądzony. Bot gra wyszukiwaniem, przyjaciół i wyrwanie używa według reguł z symulatora.',
  opcje: [{ id: 'czesc', nazwa: 'Część', lista: [['1', 'Noc 1: Tabliczki'], ['2', 'Noc 2: Strażnik się złości'], ['3', 'Noc 3: Strażniczka'], ['4', 'Noc 4: Nasiona kiełkują'], ['5', 'Noc 5: Noc świętojańska'], ['m', 'Mistrzostwo: noc 5, 7 tabliczek'], ['k', 'Cała kampania (pięć nocy)']], dom: '1' }],
  mecz: o => { const k = o.czesc === 'k'; return { n: 3, kamp: k, noc: k ? 1 : o.czesc === 'm' ? 5 : +o.czesc, mistrz: o.czesc === 'm', wygrane: [], razem: 0, ok: null }; }, nazwy: () => ['Ty', 'Strażnik', 'Partner'],
  rozdaj(m, los) {
    const N = NOCE[m.noc - 1], t = tasuj(WSZ.slice(), los), rece = [t.splice(0, N.reka), [], t.splice(0, N.reka)];
    return { n: 3, rece, reka: [N.reka, 0, N.reka], talia: t, str: [Array.from({ length: F }, () => []), Array.from({ length: F }, () => [])], wl: Array(F).fill(-1), tr: Array(F).fill(-1), ap: 0, noc: m.noc, kamp: m.kamp, cel: m.mistrz ? 7 : N.cel, mistrz: m.mistrz, w: N.fr, h: N.fr, wlocz: 0, lust: [], faza: 'ruch', tura: 0, nast: 2, pauza: 0, koniec: false, wygrana: null, zd: [], ostatnie: [], ost: null, pierwsza: !m.kamp || m.noc === 1 || true };
  },
  steruje: (s, p) => p,
  ruchy(s) {
    if (s.koniec) return []; if (s.faza === 'straznik') return ['Strażnik']; const p = s.tura;
    if (s.faza === 'lusterko') return s.lust.map(k => ({ a: 'lust', k })); if (s.faza === 'kapelusz') return [...new Set(s.rece[p])].map(k => ({ a: 'kap', k }));
    const L = polozenia(s, p); for (let f = 0; f < F; f++) if (dowod(s, f, p)) L.push('Wyrwij ' + (f + 1)); if (s.w) L.push('Włóczykij'); if (s.h) for (let f = 0; f < F; f++) if (otwarta(s, f) && s.str[1][f].length) L.push('Hatifnatowie ' + (f + 1)); return L;
  },
  automat: s => !s.koniec && s.faza === 'straznik' ? 'Strażnik' : null,
  graj(s, r) {
    s.zd = []; s.ostatnie = []; if (r === 'Strażnik') { straznik(s); return; } const p = s.tura;
    if (r.a === 'lust') { const o = s.lust.find(k => k !== r.k); s.talia.push(o, r.k); s.lust = []; s.zd.push('Panna Migotka: dwie karty z wierzchu obejrzane i ułożone'); koniecTury(s); return; }
    if (r.a === 'kap') { usun(s.rece[p], r.k); s.talia.unshift(r.k); s.zd.push('Tatuś: jedna karta z ręki idzie pod spód talii'); koniecTury(s); return; }
    if (typeof r === 'string') { if (r.startsWith('Wyrwij')) { const f = +r.slice(7) - 1; s.wl[f] = 0; s.zd.push(`Tabliczka ${f + 1} wyrwana: Strażnik nie pobije jej żadną z niewidocznych kart (${uklad(s.str[0][f])})`); koniec(s); } else if (r === 'Włóczykij') { s.w = 0; s.wlocz = 1; s.zd.push('Włóczykij siada na dachu i gra: Strażnik w tej turze nie położy karty'); } else { const f = +r.slice(13) - 1, c = s.str[1][f].pop(); s.h = 0; s.talia.unshift(c); s.zd.push(`Hatifnatowie świecą: karta ${karta(c)} Strażnika z tabliczki ${f + 1} idzie pod spód`); } return; }
    usun(s.rece[p], r.k); s.str[0][r.f].push(r.k); const n = s.str[0][r.f].length; if (n === 3 && s.tr[r.f] < 0) s.tr[r.f] = 0; s.ost = { k: r.k, f: r.f }; s.ostatnie = [{ k: r.k, f: r.f, gracz: p }]; rozlicz(s, r.f); koniec(s); if (s.koniec) return;
    const rr = R(r.k); if (rr === 14) { const T = s.str[1][r.f]; if (otwarta(s, r.f) && T.length && T.length < 3) { const c = T.pop(); s.talia.unshift(c); s.zd.push(`Mała Mi gryzie Strażnika: ${karta(c)} z tabliczki ${r.f + 1} idzie pod spód`); } }
    else if (rr === 13) { s.reka[p]++; if (s.talia.length) s.rece[p].push(s.talia.pop()); s.zd.push('Muminek przyprowadza kogoś: ręka o jedną karta większa do końca nocy'); }
    else if (rr === 12 && s.talia.length >= 2) { s.lust = [s.talia.pop(), s.talia.pop()]; s.faza = 'lusterko'; return; }
    else if (rr === 11 && s.talia.length) { s.rece[p].push(s.talia.pop()); s.zd.push('Tatuś znajduje lepszy kapelusz: dobiera kartę'); s.faza = 'kapelusz'; return; }
    koniecTury(s);
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { const o = s.wl.filter(x => x === 0).length; return { punkty: [s.wygrana ? 1 : 0, 0, s.wygrana ? 1 : 0], opis: `<strong>${s.wygrana ? 'Noc wygrana' : 'Noc przegrana'}</strong>: wyrwane tabliczki ${o} z ${F}` }; },
  zamknij(m, s) { m.ok = s.wygrana; m.razem++; m.ost = m.noc; if (m.kamp) { if (s.wygrana) m.wygrane.push(m.noc); m.noc++; } },
  koniecMeczu(m) { if (!m.kamp) return m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? 'Noc wygrana' : 'Noc przegrana' }; if (m.noc <= 5) return null; return { wygrana: m.wygrane.length >= 5 || null, tekst: `Wygrane noce: ${m.wygrane.length} z 5` }; },
  tytul: (m, s) => m.mistrz ? 'Mistrzostwo (7 tabliczek)' : `Noc ${s ? s.noc : m.noc}: ${NOCE[(s ? s.noc : m.noc) - 1].n}`, bezPunktow: true, bezKonca: true, jednostka: 'wygrana', testM: 16,
  zapisHTML: m => m.kamp ? `<p>Kampania: wygrane noce ${m.wygrane.join(', ') || 'jeszcze żadna'}; rozegrane ${m.razem}.</p>` : `<p>${m.mistrz ? 'Mistrzostwo' : 'Noc ' + m.noc}${m.nr ? (m.ok ? ': wygrana' : ': przegrana') : ''}.</p>`,
  ocena(s) { const o = s.wl.filter(x => x === 0).length, v = (s.wygrana ? 10 : s.koniec ? -10 : 0) + o * .5 - s.wl.filter(x => x === 1).length * .5; return [v, v, v]; },
  losuj(s, kto, los) { const d = kopia(s), pula = [...s.talia, ...(s.tura === kto && s.faza === 'lusterko' ? [] : s.lust)], inny = kto === 0 ? 2 : 0; pula.push(...s.rece[inny]); tasuj(pula, los); let q = 0; d.rece[inny] = pula.slice(q, q += s.rece[inny].length); if (s.tura !== kto && s.lust.length) { d.lust = pula.slice(q, q += s.lust.length); } d.talia = pula.slice(q); return d; },
  kandydaci(s, L) { if (s.faza !== 'ruch') return L; const P = L.filter(r => r.a === 'poloz'); if (!P.length) return L; return P.map(r => [sc(s, r), r]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(x => x[1]); },
  rada(s) {
    if (s.koniec || s.faza !== 'ruch' || s.tura !== 2) return null; const L = G.ruchy(s), w = L.find(r => typeof r === 'string' && r.startsWith('Wyrwij')); if (w) return w;
    const h = L.find(r => typeof r === 'string' && r.startsWith('Hatifnatowie') && s.str[1][+r.slice(13) - 1].length === 2 && s.str[0][+r.slice(13) - 1].length === 3); if (h) return h;
    if (L.includes('Włóczykij') && s.wl.filter(x => x === 0).length >= 2 && s.wl.filter(x => x === 1).length >= 2) return 'Włóczykij'; return null;
  },
  szybki(s, L, los) { if (s.faza === 'lusterko') return L.reduce((a, b) => R(a.k) >= R(b.k) ? a : b); if (s.faza === 'kapelusz') return L.reduce((a, b) => R(a.k) <= R(b.k) ? a : b); const P = L.filter(r => r.a === 'poloz'); if (!P.length) return L[0]; if (los() < .12) return P[Math.floor(los() * P.length)]; let b = P[0], bv = -1e9; for (const r of P) { const v = sc(s, r) + los() * .05; if (v > bv) { bv = v; b = r; } } return b; },
  sam: s => !s.koniec && s.faza !== 'straznik' && G.ruchy(s).length === 1, jawny: () => true, etap: s => s.faza,
  tokeny: (s, r) => r.a === 'poloz' ? ['k' + r.k, 'f' + r.f] : ['k' + r.k],
  etykieta: (s, r) => typeof r === 'string' ? (r.startsWith('Wyrwij') ? 'Wyrwij tabliczkę ' + r.slice(7) : r.startsWith('Hatif') ? `Hatifnatowie: zdejmij kartę Strażnika z tabliczki ${r.slice(13)}` : r === 'Strażnik' ? 'odkrywa wierzch talii' : r) : r.a === 'poloz' ? `${karta(r.k)} przy tabliczce ${r.f + 1}` : karta(r.k),
  opis(s, r) { if (typeof r === 'string') return r === 'Strażnik' ? '' : r.startsWith('Wyrwij') ? `wyrywa tabliczkę ${r.slice(7)}` : r === 'Włóczykij' ? 'prosi Włóczykija o grę na dachu' : `prosi Hatifnatów o światło przy tabliczce ${r.slice(13)}`; if (r.a === 'poloz') return `kładzie ${karta(r.k)} przy tabliczce ${r.f + 1}`; return r.a === 'lust' ? 'patrzy w lusterko i wybiera kartę' : 'chowa kartę pod spód talii'; },
  widok(s, ja, U) {
    const ost = new Set(s.ostatnie.filter(x => x.gracz !== undefined ? x.gracz !== ja : true).map(x => x.k)), cel = f => U.cel('f' + f, s.wl[f] >= 0 ? (s.wl[f] === 0 ? '✓' : '✗') : String(f + 1), 'fl');
    const kol = f => `<div class="flaga${s.wl[f] >= 0 ? (s.wl[f] === 0 ? ' moja' : ' jego') : ''}"><div class="strona">${s.str[1][f].map(k => `<span class="${ost.has(k) ? 'to' : ''}">${karta(k)}</span>`).join('')}</div>${cel(f)}<div class="strona">${s.str[0][f].map(k => `<span class="${ost.has(k) ? 'to' : ''}">${karta(k)}</span>`).join('')}</div>${s.str[0][f].length === 3 || s.str[1][f].length === 3 ? `<small>${s.str[1][f].length === 3 ? uklad(s.str[1][f]) : ''}${s.str[0][f].length === 3 && s.str[1][f].length === 3 ? ' / ' : ''}${s.str[0][f].length === 3 ? uklad(s.str[0][f]) : ''}</small>` : ''}</div>`;
    const inny = ja === 0 ? 2 : 0, N = NOCE[s.noc - 1], mam = U.gram && s.faza === 'lusterko' && s.tura === ja, ours = s.wl.filter(x => x === 0).length, ich = s.wl.filter(x => x === 1).length;
    const op = `<details class="pk-op"><summary>Noc ${s.noc}: ${N.n} (${N.opis})</summary><p style="font-size:13px;margin:2px 0">${N.t}</p>${s.koniec && s.kamp && s.noc === 5 && s.wygrana ? `<p style="font-size:13px;margin:2px 0"><i>${EPILOG}</i></p>` : ''}</details>`;
    const pyt = !U.gram ? '' : ({ ruch: 'Dotknij karty, potem tabliczki po swojej stronie (dolna). ' + (s.w || s.h ? 'Przyjaciele: przyciski. ' : '') + 'Figury: A gryzie Strażnika, K dobiera, D lusterko, W kapelusz.', lusterko: 'Panna Migotka: dotknij karty, którą dobierzesz. Druga idzie do Strażnika.', kapelusz: 'Tatuś: dotknij karty z ręki, którą kładziesz pod spód talii.' })[s.faza] || '';
    return { info: [`wyrwane <b>${ours}</b> : ${ich}${s.cel ? `, trzeba ${s.cel}` : ' (4 albo 3 sąsiednie)'}`, `talia ${s.talia.length}`, ...(N.fr ? [`Włóczykij ${s.w ? 'jest' : 'zużyty'}, Hatifnatowie ${s.h ? 'są' : 'zużyci'}`] : [])], gracze: { [inny]: { nazwa: 'Partner', info: `${ile_(s.rece[inny].length, 'karta', 'karty', 'kart')} na ręce` }, 1: { nazwa: 'Strażnik', info: 'kładzie z wierzchu talii (góra)' } },
      srodek: `<div class="front">${Array.from({ length: F }, (_, f) => kol(f)).join('')}</div>${mam ? `<div class="karty">${s.lust.map(k => U.cel('k' + k, karta(k), 'karta')).join('')}</div>` : ''}<div class="opis">nasiona (❀) odstraszają Strażnika, póki strona nie jest pełna</div>${op}`, reka: U.reka(s.rece[ja]), pytanie: pyt };
  },
  uklady: () => [['Poker', '7♥ 8♥ 9♥', '3 kolejne w kolorze'], ['Trójka', '9♣ 9♦ 9♠', ''], ['Kolor', '2♣ 7♣ J♣', ''], ['Strit', '4♦ 5♠ 6♣', '3 kolejne'], ['Para', '10♣ 10♥ 3♠', ''], ['Nic', 'K♠ 8♦ 2♣', '']],
  wyjasnij: () => ['Siedem tabliczek. Po swojej stronie (dolnej) każdej kładziesz do trzech kart, Strażnik po swojej (górnej). Lepszy układ trzech kart (poker, trójka, kolor, strit, para, nic) wyrywa tabliczkę. Remis: kto pierwszy dołożył trzecią.', 'Tura: kładziesz kartę, dobierasz, potem Strażnik odkrywa wierzch talii i kładzie przy pierwszej tabliczce, gdzie jego karty mają ten sam kolor albo rangę; inaczej po kolei. Omija tabliczki z nasionami (rośliny na waszych kartach).', 'Figury: A (Mała Mi) odsyła ostatnią kartę Strażnika spod tej tabliczki pod talię, K dobiera i powiększa rękę, D ogląda dwie wierzchnie karty, W dobiera i odkłada kartę pod spód.', '„Wyrwij”: tabliczka bez trzech kart Strażnika, której Strażnik nie pobije żadną niewidoczną kartą. Przyjaciele (noce 4-5): Włóczykij blokuje kartę Strażnika w tej turze, Hatifnatowie zdejmują jego kartę z tabliczki.'],
  karty: s => [...s.rece.flat(), ...s.talia, ...s.lust, ...s.str.flat(2)], zbior: WSZ,
};
function sc(s, r) { const f = r.f, M = s.str[0][f], T = s.str[1][f], a = [...M, r.k]; let v = pot(a) - pot(M) * .6; v += (pot(a) - (T.length ? pot(T) : 2.5)) * .4; if (a.length === 3 && T.length === 3 && val(a) < val(T)) v -= 2; return v; }
export default G;
export { NOCE, ROSL, dowod, wybierz, stan };
