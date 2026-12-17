import {
  fieldChatbot, s1Readers, accessControllerPlatform, mudflatSafety, networkPacketAnalyzer,
  robotWebService, ros_slam_navigation,
} from './projects';
import type { Project } from '../types/portfolio';

const summaries = new Map<Project, string>([
  [fieldChatbot, '기술문서 검색과 근거 인용을 연결한 현장 질의응답'],
  [s1Readers, '카드리더·지문리더·얼굴리더 펌웨어 개발과 현장 장애 대응'],
  [accessControllerPlatform, '센서 이벤트 처리와 주변 장치의 응답 장애 분석'],
  [mudflatSafety, '공공디자인 파일럿 도입형 과제 · 제어기와 웹 관제 시스템 설계·구현'],
  [networkPacketAnalyzer, '단말과 관리 서버의 요청·응답 패킷을 대조해 통신 오류 추적'],
  [robotWebService, '웹 조이스틱으로 이동 로봇을 제어하고 LiDAR와 카메라로 주행 확인'],
  [ros_slam_navigation, '지도 생성, AMCL 위치 추정과 목표 지점까지의 경로 계획'],
]);

export function projectSummary(project: Project) {
  return summaries.get(project) ?? project.highlights[0] ?? project.description;
}

export function projectGroup(project: Project) {
  if (project.type === 'project') return '업무';
  return project === robotWebService || project === ros_slam_navigation ? '로보틱스' : '소프트웨어';
}
