import type { ReaderProduct } from '../../types/portfolio';

export const fingerprintReader: ReaderProduct = {
  id: 'finger-reader',
  title: '지문리더 개발',
  photo: {
    src: '/images/WorkProject/biometric-terminal-stabilization/s1-finger-reader.jpg',
    alt: '지문 센서와 숫자 키패드가 있는 에스원 지문리더',
  },
  summary: 'STM32 기반 지문 인증과 Ethernet 장비 관리, OTA 구현',
  work: [
    {
      label: '지문 인증 펌웨어',
      text: 'STM32에서 ISO 19794 규격의 지문 데이터를 처리하는 펌웨어를 개발했습니다. uC/OS-II에서 인증 처리와 단말 통신을 나눠 실행하도록 태스크를 구성하고, 태스크 사이에 데이터를 전달하는 큐를 설계했습니다.',
    },
    {
      label: '장비 관리와 장애 대응',
      text: '관리 서버와 지문리더가 Ethernet으로 상태와 제어 명령을 주고받는 프로토콜을 개발했습니다. 설치된 단말의 펌웨어를 원격으로 갱신하는 OTA 기능을 구현하고, 현장에서 발생한 통신 장애를 분석해 개선했습니다.',
    },
  ],
};

export const faceReader: ReaderProduct = {
  id: 'project-05',
  title: '얼굴리더 개발',
  photo: {
    src: '/images/WorkProject/biometric-terminal-stabilization/s1-face-reader.png',
    alt: '카메라와 인증 화면을 갖춘 에스원 얼굴리더',
  },
  summary: 'RK3399·Ubuntu 기반 얼굴 인증 화면과 서버 연동 개발, 초기 장애 분석 및 개선',
  work: [
    {
      label: '인증 화면과 서버 연동',
      text: 'RK3399 기반 얼굴리더의 Ubuntu 환경에서 펌웨어와 Qt 인증 화면을 개발했습니다. 리더와 서버가 얼굴 인증 요청과 결과를 주고받는 통신 규격을 구현하고 현장에서 동작을 확인했습니다.',
    },
    {
      label: '초기 장애 대응',
      text: '도입 초기에 접수된 장애를 재현하고 단말 동작과 서버 응답을 대조해 원인을 추적했습니다. 이슈별로 수정 범위와 진행 상황을 관리하고, 개선한 펌웨어를 현장에 적용했습니다.',
    },
  ],
};
