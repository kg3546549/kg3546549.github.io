import { fillMetadata, publicBuild } from './site/publicBuild';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { loadEnv, type HtmlTagDescriptor } from 'vite';
import { resolve } from 'node:path';

export default defineConfig(({ mode }) => {
  const published = mode === 'published';
  const env = loadEnv(mode, process.cwd());
  const local = published ? {} : loadEnv(mode, process.cwd(), 'RESUME_');
  const isPreview = process.env.VERCEL_ENV === 'preview';
  const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const siteUrl = env.VITE_SITE_URL || (productionDomain && `https://${productionDomain}`);
  const analyticsId = env.VITE_GA_MEASUREMENT_ID;

  return {
    define: Object.fromEntries(['PHONE', 'JOB', 'MOTIVATION', 'COMPANY'].map(key => [
      'import.meta.env.RESUME_' + key, JSON.stringify(local['RESUME_' + key] ?? ''),
    ])),
    server: { host: '127.0.0.1', port: 35465, strictPort: true },
    preview: { host: '127.0.0.1', port: 35466, strictPort: true },
    build: {
      outDir: published ? 'dist-public' : 'dist',
      copyPublicDir: !published,
      rollupOptions: {
        input: {
          main: resolve('index.html'),
          card: resolve('card/index.html'),
          submission: resolve('p/index.html'),
          ...(!published && { apply: resolve('apply/index.html') }),
        },
      },
    },
    plugins: [
      react(),
      published && publicBuild(env.VITE_SITE_URL || 'https://kg-portfolio.fightinmidnight.com'),
      {
        name: 'portfolio-metadata',
        apply: 'build',
        transformIndexHtml(_html, context) {
          if (!published && context.path === '/card/index.html') {
            return fillMetadata(_html, env.VITE_SITE_URL || 'https://kg-portfolio.fightinmidnight.com');
          }
          if (published || context.path !== '/index.html') return [];
          const tags: HtmlTagDescriptor[] = [];
          if (siteUrl) {
            const canonical = new URL('/', siteUrl).href;
            const image = new URL('/images/nfc-board.webp', canonical).href;
            tags.push(
              { tag: 'link', attrs: { rel: 'canonical', href: canonical } },
              { tag: 'meta', attrs: { property: 'og:url', content: canonical } },
              { tag: 'meta', attrs: { property: 'og:image', content: image } },
            );
          }
          if (isPreview) {
            tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } });
          } else if (analyticsId && /^G-[A-Z0-9]+$/.test(analyticsId)) {
            tags.push(
              { tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${analyticsId}` } },
              { tag: 'script', children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(analyticsId)});` },
            );
          }
          return tags;
        },
      },
    ],
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx,js,jsx}'],
      setupFiles: ['./src/setupTests.ts'],
    },
  };
});
