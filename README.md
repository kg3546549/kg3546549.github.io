# 김건 · Computer Engineer

[포트폴리오](https://kg-portfolio.fightinmidnight.com/)와 [디지털 명함](https://kg-portfolio.fightinmidnight.com/card/)에서 현재 화면을 PDF로 내려받을 수 있습니다. React 19, TypeScript, Vite와 Meta Astryx로 구성되어 있습니다.

## 내용 수정

Windows에서는 [portfolio-editor.cmd](./portfolio-editor.cmd)를 더블클릭합니다. 또는 Node.js 24와 Git이 있는 환경에서 `npm ci` 후 `npm run editor`를 실행합니다. [로컬 편집기](http://127.0.0.1:35480/editor/)에서 문구를 고치고 오른쪽에서 실제 화면을 확인합니다.

**파일에 저장**은 이 PC의 콘텐츠 파일만 바꿉니다. **GitHub에 게시**를 누르고 확인하면 저장소의 `master`에 콘텐츠 파일 하나를 푸시합니다. 이후 Vercel에서 자동 검사를 거쳐 운영 사이트에 반영합니다. 처음 게시할 때는 GitHub 로그인이 필요할 수 있습니다. [편집 및 복구 방법](./PORTFOLIO_GUIDE.md)을 참고하세요.

**프로젝트 관리**에서 추가, 순서 변경, 삭제와 사진 교체를 할 수 있습니다. **회사별 제출본**에서 회사명과 직무를 기록하고, 제출할 프로젝트를 골라 PDF와 개별 웹 링크를 만듭니다. 제출본은 공개 사이트 게시와 별개입니다.

## 로컬 실행

Node.js 24에서 `npm ci`로 의존성을 설치합니다. 개발 서버와 빌드 미리보기는 각각 전용 포트를 사용합니다.

- 개발 중에는 `npm run dev`로 [개발 서버](http://127.0.0.1:35465/)를 실행합니다.
- `npm run build`는 지원서 편집용 로컬 빌드입니다. `.env.local`에 `RESUME_PHONE`, `RESUME_COMPANY`, `RESUME_JOB`, `RESUME_MOTIVATION`을 선택적으로 설정합니다.
- 빌드 후 `npm run preview`로 [빌드 미리보기](http://127.0.0.1:35466/)를 실행합니다.

## 로보틱스 포트폴리오

- [웹 포트폴리오](http://127.0.0.1:35466/apply/)는 01 클래식 블루로 열립니다. `#chatbot`, `#firmware`, `#rcs`, `#slam`, `#unity`, `#embedded`를 주소 끝에 붙이면 해당 프로젝트가 펼쳐집니다.
- [이력서와 PDF 편집](http://127.0.0.1:35466/apply/?view=documents&color=01)에서 전체, 이력서, 포트폴리오, 현재 쪽을 선택합니다. 웹 화면에서 바로 인쇄하면 논문을 포함한 A4 7쪽이 출력됩니다.
- [10가지 팔레트](http://127.0.0.1:35466/apply/?view=palettes)에서 색상을 고른 뒤 ‘웹 포트폴리오’를 누르면 같은 색상으로 웹 화면을 확인할 수 있습니다.

- [상세 이력 포함](http://127.0.0.1:35466/apply/?view=documents&details=1)에서는 수상, 어학, 활동, 학력, 병역과 전체 프로젝트 목록을 이력서에 추가합니다. 이력서만 출력하면 3쪽, 논문을 포함해 전체를 출력하면 9쪽입니다.

`src/apply/Portfolio.tsx`와 `ResumeSections.tsx`에서 웹 구성과 목차를 관리합니다. 공개 문구는 `src/data/content.json`에서 읽고 프로젝트 구성은 `src/data/portfolioData.ts`에서 관리합니다. Anime.js로 화면 전환을 제어하며 프로젝트별 도해는 Hairline React 컴포넌트를 사용합니다. 웹과 인쇄본은 `src/apply/Documents.tsx`에서 지원용 사례 본문을 공유합니다. 웹용 시연 영상은 `public/apply/demos/`에 있으며 인쇄 시에는 정지 화면만 사용합니다.

## Vercel 공개판

- [GitHub 저장소](https://github.com/kg3546549/kg3546549.github.io)의 `master`에 푸시하면 기존 Vercel 프로젝트가 자동으로 운영 빌드를 시작합니다. `vercel.json`에서 Node.js 의존성 설치, 단위 테스트, 공개 빌드와 출력 폴더를 지정합니다. 검사가 실패하면 기존 운영 배포가 유지됩니다.
- 운영 배포는 [배포 기록](https://vercel.com/kg3546549s-projects/geon-kim-portfolio/deployments)에서 커밋을 대조하고 대표 도메인의 `/`와 `/card/`를 열어 확인합니다. GitHub Pages 워크플로는 별도로 같은 공개 빌드를 사용합니다.
- Vercel 프로젝트 `geon-kim-portfolio`의 [대표 주소](https://kg-portfolio.fightinmidnight.com/)는 `kg-portfolio.fightinmidnight.com`입니다. [기존 주소](https://portfolio.fightinmidnight.com/)와 [Vercel 기본 주소](https://geon-kim-portfolio.vercel.app/)도 같은 프로젝트에 연결돼 있습니다.
- `npm run build:public`으로 공개용 `dist-public` 폴더만 만듭니다. 공개판은 클래식 블루 웹 포트폴리오를 루트에서 열고 전화번호, 지원서 문구, 편집기, 사진 원본 폴더를 일괄 배포하지 않습니다. Vercel에는 이 폴더의 정적 결과물만 배포합니다.
- `npm run preview -- --mode published --port 35481`로 공개판을 확인할 수 있습니다. 일반 빌드인 `npm run build`와 `dist`는 로컬 이력서 편집용입니다.
- 공개용 HTML과 공유 카드 원본은 `site/index.html`과 `site/share-card.html`입니다. 공개판의 canonical, Open Graph, X 카드 이미지에는 `vite.config.ts`에 지정한 대표 주소를 사용합니다. 다른 도메인으로 빌드할 때만 `VITE_SITE_URL`을 지정합니다.
- 아이콘과 카드 파일은 `public/brand`에 있습니다. 그림을 수정한 경우 Playwright와 Chromium이 있는 환경에서 `node site/render-brand.cjs`로 다시 만들 수 있습니다. 시스템 브라우저는 `CHROMIUM_PATH`로 지정합니다.
- `site/publicBuild.ts`에서 공개 필드와 파일 목록을 관리합니다. 배포 전 모든 프로젝트의 이미지와 링크, PDF·영상, 공유 이미지의 HTTP 상태와 전화번호 비노출을 확인합니다. 경력 지표 작성 메모와 로컬 환경 파일은 커밋하지 않습니다.

## 배포 전 검사

`npm test`와 `npm run build:public`을 실행합니다. 공개 빌드는 타입 검사와 Vite 빌드를 진행한 뒤 Chromium에서 포트폴리오와 명함을 9가지 너비로 확인합니다. Linux에서는 패키지로 설치한 Chromium을 사용합니다. Windows와 macOS에서는 설치된 Chrome을 사용하거나 `CHROMIUM_PATH`를 지정합니다.

실패하면 이전 공개 파일이 유지됩니다. `npm run check:unslop`으로 기존 산출물을 다시 검사하고 [검수 지침](AGENTS.md)에 따라 `.verification/`의 화면을 비교합니다.
