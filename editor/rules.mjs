// Shared by the form and the local file writer. Media, anchors and application data are not editable.
export const movable = new Set(['career', 'education', 'military', 'awards', 'activities', 'languages', 'projects', 'highlights', 'implementation']);
export function validate(data, template) {
  const issues = [];
  function issue(path, message) { issues.push({ path, message }); }
  function walk(value, original, path) {
    const key = path.split('.').at(-1);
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
  return issues;
}
