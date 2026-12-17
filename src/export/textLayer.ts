import {
  beginText, endText, PDFHexString, popGraphicsState, pushGraphicsState, setFontAndSize,
  setTextMatrix, setTextRenderingMode, showText, TextRenderingMode, type PDFPage,
} from 'pdf-lib';
import type { Band } from './pageBreaks';

type Line = { value: string; x: number; y: number; size: number; width: number };

// Use the browser's line breaks, including Korean text that wraps within a word.
export function visibleLines(root: HTMLElement): Line[] {
  const doc = root.ownerDocument;
  const origin = root.getBoundingClientRect();
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = doc.createRange();
  const lines: Line[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || parent.closest('svg,style,script') || !node.textContent?.trim()) continue;
    const css = doc.defaultView!.getComputedStyle(parent);
    if (!parent.getClientRects().length || css.visibility !== 'visible') continue;
    const size = parseFloat(css.fontSize);
    let line: Line | undefined;
    let offset = 0;
    for (const ch of node.textContent) {
      range.setStart(node, offset);
      offset += ch.length;
      range.setEnd(node, offset);
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const y = rect.top + rect.height / 2 - origin.top;
      if (!line || Math.abs(line.y - y) > size / 2) {
        line = { value: '', x: rect.left - origin.left, y, size, width: 0 };
        lines.push(line);
      }
      line.value += ch;
      line.width = rect.right - origin.left - line.x;
    }
  }
  return lines;
}

const hex = (code: number) => code.toString(16).padStart(2, '0');

// Like a searchable scan, the bitmap paints the original fonts. A non-painting
// Type 3 font maps each selection position to its actual Unicode character.
function selectionFont(page: PDFPage, chars: string[]) {
  const context = page.doc.context;
  const advance = context.register(context.flateStream('1000 0 d0'));
  const names = chars.map((_, i) => 'c' + i);
  const mapping = chars.map((ch, i) =>
    '<' + hex(i + 1) + '> <' + PDFHexString.fromText(ch).asString().slice(4) + '>');
  const cmap = [
    '/CIDInit /ProcSet findresource begin 12 dict begin begincmap',
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
    '/CMapName /DOMText def /CMapType 2 def',
    '1 begincodespacerange <00> <FF> endcodespacerange',
  ];
  while (mapping.length) {
    const batch = mapping.splice(0, 100);
    cmap.push(batch.length + ' beginbfchar', ...batch, 'endbfchar');
  }
  cmap.push('endcmap CMapName currentdict /CMap defineresource pop end end');
  const font = context.obj({
    Type: 'Font', Subtype: 'Type3', FontBBox: [0, -200, 1000, 800],
    FontMatrix: [.001, 0, 0, .001, 0, 0], FirstChar: 1, LastChar: chars.length,
    Widths: chars.map(() => 1000), Encoding: { Type: 'Encoding', Differences: [1, ...names] },
    CharProcs: Object.fromEntries(names.map(name => [name, advance])),
    ToUnicode: context.register(context.flateStream(cmap.join('\n'))),
  });
  return page.node.newFontDictionary('DOM', context.register(font));
}

export function addTextLayer(page: PDFPage, lines: Line[], band: Band, scale: number, margin: number) {
  const rows = lines.filter(line => line.y >= band.start && line.y < band.end);
  page.pushOperators(pushGraphicsState(), beginText(), setTextRenderingMode(TextRenderingMode.Invisible));
  for (let start = 0; start < rows.length;) {
    const codes = new Map<string, number>();
    let end = start;
    while (end < rows.length) {
      const next = new Set([...rows[end].value].filter(ch => !codes.has(ch)));
      if (codes.size + next.size > 255) break;
      for (const ch of next) codes.set(ch, codes.size + 1);
      end++;
    }
    if (end === start) { start++; continue; }
    const font = selectionFont(page, Array.from(codes.keys()));
    for (const row of rows.slice(start, end)) {
      const chars = Array.from(row.value);
      const left = margin + row.x * scale;
      const baseline = page.getHeight() - margin - (row.y - band.start + row.size * .34) * scale;
      page.pushOperators(
        setFontAndSize(font, row.size * scale),
        setTextMatrix(row.width / (chars.length * row.size), 0, 0, 1, left, baseline),
        showText(PDFHexString.of(chars.map(ch => hex(codes.get(ch)!)).join(''))),
      );
    }
    start = end;
  }
  page.pushOperators(endText(), popGraphicsState());
}
