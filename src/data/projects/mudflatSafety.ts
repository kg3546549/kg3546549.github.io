import content from '../content.json';
import type { Project } from '../../types/portfolio';

export const mudflatSafety: Project = {
  title: content.projects.mudflat.title,
  type: 'toy',
  duration: content.projects.mudflat.duration,
  video: {
    youtubeId: 'L91VWTd3Ep8',
    title: '2026 공공디자인 파일럿 | 밀물이 들어오는 걸 알아챌 수 있을까?',
    channel: '한국공예·디자인문화진흥원(KCDF)',
  },
  techStack: ['ESP32-S3', 'PlatformIO', 'WebSocket', 'NestJS', 'React', 'PostgreSQL', 'Prisma'],
  description: content.projects.mudflat.description,
  highlights: [
    '조위 예측과 현장 높이 기준으로 최대 7일치 시간표를 생성하고 제어기에 저장',
    'ESP32-S3에서 시간대별 신호등 색상과 LED 패널의 복귀 시각·남은 시간 제어',
    '웹 관제 화면과 서버를 개발하고 장비별 명령·실행 이력을 DB에 저장',
    'WebSocket 기반 원격 제어, Web CLI 진단 및 펌웨어 OTA 업데이트 구현',
  ],
  implementation: content.projects.mudflat.implementation,
};
