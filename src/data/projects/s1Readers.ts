import content from '../content.json';
import type { Project } from '../../types/portfolio';
import { cardReader } from './contactlessCredentialTerminal';
import { faceReader, fingerprintReader } from './biometricTerminalPlatform';

const readers = [cardReader, fingerprintReader, faceReader];

export const s1Readers = {
  title: content.projects.readers.title,
  type: 'project',
  duration: '2022.01 - 현재',
  description: 'RF카드와 모바일카드를 읽는 카드리더, 지문리더, 얼굴리더의 펌웨어를 개발했습니다. 인증 처리와 상위 시스템 연동을 맡고, 현장에서 발견된 장애를 재현해 펌웨어를 개선했습니다.',
  techStack: ['STM32', 'uC/OS-II', 'RK3399', 'Ubuntu', 'Qt', 'C', 'C++', 'C#', 'WPF'],
  image: cardReader.photo.src,
  highlights: readers.map(reader => reader.summary),
  readers,
} satisfies Project;
