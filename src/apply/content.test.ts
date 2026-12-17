import { describe, expect, it } from 'vitest';
import { motivation, palettes, printPages } from './content';

describe('Application editor', () => {
  it('separates the required resume from the optional portfolio and appendix', () => {
    expect(printPages('resume', true, 5)).toEqual([0]);
    expect(printPages('portfolio', false, 1)).toEqual([1, 2, 3, 4]);
    expect(printPages('portfolio', true, 2)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(printPages('all', true, 3)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(printPages('single', false, 6)).toEqual([6]);
    expect(printPages('resume', true, 1, true)).toEqual([0, 7, 8]);
    expect(printPages('all', true, 3, true)).toEqual([0, 7, 8, 1, 2, 3, 4, 5, 6]);
    expect(printPages('portfolio', false, 1, true)).toEqual([1, 2, 3, 4]);
    expect(printPages('single', false, 8, true)).toEqual([8]);
  });

  it('keeps the optional answer within the form limit and offers ten distinct palettes', () => {
    expect(motivation.length).toBeLessThanOrEqual(400);
    expect(new Set(palettes.map(palette => palette.rail))).toHaveLength(10);
    expect(palettes[0].rail).toBe('#013B90');
  });
});
