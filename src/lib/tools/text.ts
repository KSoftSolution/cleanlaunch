/** Text statistics for the copy checker. Pure and dependency-free. */

const STOP = new Set("a an and are as at be but by can do for from has have how i if in into is it its just more my no not of on or our so than that the their them then there these they this to up us was we were what when which who will with you your".split(" "));

export type TextStats = {
  characters: number;
  words: number;
  sentences: number;
  readingSeconds: number;
  /** Flesch reading ease, 0 to 100. Null when there is too little text for it to mean anything. */
  ease: number | null;
  topWords: { word: string; count: number }[];
};

export function analyseText(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
  const sentences = trimmed ? Math.max(1, trimmed.split(/[.!?…]+(?=\s|$)|\n+/).filter((s) => /[\p{L}\p{N}]/u.test(s)).length) : 0;

  let ease: number | null = null;
  if (words.length >= 30) {
    const syllables = words.reduce((n, w) => n + countSyllables(w), 0);
    ease = Math.round(Math.min(100, Math.max(0, 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllables / words.length))));
  }

  const counts = new Map<string, number>();
  for (const w of words) {
    const key = w.toLowerCase();
    if (key.length > 2 && !STOP.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const topWords = [...counts].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([word, count]) => ({ word, count }));

  return { characters: characterCount(trimmed), words: words.length, sentences, readingSeconds: Math.round((words.length / 230) * 60), ease, topWords };
}

/** Code points, so a basic emoji counts as one character instead of two. */
export const characterCount = (s: string) => [...s].length;

/** English estimate: vowel groups, minus a silent final "e". */
function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;
  return Math.max(1, (w.replace(/(?:[^laeiouy]e|es|ed)$/, "").match(/[aeiouy]+/g) ?? []).length);
}
