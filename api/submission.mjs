import { put, get, del } from '@vercel/blob';
import issuer from '../site/issuer.json' with { type: 'json' };
import { authenticated, chunkSize, maxParts, digest } from '../site/share-protocol.mjs';

// Only the hash of an independent link secret reaches this endpoint. No client names or record IDs.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('X-Content-Type-Options','nosniff');
  const end = status => { res.statusCode = status; res.end(); };
  const key = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.authorization || '')?.[1];
  const part = new URL(req.url,'https://local').searchParams.get('part') || '';
  if (!key || !/^(0|[1-9]\d?)$/.test(part) || Number(part) >= maxParts) return end(404);
  const path = n => 'shares/v1/' + digest(key) + '/' + n + '.bin';
  try {
    if (req.method === 'GET') {
      const result = await get(path(part), { access:'private', useCache:false });
      if (!result?.stream) return end(404);
      const data = Buffer.from(await new Response(result.stream).arrayBuffer());
      res.setHeader('Content-Type','application/octet-stream');
      res.end(data);
      return;
    }
    if (!['PUT','DELETE'].includes(req.method)) return end(405);
    const body = req.method === 'DELETE' ? Buffer.alloc(0) : req.body;
    if (!Buffer.isBuffer(body) || body.length > chunkSize) return end(400);
    if (!authenticated(issuer.pem, req.method, key, part, req.headers['x-issued'], body, req.headers['x-proof'])) return end(403);
    if (req.method === 'DELETE') {
      await del(Array.from({length:maxParts}, (_,i)=>path(i)));
    } else {
      await put(path(part), body, {access:'private', contentType:'application/octet-stream', addRandomSuffix:false, allowOverwrite:true});
    }
    end(204);
  } catch { end(503); }
}
