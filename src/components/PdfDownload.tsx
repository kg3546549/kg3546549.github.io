import content from '../data/content.json';
import { useState, type RefObject } from 'react';

export function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function PdfDownload({ source, kind }: {
  source: RefObject<HTMLElement | null>;
  kind: 'card' | 'portfolio';
}) {
  const [status, setStatus] = useState<'idle' | 'busy' | 'failed'>('idle');
  const label = kind === 'card' ? '명함' : '포트폴리오';
  const description = kind === 'card'
    ? '현재 명함을 90 × 50 mm PDF로 저장'
    : '선택한 프로젝트와 펼쳐 둔 상세 내용을 A4 PDF로 저장';

  async function download() {
    if (!source.current || status === 'busy') return;
    setStatus('busy');
    try {
      // Snapshot the open sections and filters before loading the PDF libraries.
      const snapshot = source.current.cloneNode(true) as HTMLElement;
      const { exportPdf } = await import('../export/exportPdf');
      const pdf = await exportPdf(snapshot, kind);
      saveFile(pdf, content.profile.name + '_' + label + '.pdf');
      setStatus('idle');
    } catch (error) {
      console.error('PDF export failed', error);
      setStatus('failed');
    }
  }

  return <div className="pdf-action" data-export-ignore="">
    <button type="button" className="pdf-download" onClick={download} disabled={status === 'busy'}
      aria-busy={status === 'busy'} title={description} aria-label={label + ' PDF 다운로드'}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
      </svg>
      <span aria-live="polite">{status === 'busy' ? 'PDF 만드는 중…' : 'PDF 다운로드'}</span>
    </button>
    {status === 'failed' && <p role="alert">PDF를 만들지 못했습니다. 다시 시도하거나 인쇄에서 PDF로 저장해 주세요.</p>}
  </div>;
}
