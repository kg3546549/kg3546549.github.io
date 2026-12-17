import content from '../content.json';
import type { ReaderProduct } from '../../types/portfolio';

// Preserve shared URLs for the terminal integration and updater details.
const anchors: Record<number, string> = { 2: 'project-04', 3: 'firmware' };

export const cardReader: ReaderProduct = {
  id: 'project-03',
  title: content.projects.readers.products[0].title,
  photo: {
    src: content.media.cardReader || '/images/WorkProject/contactless-mobile-card-terminal/s1-card-reader.jpeg',
    alt: '에스원 고급형 카드리더 제품군',
    model: '고급형 CDR-10010',
    manual: 'https://www.s1.co.kr/customer/manual/554',
  },
  summary: 'RF카드·모바일카드 인증과 무인단말 연동, 현장 카드리더 약 2만 대의 펌웨어 업데이트 지원',
  work: content.projects.readers.products[0].work.map((task, index) => ({ ...task, id: anchors[index] })),
};
