// Project-specific, measurable checks informed by Unslop. See AGENTS.md for visual review.
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import content from '../src/data/content.json' with { type: 'json' };

async function launchBrowser() {
  if (process.env.CHROMIUM_PATH) return chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  if (process.platform !== 'linux') return chromium.launch({ channel: 'chrome' });
  const { default: serverless } = await import('@sparticuz/chromium');
  return chromium.launch({ args: serverless.args, executablePath: await serverless.executablePath() });
}

function checkPublicFiles(dir) {
  if (existsSync(join(dir, 'apply/index.html'))) throw Error('Private application editor in public output');
  if (existsSync(join(dir, 'editor'))) throw Error('Local editor in public output');
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!/\.(html|js|json|webmanifest)$/.test(file)) continue;
    const text = readFileSync(join(dir, file), 'utf8');
    if (/\/__editor\/|(?:\+82[ -]?10|010)[ -]\d{4}[ -]\d{4}|github\.com\/[^/\s"']+\/mudflat\b|greetinghr\.com\/\w+\/o\//i.test(text)) {
      throw Error('Private contact, repository or application link in ' + file);
    }
  }
}

// Executed in the rendered page, after web fonts have loaded.
function inspect({ isCard, name }) {
  const one = selector => document.querySelector(selector);
  const style = selector => getComputedStyle(one(selector));
  const failures = [];
  function check(ok, message) { if (!ok) failures.push(message); }
  check(document.documentElement.scrollWidth <= innerWidth, 'horizontal overflow');
  check(document.documentElement.lang === 'ko', 'missing Korean language');
  check(document.querySelectorAll('h1').length === 1 && one('h1').innerText.includes(name), 'missing name');
  check(style('h1').fontFamily.includes('Noto Sans KR') &&
    [...document.fonts].some(font => font.family.includes('Noto Sans KR') && font.status === 'loaded'),
    'Noto Sans KR not loaded');
  check(one('a[href^="mailto:"]') && one('.pdf-download'), 'missing email or PDF control');
  check(!one('a[href^="tel:"]'), 'private phone link');
  if (!isCard) {
    check(one('a[href="/card/"]') && one('#projects'), 'missing card or projects');
    return { failures };
  }

  const text = ['.card-identity h1', '.card-role h2', '.card-identity span', '.card-role p',
    '.card-contact address a', '.card-nav a', '.card-actions button'].map(style);
  const sizes = text.map(s => parseFloat(s.fontSize));
  check(sizes[0] >= sizes[1] * 1.1, 'name must lead the job title');
  check(new Set(text.map(s => s.fontWeight)).size <= 3, 'more than three text weights');
  check(text.slice(2).every(s => !(parseFloat(s.letterSpacing) < 0)), 'tight tracking on secondary text');
  check(sizes[4] >= 13, 'contact smaller than 13px');
  check(!one('.card-role i:empty'), 'decorative title dot');
  check(one('.card-identity img').naturalWidth > 0, 'missing portrait');
  const qr = one('.card-qr svg').getBoundingClientRect();
  const address = one('.card-contact address').getBoundingClientRect();
  const frame = one('.business-card').getBoundingClientRect();
  const role = one('.card-role').getBoundingClientRect();
  const besideRole = qr.left >= role.right + 6 && qr.bottom <= address.top - 6;
  const besideAddress = qr.left >= address.right + 6 && qr.top >= role.bottom + 6;
  check(qr.width >= 54 && (besideRole || besideAddress) &&
    qr.right <= frame.right && qr.bottom <= frame.bottom, 'QR overlaps text or leaves the card');
  for (const link of document.querySelectorAll('.card-contact address a')) {
    check(link.scrollWidth <= link.clientWidth + 1 && link.clientHeight <= parseFloat(getComputedStyle(link).lineHeight) + 1,
      'contact clipped or wrapped');
  }
  check(one('.card-role h2').clientHeight <= parseFloat(text[1].lineHeight) + 1, 'job title wrapped');
  check(one('.card-role p').clientHeight <= parseFloat(text[3].lineHeight) + 1, 'specialties wrapped');
  check(Math.abs(frame.width / frame.height - 1.8) < .01, '90 × 50 card ratio');
  check(Math.abs(frame.width - Math.min(612, Math.max(304, innerWidth * .92))) < 1, 'unexpected card width');
  return { failures, sizes };
}

export async function checkDesign(dir) {
  checkPublicFiles(dir);
  const out = resolve('.verification');
  mkdirSync(out, { recursive: true });
  const server = await preview({ configFile: false, appType: 'mpa', publicDir: false,
    build: { outDir: resolve(dir) }, preview: { host: '127.0.0.1', port: 0 } });
  let browser;
  const errors = new Set();
  const widths = [320, 375, 390, 565, 566, 633, 634, 768, 1280];
  try {
    browser = await launchBrowser();
    const page = await browser.newPage({ reducedMotion: 'reduce', locale: 'ko-KR' });
    const base = 'http://127.0.0.1:' + server.httpServer.address().port;
    // The public page includes third-party videos. Keep the gate independent of their servers.
    await page.route('**/*', route => new URL(route.request().url()).origin === base
      ? route.continue() : route.abort());
    page.on('pageerror', e => errors.add(e.message));
    for (const path of ['/', '/card/']) {
      await page.goto(base + path);
      await page.locator('h1').waitFor({ timeout: 10000 });
      let previous;
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(async () => {
          document.body.getBoundingClientRect();
          await document.fonts.ready;
        });
        const { failures, sizes } = await page.evaluate(inspect, { isCard: path === '/card/', name: content.profile.name });
        if (sizes && (width === 566 || width === 634)) {
          sizes.forEach((size, i) => {
            if (Math.abs(size - previous[i]) > 2) {
              failures.push((width - 1) + '→' + width + 'px text jump ' + previous[i].toFixed(1) + '→' + size.toFixed(1));
            }
          });
        }
        previous = sizes;
        failures.forEach(failure => errors.add(path + ' ' + width + 'px ' + failure));
        if ([320, 390, 565, 566, 633, 634, 1280].includes(width)) {
          await page.screenshot({ path: join(out, (path === '/' ? 'home' : 'card') + '-' + width + '.png') });
        }
      }
    }
  } finally {
    await browser?.close();
    await server.close();
  }
  if (errors.size) throw Error('Unslop checks failed\n' + [...errors].join('\n'));
  console.log('Unslop project checks passed on both routes at ' + widths.length + ' widths. Screenshots in .verification/');
}

if (import.meta.main) await checkDesign('dist-public');
