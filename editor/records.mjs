import { randomUUID, createCipheriv, randomBytes, sign } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, renameSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { issuerFile, privateRoot } from './issuer.mjs';
import { chunkSize, maxParts, digest, message } from '../site/share-protocol.mjs';

const origin = 'https://kg-portfolio.fightinmidnight.com';
export class CopyError extends Error {}
function requireCopy(ok, text = '제출본 정보를 확인하세요.') { if (!ok) throw new CopyError(text); }
export function records(root = privateRoot, request = fetch, keyFile = issuerFile) {
  const dir = join(root,'submissions');
  const path = (id, ext = '.json') => {
    requireCopy(typeof id === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id));
    return join(dir, id + ext);
  };
  function save(row) {
    const dest = path(row.id);
    const temp = dest + '.' + randomUUID() + '.tmp';
    writeFileSync(temp, JSON.stringify(row), {flag:'wx', mode:0o600});
    renameSync(temp,dest);
  }
  const read = id => JSON.parse(readFileSync(path(id),'utf8'));
  function list() {
    return readdirSync(dir).filter(name=>name.endsWith('.json')).map(name=>read(name.slice(0,-5)))
      .sort((a,b)=>b.created.localeCompare(a.created))
      .map(({secret, ...item})=>({...item, link: item.live ? origin + '/p/#' + secret : ''}));
  }
  async function remote(method, secret, part, data = Buffer.alloc(0)) {
    const key = digest(Buffer.from(secret,'base64url'));
    const time = String(Date.now());
    const signature = sign(null, message(method,key,part,time,data), readFileSync(keyFile)).toString('base64url');
    const response = await request(origin + '/api/submission?part=' + part,{
      method, signal:AbortSignal.timeout(45000), redirect:'error',
      headers: { 'Content-Type':'application/octet-stream', Authorization:'Bearer ' + key, 'X-Issued':time, 'X-Proof':signature },
      body: method === 'PUT' ? data : undefined,
    });
    requireCopy(response.status === 204, '웹 링크 작업에 실패했습니다 (' + response.status + '). PC의 PDF는 유지됩니다.');
  }
  return async function operate({action,id,company,role,titles,pdf,tree}) {
    mkdirSync(dir, { recursive:true, mode:0o700 });
    if (action === 'list') return list();
    if (action === 'create') {
      requireCopy(typeof company === 'string' && company.trim() && company.length <= 100 &&
        typeof role === 'string' && role.length <= 100 && Array.isArray(titles) && titles.length <= 60 &&
        titles.every(v=>typeof v === 'string' && v.length <= 3000) && Array.isArray(tree) && typeof pdf === 'string');
      const bytes = Buffer.from(pdf,'base64');
      requireCopy(bytes.subarray(0,5).toString() === '%PDF-');
      const web = Buffer.from(JSON.stringify(tree));
      requireCopy(bytes.length+web.length+40 < chunkSize * maxParts,'제출본이 너무 큽니다. 이미지나 프로젝트 수를 줄여 주세요.');
      id = randomUUID();
      writeFileSync(path(id,'.pdf'),bytes,{mode:0o600,flag:'wx'});
      writeFileSync(path(id,'.web'),web,{mode:0o600,flag:'wx'});
      save({id, company:company.trim(), role:role.trim(), titles, created:new Date().toISOString(), live:false});
      return list();
    }
    const row = read(id);
    if (action === 'download') return {pdf:readFileSync(path(id,'.pdf')).toString('base64')};
    if (action === 'share') {
      requireCopy(!row.live);
      // Persist the secret before sending anything, so interrupted uploads can always be retried or revoked.
      row.secret ||= randomBytes(32).toString('base64url');
      row.pending = true; save(row);
      const web = readFileSync(path(id,'.web'));
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm',Buffer.from(row.secret,'base64url'),iv);
      const header = Buffer.alloc(4); header.writeUInt32BE(web.length);
      const data = Buffer.concat([iv,cipher.update(header),cipher.update(web),cipher.update(readFileSync(path(id,'.pdf'))),cipher.final(),cipher.getAuthTag()]);
      const parts = Math.ceil((data.length+1)/chunkSize);
      const pack = Buffer.concat([Buffer.from([parts]),data]);
      for (let i=parts-1;i>=0;i--) await remote('PUT',row.secret,i,pack.subarray(i*chunkSize,(i+1)*chunkSize));
      row.live = true; row.pending = false; save(row);
    } else if (action === 'revoke') {
      requireCopy(row.secret);
      await remote('DELETE',row.secret,0);
      row.live = false; row.pending = false; delete row.secret; save(row);
    } else if (action === 'remove') {
      requireCopy(!row.secret, '먼저 웹 링크를 회수하세요.');
      for (const ext of ['.pdf','.web','.json']) unlinkSync(path(id,ext));
    } else throw new CopyError('지원하지 않는 요청입니다.');
    return list();
  };
}
