/** Counts of a text, as the example tool shows them. Same rules as the API task `text-stats`. */
export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
}

/** Characters are counted as code points, so an emoji counts once. */
export function textStats(text: string): TextStats {
  const trimmed = text.trim();
  return {
    characters: [...text].length,
    charactersNoSpaces: [...text.replace(/\s/g, '')].length,
    words: trimmed ? trimmed.split(/\s+/).length : 0,
    lines: text ? text.split(/\r\n|\r|\n/).length : 0,
  };
}
