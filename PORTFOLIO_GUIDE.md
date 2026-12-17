# 포트폴리오 관리

## 지원 자료 편집

- `/apply/`는 지원용 문서 화면이고 `/apply/?view=palettes`는 컬러 팔레트 10안을 비교하는 화면입니다. `?color=01`부터 `?color=10`까지 주소에 선택한 팔레트가 표시됩니다.
- `src/apply/Documents.tsx`에서 이력서와 네 가지 기술 사례를 수정합니다. `src/apply/content.ts`에서 팔레트를 관리합니다. 회사명, 공고 주소, 전화번호, 지원 동기는 `.env.local`에만 보관합니다.
- **이력서**는 1쪽입니다. **포트폴리오**는 기술 사례 4쪽에 선택적으로 논문 2쪽을 포함합니다. **현재 쪽**은 목차에 표시된 한 쪽을 출력합니다.
- `public/apply/research/`에는 ICROS 2026 WP-1 원문과 인쇄 미리보기, RosSharp 공동 연구의 그림 두 개가 있습니다. 브라우저 인쇄에서는 원문을 고해상도 이미지로 표시합니다. 원문 텍스트가 필요하면 논문 원본 PDF 링크를 사용하세요.
- 배포는 `npm run build:public`을 사용합니다. 공개 사이트에는 편집 화면과 로컬 설정이 포함되지 않습니다.

## 콘텐츠

- 소개, 연락처, 경력, 기술, 수상, 학력, 병역, 어학, 활동은 `src/data/portfolioData.ts`에서 관리합니다.
- 프로젝트마다 `src/data/projects/`에 TypeScript 파일을 두고, 페이지에 노출할 순서는 `portfolioData.projects` 배열에서 정합니다. 첫 번째 프로젝트가 대표 프로젝트로 표시됩니다.
- `type` 값은 업무(`project`), 개인(`toy`), 연구(`research`) 중 하나를 사용합니다. 프로젝트가 있는 유형만 필터에 표시됩니다.
- `content`는 Astryx Markdown으로 표시합니다. `highlights`에는 주요 기여를, `techStack`에는 실제 사용 기술을 적습니다. GitHub나 데모 링크가 있는 경우 `github` 또는 `link`에 추가합니다.

## 자기소개서와 포트폴리오 PDF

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
