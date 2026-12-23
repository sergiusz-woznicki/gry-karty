// Pamiętniki Tatusia (Muminki, talia z roślinami): Peasant's Revolt koop we dwoje, opowieść z kart na zmianę, notes daje dobieranie, strony dają wygraną; kampania czterech rozdziałów.
// Zasady: gry/spec-coop-klimat/coop-klimat-muminki-pamietnik.txt, sim/pamietnik.js (bot = gracz „smart” stamtąd, ustawienia tabeli: div 3, suit 1, rf 1, bt 24, czyli strony od początku).
// Bot widzi tylko swoją rękę (w symulatorze patrzył na obie ręce przy wyborze karty).
import { S, R, K, karta, karty, kart, usun, talia } from '../../wspolne/karty.js'; import { tasuj, los } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const KTO = ['Ty', 'Bot'], SL = { 14: 'Mała Mi', 13: 'Muminek', 12: 'Panna Migotka', 11: 'Tatuś' };
const ROZ = [
  { fb: 1, bal: 12, nazwa: 'Dom dla podrzutków', tekst: 'Tatusia znaleziono w papierowej torbie na progu domu dla podrzutków, który prowadziła Hemulica. Kazała myć uszy i nie zadawać pytań. Tatuś zadawał same pytania. Pewnej nocy uciekł w świat, przekonany, że urodził się pod szczególną gwiazdą.' },
  { J: 'r', nazwa: 'Fredrikson', tekst: 'Nad rzeką Tatuś spotkał Fredriksona, wynalazcę, który budował łódź. Był z nim jego krewniak, który zbierał guziki i ciągle coś gubił. Ryjek podskoczył: to przecież jego tata! Dochodzi Ryjek.' },
  { fb: 3, J: 'w', nazwa: 'Wyspa Samowładcy', tekst: 'Wiatr zaniósł ich na wyspę Samowładcy, miłośnika niespodzianek. Mieszkał tam spokojny włóczęga, który nie znosił tabliczek z zakazami i zawsze spał w kapeluszu. Włóczykij słuchał bardzo uważnie. Słuchacze chcą dużo: cel +3.' },
  { sm: 2, J: 'rw', nazwa: 'Burza', tekst: 'Na urodziny Samowładcy rozpętała się burza. Fale wyrzuciły na brzeg kogoś, kto trzymał się kurczowo torebki. Tatuś wyciągnął ją na piasek. Była to Mamusia. Dwóch śpiących słuchaczy kończy rozdział.' },
];
const TYTULY = { 2: 'Tatuś czyta dalej', 3: 'Muminek chce, żeby to się nie kończyło', 4: 'cała rodzina zna już historię, jak Tatuś poznał Mamusię' };
const LICZBY = talia(2, 10), SLUCH = [11, 12, 13, 14].map(r => K(0, r));
const cel = r => Math.ceil(r / 3), FIG = k => R(k) > 10;
const losS = s => los(s.ziarno = (s.ziarno * 1103515245 + 12345) >>> 0);
const ile = (s, r) => Math.min(2, s.notes.filter(k => R(k) === r).length);
const ma = (s, r) => s.sluch.some(k => R(k) === r);

// --- reguły ---
const ost = s => s.zd2.lan[s.zd2.lan.length - 1], blisko = (s, k) => { const t = ost(s); return Math.abs(R(k) - R(t)) <= 1 || S(k) === S(t); };
function dobierz(s, p, n) { const h = s.rece[p]; let d = 0; for (let i = 0; i < n; i++) { if (!s.talia.length) { if (!s.odrz.length) break; s.talia = tasuj(s.odrz, losS(s)); s.odrz = []; s.zd.push('talia opowieści pusta: odrzucone przetasowane'); } h.push(s.talia.pop()); d++; } return d; }
function noweWydarzenie(s) {
  if (!s.wyd.some(k => !FIG(k))) return koniecRoz(s);
  let c = s.wyd.pop(), fig = null; const pod = [];
  if (FIG(c)) { fig = c; while (FIG(c = s.wyd.pop())) pod.push(c); s.wyd.unshift(...pod); }
  const T = cel(R(c)) + (fig ? s.fb : 0);
  s.zd2 = { c, fig, T, lan: [c], moje: [], pas: 0, tat: ma(s, 11), mum: ma(s, 13), miN: 0, miOk: ma(s, 14), konce: null };
  s.tura = s.start; s.faza = 'opowiesc'; s.pauza++;
  s.zd.push(fig ? `Słuchacz ${karta(fig)} (${SL[R(fig)]}) przerywa i chce więcej, wydarzenie ${karta(c)} (${cel(R(c))}+${s.fb} = ${T} ${T > 4 ? 'kart' : 'karty'})${pod.length ? `, ${karty(pod)} pod spód` : ''}` : `Wydarzenie ${karta(c)} (${T === 1 ? '1 karta' : T + ' karty'})`);
}
function koniecRoz(s) { s.koniec = true; s.wygrana = s.strony.length >= s.bal; s.zd.push(s.wygrana ? `<b>Rozdział ${s.roz} wygrany</b>: na stronach ${kart(s.strony.length)}` : `<b>Tatuś zgubił wątek</b>: na stronach ${kart(s.strony.length)}, trzeba ${s.bal}`); }
function zakoncz(s) { // po rozpatrzeniu końców: słuchacz, dobieranie po jednej, następne wydarzenie
  const z = s.zd2; if (z.fig) { s.sluch.push(z.fig); s.zd.push(`${SL[R(z.fig)]} zostaje i odtąd pomaga`); }
  for (const p of [s.start, 1 - s.start]) if (s.rece[p].length < 9 && dobierz(s, p, 1)) s.zd.push(p ? 'Bot dobiera kartę' : `dobierasz ${karta(s.rece[0].at(-1))}`);
  s.start = 1 - s.start; s.zd2 = null; s.migOst = false; noweWydarzenie(s);
}
function rozpatrz(s) {
  const z = s.zd2; let ok = z.moje.length >= z.T;
  if (!ok && z.fig && s.J.w && z.moje.length >= z.T - 2) { s.J.w = 0; ok = true; s.zd.push(`Włóczykij: słuchaczowi zabrakło ${kart(z.T - z.moje.length)}, i tak zostaje`); }
  if (ok) { s.zd.push(`<b>Udane</b>: ${z.moje.length} z ${z.T}`); z.konce = z.moje.length > 1 ? [z.moje[0], z.moje.at(-1)] : [z.moje[0]]; s.odrz.push(z.c, ...z.moje.filter(k => !z.konce.includes(k))); s.faza = 'konce'; s.tura = s.start; return; }
  s.odrz.push(...z.moje); s.poza.push(z.c); s.zd.push(`<b>Nieudane</b>: ${z.moje.length} z ${z.T}; karta wydarzenia odpada z gry`);
  if (z.fig) { s.spia.push(z.fig); s.zd.push(`${SL[R(z.fig)]} zasypia (${s.spia.length} z ${s.sm})`); z.fig = null; if (s.spia.length >= s.sm) { s.koniec = true; s.wygrana = false; s.zd2 = null; s.zd.push(`<b>Rozdział ${s.roz} przegrany</b>: zasnęło ${s.spia.length} słuchaczy`); return; } }
  zakoncz(s);
}
function ruchy(s) {
  if (s.koniec) return []; const z = s.zd2, p = s.tura, h = s.rece[p], L = [];
  if (s.faza === 'konce') { for (const k of z.konce) L.push({ k, gdzie: 'n' }, { k, gdzie: 's' }); return L; }
  for (const k of h) { if (blisko(s, k)) L.push({ k }); else { if (z.tat && Math.abs(R(k) - R(ost(s))) === 2) L.push({ k, tat: 1 }); if (z.mum) L.push({ k, mum: 1 }); } }
  if (z.miOk && p === s.start && z.lan.length === 1 && !z.pas) for (const k of h) L.push({ k, mi: 1 });
  if (s.J.r && z.fig && !z.miN) for (const k of s.odrz) if (blisko(s, k)) L.push({ ryj: k });
  if (ma(s, 12) && z.fig && z.lan.length === 1 && !z.pas && !z.miN && !s.migOst && s.wyd.some(k => !FIG(k))) L.push('migotka');
  L.push('pas'); return L;
}
function graj(s, x) {
  s.zd = []; s.ruch++; const z = s.zd2, p = s.tura, h = s.rece[p];
  if (s.faza === 'konce') { usun(z.konce, x.k); (x.gdzie === 'n' ? s.notes : s.strony).push(x.k); if (!z.konce.length) zakoncz(s); return; }
  if (x.mi) { usun(h, x.k); s.odrz.push(x.k); z.miN++; return; }
  if (z.miN && z.miOk) { z.miOk = false; const n = dobierz(s, p, z.miN); s.zd.push(`Mała Mi: ${p ? `Bot odrzucił i dobrał ${kart(n)}` : `dobierasz ${karty(h.slice(-n))}`}`); }
  z.miOk = false;
  if (x === 'migotka') { s.migOst = true; s.wyd.unshift(z.fig, z.c); s.zd.push(`Panna Migotka: wydarzenie ${karta(z.c)} ze słuchaczem ${karta(z.fig)} pod spód talii wydarzeń`); s.zd2 = null; return noweWydarzenie(s); }
  if (x.ryj !== undefined) { s.J.r = 0; usun(s.odrz, x.ryj); h.push(x.ryj); s.zd.push(`Ryjek: ${karta(x.ryj)} z odrzuconych na rękę ${p ? 'Bota' : 'twoją'}`); return; }
  if (x === 'pas') { z.pas++; if (z.pas >= 2) return rozpatrz(s); s.tura = 1 - p; return; }
  if (x.tat) z.tat = false; if (x.mum) z.mum = false;
  usun(h, x.k); z.lan.push(x.k); z.moje.push(x.k); z.pas = 0; const n = ile(s, R(x.k)); if (n) { const d = dobierz(s, p, n); if (d) s.zd.push(`notes (${R(x.k)}): ${p ? `Bot dobiera ${d === 1 ? 'kartę' : kart(d)}` : `dobierasz ${karty(h.slice(-d))}`}`); }
  s.tura = 1 - p;
}

// --- bot: gracz „smart” z sim/pamietnik.js: Mała Mi wymienia karty daleko od wydarzenia (gdy co najmniej dwie), Migotka odkłada wydarzenie z celem 3 i więcej,
// dokłada kartę, która daje dobieranie i zostawia najwięcej dalszych ruchów w ręce, Tatuś i Muminek tylko gdy nic nie pasuje, Ryjek gdy brak ruchu; pasuje, gdy cel osiągnięty;
// końce na strony, dopóki ich mniej niż trzeba, potem do notesu ---
export function rada(s) {
  if (s.koniec) return null; const L = ruchy(s), z = s.zd2, h = s.rece[s.tura];
  if (s.faza === 'konce') return { k: z.konce[0], gdzie: s.strony.length < s.bal ? 's' : 'n' };
  if (L.some(x => x.mi)) { const zle = h.filter(k => Math.abs(R(k) - R(z.c)) > 3); if (zle.length >= 2 || (z.miN && zle.length)) return { k: zle[0], mi: 1 }; }
  if (L.includes('migotka') && z.T >= 3) return 'migotka';
  if (z.moje.length >= z.T) return 'pas';
  let opc = L.filter(x => x.k !== undefined && !x.mi && !x.tat && !x.mum);
  if (!opc.length) opc = L.filter(x => x.tat); if (!opc.length && h.length) opc = L.filter(x => x.mum);
  if (!opc.length) { const r = L.find(x => x.ryj !== undefined); return r || 'pas'; }
  let b = opc[0], bv = -1e9; for (const x of opc) { const reszta = h.filter(y => y !== x.k), v = ile(s, R(x.k)) * 3 + reszta.filter(y => Math.abs(R(y) - R(x.k)) <= 1 || S(y) === S(x.k)).length - R(x.k) * 1e-3 - S(x.k) * 1e-4; if (v > bv) { bv = v; b = x; } }
  return b;
}

// --- napisy ---
function opis(s, x) {
  if (s.faza === 'konce') return `${karta(x.k)} ${x.gdzie === 'n' ? 'do notesu' : 'na strony'}`;
  if (x === 'pas') return 'pasuje'; if (x === 'migotka') return 'prosi Pannę Migotkę o piękniejszą historię'; if (x.ryj !== undefined) return 'pyta z Ryjkiem o tatę';
  if (x.mi) return s.tura ? 'odrzuca kartę (Mała Mi)' : `odrzuca ${karta(x.k)} (Mała Mi)`;
  return `dokłada ${karta(x.k)}${x.tat ? ' (Tatuś: o 2)' : x.mum ? ' (Muminek: bez warunku)' : ''}`;
}
const etykieta = (s, x) => s.faza === 'konce' ? `${karta(x.k)} ${x.gdzie === 'n' ? 'do notesu' : 'na strony'}` : x === 'pas' ? 'Pas' : x === 'migotka' ? 'Panna Migotka: następne wydarzenie' : x.ryj !== undefined ? `Ryjek: ${karta(x.ryj)} z odrzuconych` : x.mi ? `Mała Mi: odrzuć ${karta(x.k)}` : `Dołóż ${karta(x.k)}${x.tat ? ' (Tatuś)' : x.mum ? ' (Muminek)' : ''}`;

const G = {
  id: 'pamietnik', nazwa: 'Pamiętniki Tatusia', krotko: 'Koop we dwoje: opowieść z kart na zmianę (±1 albo ten sam kolor), notes daje dobieranie, strony dają wygraną; kampania czterech rozdziałów (w stronę Peasant’s Revolt)', plik: 'spec-coop-klimat/coop-klimat-muminki-pamietnik.txt', talia: 'rosliny',
  wersja: 'Grasz z botem, ręce zakryte. O końcach udanej opowieści (notes czy strony) i o Pannie Migotce decyduje ten, kto zaczął wydarzenie. Mała Mi: odrzucasz karty przed pierwszym dołożeniem, dobierasz tyle samo przy pierwszym ruchu. Włóczykij działa sam, gdy słuchaczowi zabraknie najwyżej dwóch kart. Przegrany rozdział powtarzacie raz.',
  opcje: [{ id: 'start', nazwa: 'Rozdział', lista: ROZ.map((r, i) => [String(i + 1), i ? `od rozdziału ${i + 1}. ${r.nazwa}` : 'od rozdziału 1 (cała kampania)']) }, { id: 'zakres', nazwa: 'Ile', lista: [['kampania', 'do czwartego'], ['jeden', 'tylko ten rozdział']] }],
  mecz: o => ({ n: 2, roz: +o.start, od: +o.start, jeden: o.zakres === 'jeden', proba: 0, rozdz: [] }),
  nazwy: () => KTO,
  rozdaj(m, l) {
    const E = ROZ[m.roz - 1], J = {}, t = tasuj(LICZBY.slice(), l); for (const c of E.J || '') J[c] = 1;
    const s = { n: 2, roz: m.roz, proba: m.proba, fb: E.fb || 2, bal: E.bal || 14, sm: E.sm || 3, J, notes: t.splice(0, 6).sort((a, b) => R(a) - R(b)), talia: t.splice(0, 10), odrz: [], strony: [], sluch: [], spia: [], poza: [],
      wyd: tasuj([...t, ...SLUCH], l), rece: [[], []], start: 0, tura: 0, faza: 'opowiesc', zd2: null, migOst: false, ziarno: Math.floor(l() * 2 ** 31), pauza: 0, koniec: false, wygrana: null, zd: [], ruch: 0 };
    s.rece = [s.talia.splice(-4), s.talia.splice(-4)]; noweWydarzenie(s); s.zd = []; return s;
  },
  ruchy, graj, zdarzenia: s => s.zd.slice(), opis, etykieta, jawny: () => true,
  tokeny: (s, x) => x === 'pas' || x === 'migotka' || x.ryj !== undefined ? null : s.faza === 'konce' ? ['k' + x.k, x.gdzie === 'n' ? 'notes' : 'strony'] : x.mi ? ['k' + x.k, 'odrzuc'] : x.tat ? ['k' + x.k, 'tatus'] : x.mum ? ['k' + x.k, 'muminek'] : ['k' + x.k],
  wynik(s) { const ok = !!s.wygrana; return { punkty: [ok ? 1 : 0, ok ? 1 : 0], ok, opis: `<strong>Rozdział ${s.roz}. ${ROZ[s.roz - 1].nazwa}: ${ok ? 'wygrany' : 'przegrany'}</strong><br>strony ${s.strony.length} z ${s.bal}, zasnęło ${s.spia.length}${!ok && !s.proba ? '<br>Ten rozdział możecie powtórzyć raz.' : ''}` }; },
  zamknij(m, s, w) { if (w.ok || m.proba || m.jeden) { m.rozdz.push([m.roz, w.ok]); m.roz = m.jeden ? 5 : m.roz + 1; m.proba = 0; } else m.proba = 1; m.punkty = [0, 1].map(() => m.rozdz.filter(x => x[1]).length); },
  koniecMeczu(m) { if (m.roz <= 4) return null; const n = m.rozdz.filter(x => x[1]).length, ost = m.rozdz.at(-1)[1];
    if (m.jeden) return { wygrana: ost, tekst: ost ? 'Rozdział wygrany' : 'Rozdział przegrany' };
    return { wygrana: ost, tekst: `Wygranych rozdziałów: ${n} z ${m.rozdz.length}${m.od === 1 && TYTULY[n] ? ` (${TYTULY[n]})` : ''}. ${ost ? 'Tatuś zamknął pamiętnik i powiedział, że to był dopiero początek.' : 'Tatuś zasnął nad pamiętnikiem. Jutro przeczyta resztę.'}` }; },
  punktyNazwa: (m, i) => i ? '' : `wygrane rozdziały <b>${m.rozdz.filter(x => x[1]).length}</b>`,
  zapisHTML: m => `<p>Rozdziały: ${m.rozdz.map(([r, ok]) => `${r}${ok ? '✓' : '✗'}`).join(' ') || 'jeszcze żaden'}${m.roz <= 4 ? `; teraz ${m.roz}${m.proba ? ' (powtórka)' : ''}` : ''}</p>`,
  tytul: m => m.roz <= 4 ? `Rozdział ${m.roz}. ${ROZ[m.roz - 1].nazwa}${m.proba ? ' (powtórka)' : ''}` : 'Koniec pamiętnika', bezPunktow: false, jednostka: 'rozdział', testM: 8,
  losuj(s, kto, l) { const d = kopia(s), o = 1 - kto, pula = tasuj([...d.talia, ...d.rece[o]], l); d.rece[o] = pula.splice(0, d.rece[o].length); d.talia = pula;
    const fz = d.wyd.filter(FIG), lz = tasuj(d.wyd.filter(k => !FIG(k)), l); d.wyd = tasuj([...fz, ...lz], l); d.ziarno = Math.floor(l() * 2 ** 31); return d; },
  ocena: s => { const v = s.wygrana ? 100 : s.koniec ? s.strony.length - 30 : s.strony.length - s.spia.length * 5; return [v, v]; },
  rada: s => rada(s), szybki: (s, L) => rada(s) ?? L[0],
  sam: s => !s.koniec && ruchy(s).length === 1,
  etap: s => s.faza === 'konce' ? 'końce' : s.zd2 && s.zd2.fig ? 'słuchacz' : 'wydarzenie',
  widok(s, ja, U) {
    const sl = k => U.zk({ 14: 'mi', 13: 'mu', 12: 'mg', 11: 'ta' }[R(k)]), z = s.zd2, L = U.gram ? ruchy(s) : [], tk = new Set(L.flatMap(x => G.tokeny(s, x) || [])), kk = k => tk.has('k' + k) ? U.kz(k) : `<span class="karta pole">${karta(k)}</span>`;
    const przyc = ['notes', 'strony', 'odrzuc', 'tatus', 'muminek'].filter(t => tk.has(t)).map(t => U.cel(t, { notes: 'Do notesu', strony: 'Na strony', odrzuc: 'Mała Mi: odrzuć', tatus: 'Tatuś: o 2', muminek: 'Muminek: bez warunku' }[t], 'kosz')).join('');
    const pyt = s.koniec ? '' : s.tura !== ja ? 'Kolej: Bot.' : s.faza === 'konce' ? 'Udane: każdą z kart końca połóż do notesu albo na strony (karta, potem miejsce).' : `Dołóż kartę różną od ostatniej najwyżej o 1 albo w tym samym kolorze, albo pasuj. Dołożone ${z.moje.length} z ${z.T}.`;
    return { info: [`rozdział <b>${s.roz}</b>`, `${U.zk('str')} strony <b>${s.strony.length}</b> z ${s.bal}`, `${U.zk('wyd')} wydarzenia ${s.wyd.filter(k => !FIG(k)).length}`, `talia opowieści ${s.talia.length}`, `${U.zk('spi')} śpią ${s.spia.length} z ${s.sm}`, ...Object.keys(s.J).map(c => `${U.zk(c === 'r' ? 'ry' : 'wl')} ${c === 'r' ? 'Ryjek' : 'Włóczykij'} ${s.J[c] ? '✓' : '·'}`)],
      gracze: { [1 - ja]: { nazwa: 'Bot', info: `ręka ${s.rece[1 - ja].length}`, karty: s.koniec ? karty(s.rece[1 - ja]) : '' } },
      srodek: `${s.ruch === 0 ? `<div class="opis"><i>${ROZ[s.roz - 1].tekst}</i></div>` : ''}<div class="opis">${U.zk('not')} notes: ${karty(s.notes)}${s.sluch.length ? ` · słuchają: ${s.sluch.map(k => `${sl(k)} ${SL[R(k)]}`).join(', ')}` : ''}</div>`
        + (z ? `<div class="opis">${z.fig ? `słuchacz ${karta(z.fig)} (${sl(z.fig)} ${SL[R(z.fig)]}) · ` : ''}${U.zk('wyd')} wydarzenie: trzeba <b>${z.T}</b>, dołożone <b>${z.moje.length}</b>${z.tat || z.mum ? ` · w tym wydarzeniu jeszcze pomoże: ${[z.tat ? `${U.zk('ta')} Tatuś` : '', z.mum ? `${U.zk('mu')} Muminek` : ''].filter(Boolean).join(', ')}` : ''}</div><div class="karty">${z.lan.map(k => s.faza === 'konce' && z.konce.includes(k) ? kk(k) : `<span class="karta pole">${karta(k)}</span>`).join('')}</div>` : ''),
      reka: `<div class="karty">${s.rece[ja].slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)).map(kk).join('')}${przyc}</div>`, pytanie: pyt };
  },
  wyjasnij: s => ['Notes: 6 odkrytych kart. Talia opowieści: ręce po 4. Talia wydarzeń: liczby i słuchacze (W♣ D♣ K♣ A♣). Liczba wydarzenia mówi, ile kart dołożyć: 2-3 jedną, 4-6 dwie, 7-9 trzy, 10 cztery. Słuchacz przerywa: następna liczba, cel +2 (rozdział 1: +1, rozdział 3: +3).',
    'Opowieść zaczyna karta wydarzenia; na zmianę każde dokłada jedną kartę (różną od ostatniej najwyżej o 1 albo w tym samym kolorze) albo pasuje; oboje po kolei spasowali: koniec. Zagrana ranga r: dobierz tyle, ile kart rangi r w notesie (najwyżej dwie).',
    'Udana: pierwsza i ostatnia z waszych kart do notesu albo na strony, słuchacz zostaje i pomaga. Nieudana: słuchacz zasypia. Potem każde dobiera jedną (do dziewięciu).',
    'Słuchacze, raz na wydarzenie: Mała Mi: zaczynający wymienia karty z ręki. Muminek: jedna karta bez warunku. Panna Migotka: wydarzenie ze słuchaczem pod spód (nie dwa razy z rzędu). Tatuś: jedna karta różna o 2.',
    'Przyjaciele, raz w rozdziale: Ryjek: przy słuchaczu pasująca karta z odrzuconych na rękę. Włóczykij: słuchacz, któremu zabrakło najwyżej dwóch kart, zostaje. Koniec talii wydarzeń: na stronach co najmniej 14 (rozdział 1: 12). Trzech śpiących (rozdział 4: dwóch): przegrana.'],
  karty: s => [...s.notes, ...s.talia, ...s.odrz, ...s.poza, ...s.strony, ...s.sluch, ...s.spia, ...s.wyd, ...s.rece.flat(), ...(s.zd2 ? [...(s.faza === 'konce' ? s.zd2.konce : [s.zd2.c, ...s.zd2.moje]), ...(s.zd2.fig ? [s.zd2.fig] : [])] : [])],
  zbior: [...LICZBY, ...SLUCH],
};
export default G;
