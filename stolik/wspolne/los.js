// Los z ziarna: to samo ziarno daje to samo rozdanie.
export function los(ziarno) {
  let a = ziarno >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function tasuj(t, rnd) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
export const noweZiarno = () => Math.floor(Math.random() * 2 ** 31);
