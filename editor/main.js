import '@fontsource-variable/noto-sans-kr';
import './style.css';
import { projectEditor } from './catalog.js';
import { submissions } from './submissions.js';
import { movable, validate } from './rules.mjs';

const $ = selector => document.querySelector(selector);
const clone = structuredClone;
const json = JSON.stringify;
const groups = [
  ['기본 정보', [['profile', '프로필 · 명함', 'intro'], ['intro', '자기소개'], ['career', '경력사항']]],
  ['포트폴리오', [['catalog','프로젝트 관리','projects'], ['research', '연구 논문']]],
  ['지원 관리', [['submissions','회사별 제출본','intro']]],
  ['이력', [['education', '학력'], ['military', '병역', 'education'], ['awards', '수상사항'], ['languages', '어학'], ['activities', '외부활동']]],
];
const sections = groups.flatMap(([, sections]) => sections);
const labels = {
  name: '이름', englishName: '영문 이름', title: '제목', email: '이메일', github: 'GitHub 프로필', specialties: '명함에 표시할 분야',
  introduction: '첫 문단', domains: '전문 분야', label: '항목명', text: '설명', company: '회사', position: '직무', duration: '기간',
  description: '상세 설명', projects: '담당 업무', summary: '프로젝트 목록에 보이는 한 줄 소개', status: '상태', method: '기술 방식',
  chatbot: '챗봇 프로젝트 소개 (선택)', heading: '소제목', notes: '세부 내용', body: '본문', products: '제품', work: '개발 내용',
  implementation: '구현 내용', highlights: '주요 기능', conference: '학회와 연도', paperTitle: '첫 번째 논문 제목', paperAuthors: '저자 · 수록 정보',
  unityTitle: '두 번째 논문 제목', unityAuthors: '공동 연구 저자', school: '학교', major: '학과', organization: '기관',
  date: '일자', link: '관련 기사 주소 (선택)', youtubeLink: '영상 주소 (선택)', language: '언어', exam: '시험', level: '등급',
  career: '경력', education: '학력', military: '병역', awards: '수상', languages: '어학', activities: '외부활동',
};
const custom = { 'profile.title': '직함', 'projects.chatbot.status': '서비스 상태', 'projects.chatbot.company': '소속', 'projects.chatbot.duration': '연도' };
const frame = $('iframe');
let section = 'profile', view = 'card', saved, draft, token, revision, busy = false, timer, issues = [];
const draftKey = 'kg-portfolio-local-draft';
const at = (obj, path) => path.split('.').reduce((v, key) => v[key], obj);
const active = () => sections.find(([p]) => p === section);
const scope = path => path === 'catalog' ? ['catalog','projects'] : path === 'submissions' ? [] : [path];
const mediaKeys = path => Object.keys(draft.media).filter(k => (k === 'portrait' ? 'profile' : k.startsWith('unity') ? 'research' : 'catalog') === path);
const differs = path => scope(path).some(k => json(saved[k]) !== json(draft[k])) || mediaKeys(path).some(k=>draft.media[k] !== saved.media[k]);
const dirty = () => sections.some(([p]) => differs(p));
const button = (label, click) => {
  const el = document.createElement('button');
  el.type = 'button'; el.textContent = label; el.onclick = click; return el;
};
const element = (tag, text, className) => {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
};

async function request(path, body) {
  const response = await fetch('/__editor/' + path, body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Editor': token },
    body: json({ revision, ...body }),
  } : { cache: 'no-store' });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || '편집기를 다시 열어 주세요.');
  return data;
}
function notice(text = '') {
  $('#notice').textContent = text;
  $('#notice').hidden = !text;
}
async function confirmAction(title, message, action) {
  const dialog = $('dialog');
  $('dialog h2').textContent = title;
  $('dialog p').textContent = message;
  $('dialog .primary').textContent = action;
  dialog.returnValue = 'cancel';
  const result = new Promise(done => { dialog.onclose = () => done(dialog.returnValue === 'yes'); });
  dialog.showModal();
  return result;
}
function preview(retainScroll = false) {
  clearTimeout(timer);
  window.previewContent = section === 'submissions' ? copies.snapshot() : draft;
  const url = new URL('./preview.html', location.href);
  url.searchParams.set('t', Date.now());
  if (section === 'submissions') {
    url.searchParams.set('submission','1');
    if (!copies.papers()) url.searchParams.set('no-papers','1');
  } else if (view === 'card') url.searchParams.set('card', '1');
  else url.hash = section === 'catalog' ? projects.anchor() : active()[2] || section;
  if (retainScroll && frame.contentWindow?.location.pathname === url.pathname)
    url.searchParams.set('scroll', frame.contentWindow.scrollY);
  frame.src = url.href;
  for (const id of ['site','card']) $('#' + id).setAttribute('aria-pressed', String(view === id));
}
function showView(next) { view = next; preview(); }
window.addEventListener('message', e => {
  if (section !== 'submissions' && e.origin === location.origin && e.source === frame.contentWindow && ['site','card'].includes(e.data?.view)) showView(e.data.view);
});
function sync(message) {
  const changed = dirty();
  issues = validate(draft, saved);
  const privateView = section === 'submissions';
  for (const id of ['save','publish','revert']) $('#'+id).hidden = privateView;
  $('.preview-bar [role=group]').hidden = privateView;
  $('#save').disabled = privateView || busy || !changed || !!issues.length;
  $('#publish').disabled = privateView || busy || changed || !!issues.length;
  $('#publish').title = changed ? '먼저 파일에 저장하세요.' : '저장한 내용을 공개 저장소와 운영 사이트에 반영합니다.';
  $('#revert').disabled = busy || !differs(section);
  $('#state').textContent = message || (privateView ? '회사명과 직무는 PC에만 저장' : issues.length ? '입력 확인 필요' : changed ? '브라우저에 임시 저장됨' : '저장된 내용');
  for (const el of document.querySelectorAll('[data-section]')) el.classList.toggle('modified', differs(el.dataset.section));
  for (const el of document.querySelectorAll('[data-field]')) {
    const error = issues.find(i => i.path === el.dataset.field);
    el.setAttribute('aria-invalid', String(!!error));
    el.nextElementSibling.textContent = error?.message || '';
  }
  if (issues.length && !issues.some(i => scope(section).some(k=>i.path.startsWith(k + '.')))) {
    const target = sections.find(([p]) => issues[0].path.startsWith(p + '.'));
    notice((target?.[1] || '프로젝트 관리') + ' · ' + issues[0].message);
  }
}
function change() {
  notice();
  try {
    if (dirty()) localStorage.setItem(draftKey, json({ revision, draft }));
    else localStorage.removeItem(draftKey);
  } catch { notice('브라우저에 임시 저장할 수 없습니다. 파일에 저장해 주세요.'); }
  sync();
  clearTimeout(timer);
  if (issues.length && !document.querySelector('[aria-invalid=true]')) notice(issues[0].message);
  if (!issues.length) timer = setTimeout(() => preview(true), 500);
}
function field(obj, key, path, caption) {
  const val = obj[key];
  const long = ['text','body','description','introduction','summary','chatbot','paperTitle','unityTitle'].includes(key) ||
    typeof key === 'number' || val.length > 48 || val.includes('\n');
  const group = element('label', null, 'field');
  const input = element(long ? 'textarea' : 'input');
  if (long) input.rows = Math.min(10, Math.max(2, Math.ceil(val.length / 33) + 1));
  input.dataset.field = path;
  input.value = val;
  input.maxLength = 3000;
  input.oninput = () => { obj[key] = input.value; change(); };
  group.append(element('span', caption), input, element('small'));
  return group;
}
function blank(source) {
  if (typeof source === 'string') return '';
  if (Array.isArray(source)) return [blank(source[0])];
  return Object.fromEntries(Object.entries(source).map(([k, val]) => [k, blank(val)]));
}
function list(items, path) {
  const key = path.split('.').at(-1);
  const label = labels[key];
  const area = element('div', null, 'records');
  const flexible = movable.has(key);
  function redraw(index) {
    renderFields(); change();
    const el = document.getElementById(path + '.' + index);
    el?.scrollIntoView({ block: 'nearest' });
    el?.querySelector('input,textarea')?.focus({ preventScroll: true });
  }
  items.forEach((item, index) => {
    const name = label + ' ' + (index + 1);
    const row = element('section', null, 'record');
    row.id = path + '.' + index;
    const head = element('div', null, 'record-head');
    head.append(element('h3', name));
    if (flexible) {
      for (const direction of [-1,1]) {
        const next = index + direction;
        const move = button(direction < 0 ? '↑' : '↓', () => {
          [items[index], items[next]] = [items[next], items[index]]; redraw(next);
        });
        move.setAttribute('aria-label', name + (direction < 0 ? ' 위로' : ' 아래로'));
        move.disabled = next < 0 || next >= items.length;
        head.append(move);
      }
      const remove = button('삭제', async () => {
        if (await confirmAction(name + ' 삭제', '파일에 저장하기 전까지 이 항목을 되돌릴 수 있습니다.', '삭제')) {
          items.splice(index, 1); redraw(Math.min(index, items.length - 1));
        }
      });
      remove.disabled = items.length <= 1;
      head.append(remove);
    }
    row.append(head);
    row.append(typeof item === 'string' ? field(items, index, row.id, name + ' 내용') : fields(item, row.id));
    area.append(row);
  });
  if (flexible) {
    const add = button('+ ' + label + ' 추가', () => { items.push(blank(items[0])); redraw(items.length - 1); });
    add.className = 'add'; area.append(add);
  }
  return area;
}
function fields(data, path) {
  if (Array.isArray(data)) return list(data, path);
  const area = element('div', null, 'group');
  for (const [key, value] of Object.entries(data)) {
    const next = path + '.' + key;
    const caption = custom[next] || (path.startsWith('languages.') && key === 'description' ? '활용 경험 (선택)' : labels[key]) || key;
    area.append(typeof value === 'string' ? field(data, key, next, caption) : fields(value, next));
  }
  return area;
}
function renderFields() {
  $('#heading').textContent = active()[1];
  const area = $('#fields');
  if (section === 'catalog') area.replaceChildren(projects.render());
  else if (section === 'submissions') area.replaceChildren(copies.render());
  else area.replaceChildren(...projects.media(section), fields(at(draft, section), section));
}
function select(path) {
  projects.reset();
  if (path === 'submissions') copies.reset();
  section = path;
  $('#choose').value = path;
  for (const el of document.querySelectorAll('[data-section]')) el.setAttribute('aria-current', String(el.dataset.section === path));
  renderFields(); notice(); sync();
  $('.workspace').scrollTop = 0;
  showView(section === 'profile' ? 'card' : 'site');
}
function update(result) {
  saved = result.content;
  revision = result.revision;
  $('#restore').disabled = !result.backup;
  draft = clone(saved);
}
async function perform(task, status) {
  if (busy) return;
  busy = true;
  $('main').inert = true;
  sync(status);
  try { await task(); }
  catch (err) { notice(err.message); $('.workspace').scrollTop = 0; }
  finally { busy = false; $('main').inert = false; sync(); }
}
const ui = { element, button, fields, confirmAction, notice, change, renderFields, preview, getDraft:()=>draft };
const projects = projectEditor(ui);
const copies = submissions({...ui, request, frame, perform, valid:()=>!issues.length});
async function init() {
  const result = await request('content');
  token = result.token;
  update(result);
  let recovered = false;
  try {
    const local = JSON.parse(localStorage.getItem(draftKey));
    if (local && !local.draft.catalog && result.legacyRevision === local.revision) {
      local.draft.catalog = clone(saved.catalog); local.draft.media = clone(saved.media); local.revision = revision;
    }
    if (local && local.revision === revision && !validate(local.draft, saved).some(i => i.message.includes('구성'))) {
      draft = local.draft; recovered = true;
    }
  } catch { /* Continue with the on-disk version. */ }
  for (const [heading, entries] of groups) {
    $('#sections').append(element('h3', heading));
    for (const [path, label] of entries) {
      const el = button(label, () => select(path));
      el.dataset.section = path;
      $('#sections').append(el);
      $('#choose').add(new Option(label, path));
    }
  }
  $('#choose').onchange = event => select(event.target.value);
  $('#site').onclick = () => showView('site');
  $('#card').onclick = () => showView('card');
  $('#wide').onclick = () => {
    const wide = $('.preview').classList.toggle('wide');
    $('#wide').textContent = wide ? '편집으로 돌아가기' : '크게 보기 ↗';
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && $('.preview').classList.contains('wide')) $('#wide').click();
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault(); if (!$('dialog').open) $('#save').click();
    }
  });
  $('#fields').onsubmit = event => event.preventDefault();
  $('#revert').onclick = async () => {
    if (!await confirmAction('이 항목 되돌리기', active()[1] + ' 항목을 파일에 저장된 값으로 되돌립니다.', '되돌리기')) return;
    for (const k of scope(section)) draft[k] = clone(saved[k]);
    for (const k of mediaKeys(section)) draft.media[k] = saved.media[k];
    projects.reset();
    renderFields(); change(); preview();
  };
  $('#save').onclick = () => perform(async () => {
    const result = await request('save', { content: draft });
    update(result);
    localStorage.removeItem(draftKey);
    select(section);
    notice('이 PC에 저장했습니다. 공개 사이트에 반영하려면 GitHub에 게시하세요.');
  }, '파일에 저장 중…');
  $('#restore').onclick = async () => {
    if (!await confirmAction('이전 저장본 불러오기', '현재 초안을 직전 저장본으로 교체합니다. 파일에 저장하기 전까지 실제 파일은 바뀌지 않습니다.', '불러오기')) return;
    await perform(async () => {
      draft = (await request('previous', {})).content;
      select(section); change();
    }, '저장본 불러오는 중…');
  };
  $('#publish').onclick = async () => {
    if (!await confirmAction('저장한 내용을 공개할까요?', '공개 GitHub 저장소의 master에 콘텐츠 파일 한 개를 커밋하고 푸시합니다. Vercel 검사를 통과하면 사이트에 반영됩니다. 처음에는 GitHub 로그인이 필요할 수 있습니다.', '게시하기')) return;
    await perform(async () => {
      const result = await request('publish', {});
      $('.workspace').scrollTop = 0;
      notice(result.unchanged ? '이미 GitHub와 동일한 내용입니다.' : 'GitHub에 반영했습니다. Vercel에서 배포를 확인하세요. ');
      if (!result.unchanged) {
        const link = element('a', '배포 기록 ↗');
        link.href = 'https://vercel.com/kg3546549s-projects/geon-kim-portfolio/deployments';
        link.target = '_blank'; link.rel = 'noreferrer';
        $('#notice').append(link);
      }
    }, 'GitHub에 게시 중…');
  };
  select(section);
  if (location.hash === '#submissions') select('submissions');
  if (recovered) notice('브라우저에 남아 있던 초안을 불러왔습니다.');
}
init().catch(() => notice('편집기 연결이 끊겼습니다. portfolio-editor.cmd를 실행하고 새로고침해 주세요.'));
