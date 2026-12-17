import { customBody, templates, drawings, groups, isImage } from './rules.mjs';
export const titleOf = (draft, row) => (row.body || draft.projects[row.key]).title;
export const anchorOf = row => ({readers:'s1-readers', packets:'project-12'}[row.key] || row.key);
const slots = {
  profile:{portrait:'프로필과 명함 사진'}, readers:{cardReader:'카드리더',fingerReader:'지문리더',faceReader:'얼굴리더'},
  rcs:{rcs:'영상 표지'}, slam:{slam:'영상 표지',map:'지도'}, research:{unity1:'가상 로봇',unity2:'관절 조작 화면'},
};

async function resize(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 16 * 1024 * 1024)
    throw Error('16MB 이하의 JPG, PNG, WebP 파일을 선택하세요.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    for (const limit of [1440, 1080, 800, 600]) {
      const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const value = canvas.toDataURL('image/webp', .87);
      if (isImage(value)) return value;
    }
    throw Error('이미지를 조금 더 줄인 뒤 다시 선택하세요.');
  } finally { bitmap.close(); }
}

export function projectEditor({ element, button, fields, confirmAction, notice, change, renderFields, preview, getDraft }) {
  let selected = '';
  const current = () => getDraft().catalog.find(row => row.key === selected);
  function refresh(key, changed = true) {
    selected = key; renderFields();
    if (changed) change();
    preview();
    document.querySelector('.workspace').scrollTop = 0;
  }
  function photo(obj,key,label) {
    const row = element('div',null,'photo');
    const picker = element('input');
    picker.type = 'file'; picker.accept = 'image/jpeg,image/png,image/webp'; picker.hidden = true;
    picker.setAttribute('aria-label',label);
    const pick = button(obj[key] ? '교체' : '이미지 선택', () => picker.click());
    picker.onchange = async () => {
      const file = picker.files[0];
      if (!file) return;
      pick.disabled = true;
      try {
        const data = await resize(file);
        if (!row.isConnected) return;
        obj[key] = data; renderFields(); change();
      } catch (e) { notice(e.message); document.querySelector('.workspace').scrollTop = 0; }
      finally { pick.disabled = false; picker.value = ''; }
    };
    if (obj[key]) {
      const img = element('img'); img.src = obj[key]; img.alt = label; row.append(img);
    }
    row.append(element('span', label), picker, pick);
    if (obj[key]) row.append(button('초기화', () => { obj[key] = ''; renderFields(); change(); }));
    return row;
  }
  function media(key) {
    return Object.entries(slots[key] || {}).map(([id,label]) => photo(getDraft().media,id,label));
  }
  function select(row, key, label, choices) {
    const field = element('label',null,'field');
    const input = element('select');
    for (const [id,title] of Object.entries(choices)) input.add(new Option(title,id));
    input.value = row[key];
    input.onchange = () => { row[key] = input.value; change(); };
    field.append(element('span',label),input);
    return field;
  }
  function render() {
    const draft = getDraft();
    const { catalog } = draft;
    const area = element('div',null,'group');
    const row = current();
    if (row) {
      const i = catalog.indexOf(row);
      const back = button('← 프로젝트 목록', () => refresh('', false));
      back.className = 'back';
      const source = row.body || draft.projects[row.key];
      const path = row.body ? 'catalog.' + i + '.body' : 'projects.' + row.key;
      const images = element('div',null,'images');
      images.append(photo(row,'thumbnail','목록 이미지'),photo(row,'detail', row.body || row.key === 'packets' ? '상세 이미지' : '추가 이미지'),...media(row.key));
      area.append(back, select(row,'group','분류',Object.fromEntries(groups.map(g=>[g,g]))),
        select(row,'drawing','목록 그림 · 이미지를 올리면 대체됩니다',drawings),images,fields(source,path));
      return area;
    }
    const add = button('+ 프로젝트 추가', () => {
      const entry = { key:'new-' + crypto.randomUUID().replaceAll('-','').slice(0,16), group:'소프트웨어',
        drawing:'controller', thumbnail:'', detail:'', body:structuredClone(customBody) };
      catalog.push(entry);
      refresh(entry.key);
    });
    add.className='primary'; add.disabled = catalog.length >= 60;
    area.append(add);
    for (const group of groups) {
      const rows = catalog.filter(e=>e.group===group);
      if (!rows.length) continue;
      const list = element('div',null,'catalog');
      list.append(element('h3',group + ' · ' + rows.length));
      rows.forEach((entry, i) => {
        const line = element('div',null,'record-head');
        const name = titleOf(draft,entry) || '제목 입력 필요';
        const edit = button(name, () => refresh(entry.key,false));
        edit.className = 'edit-project';
        line.append(edit);
        for (const direction of [-1,1]) {
          const other = rows[i + direction];
          const move = button(direction < 0 ? '↑' : '↓', () => {
            const a = catalog.indexOf(entry), b = catalog.indexOf(other);
            [catalog[a],catalog[b]] = [catalog[b],catalog[a]];
            renderFields(); change();
          });
          move.disabled = !other;
          move.setAttribute('aria-label',name + (direction < 0 ? ' 위로' : ' 아래로'));
          line.append(move);
        }
        line.append(button('삭제',async () => {
          if (!await confirmAction('프로젝트 삭제', '‘' + name + '’을 목록에서 삭제합니다. 기존 회사별 제출본은 유지됩니다.' +
            (entry.body ? '' : ' 기본 프로젝트의 본문은 다시 추가할 수 있도록 남습니다.'), '삭제')) return;
          catalog.splice(catalog.indexOf(entry),1);
          for (const slot of Object.keys(slots[entry.key] || {})) draft.media[slot]='';
          renderFields(); change();
        }));
        list.append(line);
      });
      area.append(list);
    }
    const missing = templates.filter(t=>!catalog.some(e=>t.key===e.key));
    if (missing.length) {
      area.append(element('h3','기본 프로젝트 다시 추가'));
      for (const t of missing) area.append(button('+ '+titleOf(draft,t),()=>{catalog.push({...t}); refresh(t.key);}));
    }
    return area;
  }
  return {render,media,reset:()=>{selected='';},anchor:()=>current()?anchorOf(current()):'projects'};
}
