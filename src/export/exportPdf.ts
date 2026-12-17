import html2canvas from 'html2canvas-pro';
import { PDFDocument, PDFName, PDFString, PageSizes, type PDFPage, rgb } from 'pdf-lib';
import { pageBands, type Band } from './pageBreaks';
import { addTextLayer, visibleLines } from './textLayer';
import './capture.css';

const mm = 72 / 25.4;
const cardSize: [number, number] = [90 * mm, 50 * mm];
function prepareContent(root: HTMLElement) {
  root.querySelectorAll('[hidden], [data-export-ignore], .web-skip, .web-mast, nav, .intro-actions, .work-filters, .expand-glyph, .web-end, .compact-pdf, iframe, button.inline-action').forEach(el => el.remove());
  root.querySelectorAll('details:not([open])').forEach(el => el.remove());
  root.querySelectorAll('video').forEach(video => {
    if (!video.poster) return video.remove();
    const still = document.createElement('img');
    still.src = video.poster;
    video.replaceWith(still);
  });
  root.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
}

// The clone is laid out at print width in its own viewport. Never resize, scroll
// or expand the actual page, and never send the snapshot to a server.
async function mountSnapshot(frame: HTMLIFrameElement, root: HTMLElement, isCard: boolean) {
  prepareContent(root);
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1280px;height:1200px;border:0;pointer-events:none';
  document.body.append(frame);
  const doc = frame.contentDocument!;
  const styles = Array.from(document.querySelectorAll('style,link[rel="stylesheet"]'), style => {
    const node = style.cloneNode(true) as HTMLElement;
    const ready = node.tagName === 'LINK' ? new Promise<void>((resolve, reject) => {
      node.onload = () => resolve();
      node.onerror = () => reject(new Error('Could not load PDF styles'));
    }) : Promise.resolve();
    doc.head.append(node);
    return ready;
  });
  const wrapper = doc.createElement('div');
  wrapper.className = isCard ? 'capture-card' : 'apply published capture-portfolio';
  if (!isCard) wrapper.style.cssText = document.querySelector<HTMLElement>('.apply')?.style.cssText || '';
  doc.body.append(wrapper);
  wrapper.append(root);
  await Promise.all([...styles, ...Array.from(root.querySelectorAll('img'), img => img.decode())]);
  root.getBoundingClientRect();
  await doc.fonts.ready;
}

function protectedBlocks(root: HTMLElement): Band[] {
  const top = root.getBoundingClientRect().top;
  const selectors = [
    '.intro-text', '.career-row', '.project-row', '.case-note', '.reader-task', '.rail-group',
    '.recent-service', '.publications', 'p', 'li', 'figure', 'h2', 'h3', 'h4', 'h5',
    '.section-line', '.work-category', '.project-group', '.reader-product > div:first-child', '.story-content > h3',
  ];
  return Array.from(root.querySelectorAll(selectors.join(',')), el => {
    const box = el.getBoundingClientRect();
    const keepNext = el.matches('.section-line, .project-group, .work-category, .story-content > h3') ||
      !!el.querySelector('button[aria-expanded=true]');
    return { start: Math.floor(box.top - top), end: Math.ceil(box.bottom - top) + (keepNext ? 65 : 0) };
  });
}

function linkAreas(root: HTMLElement) {
  const box = root.getBoundingClientRect();
  return Array.from(root.querySelectorAll('a[href]')).flatMap(link => {
    const href = link.getAttribute('href')!;
    if (!href || href.startsWith('#')) return [];
    const url = new URL(href, location.href);
    if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) return [];
    return Array.from(link.getClientRects(), rect => ({
      url: url.href, x: rect.left - box.left, y: rect.top - box.top, w: rect.width, h: rect.height,
    }));
  });
}

function addLinks(page: PDFPage, links: ReturnType<typeof linkAreas>, band: Band, scale: number, margin: number) {
  const context = page.doc.context;
  for (const { url, x, y, w, h } of links) {
    if (!w || !h || y < band.start || y >= band.end) continue;
    const left = margin + x * scale;
    const top = page.getHeight() - margin - (y - band.start) * scale;
    const annotation = context.obj({
      Type: 'Annot', Subtype: 'Link', Rect: [left, top - h * scale, left + w * scale, top],
      Border: [0, 0, 0], A: { Type: 'Action', S: PDFName.of('URI'), URI: PDFString.of(url) },
    });
    page.node.addAnnot(context.register(annotation));
  }
}

export async function exportPdf(root: HTMLElement, kind: 'card' | 'portfolio') {
  const isCard = kind === 'card';
  const frame = document.createElement('iframe');
  try {
    await mountSnapshot(frame, root, isCard);
    const pdf = await PDFDocument.create();
    pdf.setTitle(document.title);
    pdf.setLanguage('ko-KR');
    const [width, height] = isCard ? cardSize : PageSizes.A4;
    const margin = isCard ? 0 : 12 * mm;
    const box = root.getBoundingClientRect();
    const scale = (width - 2 * margin) / box.width;
    const bands = isCard ? [{ start: 0, end: box.height }] : pageBands(
      Math.ceil(box.height), Math.floor((height - 2 * margin) / scale), protectedBlocks(root),
      Array.from(root.querySelectorAll('#projects, .work-group:not([hidden]) > .project-group, #education'),
        el => Math.floor(el.getBoundingClientRect().top - box.top)),
    );
    const links = linkAreas(root);
    const lines = visibleLines(root);
    for (const [index, band] of bands.entries()) {
      const page = pdf.addPage([width, height]);
      const chunk = band.end - band.start;
      const canvas = await html2canvas(root, {
        x: 0, y: band.start, width: box.width, height: chunk, scale: isCard ? 2 : 2.4,
        backgroundColor: '#ffffff', logging: false, windowWidth: 1280, windowHeight: 1200,
        scrollX: 0, scrollY: 0,
      });
      const bytes = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error('Empty PDF image')),
        isCard ? 'image/png' : 'image/jpeg', .96,
      ));
      canvas.width = canvas.height = 0;
      const bitmap = await (isCard ? pdf.embedPng(await bytes.arrayBuffer()) : pdf.embedJpg(await bytes.arrayBuffer()));
      const drawnHeight = isCard ? height : chunk * scale;
      page.drawImage(bitmap, { x: margin, y: height - margin - drawnHeight, width: width - 2 * margin, height: drawnHeight });
      addTextLayer(page, lines, band, scale, margin);
      addLinks(page, links, band, scale, margin);
      if (!isCard) page.drawText((index + 1) + ' / ' + bands.length, {
        x: width - margin - 26, y: 15, size: 9, color: rgb(.15, .25, .4),
      });
    }
    return new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' });
  } finally {
    frame.remove();
  }
}
