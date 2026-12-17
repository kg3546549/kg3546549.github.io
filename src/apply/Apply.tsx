import { useEffect, useState, type CSSProperties } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { DocumentPage, Resume } from './Documents';
import { Portfolio } from './Portfolio';
import { email, job, motivation, pageNo, pages, palettes, paper, printPages, type Palette, type Scope } from './content';

type View = 'portfolio' | 'documents' | 'palettes';

function readLocation() {
  const url = new URL(window.location.href);
  const mode = url.searchParams.get('view');
  const color = palettes.findIndex((_, i) => pageNo(i) === url.searchParams.get('color'));
  const view: View = mode === 'palettes' ? mode :
    mode === 'documents' || /^#(resume|paper-[12])$/.test(url.hash) ? 'documents' : 'portfolio';
  const detailed = url.searchParams.get('details') === '1' || /^#(credentials|catalog)$/.test(url.hash);
  return { color: Math.max(0, color), view, detailed };
}
const modes = { all: '전체', resume: '이력서', portfolio: '포트폴리오', single: '현재 쪽' };

function colors(palette: Palette) {
  return { '--rail': palette.rail, '--accent': palette.accent, '--point': palette.point } as CSSProperties;
}

function Swatches({ palette }: { palette: Palette }) {
  return <span className="swatches" aria-hidden="true">{[palette.rail, palette.accent, palette.point].map(color =>
    <span key={color} style={{ backgroundColor: color }} />)}</span>;
}

function PaletteGallery({ selected, choose }: { selected: number; choose: (i: number) => void }) {
  return (
    <div className="palette-page">
      <h1>컬러 팔레트 10안</h1>
      <p>02 한 장 이력서　 /　 Noto Sans KR　 /　 왼쪽 영역 · 강조 글자 · 포인트 순서</p>
      <div className="palette-grid">
        {palettes.map((palette, i) => (
          <article className="color-card" key={palette.name} style={colors(palette)}>
            <div className="miniature" inert><Resume email={email} /></div>
            <div className="palette-caption">
              <strong>{pageNo(i)}　{palette.name}</strong>
              <Swatches palette={palette} />
              <span>{palette.rail}　{palette.accent}　{palette.point}</span>
            </div>
            <button aria-pressed={i === selected} aria-label={palette.name + ' 적용'} onClick={() => choose(i)} />
          </article>
        ))}
      </div>
    </div>
  );
}

function ApplicationNotes({ address, change }: { address: string; change: (value: string) => void }) {
  const [answer, setAnswer] = useState(motivation);
  const [status, setStatus] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(answer);
      setStatus('지원 동기를 복사했습니다.');
    } catch {
      setStatus('입력란의 문장을 선택해 복사해 주세요.');
    }
  }
  return (
    <details className="apply-notes">
      <summary>지원 동기와 연락처</summary>
      <div className="note-fields">
        <TextInput label="이력서 이메일" value={address} onChange={change} />
        <TextArea label="추가 문항 · 지원 동기" rows={9} value={answer} onChange={v => { setAnswer(v); setStatus(''); }} htmlMaxLength={400} />
        <div className="control-line">
          <span>{answer.length} / 400자</span>
          <Button label="문안 복사" onClick={copy} size="sm" />
        </div>
        {status && <span role="status">{status}</span>}
        <p>지원 동기는 지원서에 붙여 넣는 문안입니다. PDF에는 포함되지 않습니다. 수정 내용은 새로고침하면 초기화됩니다.</p>
        {job && <a href={job + '/apply'} target="_blank" rel="noreferrer">공식 지원 양식 열기 ↗</a>}
      </div>
    </details>
  );
}

export function Apply() {
  const [{ color, view, detailed }, setRoute] = useState(readLocation);
  const gallery = view === 'palettes';
  const onWeb = view === 'portfolio';
  const [scope, setScope] = useState<Scope>('all');
  const [includePaper, setIncludePaper] = useState(true);
  const [current, setCurrent] = useState(0);
  const [address, setAddress] = useState(email);
  const [preparing, setPreparing] = useState(false);
  const [issue, setIssue] = useState('');
  const showDetails = detailed && view === 'documents';
  const order = printPages('all', true, 0, showDetails);
  const selection = printPages(scope, includePaper, current, showDetails);
  const palette = palettes[color];

  useEffect(() => {
    const back = () => setRoute(readLocation());
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  function navigate(next: View, chosen = color) {
    const url = new URL(window.location.href);
    url.searchParams.set('color', pageNo(chosen));
    if (next === 'portfolio') url.searchParams.delete('view');
    else url.searchParams.set('view', next);
    if (view !== next) url.hash = '';
    if (view === next) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
    setRoute({ color: chosen, view: next, detailed });
    if (view !== next) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function toggleDetails(value: boolean) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set('details', '1');
    else {
      url.searchParams.delete('details');
      if (/^#(credentials|catalog)$/.test(url.hash)) url.hash = '';
      if (current >= 7) setCurrent(0);
    }
    history.replaceState(null, '', url);
    setRoute({ color, view, detailed: value });
  }

  useEffect(() => {
    if (view !== 'documents') return;
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setCurrent(Number((entry.target as HTMLElement).dataset.index));
      }
    }, { rootMargin: '-90px 0px -40% 0px' });
    document.querySelectorAll('.page-box').forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [view, detailed]);

  async function print() {
    setPreparing(true);
    setIssue('');
    try {
      const images = document.querySelectorAll<HTMLImageElement>('.page-box[data-print="yes"] img');
      await Promise.all([document.fonts.ready, ...Array.from(images, img => img.decode())]);
      const title = document.title;
      document.title = ['김건', import.meta.env.RESUME_COMPANY].filter(Boolean).join('_') + '_' + (scope === 'single' ? pages[current].name : modes[scope]);
      try { window.print(); } finally { document.title = title; }
    } catch {
      setIssue('이미지 또는 인쇄 창을 준비하지 못했습니다. 브라우저에서 다시 열어 주세요.');
    } finally {
      setPreparing(false);
    }
  }

  return (
    <div className="apply" style={colors(palette)}>
      {onWeb && <Portfolio address={address.trim() || email} openDocuments={() => navigate('documents')} />}
      <header className="app-bar" hidden={onWeb}>
        <div className="app-bar-inner">
          <button className="web-return" onClick={() => navigate('portfolio')}>← 웹 포트폴리오</button>
          <div className="app-actions">
            <Button variant="secondary" label={gallery ? '지원 자료로 돌아가기' : '컬러 팔레트 10안'} onClick={() => navigate(gallery ? 'documents' : 'palettes')} />
            {!gallery && <Button variant="primary" className="print-cta" label={preparing ? '준비 중…' : 'PDF 저장'} onClick={print} isDisabled={preparing} />}
          </div>
        </div>
      </header>
      {gallery && <PaletteGallery selected={color} choose={i => navigate('documents', i)} />}
      <main className="workspace" data-scope={scope} hidden={view !== 'documents'}>
        <aside className="tools">
          <div className="controls">
            <div className="control-line"><h2>문서 구성</h2><span>총 {order.length}쪽</span></div>
            <div className="include-details">
              <CheckboxInput label="상세 이력과 전체 프로젝트 2쪽 추가" value={detailed} onChange={toggleDetails} />
            </div>
            <nav aria-label="지원 자료 목차">
              {order.map((i, position) => (
                <a key={pages[i].id} href={'#' + pages[i].id} aria-current={i === current ? 'page' : undefined}
                  onClick={() => setCurrent(i)}>
                  <span>{pageNo(position)}</span>{pages[i].name}
                </a>
              ))}
            </nav>
          </div>
          <div className="controls export-options">
            <div className="control-line"><h2>PDF 저장 범위</h2><span>{selection.length}쪽</span></div>
            <SegmentedControl size="sm" label="출력 범위" value={scope} onChange={v => setScope(v as Scope)}>
              {Object.entries(modes).map(([value, label]) => <SegmentedControlItem key={value} value={value} label={label} />)}
            </SegmentedControl>
            {(scope === 'portfolio' || scope === 'all') && <CheckboxInput label="논문 원문 2쪽 포함" value={includePaper} onChange={setIncludePaper} />}
            {scope === 'single' && <p>{pageNo(order.indexOf(current))}　{pages[current].name}</p>}
            {scope === 'portfolio' && detailed && <p>상세 이력과 프로젝트 목록은 ‘전체’와 ‘이력서’에 포함됩니다.</p>}
            <p>인쇄 창에서 ‘PDF로 저장’과 A4 세로를 선택하세요.</p>
            {issue && <p role="alert">{issue}</p>}
            <a href={paper} target="_blank" rel="noreferrer">ICROS 2026 논문 원본 PDF ↗</a>
          </div>
          <div className="controls">
            <div className="control-line"><h2>팔레트</h2><span>{pageNo(color)}　{palette.name}</span></div>
            <div className="swatch-list" aria-label="색상 선택">
              {palettes.map((option, i) => (
                <button key={option.name} title={pageNo(i) + ' ' + option.name} aria-pressed={i === color}
                  aria-label={pageNo(i) + ' ' + option.name} onClick={() => navigate('documents', i)}>
                  <Swatches palette={option} />
                </button>
              ))}
            </div>
          </div>
          <ApplicationNotes address={address} change={setAddress} />
        </aside>
        <div className="papers">
          {order.map((i, position) => (
            <article key={pages[i].id} aria-label={pages[i].name} className="page-box" id={onWeb ? undefined : pages[i].id} data-index={i} data-print={onWeb || selection.includes(i) ? 'yes' : 'no'}>
              <DocumentPage index={i} position={position} email={address.trim() || email} />
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
