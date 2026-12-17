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
