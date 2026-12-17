import type { Project } from '../types/portfolio';

export function ProjectImplementation({ sections }: { sections: NonNullable<Project['implementation']> }) {
  return sections.map(({ heading, body }) => (
    <section className="case-note" key={heading}>
      <h3>{heading}</h3>
      <p>{body}</p>
    </section>
  ));
}
