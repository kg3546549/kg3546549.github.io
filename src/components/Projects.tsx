import { lazy, Suspense, useState } from 'react';
import { ProjectVideo } from './ProjectVideo';
import { projectGroup, projectSummary } from '../data/projectPresentation';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Icon } from '@astryxdesign/core/Icon';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import type { Project } from '../types/portfolio';

const ProjectContent = lazy(() => import('./ProjectContent'));

const categoryNames = {
  project: '업무',
  toy: '개인',
  research: '연구',
} satisfies Record<Project['type'], string>;

function ProjectMedia({ project, detail = false }: { project: Project; detail?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const image = project.image;
  if (!image) return null;

  const isAnimation = Boolean(project.previewImage);
  const source = playing ? image : (project.previewImage ?? image);
  return (
    <div className={detail ? 'detail-media' : 'project-media'}>
      <img src={source} alt={detail ? project.title : ''} loading="lazy" decoding="async" />
      {isAnimation && detail && (
        <Button
          className="media-control"
          variant="secondary"
          label={playing ? '데모 정지' : '데모 재생'}
          aria-pressed={playing}
          onClick={() => setPlaying(!playing)}
        />
      )}
    </div>
  );
}

function ProjectRow({ project, featured, onOpen }: {
  project: Project;
  featured: boolean;
  onOpen: () => void;
}) {
  return (
    <article className={featured ? 'project-row project-featured' : 'project-row'}>
      {project.image ? (
        <ProjectMedia project={project} />
      ) : (
        <div className="project-media project-media-empty" aria-hidden="true"><Icon icon="wrench" /></div>
      )}
      <div className="project-copy">
        <p className="project-meta">{project.type === 'toy' ? '개인 · ' + projectGroup(project) : categoryNames[project.type]} <span>{project.duration}</span></p>
        <h3>{project.title}</h3>
        <p className="project-description">{project.description}</p>
      </div>
      <Button
        className="project-opener"
        variant="secondary"
        label={`${project.title} 상세 보기`}
        icon={<Icon icon="chevronRight" />}
        isIconOnly
        aria-haspopup="dialog"
        onClick={onOpen}
      />
    </article>
  );
}

export function Projects({ projects }: { projects: Project[] }) {
  const filters = [
    { value: 'all', label: '전체', count: projects.length },
    ...Object.entries(categoryNames).map(([value, label]) => ({
      value, label, count: projects.filter((project) => project.type === value).length,
    })).filter(({ count }) => count > 0),
  ];
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Project | null>(null);
  const visible = filter === 'all' ? projects : projects.filter((project) => project.type === filter);

  function changeDialog(open: boolean) {
    if (!open) setSelected(null);
  }

  return (
    <section id="projects" className="page-section" aria-labelledby="projects-title">
      <div className="section-heading project-heading">
        <div>
          <p className="eyebrow">프로젝트</p>
          <h2 id="projects-title" lang="en">Selected work<span>.</span></h2>
        </div>
        <SegmentedControl className="project-filters" label="프로젝트 분류" value={filter} onChange={setFilter}>
          {filters.map(({ value, label, count }) => (
            <SegmentedControlItem value={value} label={`${label} ${count}`} key={value} />
          ))}
        </SegmentedControl>
      </div>
      <div className="project-list">
        {visible.map((project, index) => (
          <ProjectRow
            key={project.title}
            project={project}
            featured={index === 0 && project === projects[0]}
            onOpen={() => setSelected(project)}
          />
        ))}
      </div>

      <Dialog isOpen={Boolean(selected)} onOpenChange={changeDialog} width={860} maxHeight="90dvh" padding={0} className="project-dialog">
        {selected && (
          <Layout
            header={(
              <DialogHeader
                className="project-dialog-header"
                title={selected.title}
                subtitle={selected.duration}
                onOpenChange={changeDialog}
                endContentEdgeCompensation="inline"
                hasDivider
              />
            )}
          >
            <LayoutContent className="detail-content">
              {!selected.readers && <ProjectMedia key={selected.title} project={selected} detail />}
              <p>{projectSummary(selected)}</p>
              {selected.video && <ProjectVideo video={selected.video} />}
              <Suspense fallback={<p role="status">프로젝트 내용을 불러오는 중입니다.</p>}>
                <ProjectContent project={selected} />
              </Suspense>
              {(selected.github || selected.link) && (
                <div className="detail-actions">
                  {selected.github && <Button label="GitHub" href={selected.github} target="_blank" rel="noopener noreferrer" endContent={<Icon icon="externalLink" />} />}
                  {selected.link && <Button label="데모 열기" href={selected.link} target="_blank" rel="noopener noreferrer" endContent={<Icon icon="externalLink" />} />}
                </div>
              )}
            </LayoutContent>
          </Layout>
        )}
      </Dialog>
    </section>
  );
}
