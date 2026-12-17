// Validate the same shapes before previewing, saving and publishing.
export const templates = [
  {
    "key": "chatbot",
    "group": "업무",
    "drawing": "chatbot",
    "thumbnail": "",
    "detail": ""
  },
  {
    "key": "readers",
    "group": "업무",
    "drawing": "contactless",
    "thumbnail": "",
    "detail": ""
  },
  {
    "key": "embedded",
    "group": "업무",
    "drawing": "controller",
    "thumbnail": "",
    "detail": ""
  },
  {
    "key": "mudflat",
    "group": "소프트웨어",
    "drawing": "mudflat",
    "thumbnail": "",
    "detail": ""
  },
  {
    "key": "packets",
    "group": "소프트웨어",
    "drawing": "packets",
    "thumbnail": "",
    "detail": ""
  },
  {
    "key": "rcs",
    "group": "로보틱스",
    "drawing": "rover",
    "thumbnail": "",
    "detail": ""
  },
  {
    "key": "slam",
    "group": "로보틱스",
    "drawing": "navigation",
    "thumbnail": "",
    "detail": ""
  }
];
export const groups = ['업무','소프트웨어','로보틱스'];
export const drawings = {chatbot:'챗봇', firmware:'업데이트',contactless:'RF카드',kiosk:'키오스크',
  'face-reader':'얼굴 리더','finger-reader':'지문 리더',controller:'제어장치',rover:'이동 로봇',
  navigation:'자율주행',kernel:'시스템',mudflat:'갯벌',uid:'변환기',packets:'패킷',pixels:'이미지',cloud:'클라우드'};
export const customBody = { title: '', summary: '', duration: '', description: '', highlights: [''], link: '' };
export function isImage(value) {
  return typeof value === 'string' && (!value || (value.length < 520000 &&
    /^data:image\/webp;base64,UklGR[A-Za-z\d+/]+=*$/.test(value) && atobHeader(value)));
}
function atobHeader(value) {
  try { return atob(value.slice(23, 47)).slice(8, 12) === 'WEBP'; } catch { return false; }
}
export const movable = new Set(['career', 'education', 'military', 'awards', 'activities', 'languages', 'projects', 'highlights', 'implementation']);
export function validate(data, template) {
  const issues = [];
  function issue(path, message) { issues.push({ path, message }); }
  function walk(value, original, path) {
    const key = path.split('.').at(-1);
    if (path === 'catalog') {
      if (!Array.isArray(value) || value.length > 60) return issue(path,'프로젝트는 최대 60개까지 등록할 수 있습니다.');
      const keys = new Set();
      for (const [i, row] of value.entries()) {
        const p = path + '.' + i;
        const custom = /^new-[a-f0-9]{16}$/.test(row?.key);
        if (!row || typeof row.key !== 'string' || keys.has(row.key) || (!custom && !templates.some(t=>t.key===row.key))
          || !groups.includes(row.group) || typeof row.drawing !== 'string' || !Object.hasOwn(drawings,row.drawing)
          || !isImage(row.thumbnail) || !isImage(row.detail) || Object.keys(row).length !== (custom ? 6 : 5))
          return issue(p,'프로젝트 구성이나 이미지를 확인해 주세요.');
        keys.add(row.key);
        if (custom) walk(row.body, customBody, p + '.body');
      }
      return;
    }
    if (path.startsWith('media.')) {
      if (!isImage(value)) issue(path, '이미지 형식을 확인해 주세요.');
      return;
    }
    if (typeof original === 'string') {
      if (typeof value !== 'string') return issue(path, '문자열만 입력할 수 있습니다.');
      const optional = ['link','youtubeLink','chatbot'].includes(key) || /^languages\.\d+\.description$/.test(path);
      if (!optional && !value.trim()) return issue(path, '내용을 입력해 주세요.');
      if (value.length > 3000 || /[\x00-\x08\x0b-\x1f]/.test(value)) issue(path, '입력한 내용을 확인해 주세요. 최대 3,000자입니다.');
      if (/github\.com\/[^/\s]+\/mudflat\b|(?:\+82[ -]?10|010)[ -]?\d{4}[ -]?\d{4}|greetinghr\.com\/\w+\/o\/|(?:ghp_|github_pat_|vcp_)[a-z0-9_]{15,}/i.test(value))
        issue(path, '비공개 전화번호, 지원 주소, 저장소 주소, 인증 정보는 공개할 수 없습니다.');
      if (key === 'email' && !/^[^\s@<>,;:?&]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)) issue(path, '이메일 형식을 확인해 주세요.');
      if (key === 'github' && !/^https:\/\/github\.com\/[a-z0-9-]+$/i.test(value)) issue(path, 'GitHub 프로필 주소를 입력해 주세요.');
      if (key === 'name' && /[,;\\\n]/.test(value)) issue(path, '연락처에 사용할 이름을 입력해 주세요.');
      if (path.startsWith('profile.') && /[\n\\;]/.test(value)) issue(path, '기본 정보는 줄바꿈이나 세미콜론 없이 입력해 주세요.');
      if (['link','youtubeLink'].includes(key) && value) {
        try {
          const url = new URL(value);
          if (url.protocol !== 'https:' || url.username || url.password) throw Error();
        } catch { issue(path, 'https://로 시작하는 공개 링크를 입력해 주세요.'); }
      }
      return;
    }
    if (Array.isArray(original)) {
      if (!Array.isArray(value) || !value.length || value.length > 80 ||
        (!movable.has(key) && value.length !== original.length)) return issue(path, '목록 구성이 올바르지 않습니다.');
      value.forEach((item, i) => walk(item, original[i] ?? original[0], path + '.' + i));
      return;
    }
    if (!value || typeof value !== 'object' || Array.isArray(value) ||
        Object.keys(value).length !== Object.keys(original).length ||
        Object.keys(original).some(k => !Object.hasOwn(value, k))) return issue(path, '필드 구성이 바뀌었습니다. 새로고침해 주세요.');
    for (const [k, v] of Object.entries(original)) walk(value[k], v, path ? path + '.' + k : k);
  }
  walk(data, template, '');
  if (JSON.stringify(data).length > 12000000) issue('catalog','이미지 총 용량이 큽니다. 일부 사진을 줄여 주세요.');
  return issues;
}
