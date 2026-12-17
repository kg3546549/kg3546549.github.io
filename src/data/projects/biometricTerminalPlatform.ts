import content from '../content.json';
import type { ReaderProduct } from '../../types/portfolio';

export const fingerprintReader: ReaderProduct = {
  id: 'finger-reader',
  title: content.projects.readers.products[1].title,
  photo: {
    src: content.media.fingerReader || '/images/WorkProject/biometric-terminal-stabilization/s1-finger-reader.jpg',
    alt: '지문 센서와 숫자 키패드가 있는 에스원 지문리더',
  },
  summary: 'STM32 기반 지문 인증과 Ethernet 장비 관리, OTA 구현',
  work: content.projects.readers.products[1].work,
};

export const faceReader: ReaderProduct = {
  id: 'project-05',
  title: content.projects.readers.products[2].title,
  photo: {
    src: content.media.faceReader || '/images/WorkProject/biometric-terminal-stabilization/s1-face-reader.png',
    alt: '카메라와 인증 화면을 갖춘 에스원 얼굴리더',
  },
  summary: 'RK3399·Ubuntu 기반 얼굴 인증 화면과 서버 연동 개발, 초기 장애 분석 및 개선',
  work: content.projects.readers.products[2].work,
};
