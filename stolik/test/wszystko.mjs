// npm test: gry główne, potem każda kolekcja spec (SPEC=mumin|allin node test/gry.mjs). Bez zmiennych powłoki, żeby działało na Windows.
import { spawnSync } from 'node:child_process';
for (const spec of ['', 'mumin', 'allin']) { const r = spawnSync(process.execPath, ['test/gry.mjs'], { stdio: 'inherit', env: { ...process.env, ...(spec ? { SPEC: spec } : {}) } }); if (r.status) process.exit(r.status); }
