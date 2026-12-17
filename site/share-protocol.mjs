import { createHash, verify } from 'node:crypto';
export const chunkSize = 3000000;
export const maxParts = 12;
export const digest = data => createHash('sha256').update(data).digest('hex');
export const message = (method, key, part, time, data) =>
  Buffer.from(['submission-v1', method, key, part, time, digest(data)].join('\n'));
export function authenticated(pem, method, key, part, time, data, signature) {
  return /^\d{13}$/.test(time) && Math.abs(Date.now() - Number(time)) < 300000 &&
    typeof signature === 'string' && verify(null, message(method,key,part,time,data), pem, Buffer.from(signature,'base64url'));
}
