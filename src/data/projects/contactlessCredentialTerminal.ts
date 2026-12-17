import type { ReaderProduct } from '../../types/portfolio';

export const cardReader: ReaderProduct = {
  id: 'project-03',
  title: '카드리더 개발',
  photo: {
    src: '/images/WorkProject/contactless-mobile-card-terminal/s1-card-reader.jpeg',
    alt: '에스원 고급형 카드리더 제품군',
    model: '고급형 CDR-10010',
    manual: 'https://www.s1.co.kr/customer/manual/554',
  },
  summary: 'RF카드·모바일카드 인증과 무인단말 연동, 현장 카드리더 약 2만 대의 펌웨어 업데이트 지원',
  work: [
    {
      label: 'RF카드와 모바일카드 인증',
      text: 'STM32에서 SPI로 RFID·NFC 칩을 제어해 ISO 14443 A/B 규격의 RF카드를 읽었습니다. 같은 단말에서 NFC·BLE 모바일카드도 인증할 수 있도록 Tmoney·Ezl과 고객사별 카드 사양에 맞춰 인증 절차를 구현했습니다.',
    },
    {
      label: '보안 모듈 연동',
      text: 'ISO 7816으로 보안 모듈(SAM)과 인증 데이터를 주고받고 암복호화 처리를 구현했습니다. 카드를 읽지 못한 경우와 인증 중 비정상 응답을 받은 경우를 구분해 재시도 조건을 정했습니다.',
    },
    {
      id: 'project-04',
      label: '무인단말 연동',
      text: '복합기·키오스크·POS와 카드리더 사이의 USB 시리얼 통신 규격을 설계했습니다. 단말 상태를 주기적으로 조회하고, 응답이 늦거나 누락될 때의 대기 시간과 재전송 규칙을 정했습니다. PC에서 응답을 분석할 수 있도록 Electron 연동 앱도 개발했습니다.',
    },
    {
      id: 'firmware',
      label: '원격 펌웨어 업데이트',
      text: '기존 외주 프로그램은 현장에서 문제가 생겨도 직접 수정하기 어려웠습니다. C#과 WPF로 원격 업데이트 도구를 새로 개발해 현장 카드리더 약 2만 대의 펌웨어 업그레이드를 지원했습니다.',
    },
  ],
};
