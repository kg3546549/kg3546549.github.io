import { writeFileSync, copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import content from '../src/data/content.json';
import { portfolioData } from '../src/data/portfolioData';
import * as projectExports from '../src/data/projects';

const assets = [
  'images/profile.png',
  'images/ToyProject/robot-monitoring-system/corridor-scan.jpg',
  'images/ToyProject/robot-monitoring-system/final-map.jpg',
  'images/ToyProject/ros-slam-navigation/slam.webp',
  ...projectExports.s1Readers.readers.filter(reader => reader.photo.src.startsWith('/')).map(reader => reader.photo.src.slice(1)),
  'apply/demos/rcs.mp4', 'apply/demos/slam.mp4',
  'apply/research/ICROS-2026-WP-1.pdf',
  'apply/research/rossharp-fig-1.jpg', 'apply/research/rossharp-fig-2.jpg',
  'apply/research/wp1-1.jpg', 'apply/research/wp1-2.jpg',
  'site.webmanifest', 'favicon.ico',
];

export function fillMetadata(html: string, origin: string) {
  const { name, title, email, github } = content.profile;
  const fields: Record<string, string> = {
    NAME: name, ENGLISH_NAME: content.profile.englishName, TITLE: title, EMAIL: email, GITHUB: github,
    SPECIALTIES: content.profile.specialties, SITE_ORIGIN: new URL(origin).origin,
  };
  return html.replace(/__([A-Z_]+)__/g, (tag, key) => (fields[key] ?? tag)
          .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'));
}

// Only publish display fields. The application editor and private contact details stay local.
export function publicBuild(origin: string): Plugin {
  const pictures = new Map<string, Buffer>();
  function extract(_key: string, value: unknown) {
    if (typeof value !== 'string' || !value.startsWith('data:image/webp;base64,')) return value;
    const bytes = Buffer.from(value.slice(23), 'base64');
    const file = 'media/' + createHash('sha256').update(bytes).digest('hex') + '.webp';
    pictures.set(file, bytes);
    return '/' + file;
  }
  const { profile, career, languages, education, military, achievements, activities, projects } = portfolioData;
  const { name, email, title, github, avatar } = profile;
  const data = { about: { introduction: portfolioData.about.introduction }, profile: { name, email, title, github, avatar }, career, languages, education, military,
    activities, achievements: achievements.map(({ description: _, ...award }) => award),
  };
  const entries = projects.map(project => {
    const key = Object.entries(projectExports).find(([, value]) => value === project)?.[0];
    if (!key) throw new Error('Unregistered project ' + project.title);
    const { title, description, techStack, duration, highlights, type, video, implementation, readers } = project;
    const github = key === 'mudflatSafety' ? undefined : project.github;
    const image = [project.previewImage, project.printImage, project.image].find(src => src && assets.includes(src.slice(1)));
    return { key, props: { title, description, techStack, duration, github, highlights, type, video, implementation, readers, image, previewImage: project.previewImage === image ? image : undefined } };
  });
  const names = entries.map(entry => entry.key).join(',');
  return {
    name: 'public-portfolio',
    enforce: 'pre',
    transformIndexHtml: { order: 'pre', handler: (html, context) =>
      fillMetadata(['/p/index.html','/card/index.html'].includes(context.path) ? html : readFileSync('site/index.html', 'utf8'), origin) },
    load(id) {
      if (id.endsWith('/src/data/content.json')) return JSON.stringify(content, extract);
      if (id.endsWith('/src/data/projects/index.ts')) {
        return entries.map(({ key, props }) => 'export const ' + key + '=' + JSON.stringify(props, extract) + ';').join('\n');
      }
      if (id.endsWith('/src/data/portfolioData.ts')) {
        return 'import {' + names + '} from "./projects";export const portfolioData={...' + JSON.stringify(data) + ', projects:[' + names + ']};';
      }
    },
    writeBundle({ dir }) {
      for (const [file, bytes] of pictures) {
        const target = resolve(dir!, file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, bytes);
      }
      const brand = readdirSync('public/brand').filter(file => /\.(png|svg)$/.test(file)).map(file => 'brand/' + file);
      for (const file of [...assets, ...brand]) {
        const target = resolve(dir!, file);
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(resolve('public', file), target);
      }
    },
  };
}
