import content from './content.json';
import {
  fieldChatbot, s1Readers, accessControllerPlatform, mudflatSafety, networkPacketAnalyzer,
  robotWebService, ros_slam_navigation,
} from './projects';
import type { Project } from '../types/portfolio';

const summaries = new Map<Project, string>([
  [fieldChatbot, content.projects.chatbot.summary],
  [s1Readers, content.projects.readers.summary],
  [accessControllerPlatform, content.projects.embedded.summary],
  [mudflatSafety, content.projects.mudflat.summary],
  [networkPacketAnalyzer, content.projects.packets.summary],
  [robotWebService, content.projects.rcs.summary],
  [ros_slam_navigation, content.projects.slam.summary],
]);

export function projectSummary(project: Project) {
  return summaries.get(project) ?? project.highlights[0] ?? project.description;
}

export function projectGroup(project: Project) {
  if (project.type === 'project') return '업무';
  return project === robotWebService || project === ros_slam_navigation ? '로보틱스' : '소프트웨어';
}
