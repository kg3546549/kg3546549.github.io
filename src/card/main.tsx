import content from '../data/content.json';
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QRCodeSVG } from 'qrcode.react';
import '@fontsource-variable/noto-sans-kr';
import { portfolioData } from '../data/portfolioData';
import { PdfDownload, saveFile } from '../components/PdfDownload';
import './card.css';

const { name, title, email, avatar, github } = portfolioData.profile;
const home = (import.meta.env.VITE_SITE_URL || 'https://kg-portfolio.fightinmidnight.com').replace(/\/$/, '') + '/';

function saveContact() {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', name === '김건' ? 'N:김;건;;;' : 'N:' + name + ';;;;', 'FN:' + name, 'TITLE:' + title,
    'EMAIL;TYPE=INTERNET:' + email, 'URL:' + home, 'URL:' + github, 'END:VCARD', ''];
  saveFile(new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' }), name + '.vcf');
}

function CardPage() {
  const card = useRef<HTMLDivElement>(null);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle');
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(home + 'card/');
      setCopy('copied');
      window.setTimeout(() => setCopy('idle'), 2400);
    } catch { setCopy('manual'); }
  }

  return <main className="card-page">
    <div className="card-shell">
      <div className="card-nav">
        <a href="/"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>포트폴리오</a>
        <button type="button" onClick={copyLink}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m9 15 6-6m-4-2 2.5-2.5a4.25 4.25 0 0 1 6 6L17 13m-4 4-2.5 2.5a4.25 4.25 0 0 1-6-6L7 11" /></svg>
          <span aria-live="polite">{copy === 'copied' ? '주소 복사됨' : '명함 주소 복사'}</span>
        </button>
      </div>
      {copy === 'manual' && <input aria-label="명함 주소" value={home + 'card/'} readOnly onFocus={e => e.target.select()} />}
      <div className="card-frame" ref={card}>
        <article className="business-card" aria-label={name + ' 명함'}>
          <header className="card-identity">
            <img src={content.media.portrait || '/' + avatar} width="176" height="176" alt="" />
            <div><h1>{name}</h1><span lang="en">{content.profile.englishName}</span></div>
          </header>
          <div className="card-body">
            <div className="card-role">
              <h2 lang="en">{title}</h2>
              <p>{content.profile.specialties}</p>
            </div>
            <div className="card-contact">
              <address>
                <a href={'mailto:' + email}>{email}</a>
                <a href={github}>{github.replace('https://', '')}</a>
                <a href={home}>{new URL(home).hostname}</a>
              </address>
              <a className="card-qr" href={home} aria-label="포트폴리오 QR 코드">
                <QRCodeSVG value={home} size={320} level="M" fgColor="#102442" />
              </a>
            </div>
          </div>
        </article>
      </div>
      <div className="card-actions">
        <button type="button" onClick={saveContact}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="9" cy="7" r="3.5"/><path d="M2 20v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1m3-13v6m-3-3h6"/></svg>연락처 저장
        </button>
        <PdfDownload source={card} kind="card" />
      </div>
    </div>
  </main>;
}

createRoot(document.getElementById('root')!).render(<CardPage />);
