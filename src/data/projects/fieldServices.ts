import content from '../content.json';
import type { Project } from '../../types/portfolio';

export const fieldChatbot: Project = {
  title: content.projects.chatbot.title,
  duration: content.projects.chatbot.duration,
  type: 'project',
  techStack: ['RAG', 'TypeScript', 'PostgreSQL', 'pgvector', 'SSE'],
  description: content.projects.chatbot.description,
  highlights: ["기술 문서 검색부터 답변의 근거 확인까지 한 화면에 구현", ...content.projects.chatbot.notes.map(note => note.body)],
};
