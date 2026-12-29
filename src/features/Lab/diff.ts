/** What differs between two infotexts: parameters, and the words of the prompts. */
import { parseInfotext } from '@/scripts/webui';

/** Prompt words as a set: split on commas and line breaks, weights kept. */
const words = (prompt: string) =>
  prompt
    .split(/[\n,]/)
    .map((w) => w.trim())
    .filter(Boolean);

export interface WordDiff {
  added: string[];
  removed: string[];
}

export const wordDiff = (a: string, b: string): WordDiff => {
  const wa = words(a);
  const wb = words(b);
  return { added: wb.filter((w) => !wa.includes(w)), removed: wa.filter((w) => !wb.includes(w)) };
};

export interface InfotextDiff {
  negative: WordDiff;
  params: { a: string; b: string; key: string }[];
  prompt: WordDiff;
}

export const infotextDiff = (a: string, b: string): InfotextDiff => {
  const ia = parseInfotext(a);
  const ib = parseInfotext(b);
  const ma = new Map(ia.parameters);
  const mb = new Map(ib.parameters);
  const keys = [...new Set([...ma.keys(), ...mb.keys()])];
  return {
    negative: wordDiff(ia.negative, ib.negative),
    params: keys.filter((k) => ma.get(k) !== mb.get(k)).map((k) => ({ a: ma.get(k) ?? '—', b: mb.get(k) ?? '—', key: k })),
    prompt: wordDiff(ia.prompt, ib.prompt),
  };
};
