import { Project } from '../../types/portfolio';

export const cloudConnectionTestTool: Project = {
  title: "클라우드 접속 장애 진단 도구",
  description: "설치 현장에서 단말이 클라우드에 연결되지 않을 때 실패한 단계를 찾도록 접속 과정을 시간순으로 표시했습니다.",
  techStack: [
    "Dart",
    "Flutter",
    "Network Diagnostics",
  ],
  duration: "2024.06",
  github: "",
  // image: "images/cloud-test-tool/main.png",
  content: `### 개요
에스원 클라우드매니저 접속 과정에서 발생하는 통신 문제를 분석하기 위한 **네트워크 접속 진단 도구**입니다.  
디바이스가 클라우드 시스템에 연결되는 전체 Flow를 Timeline 형태로 시각화하여 **현장 설치 기술자들이 장애 원인을 쉽게 파악할 수 있도록 설계**했습니다.

### 기능
- 클라우드 접속 Flow Timeline 표시
- 디바이스 → 클라우드 접속 프로세스 테스트
- DNS, 네트워크, 설정 오류 등 상세 원인 분석

### 구현 내용
Flutter 기반 애플리케이션으로 개발하여 현장 기술자들이  
클라우드 연결 장애 발생 시 **빠르게 원인을 분석하고 대응할 수 있도록 지원**합니다.`,
  highlights: [
    "단말의 클라우드 접속 시도와 각 단계의 결과를 시간순으로 표시",
    "도메인 이름 조회 실패와 네트워크 연결 오류를 구분해 표시",
  ],
  type: "toy"
};
