import { PortfolioData } from '../types/portfolio';
import {
  fieldChatbot, s1Readers, accessControllerPlatform, mudflatSafety, networkPacketAnalyzer,
  robotWebService, ros_slam_navigation,
} from './projects';

export const portfolioData: PortfolioData = {
  profile: {
    name: '김건',
    title: 'Computer Engineer',
    email: 'kg354654932@gmail.com',
    github: 'https://github.com/kg3546549',
    phone: import.meta.env?.RESUME_PHONE ?? '',
    location: '서울, 대한민국',
    avatar: 'images/profile.png',
  },
  about: {
    introduction: '에스원에서 출입 제어장치의 펌웨어를 개발하며 경력을 시작했습니다. 지금은 임베디드 개발 경험을 바탕으로 웹과 앱을 만들고, 이동 로봇의 제어와 자율주행을 연구합니다.',
    highlights: [
      '임베디드 · STM32 기반 출입 제어장치의 센서 처리와 RK3399 기반 얼굴리더 펌웨어 개발',
      '웹·앱 · 현장 장비를 관리하는 웹 관제 시스템과 펌웨어 원격 업데이트 앱 개발',
      '로보틱스 · ROS1 이동 로봇의 주행 명령과 LiDAR·카메라 데이터 중계',
    ],
  },
  career: [
    {
      company: '(주)에스원',
      position: '카드리더 펌웨어 엔지니어',
      duration: '2022.01 - 현재',
      description:
        '카드리더·지문리더·얼굴리더의 펌웨어를 개발합니다. RS422 통신 분석 도구로 리더기의 요청과 응답을 대조해 장애 원인을 추적하고, 통신 처리 로직을 수정했습니다.',
      projects: [
        'ISO 14443 A/B RF카드와 NFC·BLE 모바일카드를 함께 읽는 단말 개발',
        'Tmoney·Ezl RF카드와 모바일카드의 인증 사양을 출입 시스템에 적용',
        'ISO 7816으로 보안 모듈(SAM)을 연동해 카드 인증 및 암복호화 처리',
        '복합기/키오스크/POS 연동용 USB Serial 인증 프로토콜 설계',
        'RS232/RS485/RS422/Ethernet 기반 단말 통신 전문 설계 및 안정화',
        '지문인증 단말 개발 및 OTA, Ethernet 기반 기기 관리 프로토콜 개발',
        'RK3399·Ubuntu 기반 얼굴리더 펌웨어 개발, 초기 장애 대응, 이슈 추적 및 개선 개발',
        '현장 통신 장애, 네트워크 드라이버 이슈 원인 분석 및 개선 개발',
      ],
    },
    {
      company: '(주)에스원',
      position: '출입 컨트롤러(ACU) 펌웨어 엔지니어',
      duration: '2019.02 - 2020.07',
      description:
        '현장에서 출입 단말이 응답하지 않을 때 센서 입력, 제어 태스크, 주변 장치 통신을 구간별로 점검했습니다. 장애를 재현해 원인을 좁히고 제어 펌웨어의 이벤트 처리와 통신 로직을 개선했습니다.',
      projects: [
        '센서 이벤트와 출입 요청을 처리하는 RTOS 태스크 및 메시지 큐 설계',
        'CAN·M-LAN·RS422로 연결된 센서와 주변 장치의 응답 분석 및 제어 기능 개선',
        'Ethernet 기반 출입제어 소프트웨어 연동 사양 설계 및 개발',
        'Wi-Fi / RS232 기반 기기 설정용 모바일 앱 연동 개발',
        '부트로더와 다운로드 프로토콜을 이용한 펌웨어 업데이트 설계',
      ],
    },
  ],
  education: [
    {
      school: '숭실대학교 IT대학',
      major: '디지털미디어학과',
      duration: '2024.03 - 현재',
      status: '3학년 재학중',
    },
    {
      school: '청주공업고등학교',
      major: '컴퓨터전자과',
      duration: '2016.03 - 2019.02',
      status: '졸업',
    },
  ],
  military: [
    {
      organization: '육군 제8기동사단',
      position: '정보통신대대 정보보호병 병장 만기전역',
      duration: '2020.07 - 2022.01',
      description:
        'UTM, NAC 등 보안 장비 운용과 통신 환경 대응 경험을 바탕으로 이후 현장 장애 분석과 운영 안정화 역량의 기반을 쌓았습니다.',
    },
  ],
  techStack: [
    {
      category: 'Embedded',
      technologies: [
        {
          name: 'C / C++',
          level: 'Advanced',
          badges: [
            'https://img.shields.io/badge/C-00599C?style=flat-square&logo=C&logoColor=white',
            'https://img.shields.io/badge/C%2B%2B-00599C?style=flat-square&logo=Cplusplus&logoColor=white',
          ],
        },
        {
          name: 'uC/OS-II',
          level: 'Advanced',
          badges: [],
        },
        {
          name: 'Bare-metal',
          level: 'Advanced',
          badges: [],
        },
        {
          name: 'Linux',
          level: 'Intermediate',
          badges: ['https://img.shields.io/badge/Linux-000000?style=flat-square&logo=Linux&logoColor=white'],
        },
      ],
    },
    {
      category: 'AI · 서비스',
      technologies: [{ name: 'RAG' }, { name: 'TypeScript' }, { name: 'PostgreSQL' }, { name: 'pgvector' }, { name: 'SSE' }],
    },
    {
      category: 'Application',
      technologies: [
        {
          name: 'C# · WPF',
        },
        {
          name: 'Flutter',
          level: 'Advanced',
          badges: ['https://img.shields.io/badge/Flutter-02569B?style=flat-square&logo=Flutter&logoColor=white'],
        },
        {
          name: 'Qt',
          level: 'Intermediate',
          badges: [],
        },
        {
          name: 'Electron.js',
          level: 'Intermediate',
          badges: ['https://img.shields.io/badge/Electron-47848F?style=flat-square&logo=electron&logoColor=white'],
        },
        {
          name: 'React.js',
          level: 'Intermediate',
          badges: ['https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=React&logoColor=white'],
        },
      ],
    },
    {
      category: 'Tools',
      technologies: [
        { name: 'Git', level: 'Advanced' },
        { name: 'Docker', level: 'Intermediate' },
        { name: 'IAR Embedded Workbench', level: 'Advanced' },
        { name: 'STM32CubeIDE', level: 'Intermediate' },
        { name: 'Altium Designer', level: 'Intermediate' },
      ],
    },
  ],
  achievements: [
    {
      title: '2018 전국기능경기대회\n공업전자기기 동메달',
      organization: '고용노동부',
      date: '2018.10',
      description: `공업전자기기 분야에서 전국 3위를 차지하여 동메달을 수상하였습니다.
대회에서는 PWM 측정기 회로 설계, 납땜, 로봇 팔 시스템 펌웨어 개발, 인형뽑기 회로 설계 및 조립 등 다양한 전자기기 제작 기술을 연마하였습니다.`,
      link: 'https://www.ccdailynews.com/news/articleView.html?idxno=980916',
      youtubeLink: 'https://www.youtube.com/watch?v=heukxeQGX0Q',
    },
    {
      title: '2018 충북기능경기대회\n공업전자기기 금메달',
      organization: '충청북도 교육청',
      date: '2018.10',
      description: '공업전자기기 분야에서 충북 1위를 차지하여 금메달을 수상하였습니다.',
      link: 'https://www.jbnews.com/news/articleView.html?idxno=837057',
    },
    {
      title: '2017 전국기능경기대회\n공업전자기기 장려상',
      organization: '고용노동부',
      date: '2017.10',
      description: `공업전자기기 분야에서 전국 5위를 차지하여 장려상을 수상하였습니다.
전자호구 회로 설계, 납땜 및 조립, 식물공장 제어 시스템 펌웨어 개발, 엘레베이터 제어기 회로 설계 및 조립 등 다양한 전자기기 제작 기술을 평가받았습니다.`,
      link: 'https://www.ccdailynews.com/news/articleView.html?idxno=980916',
    },
    {
      title: '2017 전국 고교생 전자CAD \n기술대회 대상',
      organization: '한국폴리텍대학교, 나인플러스IT, 고용노동부',
      date: '2017.07',
      description: '전국 고교생 전자CAD 기술대회 대상',
    },
    {
      title: '2017 충북기능경기대회\n공업전자기기 동메달',
      organization: '충청북도 교육청',
      date: '2017.04',
      description: '공업전자기기 분야에서 충북 3위를 차지하여 동메달을 수상하였습니다.',
    },
  ],
  languages: [
    {
      language: 'English',
      exam: 'OPIc',
      level: 'IM2',
      description: '업무 협업 및 기술 문서 독해가 가능한 수준의 영어 커뮤니케이션 역량을 보유하고 있습니다.',
    },
    {
      language: 'Japanese',
      exam: 'SJPT',
      level: 'Level 6',
      description: '2024년 일본 SECOM 방문단에 관제센터와 주요 시설을 안내하고 일본어 동시통역을 맡았습니다.',
    },
  ],
  activities: [
    {
      title: '전국기능경기대회 공업전자기기 심사위원',
      organization: '한국산업인력공단',
      duration: '2026',
      description: '전국대회 공업전자기기 직종 심사',
      type: 'Judge',
    },
    {
      title: '지방기능경기대회 공업전자기기 심사위원',
      organization: '한국산업인력공단',
      duration: '2022, 2023, 2026',
      description: '공업전자기기 직종 심사위원 및 과제 출제',
      type: 'Judge',
    },
  ],
  projects: [
    fieldChatbot,
    s1Readers,
    accessControllerPlatform,
    mudflatSafety,
    networkPacketAnalyzer,
    robotWebService,
    ros_slam_navigation,
  ],
  thankYou: {
    message: '출입 제어장치 펌웨어로 시작해 웹·앱과 로보틱스로 개발 영역을 넓혀 가고 있는 김건입니다.',
  },
};
