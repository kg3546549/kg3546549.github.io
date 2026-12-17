// Optional asset regeneration. Requires Playwright and a Chromium browser.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function render() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(pathToFileURL(path.resolve(__dirname, 'share-card.html')).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (![...document.fonts].some(face => face.status === 'loaded')) throw Error('Missing font');
    });
    await page.screenshot({ path: 'public/brand/geon-kim-2026.png' });
    const icon = fs.readFileSync('public/brand/icon.svg', 'utf8');
    const bitmap = async (size, inset = 0, background = false) => {
      await page.setContent('<style>body{margin:0;background:' + (background ? '#013b90' : 'transparent') + '}svg{display:block;width:' + (size - inset * 2) + 'px;padding:' + inset + 'px}</style>' + icon);
      return page.screenshot({ clip: { x: 0, y: 0, width: size, height: size }, omitBackground: true });
    };
    for (const [file, size, inset] of [['icon-32',32,0],['apple-touch-icon',180,9],['icon-192',192,0],['icon-512',512,0],['maskable-512',512,64]]) {
      fs.writeFileSync('public/brand/' + file + '.png', await bitmap(size, inset, inset > 0));
    }
    const sizes = [16,32,48];
    const head = Buffer.alloc(6 + sizes.length * 16);
    head.writeUInt16LE(1, 2);
    head.writeUInt16LE(sizes.length, 4);
    const images = [];
    let offset = head.length;
    for (const [index, size] of sizes.entries()) {
      const png = await bitmap(size);
      const pos = 6 + index * 16;
      head[pos] = head[pos + 1] = size;
      head.writeUInt16LE(1, pos + 4);
      head.writeUInt16LE(32, pos + 6);
      head.writeUInt32LE(png.length, pos + 8);
      head.writeUInt32LE(offset, pos + 12);
      offset += png.length;
      images.push(png);
    }
    fs.writeFileSync('public/favicon.ico', Buffer.concat([head,...images]));
  } finally { await browser.close(); }
}
render().catch(error => { console.error(error); process.exitCode = 1; });
