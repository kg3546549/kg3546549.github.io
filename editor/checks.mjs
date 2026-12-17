import { createDecipheriv, generateKeyPairSync } from 'node:crypto';
import { records } from './records.mjs';
import { authenticated, digest } from '../site/share-protocol.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { contentStore, editorApi, publish } from './server.mjs';
import { validate } from './rules.mjs';
import initial from '../src/data/content.json' with { type: 'json' };

const path = 'src/data/content.json';
function fixture(t) {
  const folder = mkdtempSync(join(tmpdir(), 'portfolio-check-'));
  t.after(() => {
    assert.equal(dirname(folder), tmpdir());
    rmSync(folder, { recursive: true, force: true });
  });
  mkdirSync(join(folder, 'src/data'), { recursive: true });
  writeFileSync(join(folder, path), JSON.stringify(initial));
  return { folder, store: contentStore(folder) };
}

test('save, recover the previous version and reject stale editors', t => {
  const { store } = fixture(t);
  const { content, revision } = store.current();
  content.profile.title = 'Engineer';
  content.activities.push({ ...content.activities[0], title: '다른 활동' });
  const saved = store.save(content, revision);
  assert.deepEqual(saved.content, content);
  assert.notEqual(saved.revision, revision);
  assert.deepEqual(store.previous(), initial);
  assert.throws(() => store.save(initial, revision), /다른 창/);
  assert.deepEqual(store.save(store.previous(), saved.revision).content, initial);
});

test('prevent extra fields, unsafe links and local contact information in public data', () => {
  assert.deepEqual(validate(initial, initial), []);
  for (const change of [
    d => { d.awards[0].link = 'javascript:void(0)'; },
    d => { d.profile.phone = 'private'; },
    d => { d.projects.readers.products.pop(); },
    d => { d.intro.introduction = '010-' + '0000-0000'; },
    d => { d.profile.github = 'https://example.com'; },
    d => { d.languages[0].language = ''; },
  ]) {
    const draft = structuredClone(initial);
    change(draft);
    assert.ok(validate(draft, initial).length);
  }
});

test('local requests require same origin, a session token and an explicit action', async t => {
  const { store } = fixture(t);
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + '/__editor/';
  let published = false;
  server.on('request', editorApi(store, origin, () => { published = true; return {}; }));
  const info = await (await fetch(url + 'content')).json();
  const headers = { origin, 'Content-Type': 'application/json', 'X-Editor': info.token };
  const body = JSON.stringify({ revision: info.revision, content: info.content });
  for (const extra of [{ origin: 'https://example.org' }, { 'X-Editor': '' }]) {
    const response = await fetch(url + 'publish', { method: 'POST', headers: { ...headers, ...extra }, body });
    assert.equal(response.status, 403);
  }
  assert.equal((await fetch(url + 'save', { method: 'POST', headers, body })).status, 200);
  assert.equal(published, false);
  assert.equal((await fetch(url + 'publish', { method: 'POST', headers, body })).status, 409);
  assert.equal(published, false);
});

test('commit only the content file and retry a failed push without another commit', async t => {
  const { folder, store } = fixture(t);
  const remote = join(folder, 'test.git');
  const run = (...args) => execFileSync('git', args, { cwd: folder, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim();
  run('init', '-b', 'master');
  run('init', '--bare', '-b', 'master', remote);
  run('remote', 'add', 'origin', remote);
  run('add', path);
  run('-c', 'user.name=Test', '-c', 'user.email=local@example.org', 'commit', '-m', 'Initial');
  run('push', 'origin', 'master');
  const base = run('rev-parse', 'HEAD');
  const { content, revision } = store.current();
  content.intro.introduction = '새 자기소개';
  const saved = store.save(content, revision);
  let offline = true;
  const git = async (...args) => {
    if (args[0] === 'remote') return 'https://github.com/kg3546549/kg3546549.github.io.git';
    if (args[0] === 'push' && offline) throw Error('offline');
    return run(...args);
  };
  const valid = () => store.current().revision === saved.revision;
  await assert.rejects(publish(valid, git), /offline/);
  const committed = run('rev-parse', 'HEAD');
  assert.notEqual(base, committed);
  offline = false;
  assert.equal((await publish(valid, git)).head, committed);
  assert.equal(run('--git-dir=' + remote, 'rev-parse', 'master'), committed);
  assert.equal(run('diff', '--name-only', base, committed), path);
  assert.deepEqual(JSON.parse(readFileSync(join(folder, path), 'utf8')), content);
  assert.equal((await publish(valid, git)).unchanged, true);
  writeFileSync(join(folder,'unrelated.txt'), 'do not publish');
  run('add','unrelated.txt');
  await assert.rejects(publish(valid, git), /다른 변경/);
});

test('add, reorder and remove projects without fixing the catalog length', t => {
  const {store} = fixture(t);
  const state = store.current();
  const item = {key:'new-0011223344556677',group:'업무',drawing:'controller',thumbnail:'',detail:'',
    body:{title:'Test',summary:'Summary',description:'Description',duration:'2026',highlights:['item'],link:''}};
  state.content.catalog = [item,...state.content.catalog.slice(1).reverse()];
  const saved = store.save(state.content,state.revision);
  assert.deepEqual(saved.content.catalog[0],item);
  assert.deepEqual(validate({...saved.content,catalog:[]},initial),[]);
  assert.ok(validate({...saved.content,catalog:[item,item]},initial).length);
  assert.ok(validate({...saved.content,catalog:[{...item,thumbnail:'data:text/html;base64,AAAA'}]},initial).length);
  assert.ok(validate({...saved.content,catalog:[{...item,drawing:'__proto__'}]},initial).length);
});

test('links use a separate key and only encrypt rendered data, including a multi-part PDF', async t => {
  const {folder} = fixture(t);
  const {privateKey,publicKey} = generateKeyPairSync('ed25519');
  const key = join(folder,'signing.pem');
  writeFileSync(key,privateKey.export({type:'pkcs8',format:'pem'}));
  const chunks = new Map();
  const manage = records(folder,async (url,{method,headers,body})=>{
    const part = new URL(url).searchParams.get('part');
    const hash = headers.Authorization.slice(7);
    assert.ok(authenticated(publicKey,method,hash,part,headers['X-Issued'],body || Buffer.alloc(0),headers['X-Proof']));
    assert.ok(!authenticated(publicKey,method,hash,part,'0',Buffer.alloc(0),headers['X-Proof']));
    if (method === 'PUT') chunks.set(Number(part),body); else chunks.clear();
    return {status:204};
  }, key);
  const bytes = Buffer.concat([Buffer.from('%PDF-'), Buffer.alloc(3100000)]);
  const tree = ['p',{},['selected']];
  const [item] = await manage({action:'create',company:'private company',role:'private role',titles:['local title'],tree,pdf:bytes.toString('base64')});
  assert.equal(item.link,'');
  const id = item.id;
  const [shared] = await manage({action:'share',id});
  assert.equal(shared.link.includes(id),false);
  const secret = Buffer.from(new URL(shared.link).hash.slice(1),'base64url');
  assert.equal(secret.length,32);
  const pack = Buffer.concat([chunks.get(0),chunks.get(1)]);
  assert.equal(pack[0],2);
  const decrypt = createDecipheriv('aes-256-gcm',secret,pack.subarray(1,13));
  decrypt.setAuthTag(pack.subarray(-16));
  const clear = Buffer.concat([decrypt.update(pack.subarray(13,-16)),decrypt.final()]);
  const end = clear.readUInt32BE()+4;
  assert.deepEqual(JSON.parse(clear.subarray(4,end)),tree);
  assert.equal(digest(clear.subarray(end)),digest(bytes));
  assert.ok(!clear.includes(id) && !clear.includes('private company') && !clear.includes('private role'));
  await assert.rejects(manage({action:'remove',id}));
  await manage({action:'revoke',id});
  assert.equal(chunks.size,0);
  assert.equal((await manage({action:'download',id})).pdf,bytes.toString('base64'));
  assert.deepEqual(await manage({action:'remove',id}),[]);
});
