import content from '../data/content.json';
import { createContext, useContext, type ReactNode } from 'react';
import { VideoLink } from '../components/ProjectVideo';
import { projectGroup, projectSummary } from '../data/projectPresentation';
import { portfolioData } from '../data/portfolioData';
import { robotWebService, ros_slam_navigation, networkPacketAnalyzer } from '../data/projects';
import { pageNo, pages, paper, paperTitle, unityTitle } from './content';

const { profile, career } = portfolioData;
const monitoring = '/images/ToyProject/robot-monitoring-system/';
const PagePosition = createContext<number | undefined>(undefined);

function RailGroup({ title, children }: { title: string; children: ReactNode }) {
  return <div className="rail-group"><h3>{title}</h3><div>{children}</div></div>;
}

function Heading({ section, num }: { section: string; num: number }) {
  const position = useContext(PagePosition);
  return <div className="folio"><span>{section}</span><span>{pageNo(position ?? num)}</span></div>;
}

function Footer({ children }: { children: ReactNode }) {
  return <div className="sheet-footer">{children}</div>;
}

function Entry({ date, title, children }: { date: string; title: string; children?: ReactNode }) {
  return <div className="cv-entry"><span>{date}</span><div><h3>{title}</h3>{children && <p>{children}</p>}</div></div>;
}

export function Resume({ email }: { email: string }) {
  return (
    <div className="sheet cv">
      <aside className="rail">
        <img className="portrait" src={'/' + profile.avatar} alt={profile.name} />
        <div className="identity">
          <h1>{profile.name}</h1>
          <div>{content.profile.englishName.toUpperCase()}</div>
          <p>{profile.title}</p>
        </div>
        <RailGroup title="연락처">
          <a href={'mailto:' + email}>{email}</a>
          {profile.phone && <a href={'tel:' + profile.phone.replace(/[^+\d]/g, '')}>{profile.phone}</a>}
          <a href={profile.github}>{profile.github.replace('https://', '')}</a>
        </RailGroup>
        <RailGroup title="임베디드">출입 제어·인증 단말 펌웨어</RailGroup>
        <RailGroup title="웹·앱">시설물 관제와 장비 관리 앱 개발</RailGroup>
        <RailGroup title="로보틱스">이동 로봇 원격 제어와 센서 시각화</RailGroup>
        <RailGroup title="어학">
          {portfolioData.languages?.map(item => <div key={item.exam}>{item.language === 'English' ? '영어' : item.language === 'Japanese' ? '일본어' : item.language}　{item.exam} {item.level}</div>)}
          <div>일본 SECOM 방문단 동시통역 (2024)</div>
        </RailGroup>
        <div className="rail-bottom">서울, 대한민국</div>
      </aside>
      <section className="sheet-content">
        <Heading section={[import.meta.env.RESUME_COMPANY, 'Robotics S/W Engineer'].filter(Boolean).join('　 /　 ')} num={0} />
        <div className="cv-intro">
          <h2>{profile.name} · {profile.title}</h2>
          <p>{portfolioData.about.introduction}</p>
        </div>
        <div className="cv-group">
          <h2>주요 경력</h2>
          {career.slice(0, 2).map((role, index) =>
            <Entry key={index} date={role.duration} title={role.company + ' · ' + role.position}>
              {role.description}
            </Entry>)}
        </div>
        <div className="cv-group">
          <h2>로봇 프로젝트와 연구</h2>
          <Entry date="2026.07" title="ICROS 2026 · 웹 기반 로봇 원격 제어">
            제1저자. 웹에서 ROS1 주행 명령을 전송하고 Rosmaster X3 Plus의 센서 데이터를 수신했습니다.
          </Entry>
          <Entry date="2026.07" title="ICROS 2026 · ROS와 Unity 연동">
            공저자. 실제 로봇과 URDF 기반 가상 모델의 이동 및 관절 동기화를 연구했습니다.
          </Entry>
          <Entry date="2025.01 - 2026.01" title="ROS1 기반 지도 생성과 자율주행">
            Gazebo에서 TurtleBot3로 지도를 만들고 AMCL 위치 추정과 move_base 경로 계획을 확인했습니다.
          </Entry>
        </div>
        <div className="cv-group compact">
          <h2>학력과 주요 수상</h2>
          <Entry date="2024.03 - 현재" title="숭실대학교 디지털미디어학과 재학" />
          <Entry date="2018.10" title="전국기능경기대회 공업전자기기 동메달" />
        </div>
        <Footer>{profile.name}　 /　 이력서</Footer>
      </section>
    </div>
  );
}

type CaseProps = {
  index: number;
  label: string;
  shortTitle: ReactNode;
  title: string;
  intro: string;
  facts: [string, ReactNode][];
  children: ReactNode;
  foot: ReactNode;
};

const WebLayout = createContext(false);

export function ProjectStory({ index }: { index: number }) {
  const Study = studies[index - 1];
  return <WebLayout.Provider value><Study /></WebLayout.Provider>;
}

function Case({ index, label, title, shortTitle, facts, intro, children, foot }: CaseProps) {
  if (useContext(WebLayout)) {
    return (
      <div className="web-story">
        <div className="story-facts">
          {facts.map(([title, value]) => <RailGroup key={title} title={title}>{value}</RailGroup>)}
        </div>
        <div className="story-content">
          <h3>{title}</h3>
          <p>{intro}</p>
          {children}
          <Footer>{foot}</Footer>
        </div>
      </div>
    );
  }
  return (
    <div className="sheet study">
      <aside className="rail">
        <div className="case-index">{pageNo(index - 1)}</div>
        <div className="case-name">{shortTitle}</div>
        {facts.map(([title, value]) => <RailGroup key={title} title={title}>{value}</RailGroup>)}
        <div className="rail-bottom">{profile.name}　 /　 {content.profile.englishName.toUpperCase()}</div>
      </aside>
      <section className="sheet-content">
        <Heading section={label} num={index} />
        <div className="case-head"><h2>{title}</h2><p>{intro}</p></div>
        {children}
        <Footer>{foot}</Footer>
      </section>
    </div>
  );
}

function Note({ title, children }: { title: string; children: ReactNode }) {
  return <div className="case-note"><h3>{title}</h3><p>{children}</p></div>;
}

function Figure({ src, label, extra = '', demo }: { src: string; label: string; extra?: string; demo?: 'rcs' | 'slam' }) {
  const interactive = useContext(WebLayout) && demo;
  return <figure className={extra}>
    {interactive ? (
      <video controls playsInline muted preload="none" poster={src} aria-label={label + ' 시연'}
        src={`/apply/demos/${demo}.mp4`} width="720" height={demo === 'slam' ? 960 : 402} />
    ) : <img src={src} alt={label} />}
    <figcaption>{label}{interactive && <a href={`/apply/demos/${demo}.mp4`} target="_blank" rel="noreferrer">시연 영상 열기 ↗</a>}</figcaption>
  </figure>;
}

function Embedded() {
  const story = content.projects.embedded;
  return (
    <Case index={1} label="경력 기술서　 /　 에스원" shortTitle={<>임베디드<br />제어</>} title={story.heading}
      intro={story.description}
      facts={[
        ['업무 범위', <>제어장치 펌웨어<br />통신 프로토콜 설계<br />현장 장애 분석</>],
        ['장치 제어', <>STM32에서 센서 입력을 수집하고 RTOS 태스크로 전달</>],
        ['장애 대응', <>제어장치 내부 이벤트와 주변 장치의 응답을 구분해 추적</>],
      ]} foot="에스원　 /　 출입 제어장치 · 인증 단말">
      <Note title={story.notes[0].heading}>{story.notes[0].body}</Note>
      <Note title={story.notes[1].heading}>{story.notes[1].body}</Note>
      {networkPacketAnalyzer.image && <Figure src={networkPacketAnalyzer.image} label="직접 개발한 통신 분석 도구에서 프로토콜별 패킷을 확인하는 화면" extra="device-tool" />}
      <Note title={story.notes[2].heading}>{story.notes[2].body}</Note>
    </Case>
  );
}

function Teleoperation() {
  const story = content.projects.rcs;
  return (
    <Case index={2} label="로봇 시스템　 /　 원격 제어" shortTitle={<>로봇 원격<br />제어</>} title={story.heading}
      intro={story.description}
      facts={[
        ['연구', <>ICROS 2026 · 제1저자<br />김건, 이강희<br />논문집 211–212쪽</>],
        ['실험 환경', <>Rosmaster X3 Plus<br />Ubuntu 18.04<br />ROS1 Melodic</>],
        ['제어 경로', <>React에서 주행 명령 전송<br />NestJS에서 권한 확인<br />rosbridge로 ROS에 전달</>],
        ['소스 코드', <><a href={robotWebService.github}>웹 클라이언트 ↗</a><a href="https://github.com/kg3546549/SSU-Robot-RCS-Server">제어 서버 ↗</a></>],
      ]} foot={<><a href={paper} target="_blank" rel="noreferrer">ICROS 2026　 /　 WP-1 논문 원문 보기 ↗</a><span className="print-citation">제어로봇시스템학회 학술대회 논문집　 /　 2026.07 · 211–212쪽</span></>}>
      <Figure src={monitoring + 'corridor-scan.jpg'} demo="rcs" label="카메라 영상, LiDAR 스캔과 주행 조작부를 한 화면에 배치한 대시보드" />
      <Note title={story.notes[0].heading}>{story.notes[0].body}</Note>
      <Note title={story.notes[1].heading}>{story.notes[1].body}</Note>
      <div className="reference"><strong>김건 · 이강희　 /　 ICROS 2026</strong><p>{paperTitle}</p></div>
    </Case>
  );
}

function Navigation() {
  const story = content.projects.slam;
  return (
    <Case index={3} label="로봇 프로젝트　 /　 시뮬레이션과 실기" shortTitle={<>SLAM과<br />자율주행</>} title={story.heading}
      intro={story.description}
      facts={[
        ['프로젝트 기간', ros_slam_navigation.duration],
        ['시뮬레이션', <>Gazebo · TurtleBot3<br />ROS1 Melodic · RViz</>],
        ['위치 추정과 주행', <>gmapping · map_server<br />AMCL · move_base</>],
        ['실기 연동', <>Rosmaster X3 Plus<br />LiDAR · Depth Camera</>],
      ]} foot={<a href="https://github.com/kg3546549/virtual-robot-simulator">GitHub　 /　 virtual-robot-simulator ↗</a>}>
      <div className="figures map-pair">
        <Figure src={ros_slam_navigation.previewImage!} demo="slam" label="RViz에서 확인한 센서와 지도" />
        <Figure src={monitoring + 'final-map.jpg'} label="관제 화면의 2D 지도" />
      </div>
      <Note title={story.notes[0].heading}>{story.notes[0].body}</Note>
      <Note title={story.notes[1].heading}>{story.notes[1].body}</Note>
      <Note title={story.notes[2].heading}>{story.notes[2].body}</Note>
      <div className="reference"><strong>관련 논문　 /　 ICROS 2026 · WP-1</strong><p><a href={paper} target="_blank" rel="noreferrer">{paperTitle} ↗</a><span className="print-citation">{paperTitle}</span></p></div>
    </Case>
  );
}

function Unity() {
  const story = content.research;
  return (
    <Case index={4} label="공동 연구　 /　 로봇과 가상 모델" shortTitle={<>ROS와<br />Unity 연동</>} title={story.heading}
      intro={story.description}
      facts={[
        ['연구진', <>방정혁 · 김건 · 이강희<br />숭실대학교<br />ICROS 2026 · 공저</>],
        ['플랫폼', <>Rosmaster X3 Plus<br />Jetson Nano · Ubuntu<br />ROS1 Melodic</>],
        ['모델과 통신', <>Unity · URDF<br />RosSharp · rosbridge<br />geometry_msgs/Twist</>],
      ]} foot="그림 출처　 /　 방정혁 · 김건 · 이강희, ICROS 2026, 그림 1–2">
      <div className="figures unity-pair">
        <Figure src="/apply/research/rossharp-fig-1.jpg" label="URDF 기반 가상 로봇" />
        <Figure src="/apply/research/rossharp-fig-2.jpg" label="Unity의 관절 조작 화면" />
      </div>
      <Note title={story.notes[0].heading}>{story.notes[0].body}</Note>
      <Note title={story.notes[1].heading}>{story.notes[1].body}</Note>
      <Note title={story.notes[2].heading}>{story.notes[2].body}</Note>
      <div className="reference"><strong>방정혁 · 김건 · 이강희　 /　 ICROS 2026</strong><p>{unityTitle}</p></div>
    </Case>
  );
}

const studies = [Embedded, Teleoperation, Navigation, Unity];

function CredentialsPage() {
  const { education, military, achievements, activities, languages } = portfolioData;
  return <div className="sheet cv extended-cv">
    <aside className="rail">
      <div className="case-name">학력과 병역<br />어학</div>
      {education?.map(item => <RailGroup title={item.school} key={item.school}>
        {item.duration}<br />{item.major}<br />{item.status.includes('재학') ? '재학' : item.status}
      </RailGroup>)}
      {military?.map(item => <RailGroup title={item.organization} key={item.organization}>
        {item.duration}<br />{item.position}
      </RailGroup>)}
      <RailGroup title="어학">{languages?.map(item => <div key={item.exam}>{item.language}　{item.exam} {item.level}{item.language === 'Japanese' && <div>{item.description}</div>}</div>)}</RailGroup>
      <div className="rail-bottom">{profile.name}　 /　 {content.profile.englishName.toUpperCase()}</div>
    </aside>
    <section className="sheet-content">
      <Heading section="이력서　 /　 상세 이력" num={1} />
      <div className="cv-group">
        <h2>수상사항</h2>
        {achievements.map(item => <Entry key={item.title} date={item.date} title={item.title.replace(/^\d{4} /, '').replace(/\s+/g, ' ')}>{item.organization}</Entry>)}
      </div>
      <div className="cv-group">
        <h2>외부활동</h2>
        {activities?.map(item => <Entry key={item.title} date={item.duration} title={item.title}>
          {item.organization}<br />{item.description}
        </Entry>)}
      </div>
      <Footer>{profile.name}　 /　 상세 이력</Footer>
    </section>
  </div>;
}

function CatalogPage() {
  const { projects } = portfolioData;
  return <div className="sheet cv project-catalog">
    <aside className="rail">
      <div className="case-name">개발 분야</div>
      <RailGroup title="임베디드">출입 제어·인증 단말 펌웨어</RailGroup>
      <RailGroup title="통신 설계">기기 간 요청·응답 규격 설계와 패킷 분석</RailGroup>
      <RailGroup title="웹·앱">시설물 관제와 원격 업데이트</RailGroup>
      <RailGroup title="로보틱스 연구">ICROS 2026</RailGroup>
      <RailGroup title="제1저자">{paperTitle}</RailGroup>
      <RailGroup title="공저자">{unityTitle}</RailGroup>
      <div className="rail-bottom"><a href={profile.github}>{profile.github.replace('https://', '')}</a></div>
    </aside>
    <section className="sheet-content">
      <Heading section="이력서　 /　 프로젝트 목록" num={2} />
      {(['업무', '소프트웨어', '로보틱스'] as const).map(group => <div className="cv-group" key={group}>
        <h2>{group === '업무' ? '업무 프로젝트' : '개인 프로젝트 · ' + group}</h2>
        {projects.filter(item => projectGroup(item) === group).map(item => <div className="catalog-item" key={item.title}>
          <h3>{item.title}{item.video && <VideoLink video={item.video} compact />}</h3>
          {item.readers ? <div className="catalog-readers">
            {item.readers.map(({ id, title, summary, photo }) => (
              <div key={id}>
                <p><strong>{title}</strong>{summary}</p>
                <figure>
                  <img src={photo.src} alt={photo.alt} />
                  {photo.model && <figcaption>{photo.model}</figcaption>}
                </figure>
              </div>
            ))}
          </div> : <p>{projectSummary(item)}</p>}
        </div>)}
      </div>)}
      <Footer>김건　 /　 프로젝트 목록</Footer>
    </section>
  </div>;
}

export function DocumentPage({ index, email, position }: { index: number; email: string; position?: number }) {
  if (index === 0) return <Resume email={email} />;
  if (index === 7) return <CredentialsPage />;
  if (index === 8) return <CatalogPage />;
  const Study = studies[index - 1];
  if (Study) return <PagePosition.Provider value={position}><Study /></PagePosition.Provider>;
  return (
    <div className="sheet original">
      <img src={'/apply/research/wp1-' + (index - 4) + '.jpg'} alt={paperTitle + ' · ' + pages[index].name} />
    </div>
  );
}
