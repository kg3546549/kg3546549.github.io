export type Band = { start: number; end: number };

// Move a break back until it clears both the block and any heading attached to it.
export function pageBands(height: number, capacity: number, protectedBands: Band[], sections: number[] = []): Band[] {
  if (capacity < 1) throw new Error('Invalid page height');
  const result: Band[] = [];
  const blocks = protectedBands.filter(b => b.end - b.start < capacity);
  for (let start = 0; start < height;) {
    const limit = Math.min(height, start + capacity);
    // Prefer a new major section to an isolated heading or a nearly empty last page.
    let end = limit < height
      ? sections.find(y => y >= start + capacity * .65 && y <= limit) ?? limit
      : limit;
    if (end < height) {
      for (;;) {
        const before = blocks.reduce((pos, b) =>
          b.start < end && end < b.end && b.start > start ? Math.min(pos, b.start) : pos, end);
        if (before === end) break;
        end = before;
      }
    }
    result.push({ start, end });
    start = end;
  }
  return result;
}
