/* 세종월드교회 관리자 화면에서 올린 음성 설교를 R2에 저장합니다.
 *   GET    /             준비됐는지 확인
 *   PUT    /2026-12-24.m4a   음성 올리기 → { url }
 *   DELETE /sejongworld/<이름>  올린 음성 지우기
 * PUT과 DELETE는 홈페이지 관리자 계정(Firebase)으로 로그인한 요청만 받습니다.
 * 큐티노트가 쓰는 파일은 건드리지 못하게 sejongworld/ 아래만 다룹니다. */
const PROJECT = 'sejongworld-church';
const ADMIN = 'admin@sejongworld-church.firebaseapp.com';
const ORIGINS = ['https://tarrypotter.github.io'];
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const TYPES = { m4a: 'audio/mp4', mp4: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', wav: 'audio/wav' };
const MAX = 95 * 1024 * 1024;
const KEY = /^sejongworld\/\d{4}-\d{2}-\d{2}-[a-z0-9]{8}\.(m4a|mp4|mp3|aac|wav)$/;

let keys = null, keysUntil = 0;
async function keyFor(kid) {
  if (!keys || Date.now() > keysUntil || !keys.some(k => k.kid === kid)) {
    const r = await fetch(JWKS);
    if (!r.ok) throw new Error('keys');
    keys = (await r.json()).keys;
    keysUntil = Date.now() + 36e5;
  }
  const jwk = keys.find(k => k.kid === kid);
  return jwk && crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
}
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(bytes(s)));

async function isAdmin(req) {
  const m = /^Bearer ([\w-]+)\.([\w-]+)\.([\w-]+)$/.exec(req.headers.get('Authorization') || '');
  if (!m) return false;
  try {
    const head = json(m[1]), t = json(m[2]), now = Date.now() / 1000;
    if (head.alg !== 'RS256' || typeof head.kid !== 'string') return false;
    if (t.aud !== PROJECT || t.iss !== 'https://securetoken.google.com/' + PROJECT || !t.sub) return false;
    if (!(t.exp > now) || !(t.iat <= now + 60)) return false;
    if (t.email !== ADMIN || t.firebase?.sign_in_provider !== 'password') return false;
    const key = await keyFor(head.kid);
    return !!key && await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(m[3]), new TextEncoder().encode(m[1] + '.' + m[2]));
  } catch { return false; }
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Vary': 'Origin', ...(ORIGINS.includes(origin) && {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' }) };
    const out = (status, body) => new Response(body ? JSON.stringify(body) : null, { status, headers: { ...cors, ...(body && { 'Content-Type': 'application/json' }), 'Cache-Control': 'no-store' } });
    const path = decodeURIComponent(new URL(req.url).pathname.slice(1));
    if (req.method === 'OPTIONS') return out(204);
    if (req.method === 'GET') return path ? out(404, { error: 'not-found' }) : out(200, { ok: true, max: MAX });
    if (req.method !== 'PUT' && req.method !== 'DELETE') return out(405, { error: 'method' });
    if (!await isAdmin(req)) return out(401, { error: 'not-admin' });

    if (req.method === 'DELETE') {
      if (!KEY.test(path)) return out(400, { error: 'bad-name' });
      await env.BUCKET.delete(path);
      return out(200, { ok: true });
    }
    const m = /^(\d{4}-\d{2}-\d{2})\.(m4a|mp4|mp3|aac|wav)$/.exec(path), size = +req.headers.get('Content-Length');
    if (!m) return out(400, { error: 'bad-name' });
    if (!(size > 0) || !req.body) return out(411, { error: 'empty' });
    if (size > MAX) return out(413, { error: 'too-big' });
    const id = [...crypto.getRandomValues(new Uint8Array(8))].map(b => (b % 36).toString(36)).join('');
    const key = `sejongworld/${m[1]}-${id}.${m[2]}`;
    await env.BUCKET.put(key, req.body, { httpMetadata: { contentType: TYPES[m[2]], cacheControl: 'public, max-age=31536000, immutable' } });
    return out(200, { url: `${env.PUBLIC_URL}/${key}` });
  }
};
