import { describe, expect, it } from 'vitest';

import { TASKS } from '../../api/src/lib/tasks.ts';
import { textStats } from './textStats.ts';

describe('textStats', () => {
  it('counts characters, words and lines', () => {
    expect(textStats('')).toEqual({ characters: 0, charactersNoSpaces: 0, words: 0, lines: 0 });
    expect(textStats('  Hello   big\nworld  ')).toEqual({
      characters: 21,
      charactersNoSpaces: 13,
      words: 3,
      lines: 2,
    });
  });

  it('counts an emoji or an accented letter as one character', () => {
    expect(textStats('é👍').characters).toBe(2);
  });

  it('gives the same answer as the API task', async () => {
    const text = 'One two\r\nthree 👍\n';
    expect(await TASKS['text-stats'].run({ text }, async () => {})).toEqual(textStats(text));
  });
});
