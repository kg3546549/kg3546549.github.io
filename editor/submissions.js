import { titleOf } from './catalog.js';
import { groups } from './rules.mjs';

export function submissions({getDraft,element,button,request,frame,perform,notice,confirmAction,preview,valid}) {
  let selected, includePapers, intro, company = '', role = '', sequence = 0;
  const reset = () => {
    const data = getDraft();
    selected = new Set(data.catalog.map(r=>r.key));
    includePapers = true; intro = data.intro.introduction;
  };
  function snapshot() {
    const copy = structuredClone(getDraft());
    copy.catalog = copy.catalog.filter(r=>selected.has(r.key));
    copy.intro.introduction = intro;
    return copy;
  }
  function input(caption,value,onInput,lines=false) {
    const wrap = element('label',null,'field');
    const field = element(lines ? 'textarea' : 'input');
    field.value = value; field.maxLength = lines ? 3000 : 100;
    field.oninput = () => onInput(field.value);
    wrap.append(element('span',caption),field);
    return wrap;
  }
  function toggle(text,checked,update) {
    const label = element('label',null,'check');
    const box = element('input'); box.type = 'checkbox'; box.checked = checked;
    box.onchange = () => { update(box.checked); preview(true); };
    label.append(box,element('span',text));
    return label;
  }
  const operate = (action,row) => request('copies',{action,id:row?.id});
  function download(row) {
    return perform(async()=>{
      const {pdf} = await operate('download',row);
      const link = element('a');
      const bytes = Uint8Array.from(atob(pdf),c=>c.charCodeAt(0));
      link.href = URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
      link.download = 'portfolio.pdf'; link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    },'PDF 여는 중…');
  }
  function render() {
    const area = element('div',null,'group');
    const history = element('section',null,'copy-list');
    const entries = element('div');
    const search = element('input');
    search.type = 'search'; search.placeholder = '회사명 또는 직무 검색'; search.setAttribute('aria-label',search.placeholder);
    const count = element('h3','저장한 제출본');
    history.append(count,search,entries);
    let rows = [];
    function refresh(data) {
      ++sequence; rows = data;
      count.textContent = '저장한 제출본 · ' + rows.length;
      search.hidden = !rows.length;
      entries.replaceChildren();
      const filtered = rows.filter(row=>(row.company+' '+row.role).toLowerCase().includes(search.value.trim().toLowerCase()));
      if (!filtered.length) entries.append(element('p',rows.length?'일치하는 기록이 없습니다.':'저장한 PDF와 웹 링크가 여기에 표시됩니다.'));
      for (const row of filtered) {
        const article = element('article');
        const status = row.live ? '링크 사용 중' : row.pending ? '발급 재시도 필요' : 'PC에 저장됨';
        article.append(element('strong',[row.company,row.role].filter(Boolean).join(' · ')),
          element('p',new Date(row.created).toLocaleString('ko-KR')+' · '+status));
        const details = element('details');
        details.append(element('summary','프로젝트 '+row.titles.length+'개 · 관리 번호 보기'),element('p',row.titles.join(' / ')),element('p',row.id));
        const actions = element('div',null,'copy-actions');
        actions.append(button('PDF 다운로드',()=>download(row)));
        const act = async (action,label,prompt) => {
          if (!await confirmAction(row.company+' · '+label,prompt,label)) return;
          await perform(async()=>{
            try { refresh(await operate(action,row)); notice(); }
            catch (e) { refresh(await operate('list')); throw e; }
          },label+' 중…');
        };
        if (row.link) {
          const view = element('a','웹에서 열기 ↗'); view.href = row.link; view.target='_blank'; view.rel='noreferrer';
          article.append(view);
          const copy = button('링크 복사',async()=>{
            try { await navigator.clipboard.writeText(row.link); copy.textContent='복사됨'; }
            catch { window.prompt('링크를 복사하세요.',row.link); }
          });
          actions.append(copy);
        } else actions.append(button('웹 링크 발급',()=>act('share','웹 링크 발급','저장한 화면과 PDF를 암호화해 Vercel에 올립니다. 링크가 있는 사람은 누구나 열고 저장할 수 있습니다.')));
        if (row.link || row.pending) actions.append(button('링크 회수',()=>act('revoke','링크 회수','온라인 사본을 삭제합니다. 이미 열어 둔 화면과 다운로드한 PDF는 남습니다.')));
        else actions.append(button('기록 삭제',()=>act('remove','기록 삭제','이 PC의 제출 기록과 저장한 PDF를 함께 삭제합니다. 이 작업은 되돌릴 수 없습니다.')));
        article.append(actions,details); entries.append(article);
      }
    }
    search.oninput = () => refresh(rows);
    const ticket = ++sequence;
    operate('list').then(data=>{ if (ticket===sequence) refresh(data); }).catch(e=>notice(e.message));
    const checks = element('div');
    checks.append(element('strong','제출할 프로젝트'));
    const draft = getDraft();
    for (const group of groups) {
      const items = draft.catalog.filter(r=>r.group===group);
      if (!items.length) continue;
      checks.append(element('p',group,'hint'));
      for (const row of items) checks.append(toggle(titleOf(draft,row),selected.has(row.key),value=>{
        if (value) selected.add(row.key); else selected.delete(row.key);
      }));
    }
    checks.append(toggle('로보틱스 연구 논문 포함',includePapers,value=>{includePapers=value;}));
    const save = button('제출본 만들기',async()=>{
      if (!company.trim() || !intro.trim() || !selected.size || !valid()) {
        notice('회사명, 자기소개, 프로젝트 선택 및 편집 항목을 확인하세요.');
        document.querySelector('.workspace').scrollTop=0;
        return;
      }
      await perform(async()=>{
        notice('선택한 프로젝트를 펼쳐 PDF를 만들고 있습니다.');
        // Rebuild even if the user clicks immediately after editing the introduction.
        preview();
        const src = frame.src;
        const deadline = Date.now()+30000;
        while (frame.contentWindow.location.href !== src || !frame.contentWindow.makeCopy) {
          if (Date.now()>deadline) throw Error('미리보기를 불러오지 못했습니다. 다시 시도하세요.');
          await new Promise(resolve=>setTimeout(resolve,80));
        }
        const snapshotData = await frame.contentWindow.makeCopy();
        const titles = draft.catalog.filter(r=>selected.has(r.key)).map(row=>titleOf(draft,row));
        search.value='';
        refresh(await request('copies',{action:'create',company,role,titles,...snapshotData}));
        notice('이 PC에 저장했습니다. PDF를 확인한 뒤 필요하면 웹 링크를 발급하세요.');
        history.scrollIntoView({block:'start'});
      },'제출본 만드는 중…');
    });
    save.className = 'primary';
    area.append(element('p','회사명과 지원 직무는 이 PC에서만 기록합니다. 자기소개와 선택한 프로젝트, 기본 이력은 제출본에 표시됩니다.','hint'),
      input('회사명 · 관리용',company,v=>{company=v;}),input('지원 직무 · 관리용 (선택)',role,v=>{role=v;}),
      input('이 제출본의 자기소개',intro,v=>{intro=v; preview(true);},true),checks,save,history);
    return area;
  }
  return {reset,snapshot,render,papers:()=>includePapers};
}
