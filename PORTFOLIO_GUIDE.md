# 포트폴리오 관리

## 공개 사이트 편집

1. 프로젝트 폴더에서 `portfolio-editor.cmd`를 더블클릭합니다. 브라우저에서 [편집기](http://127.0.0.1:35480/editor/)가 열립니다. 이미 실행 중이라면 같은 주소로 접속하면 됩니다.
2. 왼쪽 메뉴에서 수정할 항목을 선택합니다. 프로필은 명함과 포트폴리오에 함께 반영됩니다. **크게 보기**로 화면을 넓혀서 확인할 수 있습니다.
3. 입력하는 동안 같은 브라우저에 초안이 임시 저장됩니다. **파일에 저장** 또는 Ctrl+S로 이 PC에 저장합니다. 파일을 저장해도 운영 사이트는 그대로입니다.
4. 공개할 내용만 있는지 확인하고 **GitHub에 게시 → 게시하기**를 누릅니다. 처음에는 본인 GitHub 계정으로 로그인할 수 있습니다. 저장소와 운영 도메인에 쓰이는 파일은 `src/data/content.json` 한 개입니다.
5. [Vercel 배포 기록](https://vercel.com/kg3546549s-projects/geon-kim-portfolio/deployments)이 Ready가 되면 [포트폴리오](https://kg-portfolio.fightinmidnight.com/)와 [명함](https://kg-portfolio.fightinmidnight.com/card/)을 확인합니다. 검사가 실패하면 직전 운영 사이트가 유지됩니다.

### 프로젝트와 이미지

**프로젝트 관리**에서 제목을 누르면 상세 내용을 편집할 수 있습니다. 업무, 소프트웨어, 로보틱스 중 분류를 고르고 같은 분류 안에서 화살표로 순서를 바꿉니다. 추가한 프로젝트를 삭제하면 본문과 이미지가 없어집니다. 기본 프로젝트는 공개 목록에서 제거되며, 원래 본문은 콘텐츠 파일에 남아 다시 추가할 수 있습니다. 공개 저장소에 비공개 본문을 저장하지 마세요.

목록 그림 대신 사진을 올리거나 상세 이미지를 추가할 수 있습니다. 프로필, 제품 사진, 지도와 영상 표지도 교체할 수 있습니다. 16MB 이하 JPG, PNG, WebP는 브라우저에서 축소 후 WebP로 저장합니다. **초기화**로 기본 그림을 복구합니다. 공개 게시 후 사진을 교체해도 Git 기록의 이전 이미지는 남습니다.

### 회사별 제출본

1. **회사별 제출본**에서 관리용 회사명과 직무를 적고 제출용 소개, 프로젝트와 논문 포함 여부를 정합니다. 기본 경력과 이력은 공통입니다. 소개 문단과 각 항목 본문에 직접 쓴 내용은 수신자도 읽습니다.
2. **제출본 만들기**는 현재 편집 중인 내용을 기준으로 A4 PDF와 웹 화면을 이 PC에 저장합니다. 공개 포트폴리오는 바뀌지 않습니다. 회사명, 직무, 관리 번호는 파일명과 제출 데이터에 자동으로 넣지 않습니다.
3. 저장 목록에서 회사명이나 직무를 검색합니다. **PDF 다운로드**로 확인한 뒤 **웹 링크 발급**을 누르면 암호화한 제출본을 Vercel의 비공개 저장소에 업로드합니다. 링크를 복사해서 제출하면 웹에서 읽고 같은 PDF를 받을 수 있습니다. PDF에 열람 추적 기능은 없습니다.
4. 링크를 아는 사람은 누구나 열 수 있습니다. 채용 시스템에서 주소의 # 뒤가 빠지면 열리지 않습니다. **링크 회수**는 이미 열어 둔 페이지나 저장된 PDF에는 영향을 주지 않습니다. 회수 후 다시 발급하면 새 주소가 생깁니다.
5. 이 PC의 사용자 폴더 `%LOCALAPPDATA%\\GeonPortfolio`에 제출 기록, PDF, 링크 비밀값과 발급용 키가 보관됩니다. 폴더 전체를 안전한 개인 저장소에 백업하세요. GitHub에 올리지 마세요. 다른 PC에서는 이 폴더를 복구해야 기존 기록과 발급 권한을 사용할 수 있습니다.

### 게시 후 변경 내용이 안 보일 때

1. [GitHub의 master 기록](https://github.com/kg3546549/kg3546549.github.io/commits/master/)에서 가장 최근의 `Update portfolio content from the local editor` 커밋을 찾습니다. 커밋이 없으면 이 PC에만 저장된 상태입니다.
2. [Vercel 배포 목록](https://vercel.com/kg3546549s-projects/geon-kim-portfolio/deployments)에서 같은 커밋 번호와 **Production** 표시를 확인합니다. 빌드 중에는 이전 화면이 계속 보입니다.
3. 새 커밋이 목록에 없다면 Deployments 제목 오른쪽의 **… → [Create Deployment](https://vercel.com/changelog/manually-create-deployments-by-commit-or-branch-in-the-dashboard)**에서 GitHub의 해당 커밋이나 최신 `master`를 선택합니다. 예전 배포에서 **Redeploy**를 누르면 예전 원본으로 다시 빌드됩니다.
4. **Error**이면 빌드 로그를 확인합니다. 명함의 직함이나 연락처가 길어 줄바꿈되면 문구를 줄인 후 다시 저장하고 게시합니다. **Ready**이면 운영 주소를 열고 Ctrl+F5로 새로고침합니다.

### 잘못 고쳤을 때

- 저장하기 전에는 **이 항목 되돌리기**로 현재 항목만 취소합니다. 저장한 뒤에는 **이전 저장본 불러오기**로 직전 파일 전체를 초안으로 불러와 확인 후 다시 저장합니다.
- 게시까지 했다면 복원한 내용도 게시해야 합니다. GitHub 인증이 도중에 중단됐다면 파일을 다시 고치기 전에 같은 내용으로 게시를 재시도합니다.
- 다른 코드 수정이나 미전송 커밋이 있거나 원격 저장소가 앞서 있으면 자동 게시가 중단됩니다. 다른 변경 사항을 함께 전송하거나 강제 푸시하지 않습니다.
- 편집기는 이 PC에서만 실행됩니다. 직전 저장본은 `.verification/`에 보관합니다. 게시하는 원본은 GitHub에서 공개되므로 사내 자료나 개인 전화번호를 입력하지 마세요.
- 경력, 학력, 병역, 수상, 어학, 외부활동과 일부 세부 목록은 추가와 순서 변경을 지원합니다. 프로젝트는 새로 추가하거나 삭제할 수 있고 사진과 목록 그림도 교체할 수 있습니다. 새 애니메이션 제작과 논문 원문 파일 교체는 코드나 해당 파일을 수정합니다.

## 지원 자료 편집

- `/apply/`는 지원용 문서 화면이고 `/apply/?view=palettes`는 컬러 팔레트 10안을 비교하는 화면입니다. `?color=01`부터 `?color=10`까지 주소에 선택한 팔레트가 표시됩니다.
- `src/apply/Documents.tsx`에서 이력서와 네 가지 기술 사례를 수정합니다. `src/apply/content.ts`에서 팔레트를 관리합니다. 회사명, 공고 주소, 전화번호, 지원 동기는 `.env.local`에만 보관합니다.
- **이력서**는 1쪽입니다. **포트폴리오**는 기술 사례 4쪽에 선택적으로 논문 2쪽을 포함합니다. **현재 쪽**은 목차에 표시된 한 쪽을 출력합니다.
- `public/apply/research/`에는 ICROS 2026 WP-1 원문과 인쇄 미리보기, RosSharp 공동 연구의 그림 두 개가 있습니다. 브라우저 인쇄에서는 원문을 고해상도 이미지로 표시합니다. 원문 텍스트가 필요하면 논문 원본 PDF 링크를 사용하세요.
- 배포는 `npm run build:public`을 사용합니다. 공개 사이트에는 편집 화면과 로컬 설정이 포함되지 않습니다.

## 콘텐츠

- 공개 문구는 `src/data/content.json`에서 읽습니다. 편집기 서버와 검증 코드는 `editor/`에 있으며 `npm run test:editor`로 검사합니다.
- 프로젝트마다 `src/data/projects/`에 TypeScript 파일을 두고, 페이지에 노출할 순서는 `portfolioData.projects` 배열에서 정합니다. 첫 번째 프로젝트가 대표 프로젝트로 표시됩니다.
- `type` 값은 업무(`project`), 개인(`toy`), 연구(`research`) 중 하나를 사용합니다. 프로젝트가 있는 유형만 필터에 표시됩니다.
- `content`는 Astryx Markdown으로 표시합니다. `highlights`에는 주요 기여를, `techStack`에는 실제 사용 기술을 적습니다. GitHub나 데모 링크가 있는 경우 `github` 또는 `link`에 추가합니다.

## 로컬 지원서 편집 화면에서 PDF 만들기

1. 첫 화면에서 **PDF 내보내기**를 누르고 두 문서, 자기소개서, 포트폴리오 중 하나를 고릅니다.
2. 지원처와 직무를 입력하고 자기소개를 검토합니다. 이메일과 전화번호는 제외할 수 있습니다. GitHub 주소는 문서에 남습니다.
3. 업무 프로젝트 4개가 기본으로 선택됩니다. 원하는 프로젝트만 체크하고 **인쇄 / PDF 저장**을 누릅니다.
4. 브라우저에서 **PDF로 저장**과 **A4 세로**를 선택합니다. 브라우저가 날짜와 URL을 추가하면 인쇄 설정에서 머리글과 바닥글을 끕니다.

자기소개는 첫 장에 경력, 핵심 역량과 함께 들어갑니다. 긴 글은 다음 장으로 이어집니다. 포트폴리오는 목록 순서대로 한 장에 두 프로젝트씩 배치합니다. 사진은 정지 이미지를 사용합니다. 문안과 선택은 현재 탭을 새로 고치기 전까지만 유지되며 서버로 전송하지 않습니다.

문서 전용 기본 문안은 `src/components/ApplicationExport.tsx`의 `initialLetter`에서 관리합니다. 제출 전 실제 연락처, 프로젝트 참여 기간, 지원처에 맞는 문안인지 확인하세요.

## 이미지와 데모

- 프로젝트 미디어는 `public/images/`에 저장하고 `/images/…` 경로로 참조합니다.
- 고해상도 사진 때문에 PDF가 커지면 별도의 인쇄용 이미지 경로를 `printImage`에 지정합니다. 지정하지 않으면 `previewImage`, `image` 순으로 사용합니다.
- GIF 데모에는 `image`로 원본, `previewImage`로 정지 이미지를 설정합니다. 상세 화면에서 재생 버튼을 누르면 원본이 로드됩니다.
- 첫 화면의 `nfc-board.webp`와 `nfc-board-small.webp`는 생성형 이미지 도구로 제작한 NFC 리더 회로 콘셉트입니다. 프로젝트 상세에는 저장소의 실제 장비 사진과 작업 화면을 사용합니다.

<details>
<summary>ImageGen 제작 프롬프트</summary>

> Photorealistic editorial macro product photograph for a firmware engineer's portfolio hero. Landscape 4:3 composition, frame-filling dark graphite NFC reader circuit board at a slight diagonal in a data lab, viewed close from above at a shallow 35-degree angle. One prominent rectangular spiral NFC antenna etched in restrained pale yellow-green metal and red-gold copper on a matte charcoal PCB, with a real unbranded square surface mount IC in the center, small black components and fine etched traces nearby. Place the antenna centered with ample detail, let the board run out of frame at lower right. Dramatic tight directional studio light, dense blacks and a neutral charcoal background with a faint olive cast, physically realistic PCB solder joints and machined texture, tasteful soft film grain and sharp focal detail across the antenna. Professional semiconductor trade magazine photography, restrained olive and acid-lime highlights, sober and tangible, not sci-fi. No readable text, labels, logos, graphic overlays, arrows, interface, people or watermark. This is a conceptual part, not a photo of a specific commercial product.

</details>

## 디자인

`src/index.tsx`에서 Astryx Neutral 테마의 다크 모드를 사용합니다. 브랜드 컬러와 타이포그래피는 `src/index.css`의 CSS 토큰으로 조정합니다. Astryx 컴포넌트는 패키지에서 직접 가져옵니다.
