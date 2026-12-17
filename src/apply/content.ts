import { portfolioData } from '../data/portfolioData';

export const job = import.meta.env.RESUME_JOB ?? '';
export const paper = '/apply/research/ICROS-2026-WP-1.pdf';
export const paperTitle = 'Robot Control System 웹 기반 실시간 로봇 모니터링 및 제어에 관한 연구';
export const unityTitle = 'RosSharp을 이용한 ROS와 Unity의 유기적 연동에 관한 연구';
export const email = portfolioData.profile.email;
export const motivation = import.meta.env.RESUME_MOTIVATION ?? '';

export const palettes = [
  { name: '클래식 블루', rail: '#013B90', accent: '#006EC8', point: '#F8302A' },
  { name: '미드나이트', rail: '#15243C', accent: '#285ACA', point: '#6BB6FF' },
  { name: '딥 틸', rail: '#074D51', accent: '#006E69', point: '#5BDBBB' },
  { name: '그래파이트', rail: '#292E35', accent: '#445569', point: '#FF7F49' },
  { name: '포레스트', rail: '#194A38', accent: '#246D4C', point: '#D4E769' },
  { name: '인디고', rail: '#322E70', accent: '#5347BA', point: '#C5ABFA' },
  { name: '버건디', rail: '#65233D', accent: '#9C2E52', point: '#FFB7AA' },
  { name: '테라코타', rail: '#793B2A', accent: '#A04320', point: '#F7C47C' },
  { name: '페트롤', rail: '#103F5B', accent: '#07678B', point: '#72D8E8' },
  { name: '흑백', rail: '#202124', accent: '#343638', point: '#B9BCC3' },
];

export const pages = [
  { id: 'resume', name: '이력서' },
  { id: 'embedded', name: '임베디드 제어' },
  { id: 'rcs', name: '로봇 원격 제어' },
  { id: 'slam', name: 'SLAM과 자율주행' },
  { id: 'unity', name: 'ROS와 Unity 연동' },
  { id: 'paper-1', name: '논문 원문 1' },
  { id: 'paper-2', name: '논문 원문 2' },
  { id: 'credentials', name: '학력·병역·수상·어학·활동' },
  { id: 'catalog', name: '전체 프로젝트 목록' },
];

export const pageNo = (index: number) => String(index + 1).padStart(2, '0');
export type Palette = typeof palettes[number];
export type Scope = 'resume' | 'portfolio' | 'all' | 'single';

export function printPages(scope: Scope, withPaper: boolean, current: number, detailed = false) {
  const order = detailed ? [0, 7, 8, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
  return order.filter(index => {
    if (scope === 'single') return index === current;
    if (scope === 'resume') return index === 0 || index >= 7;
    if (index >= 7) return scope === 'all';
    if (index >= 5 && !withPaper) return false;
    return scope === 'all' || index > 0;
  });
}
