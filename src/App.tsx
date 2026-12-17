import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { Background } from './components/Background';
import { lazy, Suspense, useState } from 'react';
import { Projects } from './components/Projects';
import { portfolioData } from './data/portfolioData';

import { displayProjects as projects } from './data/projectPresentation';
const { profile, thankYou } = portfolioData;
const ApplicationExport = lazy(() => import('./components/ApplicationExport'));

function ExportButton() {
  const [open, setOpen] = useState<boolean | null>(null);
  return (
    <>
      <Button size="lg" variant="secondary" label="PDF 내보내기" aria-haspopup="dialog" onClick={() => setOpen(true)} />
      {open !== null && (
        <Suspense fallback={<span role="status">문서 준비 중…</span>}>
          <ApplicationExport open={open} setOpen={setOpen} />
        </Suspense>
      )}
    </>
  );
}

export default function App() {
  return (
    <div id="top" className="portfolio">
      <a className="skip-link" href="#main">본문 바로가기</a>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="wordmark" href="#top" aria-label="김건 포트폴리오 홈">
            <span className="wordmark-symbol" aria-hidden="true">KG</span>
            <span lang="en">GEON KIM</span>
          </a>
          <nav className="site-nav" aria-label="주요 메뉴">
            <a href="#projects">프로젝트</a>
            <a href="#career">경력</a>
            <a href="#about">소개</a>
          </nav>
          <Link className="header-contact" href="#contact" color="primary">
            연락 <Icon className="contact-icon" icon="arrowDown" />
          </Link>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="shell hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow hero-name"><span aria-hidden="true" />{profile.name} <span className="hero-divider" aria-hidden="true">/</span> {profile.location}</p>
            <h1 id="hero-title" >{profile.name} · <span lang="en">{profile.title}</span></h1>
            <p className="hero-description">{portfolioData.about.introduction}</p>
            <div className="hero-actions">
              <Button className="action-primary" size="lg" variant="primary" label="프로젝트 보기" href="#projects" endContent={<Icon icon="arrowDown" />} />
              <ExportButton />
              <Link className="hero-github" href={profile.github} target="_blank" rel="noopener noreferrer" color="primary">
                GitHub <Icon icon="externalLink" />
              </Link>
            </div>
          </div>
          <figure className="hero-figure">
            <div className="hero-photo">
              <img
                src="/images/nfc-board.webp"
                srcSet="/images/nfc-board-small.webp 680w, /images/nfc-board.webp 1200w"
                sizes="(max-width: 760px) 92vw, 43vw"
                width="1200"
                height="900"
                fetchPriority="high"
                alt="NFC 안테나와 칩을 확대해 표현한 회로 기판 콘셉트 이미지"
              />
              <span className="hero-marker" aria-hidden="true" />
            </div>
            <figcaption><span>NFC 리더 회로 · 콘셉트 이미지</span><span lang="en">ISO/IEC 14443</span></figcaption>
          </figure>
        </section>

        <div className="shell">
          <dl className="specialties" aria-label="전문 분야">
            <div><dt>임베디드</dt><dd>출입 제어와 인증 단말 펌웨어</dd></div>
            <div><dt>웹·앱</dt><dd>시설물 관제와 장비 관리 앱</dd></div>
            <div><dt>로보틱스</dt><dd>이동 로봇 원격 제어와 관제</dd></div>
          </dl>
          <Projects projects={projects} />
          <Background data={portfolioData} />
        </div>
      </main>

      <footer id="contact" className="site-footer">
        <div className="shell footer-content">
          <div>
            <p className="eyebrow">연락처</p>
            <h2 lang="en">Get in touch<span>.</span></h2>
            <p className="footer-note">{thankYou.message}</p>
          </div>
          <address className="contact-links">
            <Link href={`mailto:${profile.email}`} color="primary">{profile.email}<Icon icon="externalLink" /></Link>
            {profile.phone && <Link href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} color="primary">{profile.phone}</Link>}
            <Link href={profile.github} target="_blank" rel="noopener noreferrer" color="primary">GitHub<Icon icon="externalLink" /></Link>
          </address>
        </div>
        <div className="shell footer-base">
          <span>김건 · {profile.title}</span>
          <Link href="#top" color="primary">맨 위로 <Icon icon="arrowUp" /></Link>
        </div>
      </footer>
    </div>
  );
}
