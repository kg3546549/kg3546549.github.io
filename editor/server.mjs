import { createHash, randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { records, CopyError } from './records.mjs';
import { validate } from './rules.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const file = 'src/data/content.json';
const run = promisify(execFile);
const hash = text => createHash('sha256').update(text).digest('hex');
const repo = 'https://github.com/kg3546549/kg3546549.github.io.git';
class EditorError extends Error {}
function requireState(condition, message) { if (!condition) throw new EditorError(message); }

export function contentStore(folder) {
  const path = resolve(folder, file);
  const backup = resolve(folder, '.verification/editor-previous.json');
  const read = () => readFileSync(path, 'utf8');
  const template = JSON.parse(read());
  function atomicWrite(target, text) {
    const temp = target + '.' + randomUUID() + '.tmp';
    writeFileSync(temp, text, { flag: 'wx' });
    renameSync(temp, target);
  }
  function current() {
    const text = read();
    return { content: JSON.parse(text), revision: hash(text), backup: existsSync(backup) };
  }
  function checked(content) {
    const issues = validate(content, template);
    if (issues.length) throw new EditorError(issues[0].message);
    return content;
  }
  return {
    current,
    validateSaved() { checked(current().content); },
    previous() {
      requireState(existsSync(backup), '이전 저장본이 없습니다.');
      return checked(JSON.parse(readFileSync(backup, 'utf8')));
    },
    save(content, revision) {
      const before = read();
      requireState(hash(before) === revision, '다른 창에서 파일을 변경했습니다. 새로고침 후 다시 확인해 주세요.');
      const next = JSON.stringify(checked(content), null, 2) + '\n';
      if (before !== next) {
        mkdirSync(resolve(folder, '.verification'), { recursive: true });
        atomicWrite(backup, before);
        atomicWrite(path, next);
      }
      return current();
    },
  };
}

// Publish only the reviewed JSON. Leave unrelated files, commits and credentials alone.
export async function publish(revision, git) {
  const msg = '다른 변경 사항이 있습니다. 먼저 Git에서 확인해 주세요.';
  requireState(await git('branch', '--show-current') === 'master', 'master 브랜치에서만 게시할 수 있습니다.');
  requireState(await git('remote', 'get-url', '--push', 'origin') === repo, '저장소 주소를 확인해 주세요.');
  const base = (await git('ls-remote', 'origin', 'refs/heads/master')).split(/\s/)[0];
  let head = await git('rev-parse', 'HEAD');
  if (head !== base) {
    // A previous push may have stopped at GitHub sign-in. Retry only our single content commit.
    requireState(await git('log', '-1', '--format=%P') === base &&
      await git('log', '-1', '--format=%s') === 'Update portfolio content from the local editor' &&
      await git('diff', '--name-only', base, head) === file, 'GitHub와 로컬 이력이 다릅니다. 먼저 master를 동기화해 주세요.');
  }
  requireState(await git('diff', '--name-only', 'HEAD', '--', '.', ':!'+file) === '', msg);
  requireState(await git('diff', '--cached', '--name-only') === '', msg);
  const changed = await git('diff', '--name-only', 'HEAD', '--', file);
  if (changed) {
    requireState(head === base && changed === file, msg);
    requireState(revision() === true, '게시 중 파일이 바뀌었습니다. 다시 확인해 주세요.');
    await git('-c', 'user.name=kg3546549', '-c', 'user.email=71020096+kg3546549@users.noreply.github.com',
      'commit', '--only', '-m', 'Update portfolio content from the local editor', '--', file);
    head = await git('rev-parse', 'HEAD');
  }
  if (head === base) return { unchanged: true, head };
  requireState(await git('diff', '--name-only', base, head) === file &&
    await git('log', '-1', '--format=%P') === base && revision() &&
    !await git('diff', '--name-only', head, '--', file), msg);
  await git('push', 'origin', head + ':refs/heads/master');
  return { head };
}

async function git(...args) {
  const directory = resolve(root).replaceAll('\\', '/');
  const result = await run('git', ['-c', 'safe.directory=' + directory, ...args], {
    cwd: root, windowsHide: true, timeout: 150000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  return result.stdout.trim();
}

export function editorApi(store, origin, publishContent, copies = records()) {
  const token = randomUUID();
  let busy = false;
  return async (req, res, next) => {
    if (!req.url.startsWith('/__editor/')) return next();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const send = (status, data) => { res.statusCode = status; res.end(JSON.stringify(data)); };
    if (req.headers.host !== new URL(origin).host || (req.headers.origin && req.headers.origin !== origin) ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) return send(403, {});
    if (req.method === 'GET' && req.url === '/__editor/content') {
      const state = store.current();
      const {catalog,media,...old} = state.content;
      return send(200,{...state, token, legacyRevision:hash(JSON.stringify(old,null,2)+'\n')});
    }
    if (req.method !== 'POST' || req.headers.origin !== origin || req.headers['x-editor'] !== token ||
      req.headers['content-type'] !== 'application/json') return send(403, {});
    if (busy) return send(409, { error: '다른 작업이 진행 중입니다.' });
    busy = true;
    try {
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        requireState(length < (req.url === '/__editor/copies' ? 49000000 : 12800000), '파일 크기를 확인해 주세요.');
        chunks.push(chunk);
      }
      const body = JSON.parse(Buffer.concat(chunks).toString());
      if (req.url === '/__editor/copies') return send(200, await copies(body));
      const { content, revision } = body;
      if (req.url === '/__editor/save') return send(200, store.save(content, revision));
      if (req.url === '/__editor/previous') return send(200, { content: store.previous() });
      if (req.url === '/__editor/publish') {
        requireState(store.current().revision === revision, '저장된 내용이 바뀌었습니다. 새로고침해 주세요.');
        store.validateSaved();
        return send(200, await publishContent(() => store.current().revision === revision));
      }
      send(404, {});
    } catch (e) {
      const message = req.url === '/__editor/copies' ? '제출본 작업을 완료하지 못했습니다. PC의 저장 폴더와 인터넷 연결을 확인하세요.' : req.url === '/__editor/publish'
        ? 'GitHub 게시를 마치지 못했습니다. 로컬 파일은 유지됩니다. Git 로그인과 저장소 상태를 확인한 뒤 다시 시도하세요.'
        : '저장할 수 없습니다. 파일 상태와 입력값을 확인해 주세요.';
      send(409, { error: e instanceof EditorError || e instanceof CopyError ? e.message : message });
    } finally { busy = false; }
  };
}

if (import.meta.main) {
  const port = 35480;
  const origin = 'http://127.0.0.1:' + port;
  const api = editorApi(contentStore(root), origin, check => publish(check, git));
  const server = await createServer({
    root, mode: 'editor', appType: 'mpa', configFile: false, envFile: false,
    server: { host: '127.0.0.1', port, strictPort: true, cors: false, hmr: false, watch: null,
      open: process.argv.includes('--no-open') ? false : '/editor/',
      headers: { 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'no-referrer' } },
    plugins: [react(), { name: 'local-editor', configureServer(server) { server.middlewares.use(api); } }],
  });
  await server.listen();
  console.log('Portfolio editor: ' + origin + '/editor/');
}
