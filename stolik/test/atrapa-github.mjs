// Atrapa GitHuba dla testów kopii: pliki w pamięci, sumy jak w gicie, pilnuje sha przy zapisie. S.siec = false: brak internetu; S.token: jedyny dobry token.
import { createHash } from 'node:crypto';
export function atrapa() {
  const S = { repo: new Map(), prywatne: false, siec: true, token: 'tajny', puty: 0, zapytan: 0, wyslane: [] }, suma = t => { const b = Buffer.from(t); return createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex'); };
  S.json = k => JSON.parse(S.repo.get(k)); S.podlacz = ctx => ctx.route('https://api.github.com/**', async q => {
    if (!S.siec) return q.abort(); const r = q.request(), u = new URL(r.url()), m = r.method(), o = (s, b) => q.fulfill({ status: s, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization', 'access-control-allow-methods': '*' }, body: JSON.stringify(b) });
    if (m === 'OPTIONS') return o(200, {}); S.zapytan++; if (r.headers().authorization !== 'Bearer ' + S.token) return o(401, {}); if (u.pathname === '/repos/ja/hist') return o(200, { private: S.prywatne, full_name: 'ja/hist' });
    if (u.pathname.includes('/git/trees/')) return S.repo.size ? o(200, { tree: [...S.repo].map(([path, t]) => ({ path, sha: suma(t) })) }) : o(409, {});
    if (u.pathname.includes('/git/blobs/')) { const t = [...S.repo.values()].find(t => suma(t) === u.pathname.split('/').pop()); return t === undefined ? o(404, {}) : o(200, { content: Buffer.from(t).toString('base64').replace(/.{60}/g, '$&\n') }); }
    const k = decodeURIComponent(u.pathname.split('/contents/')[1] || ''), jest = S.repo.get(k), b = r.postDataJSON(); if (!k) return o(404, {});
    if (m === 'PUT') { if (jest === undefined ? b.sha : b.sha !== suma(jest)) return o(409, {}); S.puty++; S.wyslane.push([k, jest, Buffer.from(b.content, 'base64').toString()]); S.repo.set(k, Buffer.from(b.content, 'base64').toString()); return o(201, {}); }
    if (m === 'DELETE') { if (jest === undefined || b.sha !== suma(jest)) return o(409, {}); S.repo.delete(k); return o(200, {}); } return o(404, {}); });
  return S;
}
