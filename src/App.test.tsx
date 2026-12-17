import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('portfolio', () => {
  it('links the hero action to the project section', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Computer Engineer/);
    expect(screen.getByRole('link', { name: '프로젝트 보기' })).toHaveAttribute('href', '#projects');
    expect(screen.getByRole('region', { name: 'Selected work.' })).toHaveAttribute('id', 'projects');
  });

  it('filters projects by category and restores the complete list', () => {
    render(<App />);
    const projects = within(screen.getByRole('region', { name: 'Selected work.' }));

    expect(projects.getAllByRole('article')).toHaveLength(7);
    fireEvent.click(projects.getByRole('radio', { name: '업무 3' }));
    expect(projects.getAllByRole('article')).toHaveLength(3);
    expect(projects.queryByRole('heading', { name: 'ROS 기반 SLAM 및 Navigation' })).not.toBeInTheDocument();
    fireEvent.click(projects.getByRole('radio', { name: '개인 4' }));
    expect(projects.getAllByRole('article')).toHaveLength(4);
    expect(projects.getByRole('heading', { name: 'ROS 기반 SLAM 및 Navigation' })).toBeInTheDocument();
    fireEvent.click(projects.getByRole('radio', { name: '전체 7' }));
    expect(projects.getAllByRole('article')).toHaveLength(7);
  });
});
