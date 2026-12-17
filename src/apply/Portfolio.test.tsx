import '../testCatalog';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Portfolio } from './Portfolio';
import { DocumentPage } from './Documents';
import { email, paper } from './content';
import content from '../data/content.json';
import { portfolioData } from '../data/portfolioData';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const observer = class { observe() {} disconnect() {} unobserve() {} };
  vi.stubGlobal('IntersectionObserver', observer);
  vi.stubGlobal('ResizeObserver', observer);
  HTMLElement.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  vi.unstubAllGlobals();
  history.replaceState(null, '', '/apply/');
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

describe('web portfolio', () => {
  it('keeps the published profile free of editing tools and leads with the field service', () => {
    history.replaceState(null, '', '/?view=documents');
    const { container } = render(<Portfolio address={email} />);
    expect(container.querySelector('.web-mast, .compact-pdf')).toBeNull();
    expect(screen.getByRole('link', { name: '명함 보기' })).toHaveAttribute('href', '/card/');
    expect(screen.getByRole('button', { name: '포트폴리오 PDF 다운로드' })).toBeEnabled();
    expect(container.querySelector('a[href="mailto:' + content.profile.email + '"]')).toBeInTheDocument();
    expect(container.querySelector('article')?.id).toBe('chatbot');
    expect(container.querySelector('#chatbot-story')).toBeVisible();
    for (const job of content.career) {
      expect(container.querySelector('#career')).toHaveTextContent(job.company);
      if (job.chatbot) expect(container.querySelector('#career')).toHaveTextContent(job.chatbot);
    }
    expect(container.querySelector('#intro')).not.toHaveTextContent('2만');
    expect(container.querySelector('#role')).toHaveTextContent(content.profile.name + ' · ' + content.profile.title);
    expect(container.querySelector('#tech')).toBeNull();
    expect(container.querySelector('#activities')).not.toHaveTextContent('통역');
    expect(container.querySelector('#awards')).not.toHaveTextContent('2016');
    expect(container.querySelector('#chatbot-story')).not.toHaveTextContent('60 / 60');
    expect(container.querySelector('#chatbot-story')).toHaveTextContent(content.projects.chatbot.status);
    expect(container.querySelector('#activities')).toHaveTextContent(content.activities[0].title);
    for (const lang of content.languages) if (lang.description) expect(container.querySelector('#languages')).toHaveTextContent(lang.description);
    expect(screen.getByText('업무 프로젝트')).toBeVisible();
    expect(screen.getByText('개인 프로젝트')).toBeVisible();
  });

  it('opens the bookmarked project, keeps the paper link and honors reduced motion', () => {
    history.replaceState(null, '', '/apply/?color=01#slam');
    const { container } = render(<Portfolio address={email} openDocuments={() => {}} />);
    expect(screen.getByRole('button', { name: content.projects.slam.title })).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelector('video')).toHaveAttribute('src', '/apply/demos/slam.mp4');
    expect(container.querySelector('video')).toHaveAttribute('preload', 'none');
    expect(container.querySelector('#slam a[href="' + paper + '"]')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '로봇 팔 일시정지' })).not.toBeInTheDocument();
  });

  it('keeps a distinct drawing per project and pairs each reader with its own photo', () => {
    const { container } = render(<Portfolio address={email} />);
    const drawings = container.querySelectorAll('.project-row svg[data-drawing]');
    expect(new Set(Array.from(drawings, svg => svg.getAttribute('data-drawing'))).size).toBe(7);
    expect(new Set(Array.from(drawings, svg => svg.innerHTML)).size).toBe(7);
    fireEvent.click(screen.getByRole('button', { name: content.projects.readers.title }));
    const readers = container.querySelector('#s1-readers-story')!;
    expect(Array.from(readers.querySelectorAll('h4'), h => h.textContent)).toEqual(content.projects.readers.products.map(p => p.title));
    expect(Array.from(readers.querySelectorAll<HTMLImageElement>('.reader-product img'), img => img.src.split('/').at(-1)))
      .toEqual(['s1-card-reader.jpeg', 's1-finger-reader.jpg', 's1-face-reader.png']);
    expect(readers).toHaveTextContent('CDR-10010');
    for (const reader of content.projects.readers.products) {
      for (const task of reader.work) expect(readers).toHaveTextContent(task.text);
    }
    expect(container).not.toHaveTextContent(/비접촉 카드|클라우드 접속 장애|xv6/i);
    expect(container.querySelector('#intro')).toHaveTextContent(content.intro.introduction);
    for (const field of content.intro.domains) expect(container.querySelector('#intro')).toHaveTextContent(field.text);
    expect(container.querySelector('#project-12 .selected-packet')).toBeInTheDocument();
    expect(container.querySelector('#project-12 .payload')).toBeInTheDocument();
    expect(container).not.toHaveTextContent(/APDU/);
  });

  it.each(['project-03', 'project-04', 'firmware', 'finger-reader', 'project-05'])('opens the grouped reader project at the previous #%s link', id => {
    history.replaceState(null, '', '/#' + id);
    const { container } = render(<Portfolio address={email} />);
    expect(container.querySelector('#' + id)).toBeVisible();
    expect(screen.getByRole('button', { name: content.projects.readers.title })).toHaveAttribute('aria-expanded', 'true');
  });

  it('groups personal work, keeps both robotics papers and links the pilot video without exposing the private repository', () => {
    const { container } = render(<Portfolio address={email} />);
    fireEvent.click(screen.getByRole('button', { name: '개인 4' }));
    expect(container.querySelectorAll('.work-category')).toHaveLength(2);
    const robotics = container.querySelector('#rcs')!.closest('.work-group')!;
    expect(robotics.querySelectorAll('article')).toHaveLength(2);
    expect(robotics.querySelectorAll('.publications h3')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: content.projects.mudflat.title }));
    const story = container.querySelector('#mudflat-story');
    expect(story).toHaveTextContent(content.projects.mudflat.description);
    for (const part of content.projects.mudflat.implementation) {
      expect(story).toHaveTextContent(part.heading);
      expect(story).toHaveTextContent(part.body);
    }
    expect(story?.querySelector('.record-list')).toBeNull();
    expect(container.querySelector('#mudflat')).toHaveTextContent(content.projects.mudflat.summary);
    expect(container.querySelector('#mudflat a[href*="github.com"]')).toBeNull();
    expect(container.querySelector('#mudflat iframe')).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/L91VWTd3Ep8');
    expect(container.querySelector('#mudflat a')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=L91VWTd3Ep8');
    expect(container.querySelector('a[href="' + content.profile.github + '"]')).toBeInTheDocument();
    expect(container.querySelector('#projects')).not.toHaveTextContent(/카드 번호 변환기|이미지 변환 프로그램/);
  });

  it('lists the original portfolio and filters it by work and personal projects', () => {
    const openDocuments = vi.fn();
    render(<Portfolio address={email} openDocuments={openDocuments} />);
    for (const item of portfolioData.projects) expect(screen.getByRole('button', { name: item.title })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '개인 4' }));
    expect(screen.getAllByRole('article')).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: '업무 3' }));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: '전체 7' }));
    expect(screen.getAllByRole('article')).toHaveLength(7);
    fireEvent.click(screen.getAllByRole('button', { name: '이력서 PDF' })[0]);
    expect(openDocuments).toHaveBeenCalledOnce();
  });

  it('links to each section and includes the full employment and activity history', () => {
    const { container } = render(<Portfolio address={email} openDocuments={() => {}} />);
    const links = container.querySelectorAll<HTMLAnchorElement>('nav a');
    expect(links).toHaveLength(8);
    links.forEach(link => expect(container.querySelector(link.hash)).toBeInTheDocument());
    for (const [id, count] of Object.entries({
      career: content.career.length, education: content.education.length + content.military.length,
      awards: content.awards.length, languages: content.languages.length, activities: content.activities.length,
    })) {
      expect(container.querySelectorAll('#' + id + ' .career-row')).toHaveLength(count);
    }
    expect(container.querySelectorAll('#career li')).toHaveLength(content.career.flatMap(item => item.projects).length);
    expect(container.querySelector('.arm-figure')).toBeNull();
  });

  it('uses the original record for both extra A4 pages', () => {
    const { container } = render(<><DocumentPage index={7} email={email} /><DocumentPage index={8} email={email} /></>);
    expect(container.querySelectorAll('.catalog-item')).toHaveLength(7);
    expect(container.querySelectorAll('.catalog-readers strong')).toHaveLength(3);
    expect(container.querySelectorAll('.catalog-readers figure img')).toHaveLength(3);
    expect(container.querySelector('.catalog-readers')).toHaveTextContent('CDR-10010');
    expect(container.querySelector('.catalog-item .project-video-link')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=L91VWTd3Ep8');
    expect(container.querySelector('.catalog-item iframe')).toBeNull();
    expect(container.querySelectorAll('.extended-cv .cv-entry')).toHaveLength(content.awards.length + content.activities.length);
    for (const item of content.languages) expect(container).toHaveTextContent(item.exam + ' ' + item.level);
  });

  it.each([2, 3])('prints stills instead of video controls on case page %i', index => {
    const { container } = render(<DocumentPage index={index} email={email} />);
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('figure img')).toBeInTheDocument();
  });
});
