import content from './content.json';
import { PortfolioData } from '../types/portfolio';
import {
  fieldChatbot, s1Readers, accessControllerPlatform, mudflatSafety, networkPacketAnalyzer,
  robotWebService, ros_slam_navigation,
} from './projects';

export const portfolioData: PortfolioData = {
  profile: {
    name: content.profile.name,
    title: content.profile.title,
    email: content.profile.email,
    github: content.profile.github,
    phone: import.meta.env?.RESUME_PHONE ?? '',
    location: '서울, 대한민국',
    avatar: 'images/profile.png',
  },
  about: {
    introduction: content.intro.introduction,
    highlights: [
      '임베디드 · STM32 기반 출입 제어장치의 센서 처리와 RK3399 기반 얼굴리더 펌웨어 개발',
      '웹·앱 · 현장 장비를 관리하는 웹 관제 시스템과 펌웨어 원격 업데이트 앱 개발',
      '로보틱스 · ROS1 이동 로봇의 주행 명령과 LiDAR·카메라 데이터 중계',
    ],
  },
  career: content.career,
  education: content.education,
  military: content.military.map(item => ({ ...item, description: '' })),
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
  achievements: content.awards.map(item => ({ ...item, description: item.title })),
  languages: content.languages,
  activities: content.activities.map(item => ({ ...item, type: 'Other' })),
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
