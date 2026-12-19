import type { Locale } from '../i18n/locale';

export interface AttentionSentence {
  id: string;
  label: string;
  tokens: string[];
  note: string;
}

export interface AttentionWeights {
  tokens: string[];
  head: number;
  causal: boolean;
  matrix: number[][];
}

export interface OutgoingWeight {
  index: number;
  token: string;
  weight: number;
  isFuture: boolean;
  masked: boolean;
}

export const ATTENTION_SENTENCES: readonly AttentionSentence[] = [
  {
    id: 'window',
    label: 'The evening window',
    tokens: ['A', 'window', 'held', 'the', 'evening', 'light'],
    note: 'A short, visual sentence with a clear object and modifier.',
  },
  {
    id: 'systems',
    label: 'A note on systems',
    tokens: ['Small', 'systems', 'leave', 'room', 'for', 'revision'],
    note: 'An abstract line with a verb in the middle and a noun at the end.',
  },
  {
    id: 'maps',
    label: 'Maps as arguments',
    tokens: ['Maps', 'are', 'arguments', 'about', 'attention'],
    note: 'Five tokens; the final noun carries the topic.',
  },
] as const;

export const ATTENTION_HEADS = [0, 1, 2] as const;

/** Sentence names and notes in Chinese; the tokens are the model data and stay in English. */
const SENTENCE_ZH: Record<string, { label: string; note: string }> = {
  window: { label: '黄昏的窗', note: '一句简短、有画面感的话，宾语和修饰语都很清晰。' },
  systems: { label: '关于系统的札记', note: '一行抽象的话，动词居中，名词收尾。' },
  maps: { label: '作为论证的地图', note: '五个 token；末尾的名词点出主题。' },
};

function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length;
}

export function getAttentionSentence(sentenceIndex: number, locale: Locale = 'en'): AttentionSentence {
  const sentence = ATTENTION_SENTENCES[wrapIndex(sentenceIndex, ATTENTION_SENTENCES.length)];
  if (locale === 'zh') {
    const copy = SENTENCE_ZH[sentence.id];
    if (copy) return { ...sentence, ...copy };
  }
  return sentence;
}

const HEAD_COPY: Record<
  Locale,
  { label: (head: number) => string; hints: readonly [string, string, string] }
> = {
  en: {
    label: (head) => `Head ${String(head + 1).padStart(2, '0')}`,
    hints: [
      'local — self and previous token',
      'backward — reaches for what came before',
      'wide — looks across the whole line',
    ],
  },
  zh: {
    label: (head) => `注意力头 ${String(head + 1).padStart(2, '0')}`,
    hints: ['局部 — 关注自身与前一个 token', '回溯 — 向前寻找上文', '全局 — 纵观整句'],
  },
};

export function headLabel(head: number, locale: Locale = 'en'): string {
  return HEAD_COPY[locale].label(head);
}

export function headHint(head: number, locale: Locale = 'en'): string {
  if (head === 0) return HEAD_COPY[locale].hints[0];
  if (head === 1) return HEAD_COPY[locale].hints[1];
  return HEAD_COPY[locale].hints[2];
}

function rawScore(sentenceIndex: number, head: number, n: number, i: number, j: number): number {
  const seed = sentenceIndex * 1.37 + head * 2.11 + 0.6;
  let score = 0.2;
  if (head === 0) {
    if (j === i) score += 2.0;
    if (j === i - 1) score += 1.35;
    if (j === 0) score += 0.35;
    score += 0.55 * Math.sin((i + 1) * 1.4 + (j + 1) * 0.8 + seed);
    score += 0.28 * Math.cos((i + 2) * (j + 1) * 0.37 + seed);
  } else if (head === 1) {
    if (j === i - 1) score += 2.25;
    if (j === i - 2) score += 0.9;
    if (j === i) score += 0.55;
    score += 0.62 * Math.sin((i + 1) * 0.9 - (j + 1) * 1.25 + seed);
    score += 0.30 * Math.cos((i + 2) * (j + 2) * 0.42 + seed);
  } else {
    if (j === 0) score += 1.05;
    if (j === n - 1) score += 0.75;
    if (i === 0) score += 0.9;
    score += 0.65 * Math.sin((i + 1) * (j + 2) * 0.63 + seed);
    score += 0.4 * Math.cos((i + 1) * 1.1 - (j + 1) * 0.55 + seed);
  }
  return score;
}

function softmaxRow(scores: number[]): number[] {
  if (scores.length === 0) return [];
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

export function applyCausalMask(matrix: readonly number[][]): number[][] {
  return matrix.map((row, i) => {
    const masked = row.map((weight, j) => (j > i ? 0 : weight));
    const total = masked.reduce((sum, value) => sum + value, 0);
    if (total <= 0) return masked.map((_, j) => (j === i ? 1 : 0));
    return masked.map((weight) => weight / total);
  });
}

export function buildAttention(sentenceIndex: number, head: number, causal: boolean): AttentionWeights {
  const safeSentenceIndex = wrapIndex(sentenceIndex, ATTENTION_SENTENCES.length);
  const sentence = ATTENTION_SENTENCES[safeSentenceIndex];
  const safeHead = wrapIndex(head, ATTENTION_HEADS.length);
  const n = sentence.tokens.length;
  const raw = Array.from({ length: n }, (_, i) =>
    softmaxRow(Array.from({ length: n }, (_, j) => rawScore(safeSentenceIndex, safeHead, n, i, j))),
  );
  return {
    tokens: [...sentence.tokens],
    head: safeHead,
    causal,
    matrix: causal ? applyCausalMask(raw) : raw,
  };
}

export function outgoingWeights(weights: AttentionWeights, sourceIndex: number): OutgoingWeight[] {
  const n = weights.tokens.length;
  const safeSource = Math.min(n - 1, Math.max(0, sourceIndex));
  const row = weights.matrix[safeSource] ?? [];
  return weights.tokens.map((token, index) => {
    const isFuture = index > safeSource;
    return {
      index,
      token,
      weight: row[index] ?? 0,
      isFuture,
      masked: weights.causal && isFuture,
    };
  });
}

export function sortedOutgoing(weights: AttentionWeights, sourceIndex: number): OutgoingWeight[] {
  return [...outgoingWeights(weights, sourceIndex)].sort(
    (a, b) => b.weight - a.weight || a.index - b.index,
  );
}

export function topTarget(weights: AttentionWeights, sourceIndex: number): OutgoingWeight | undefined {
  return sortedOutgoing(weights, sourceIndex)[0];
}

export function rowSums(matrix: readonly number[][]): number[] {
  return matrix.map((row) => row.reduce((sum, value) => sum + value, 0));
}
