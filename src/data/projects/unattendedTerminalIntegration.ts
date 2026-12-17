import { Project } from '../../types/portfolio';

export const unattendedTerminalIntegration: Project = {
  title: '무인단말 인증 연동 및 통신 프로토콜 개발',
  type: 'project',
  description:
    '복합기, 키오스크, POS 환경에서 카드리더 인증 프로세스와 USB/Serial 통신 프로토콜을 설계하고 연동 소프트웨어까지 개발했습니다.',
  techStack: [
    'C',
    'C++',
    'USB Serial',
    'RS232',
    'RS485',
    'RS422',
    'Ethernet',
    'Electron',
  ],
  duration: '2022.01 - 현재',
  image: '/images/WorkProject/unattended-terminal-protocol/kiosk.png',
  printImage: '/images/WorkProject/unattended-terminal-protocol/kiosk-print.jpg',
  content: `### 개요
복합기, 키오스크, POS 같은 **무인단말 환경** 에서 카드리더를 안정적으로 연동하기 위해 인증 프로세스와 통신 프로토콜을 설계했습니다.

단말 펌웨어뿐 아니라 **USB/Serial 연동 구조, Polling 기반 제어 방식, 연동용 PC 소프트웨어(Electron.js)** 까지 함께 개발했습니다.

## 내가 맡은 역할
- USB/Serial 기반 무인단말 인증 연동 플랫폼 개발
- RS232/RS485/RS422/Ethernet 기반 단말 통신 프로토콜 설계
- 전문 파싱, 재전송, 타임아웃, 예외 처리 로직 구현
- Serial 통신 기반 통신변환기 모듈 하드웨어 설계
- Serial 연동용 Electron.js 소프트웨어 개발

## 기술 포인트
- **Polling 기반 프로토콜 설계** 및 신뢰도 확보
- **QR Reader / Barcode Reader / Wiegand / HID** 연동 경험
- 단말-상위시스템-주변장치 간 인터페이스 설계
- 운영 환경에서 발생하는 통신 지연, 노이즈, 비정상 응답 대응

`,
  highlights: [
    'USB 시리얼로 카드리더와 키오스크·POS가 인증 요청과 결과를 주고받는 규격 설계',
    '주기적으로 단말 상태를 조회하고 응답 지연과 누락을 구분해 재전송 조건 구현',
    'Electron 기반 연동 프로그램에서 통신 변환기를 통해 리더기 응답을 수신하고 해석',
  ],
};
