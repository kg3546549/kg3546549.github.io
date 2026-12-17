import content from '../data/content.json';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { animate, createScope, stagger } from 'animejs';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { artwork, type DrawingName } from './projectArt';
import { playDrawing } from './projectMotion';
import './projectArt.css';
import { portfolioData } from '../data/portfolioData';
import { fieldChatbot } from '../data/projects';
import type { Project } from '../types/portfolio';
import { ReaderDetails } from '../components/ReaderDetails';
import { PdfDownload } from '../components/PdfDownload';
import { ProjectImplementation } from '../components/ProjectImplementation';
import { pageNo, paper, paperTitle, unityTitle } from './content';
import { ProjectVideo } from '../components/ProjectVideo';
import { ProjectStory } from './Documents';
import { catalog, projectGroup, projectSummary } from '../data/projectPresentation';
import { Career, Credentials } from './ResumeSections';

const { profile } = portfolioData;
const { chatbot } = content.projects;
const submission = document.documentElement.hasAttribute('data-submission');
const includePapers = !document.documentElement.hasAttribute('data-no-papers');
const sections = [
  ['intro', '소개'], ['career', '경력사항'], ['projects', '프로젝트'],
  ['research', '연구 논문'], ['education', '학력·병역'], ['awards', '수상사항'],
  ['languages', '어학'], ['activities', '외부활동'],
].filter(([id]) => id !== 'research' || includePapers);
const anchors: Record<string, string> = { readers: 's1-readers', packets: 'project-12' };
const stories: Record<string, number> = { embedded: 1, rcs: 2, slam: 3 };
const projects = catalog.map(({ key, project, group, drawing: art, thumbnail, detail }) => {
  const id = anchors[key] || key;
  const page = stories[key];
  const drawing = art as DrawingName;
  const icon = thumbnail ? <img className="project-photo" src={thumbnail} alt="" /> : <svg viewBox="0 0 160 128" className="work-drawing isodraw" data-drawing={drawing}
    aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: artwork[drawing] }} />;
  return { id, project, page, icon, group, detail };
});

function playInRow(row: Element) {
  const svg = row.querySelector('.work-drawing');
  if (svg) playDrawing(svg);
}

const filters = [
  { label: '전체', type: 'all' }, { label: '업무', type: 'project' }, { label: '개인', type: 'toy' },
] as const;
const motionQuery = '(prefers-reduced-motion: reduce)';
function watchMotion(change: () => void) {
  const query = matchMedia(motionQuery);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}

function EmailIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" aria-hidden="true">
    <rect x="2" y="4.5" width="20" height="15" rx="2" /><path d="M3 6l9 7 9-7" />
  </svg>;
}

function FileIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M14 2H5v20h14V7zM14 2v6h5M8.5 12h7M8.5 16h5" />
  </svg>;
}

function Profile({ address, active, openDocuments }: { address: string; active: string; openDocuments?: () => void }) {
  return <aside className="profile-panel">
    <div className="profile-card">
      <a className="person" href="#intro">
        <img src={content.media.portrait || '/' + profile.avatar} alt="" width="108" height="108" />
        <div><strong>{profile.name}</strong><span lang="en">{content.profile.englishName}</span></div>
      </a>
      {openDocuments && <Button size="sm" className="compact-pdf" label="이력서 PDF" icon={<FileIcon />} onClick={openDocuments} />}
    </div>
    <nav aria-label="포트폴리오 목차">
      {sections.map(([id, name], i) =>
        <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
          <span aria-hidden="true">{pageNo(i)}</span>{name}
        </a>)}
    </nav>
    <div className="profile-contacts">
      <a href={'mailto:' + address}><EmailIcon />{address}</a>
      <a href={profile.github} target="_blank" rel="noreferrer">
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M12 .6A11.6 11.6 0 0 0 8.34 23.2c.58.11.8-.25.8-.56v-2.18c-3.25.7-3.94-1.37-3.94-1.37-.54-1.34-1.31-1.7-1.31-1.7-1.07-.73.08-.72.08-.72 1.18.09 1.8 1.2 1.8 1.2 1.04 1.8 2.74 1.28 3.4.98.1-.76.4-1.27.74-1.56-2.6-.29-5.33-1.3-5.33-5.76 0-1.27.45-2.32 1.2-3.14-.12-.3-.52-1.49.11-3.1 0 0 .99-.32 3.2 1.2a11.1 11.1 0 0 1 5.83 0c2.22-1.52 3.2-1.2 3.2-1.2.64 1.61.24 2.8.12 3.1a4.55 4.55 0 0 1 1.2 3.14c0 4.47-2.74 5.46-5.35 5.75.43.36.8 1.08.8 2.18v3.18c0 .32.22.68.8.56A11.6 11.6 0 0 0 12 .6Z" />
        </svg>
        GitHub<Icon icon="externalLink" size="sm" />
      </a>
    </div>
  </aside>;
}

function ProjectDetail({ project, detail }: { project: Project; detail: string }) {
  if (project.readers) return <ReaderDetails readers={project.readers} />;
  if (project === fieldChatbot) return <div className="web-story">
    <div className="story-facts">
      <strong>{chatbot.company}　/　{chatbot.duration}</strong>
      <p>{chatbot.status}</p>
      <p>{chatbot.method}</p>
    </div>
    <div className="story-content">
      <h3>{chatbot.heading}</h3>
      <p>{project.description}</p>
      {chatbot.notes.map(({ heading, body }) =>
        <div className="case-note" key={heading}><h3>{heading}</h3><p>{body}</p></div>)}
    </div>
  </div>;
  const image = detail || project.previewImage || project.printImage;
  return <div className="web-story">
    <div className="story-facts">
      <strong>{project.duration}</strong>
      {project.link && <a href={project.link} target="_blank" rel="noreferrer">관련 자료 보기 ↗</a>}
      {project.github && <a href={project.github} target="_blank" rel="noreferrer">GitHub에서 보기 ↗</a>}
    </div>
    <div className="story-content">
      <p>{project.description}</p>
      {project.video && <ProjectVideo video={project.video} />}
      {project.implementation?.length
        ? <ProjectImplementation sections={project.implementation} />
        : <ul className="record-list">{project.highlights.map(text => <li key={text}>{text}</li>)}</ul>}
      {image && <figure><img src={image} alt={project.title} loading="lazy" /></figure>}
    </div>
  </div>;
}

// Keep links to the original reader, kiosk and updater entries working after grouping.
function projectForAnchor(id: string) {
  return projects.find(({ id: projectId, project }) => id === projectId ||
    project.readers?.some(reader => reader.id === id || reader.work.some(task => task.id === id)));
}

function ProjectList({ reduced }: { reduced: boolean }) {
  const [filter, setFilter] = useState(0);
  const [expanded, setExpanded] = useState(() => projectForAnchor(location.hash.slice(1))?.id ?? projects[0]?.id ?? '');
  const list = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function revealHash() {
      const id = location.hash.slice(1);
      const entry = projectForAnchor(id);
      if (entry) {
        setFilter(0);
        setExpanded(entry.id);
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
      } else if (id === 'research' || id === 'unity') {
        setFilter(value => value === 1 ? 2 : value);
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
      } else if (id === 'projects') { setFilter(0); setExpanded(projects[0]?.id ?? ''); }
    }
    window.addEventListener('hashchange', revealHash);
    return () => window.removeEventListener('hashchange', revealHash);
  }, []);

  useLayoutEffect(() => {
    const group = tabs.current!;
    const button = group.querySelector<HTMLButtonElement>('[aria-pressed=true]')!;
    const mark = group.querySelector('i')!;
    function position() {
      mark.style.transform = `translateX(${button.offsetLeft}px) scaleX(${button.offsetWidth})`;
    }
    position();
    const resize = new ResizeObserver(position);
    resize.observe(group);
    return () => resize.disconnect();
  }, [filter]);

  useLayoutEffect(() => {
    if (reduced || !expanded) return;
    const story = list.current!.querySelector('.web-story');
    if (!story) return;
    const animation = animate(story, { opacity: [.3, 1], y: [9, 0], duration: 340, ease: 'outCubic' });
    return () => { animation.revert(); };
  }, [expanded, reduced]);

  useLayoutEffect(() => {
    const rows = list.current!.querySelectorAll('.project-row');
    if (reduced) {
      rows.forEach(row => row.querySelector('.work-drawing')?.getAnimations?.({ subtree: true }).forEach(a => a.cancel()));
      return;
    }
    return revealOnScroll(rows, playInRow);
  }, [filter, reduced]);

  function toggle(id: string) {
    const next = expanded === id ? '' : id;
    setExpanded(next);
    history.replaceState(null, '', '#' + (next || 'projects'));
    if (next) requestAnimationFrame(() => document.getElementById(next)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }));
  }

  return <section id="projects" className="web-section">
    <div className="section-line">
      <h2>프로젝트</h2>
      <div ref={tabs} className="work-filters" role="group" aria-label="프로젝트 분야">
        {filters.map(({ label, type }, i) => <button key={label} aria-pressed={i === filter} onClick={() => {
          if (i === filter) return;
          setExpanded(i === 2 ? '' : projects.find(p => i === 0 || p.group === '업무')?.id ?? '');
          setFilter(i);
          history.replaceState(null, '', '#projects');
          document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });
        }}>{label} {projects.filter(entry => type === 'all' || (entry.group === '업무') === (type === 'project')).length}</button>)}
        <i aria-hidden="true" />
      </div>
    </div>
    <div ref={list}>
      {(['업무', '소프트웨어', '로보틱스'] as const).map(group => {
        if (!projects.some(p => p.group === group) && !(group === '로보틱스' && includePapers)) return null;
        const personal = group !== '업무';
        const hidden = filter !== 0 && (filter === 1) === personal;
        return <div key={group} hidden={hidden} className="work-group">
          {group === '업무' && <h3 className="project-group">업무 프로젝트</h3>}
          {personal && group === (projects.some(p => p.group === '소프트웨어') ? '소프트웨어' : '로보틱스') && <h3 className="project-group">개인 프로젝트</h3>}
          {personal && <h4 className="work-category">{group}</h4>}
          {!hidden && projects.map(({ id, project, page, icon, detail }, i) => {
            if (projectGroup(project) !== group) return null;
            const open = submission || expanded === id;
            return <article key={id} id={id} className="work-item">
              <div className="project-row"
                onPointerEnter={event => { if (!reduced && event.pointerType === 'mouse') playInRow(event.currentTarget); }}
                onFocus={event => { if (!reduced && event.target.matches(':focus-visible')) playInRow(event.currentTarget); }}>
                <span className="work-no">{pageNo(i)}</span>
                {icon}
                <div className="work-copy">
                  <h3><button aria-expanded={open} aria-controls={id + '-story'} onClick={event => {
                    if (!reduced) playInRow(event.currentTarget.closest('.project-row')!);
                    toggle(id);
                  }}>{project.title}</button></h3>
                  <p className="work-meta">{projectSummary(project)}</p>
                </div>
                <span aria-hidden="true" className="expand-glyph" />
              </div>
              <div id={id + '-story'} hidden={!open}>
                {open && (page ? <ProjectStory index={page} /> : <ProjectDetail project={project} detail={detail} />)}
                {open && detail && (page || project.readers || project === fieldChatbot) &&
                  <figure className="extra-photo"><img src={detail} alt={project.title} /></figure>}
              </div>
            </article>;
          })}
          {group === '로보틱스' && includePapers && <Research />}
        </div>;
      })}
    </div>
  </section>;
}

function revealOnScroll(items: NodeListOf<Element>, onEnter?: (item: Element) => void) {
  const motions = new Set<ReturnType<typeof animate>>();
  const observer = new IntersectionObserver(entries => {
    const entering = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
    if (!entering.length) return;
    entering.forEach(item => {
      observer.unobserve(item);
      onEnter?.(item);
    });
    motions.add(animate(entering, {
      opacity: [.25, 1], y: [14, 0], delay: stagger(55), duration: 460, ease: 'outCubic',
    }));
  }, { rootMargin: '0px 0px -3% 0px' });
  items.forEach(item => observer.observe(item));
  return () => {
    observer.disconnect();
    motions.forEach(motion => motion.revert());
  };
}

function Research() {
  const [showStudy, setShowStudy] = useState(location.hash === '#unity');
  useEffect(() => {
    const openStudy = () => { if (location.hash === '#unity') setShowStudy(true); };
    window.addEventListener('hashchange', openStudy);
    return () => window.removeEventListener('hashchange', openStudy);
  }, []);
  return <section className="web-section" id="research" aria-label="로보틱스 연구 논문">
    <div className="section-line"><h2>로보틱스 연구 논문</h2><span>{content.research.conference}</span></div>
    <div className="publications">
      <a className="paper-stack" href={paper} target="_blank" rel="noreferrer" aria-label="ICROS 2026 제1저자 논문 원문 PDF">
        {[2, 1].map(n => <img key={n} loading="lazy" src={`/apply/research/wp1-${n}.jpg`} alt="" />)}
      </a>
      <div>
        <h3>{paperTitle}</h3>
        <p>{content.research.paperAuthors}</p>
        <a className="inline-action" href={paper} target="_blank" rel="noreferrer">논문 원문 PDF <Icon icon="externalLink" size="sm" /></a>
        <h3 id="unity">{unityTitle}</h3>
        <p>{content.research.unityAuthors}</p>
        <button className="inline-action" aria-expanded={showStudy} aria-controls="unity-study"
          onClick={() => setShowStudy(!showStudy)}>{showStudy ? '연구 내용 접기' : '연구 내용 보기'} <Icon icon={showStudy ? 'arrowUp' : 'arrowDown'} size="sm" /></button>
      </div>
    </div>
    <div id="unity-study" hidden={!showStudy}>{showStudy && <ProjectStory index={4} />}</div>
  </section>;
}

export function Portfolio({ address, openDocuments }: { address: string; openDocuments?: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState('intro');
  const prefersReduced = useSyncExternalStore(watchMotion, () => matchMedia(motionQuery).matches);

  const reduced = submission || prefersReduced;
  useLayoutEffect(() => {
    const hash = location.hash.slice(1);
    // Restore a section after the browser's own history scroll and font layout.
    let alive = true;
    if (hash) void document.fonts?.ready.then(() => requestAnimationFrame(() => {
      if (alive && location.hash === '#' + hash) {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
      }
    }));
    const items = sections.map(([id]) => document.getElementById(id)!);
    function update() {
      const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      const line = Math.max(innerHeight * .28, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 4);
      const visible = items.filter(el => el.getClientRects().length && el.getBoundingClientRect().top <= line);
      const target = items.find(el => '#' + el.id === location.hash && el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > line);
      setActive((end ? target || items.at(-1) : visible.at(-1))?.id || 'intro');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    return () => {
      alive = false;
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);

  useLayoutEffect(() => {
    if (reduced) return;
    const scope = createScope({ root }).add(() => {
      animate('.hero-line, .intro-text, .intro-link', {
        y: [20, 0], opacity: [0, 1], delay: stagger(78), duration: 620, ease: 'outQuart',
      });
    });
    const disconnect = revealOnScroll(root.current!.querySelectorAll('.career-row, .publications'));
    return () => { scope.revert(); disconnect(); };
  }, [reduced]);

  return <div className="portfolio-web" ref={root}>
    <a className="web-skip" href="#projects">프로젝트로 건너뛰기</a>
    <Profile address={address} active={active} openDocuments={openDocuments} />
    <main className="web-main">
      <section id="intro" aria-labelledby="role">
        {openDocuments && <header className="web-mast">
          <div className="portfolio-mark">
            <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9.5 16 2l13 7.5v14L16 31 3 23.5zM3 9.5l13 7.3 13-7.3M16 17v14M9.5 6l13 7.5V21l-6.5 3.8-6.5-3.7v-7.9" />
            </svg>
            Portfolio <span>2026</span>
          </div>
          <Button label="이력서 PDF" variant="secondary" icon={<FileIcon />} className="open-docs" onClick={openDocuments} />
        </header>}
        <div className="feature">
          <div className="feature-copy">
            <h1 id="role" className="hero-line">{profile.name} <span className="title-dot">·</span> <span lang="en">{profile.title}</span></h1>
            <p className="intro-text intro-lead">{portfolioData.about.introduction}</p>
            <dl className="intro-domains">
              {content.intro.domains.map(({ label, text }) => <div key={label} className="intro-text"><dt>{label}</dt><dd>{text}</dd></div>)}
            </dl>
            <div className="intro-actions">
              <a className="intro-link" href="#projects">프로젝트 보기 <Icon icon="arrowDown" /></a>
              {includePapers && <a className="intro-link" href="#research">연구 논문 보기 <Icon icon="arrowDown" /></a>}
              <a className="intro-link" href="/card/">명함 보기 <Icon icon="externalLink" size="sm" /></a>
              <PdfDownload source={root} kind="portfolio" />
            </div>
          </div>
        </div>
      </section>
      <Career />
      <ProjectList reduced={reduced} />
      <Credentials />
      <footer className="web-end">
        <a href={'mailto:' + address}><EmailIcon />{address}</a>
        <a className="mobile-code" href={profile.github} target="_blank" rel="noreferrer">GitHub <Icon icon="externalLink" size="sm" /></a>
        <a href="#intro">맨 위로 <Icon icon="arrowUp" size="sm" /></a>
      </footer>
    </main>
  </div>;
}
