import content from './content.json';
import {
  fieldChatbot, s1Readers, accessControllerPlatform, mudflatSafety, networkPacketAnalyzer,
  robotWebService, ros_slam_navigation,
} from './projects';
import type { Project } from '../types/portfolio';

const templates: Record<string, Project> = {
  chatbot: fieldChatbot, readers: s1Readers, embedded: accessControllerPlatform, mudflat: mudflatSafety,
  packets: networkPacketAnalyzer, rcs: robotWebService, slam: ros_slam_navigation,
};

type Entry = {
  key: string; group: string; drawing: string; thumbnail: string; detail: string;
  body?: { title: string; duration: string; summary: string; description: string; highlights: string[]; link: string };
};
const groups = ['업무', '소프트웨어', '로보틱스'];
const meta = new Map<Project, Entry>();
export const catalog = (content.catalog as Entry[]).slice()
  .sort((a,b) => groups.indexOf(a.group) - groups.indexOf(b.group))
  .map(entry => {
    const project: Project = entry.body
      ? { ...entry.body, image: entry.detail, type: entry.group === '업무' ? 'project' : 'toy', techStack: [] }
      : templates[entry.key];
    meta.set(project, entry);
    return { ...entry, project };
  });
export const displayProjects = catalog.map(({ project, group }) => {
  const type = group === '업무' ? 'project' : 'toy';
  if (project.type === type) return project;
  const copy: Project = { ...project, type };
  meta.set(copy, meta.get(project)!);
  return copy;
});

export function projectSummary(project: Project) {
  const entry = meta.get(project);
  return entry?.body?.summary ?? content.projects[entry?.key as keyof typeof content.projects]?.summary
    ?? project.highlights[0] ?? project.description;
}

export function projectGroup(project: Project) {
  return meta.get(project)?.group ?? (project.type === 'project' ? '업무' : '소프트웨어');
}
