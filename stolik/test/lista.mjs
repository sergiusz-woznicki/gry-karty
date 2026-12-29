// Lista gier do testów: bez SPEC gry główne (gry/spis.js), z SPEC=mumin|allin gry kolekcji (spec/<kol>/spis.js). Każda: { id, sciezka (import z test/), adres (pod dist/), plik (źródło), pref (test szczegółowy) }
import { readdirSync } from 'node:fs';
/** Menu gry: ustawia opcje jak gracz (lista albo pole do zaznaczenia; w grach ze scenariuszami przechodzi do Własnych opcji) */
export async function ustawOpcje(pg, o) { if (await pg.$('#opcje [data-a=wlasne]')) await pg.click('#opcje [data-a=wlasne]'); for (const [k, v] of Object.entries(o)) { const e = `[data-op=${k}]`; if (await pg.getAttribute(e, 'type') === 'checkbox') await pg.setChecked(e, !['nie', 'pelna'].includes(String(v))); else await pg.selectOption(e, String(v)); } }
export const SPEC = process.env.SPEC || '';
export const LISTA = SPEC ? (await import(`../spec/${SPEC}/spis.js`)).SPIS.flatMap(x => x.gry).map(id => ({ id, sciezka: `../spec/${SPEC}/${id}.js`, adres: `${SPEC}/${id}/`, plik: `spec/${SPEC}/${id}.js`, pref: 'spec-' }))
  : (await import('../gry/spis.js')).SPIS.flatMap(x => x.gry).filter(g => !g.gotowa).map(id => ({ id, sciezka: `../gry/${id}.js`, adres: `${id}/`, plik: `gry/${id}.js`, pref: 'gra-' }));
export const szczegolowe = pref => new Set(readdirSync('test').filter(x => x.startsWith(pref)).map(x => x.slice(pref.length, -4)));
if (SPEC) { // id gier kolekcji nie kolidują z grami głównymi
  const glowne = new Set(readdirSync('gry').filter(x => x.endsWith('.js')).map(x => x.slice(0, -3))); for (const g of LISTA) if (glowne.has(g.id)) throw new Error(`id ${g.id} jest też grą główną`); }
