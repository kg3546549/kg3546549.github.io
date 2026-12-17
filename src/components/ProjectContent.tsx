import { Markdown } from '@astryxdesign/core/Markdown';
import type { Project } from '../types/portfolio';
import { ReaderDetails } from './ReaderDetails';
import { ProjectImplementation } from './ProjectImplementation';

export default function ProjectContent({ project }: { project: Project }) {
  if (project.readers) return <ReaderDetails readers={project.readers} />;
  return (
    <div className="case-study">
      {!project.implementation?.length && project.highlights.length > 0 && (
        <section className="case-highlights" aria-label="주요 기여">
          <h3>주요 기여</h3>
          <ul>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
        </section>
      )}
      <Markdown
        headingLevelStart={2}
        components={{ image: ({ src, alt }) => <img src={src} alt={alt} loading="lazy" decoding="async" /> }}
      >
        {project.content?.trim() || project.description}
      </Markdown>
      {!!project.implementation?.length && <ProjectImplementation sections={project.implementation} />}
    </div>
  );
}
