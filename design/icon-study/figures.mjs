import { artwork } from '../../src/apply/projectArt.ts'

export const list=[
 ['chatbot','AI 챗봇','현장 기술지원 AI 챗봇 에이전트 개발','RAG · TypeScript · PostgreSQL','근거 문단을 표시하고 답변을 생성하는 챗봇'],
 ['firmware','원격 업데이트','카드리더 원격 펌웨어 업데이트 도구 개발','C# · WPF · Firmware','펌웨어를 내려받는 마이크로컨트롤러'],
 ['contactless','비접촉 인증','비접촉 카드·모바일카드 인증 단말 개발','STM32 · NFC · BLE','사원증을 가까이 대면 리더기에 인증 결과가 표시됩니다.'],
 ['kiosk','키오스크','무인단말 인증 연동 및 통신 프로토콜 개발','키오스크 · POS · USB · Serial','별도 카드리더가 연결된 무인단말'],
 ['face-reader','얼굴리더','에스원 얼굴리더 펌웨어 개발','RK3399 · Ubuntu · Qt','카메라가 화면 속 얼굴을 인식합니다.'],
 ['finger-reader','지문리더','지문인증 단말 개발 및 현장 장애 대응','STM32 · ISO 19794 · OTA','숫자 키패드 옆의 센서가 지문을 읽습니다.'],
 ['controller','출입 제어','출입·방범 제어장치 개발','RTOS · CAN · RS422','벽면 리더기에 승인 표시가 뜨면 출입문이 열립니다.'],
 ['rover','로봇 관제','실시간 로봇 모니터링 및 제어 시스템','ROS1 · WebSocket · LiDAR','카메라와 라이다를 실은 이동 로봇'],
 ['navigation','SLAM 주행','ROS 기반 SLAM 및 Navigation','ROS1 · RViz · AMCL','실내 지도 위의 경로와 목표 지점'],
 ['kernel','xv6 커널','xv6 OS 분석 및 커널 개발','C · xv6 · System Call','셸 명령을 입력하는 콘솔과 키보드'],
 ['uid','카드 번호 변환','카드 번호 변환기','ISO 14443 · UID · Excel','카드 번호를 변환해 표로 내보내는 흐름'],
 ['packets','패킷 분석','단말 통신 로그·패킷 분석 도구','TShark · Flutter · Electron','단말과 서버 사이에서 오가는 패킷을 선택해 헤더와 데이터를 확대합니다.'],
 ['pixels','이미지 변환','이미지 변환 프로그램','JPG · PNG · Binary','사진을 카드리더용 픽셀 데이터로 변환'],
 ['cloud','클라우드 진단','클라우드 SW 접속 테스트 도구','Cloud · Network Diagnostics','클라우드 접속 단계를 따라가는 진단 타임라인']
]
export function draw(i) {
 const item=list[i]
 return '<svg class="isodraw" viewBox="0 0 160 128" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+item[4]+'">'+artwork[item[0]]+'</svg>'
}
