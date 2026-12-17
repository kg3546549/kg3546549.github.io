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
        <img className="portrait" src={'/' + profile.avatar} alt="김건" />
        <div className="identity">
          <h1>{profile.name}</h1>
          <div>GEON KIM</div>
          <p>{profile.title}</p>
        </div>
        <RailGroup title="연락처">
          <a href={'mailto:' + email}>{email}</a>
          {profile.phone && <a href={'tel:' + profile.phone.replace(/[^+\d]/g, '')}>{profile.phone}</a>}
          <a href={profile.github}>github.com/kg3546549</a>
        </RailGroup>
        <RailGroup title="임베디드">출입 제어·인증 단말 펌웨어</RailGroup>
        <RailGroup title="웹·앱">시설물 관제와 장비 관리 앱 개발</RailGroup>
        <RailGroup title="로보틱스">이동 로봇 원격 제어와 센서 시각화</RailGroup>
        <RailGroup title="어학">
          {portfolioData.languages?.map(item => <div key={item.exam}>{item.language === 'English' ? '영어' : '일본어'}　{item.exam} {item.level}</div>)}
          <div>일본 SECOM 방문단 동시통역 (2024)</div>
        </RailGroup>
        <div className="rail-bottom">서울, 대한민국</div>
      </aside>
      <section className="sheet-content">
        <Heading section={[import.meta.env.RESUME_COMPANY, 'Robotics S/W Engineer'].filter(Boolean).join('　 /　 ')} num={0} />
        <div className="cv-intro">
          <h2>김건 · {profile.title}</h2>
          <p>{portfolioData.about.introduction}</p>
        </div>
        <div className="cv-group">
          <h2>주요 경력</h2>
          <Entry date={career[0].duration} title="에스원 · 인증 단말 펌웨어 및 현장 기술지원">
            2026년 현장 기술지원 AX 프로젝트에서 기술문서를 검색하고 근거를 인용하는 AI 챗봇 에이전트를 개발했습니다. RS422 통신 분석 도구와 RK3399 기반 얼굴리더 펌웨어도 구현했습니다.
          </Entry>
          <Entry date={career[1].duration} title="에스원 · 출입 제어장치 펌웨어 엔지니어">
            센서 입력과 출입 요청을 처리하는 RTOS 태스크를 설계했습니다. 단말 무응답 장애를 재현하고, 내부 이벤트 처리와 CAN·RS422 통신 구간을 나눠 분석해 펌웨어를 수정했습니다.
          </Entry>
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
        <Footer>김건　 /　 이력서</Footer>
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
        <div className="rail-bottom">김건　 /　 GEON KIM</div>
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
  return (
    <Case index={1} label="경력 기술서　 /　 에스원" shortTitle={<>임베디드<br />제어</>} title="장치 제어와 통신 장애 분석"
      intro="출입 제어장치의 센서 입력부터 상위 시스템과의 통신까지 담당했습니다. 단말이 응답하지 않을 때는 장치 내부 처리와 통신 구간을 나누어 원인을 추적했습니다."
      facts={[
        ['업무 범위', <>제어장치 펌웨어<br />통신 프로토콜 설계<br />현장 장애 분석</>],
        ['장치 제어', <>STM32에서 센서 입력을 수집하고 RTOS 태스크로 전달</>],
        ['장애 대응', <>제어장치 내부 이벤트와 주변 장치의 응답을 구분해 추적</>],
      ]} foot="에스원　 /　 출입 제어장치 · 인증 단말">
      <Note title="태스크와 메시지 큐로 장치 이벤트 처리">
        센서 입력과 출입 제어 요청을 처리하는 펌웨어 태스크와 데이터 큐를 설계했습니다. CAN·M-LAN·RS422를 통해 주변 장치와 통신하고, Ethernet으로 상위 소프트웨어에 상태를 전달했습니다.
      </Note>
      <Note title="늦은 응답과 누락된 응답 구분">
        키오스크와 POS에 카드리더를 연결하면서 폴링 방식의 통신 규격을 설계했습니다. 수신한 메시지를 파싱하고, 정해진 시간에 응답이 없을 때의 재전송과 비정상 응답의 예외 처리를 구현했습니다.
      </Note>
      {networkPacketAnalyzer.image && <Figure src={networkPacketAnalyzer.image} label="직접 개발한 통신 분석 도구에서 프로토콜별 패킷을 확인하는 화면" extra="device-tool" />}
      <Note title="ACU 무응답 장애 분석과 펌웨어 개선">
        출입 단말의 무응답 증상을 재현하고, 센서 이벤트가 태스크에 전달되는 단계와 주변 장치에서 응답이 돌아오는 단계를 나누어 점검했습니다. 분석 결과를 토대로 이벤트 처리와 통신 로직을 수정했습니다.
      </Note>
    </Case>
  );
}

function Teleoperation() {
  return (
    <Case index={2} label="로봇 시스템　 /　 원격 제어" shortTitle={<>로봇 원격<br />제어</>} title="브라우저로 이동 로봇 제어하기"
      intro="조이스틱으로 이동 명령을 보내면서 로봇이 보는 장면과 주변 장애물을 같은 화면에서 확인할 수 있도록 웹 기반 관제 시스템을 구현했습니다."
      facts={[
        ['연구', <>ICROS 2026 · 제1저자<br />김건, 이강희<br />논문집 211–212쪽</>],
        ['실험 환경', <>Rosmaster X3 Plus<br />Ubuntu 18.04<br />ROS1 Melodic</>],
        ['제어 경로', <>React에서 주행 명령 전송<br />NestJS에서 권한 확인<br />rosbridge로 ROS에 전달</>],
        ['소스 코드', <><a href={robotWebService.github}>웹 클라이언트 ↗</a><a href="https://github.com/kg3546549/SSU-Robot-RCS-Server">제어 서버 ↗</a></>],
      ]} foot={<><a href={paper} target="_blank" rel="noreferrer">ICROS 2026　 /　 WP-1 논문 원문 보기 ↗</a><span className="print-citation">제어로봇시스템학회 학술대회 논문집　 /　 2026.07 · 211–212쪽</span></>}>
      <Figure src={monitoring + 'corridor-scan.jpg'} demo="rcs" label="카메라 영상, LiDAR 스캔과 주행 조작부를 한 화면에 배치한 대시보드" />
      <Note title="관리 요청과 주행 명령 분리">
        로봇 등록과 조회는 REST API로 처리하고, 조이스틱 명령과 센서 데이터는 Socket.IO로 주고받았습니다. 서버가 사용자별 로봇 접근 권한을 확인한 뒤 rosbridge로 명령을 중계합니다.
      </Note>
      <Note title="센서 좌표를 화면에 표시">
        LaserScan의 각도와 거리로 각 지점의 직교좌표를 구한 뒤 로봇 중심 좌표계에 맞춰 표시했습니다. 사용자가 실시간 스캔과 OccupancyGrid 지도를 전환할 수 있도록 했습니다.
      </Note>
      <div className="reference"><strong>김건 · 이강희　 /　 ICROS 2026</strong><p>{paperTitle}</p></div>
    </Case>
  );
}

function Navigation() {
  return (
    <Case index={3} label="로봇 프로젝트　 /　 시뮬레이션과 실기" shortTitle={<>SLAM과<br />자율주행</>} title="지도 생성부터 목표 지점까지"
      intro="Gazebo에서 TurtleBot3를 직접 주행시키며 지도를 만들고, 저장한 지도 위에서 로봇이 현재 위치를 찾고 목표 지점까지 이동하는 과정을 확인했습니다."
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
      <Note title="01　레이저 스캔으로 지도 생성">
        수동으로 로봇을 움직이며 LiDAR 스캔을 수집했습니다. gmapping으로 갱신되는 지도를 RViz에서 확인하고, 이후 주행에서 다시 사용할 수 있도록 map_server로 저장했습니다.
      </Note>
      <Note title="02　현재 위치 추정과 경로 계획">
        저장된 지도에서 AMCL로 현재 위치를 추정했습니다. move_base가 만드는 전역 경로와 주변 장애물에 따라 달라지는 지역 경로를 RViz에서 비교했습니다.
      </Note>
      <Note title="03　시뮬레이터와 실제 로봇 연결">
        원격 제어 시스템을 Gazebo의 TurtleBot3와 실제 Rosmaster X3 Plus에 연결했습니다. 같은 화면에서 이동 명령을 보내고, 각 환경의 스캔 데이터를 확인했습니다.
      </Note>
      <div className="reference"><strong>관련 논문　 /　 ICROS 2026 · WP-1</strong><p><a href={paper} target="_blank" rel="noreferrer">{paperTitle} ↗</a><span className="print-citation">{paperTitle}</span></p></div>
    </Case>
  );
}

function Unity() {
  return (
    <Case index={4} label="공동 연구　 /　 로봇과 가상 모델" shortTitle={<>ROS와<br />Unity 연동</>} title="실물과 가상 모델의 관절 맞추기"
      intro="실제 로봇의 관절과 가상 모델의 관절에 같은 각도를 주어도 기준 자세가 다르면 서로 다른 동작이 나타납니다. 이 차이를 보정하고 두 모델의 움직임을 비교한 연구에 공저자로 참여했습니다."
      facts={[
        ['연구진', <>방정혁 · 김건 · 이강희<br />숭실대학교<br />ICROS 2026 · 공저</>],
        ['플랫폼', <>Rosmaster X3 Plus<br />Jetson Nano · Ubuntu<br />ROS1 Melodic</>],
        ['모델과 통신', <>Unity · URDF<br />RosSharp · rosbridge<br />geometry_msgs/Twist</>],
      ]} foot="그림 출처　 /　 방정혁 · 김건 · 이강희, ICROS 2026, 그림 1–2">
      <div className="figures unity-pair">
        <Figure src="/apply/research/rossharp-fig-1.jpg" label="URDF 기반 가상 로봇" />
        <Figure src="/apply/research/rossharp-fig-2.jpg" label="Unity의 관절 조작 화면" />
      </div>
      <Note title="관절별 기준값과 회전 범위 보정">
        연구팀은 제조사의 URDF로 Unity 모델을 구성하고, 실제 로봇의 회전 범위에 맞게 관절별 입력값을 변환했습니다. 변환된 각도는 RosSharp을 통해 ROS로 전달했습니다.
      </Note>
      <Note title="주행 명령과 관절 명령 처리">
        모바일 베이스의 선속도와 각속도를 Twist 메시지로 구성했습니다. Unity의 FixedUpdate 주기에 맞춰 입력을 반영하고, 관절 간 충돌이 예상되는 동작은 제한했습니다.
      </Note>
      <Note title="실제 로봇에서 확인한 결과">
        이동·회전·매니퓰레이터 조작이 가상 모델에도 반영되는 것을 확인했습니다. 관절 제어 범위를 벗어난 명령이 차단되는지도 함께 점검했습니다.
      </Note>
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
      <div className="rail-bottom">김건　 /　 GEON KIM</div>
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
      <Footer>김건　 /　 상세 이력</Footer>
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
      <div className="rail-bottom"><a href={profile.github}>github.com/kg3546549</a></div>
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
