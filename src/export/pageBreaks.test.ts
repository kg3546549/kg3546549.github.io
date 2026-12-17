import { describe, expect, it } from 'vitest';
import { pageBands } from './pageBreaks';

describe('PDF pagination', () => {
  it('keeps a heading, picture and caption together across a proposed break', () => {
    const bands = pageBands(1580, 1000, [{ start: 900, end: 1200 }, { start: 820, end: 950 }]);
    expect(bands).toEqual([{ start: 0, end: 820 }, { start: 820, end: 1580 }]);
  });

  it('starts a new section on the next sheet without making an extra last sheet', () => {
    expect(pageBands(1810, 1000, [], [810, 1550])).toEqual([{ start: 0, end: 810 }, { start: 810, end: 1810 }]);
  });

  it('splits oversized regions while protecting their paragraphs', () => {
    const bands = pageBands(2480, 1000, [{ start: 0, end: 2480 }, { start: 910, end: 1050 }]);
    expect(bands.map(b => b.end)).toEqual([910, 1910, 2480]);
    expect(() => pageBands(100, 0, [])).toThrow();
  });
});
