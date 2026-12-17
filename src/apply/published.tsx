import { createRoot } from 'react-dom/client';
import { InternationalizationProvider } from '@astryxdesign/core/i18n';
import koreanMessages from '@astryxdesign/core/locales/ko-KR.generated.js';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import '@fontsource-variable/noto-sans-kr';
import { Portfolio } from './Portfolio';
import { email, palettes } from './content';
import type { CSSProperties } from 'react';
import './apply.css';
import './portfolio.css';

const { rail, accent, point } = palettes[0];
createRoot(document.getElementById('root')!).render(
  <Theme theme={neutralTheme} mode="light">
    <InternationalizationProvider locale="ko-KR" messages={{ 'ko-KR': koreanMessages }}>
      <div className="apply published" style={{ '--rail': rail, '--accent': accent, '--point': point } as CSSProperties}>
        <Portfolio address={email} />
      </div>
    </InternationalizationProvider>
  </Theme>,
);
