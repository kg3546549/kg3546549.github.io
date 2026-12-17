import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { portfolioData } from '../data/portfolioData';
import { ApplicationDocument } from './ApplicationExport';

const { projects, profile } = portfolioData;

describe('application print layout', () => {
  it('keeps the edited letter and chosen projects on separate sheets', () => {
    const selected = projects.filter(project => project.type === 'project');
    const { container } = render(
      <ApplicationDocument letter="지원용 소개" target="펌웨어 개발" selected={selected} contact />,
    );
    const pages = container.querySelectorAll('section');
    expect(pages).toHaveLength(1 + Math.ceil(selected.length / 2));
    expect(pages[pages.length - 1]).toHaveTextContent(selected.at(-1)!.title);
    expect(pages[0]).toHaveTextContent('지원용 소개');
    expect(pages[0].querySelector('article')).toBeNull();
    expect(pages[1].querySelectorAll('article')).toHaveLength(2);
    selected.forEach((project, index) => {
      expect(pages[1 + Math.floor(index / 2)]).toHaveTextContent(project.title);
    });
    for (const page of pages) {
      expect(page).toHaveTextContent('펌웨어 개발');
      expect(page).toHaveTextContent(profile.email);
    }
    expect(container.querySelector('address')).toHaveTextContent(profile.email);
  });

  it('hides contact details and uses a still frame for a single demo', () => {
    const demo = projects.find(project => project.previewImage)!;
    const { container } = render(
      <ApplicationDocument letter="" target="" selected={[demo]} contact={false} />,
    );
    expect(container.querySelectorAll('section')).toHaveLength(1);
    expect(container).not.toHaveTextContent('자기소개서');
    expect(container.querySelector('address')).toBeNull();
    expect(container).not.toHaveTextContent(profile.email);
    expect(container.querySelector('img')).toHaveAttribute('src', demo.previewImage);
  });

  it('does not add an empty portfolio page for a letter alone', () => {
    const { container } = render(
      <ApplicationDocument letter="자기소개 본문" target="" selected={[]} contact={false} />,
    );
    expect(container.querySelectorAll('section')).toHaveLength(1);
    expect(container).not.toHaveTextContent('포트폴리오');
    expect(container).toHaveTextContent('자기소개 본문');
  });
});
