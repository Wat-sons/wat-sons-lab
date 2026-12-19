import { describe, expect, it } from 'vitest';
import {
  ATTENTION_HEADS,
  ATTENTION_SENTENCES,
  applyCausalMask,
  buildAttention,
  headLabel,
  outgoingWeights,
  rowSums,
  sortedOutgoing,
  topTarget,
} from '../../src/lib/attention';

describe('attention demo matrix', () => {
  it('builds a square row-normalised matrix for every sentence and head', () => {
    ATTENTION_SENTENCES.forEach((sentence, sentenceIndex) => {
      ATTENTION_HEADS.forEach((head) => {
        const weights = buildAttention(sentenceIndex, head, false);
        expect(weights.tokens).toEqual(sentence.tokens);
        expect(weights.matrix).toHaveLength(sentence.tokens.length);
        weights.matrix.forEach((row) => {
          expect(row).toHaveLength(sentence.tokens.length);
          expect(row.every((value) => value >= 0 && value <= 1)).toBe(true);
        });
        rowSums(weights.matrix).forEach((sum) => expect(sum).toBeCloseTo(1, 10));
      });
    });
  });

  it('wraps negative and out-of-range sample indexes safely', () => {
    expect(buildAttention(-1, -1, false).tokens).toEqual(ATTENTION_SENTENCES[2].tokens);
    expect(buildAttention(99, 5, false).head).toBe(2);
  });

  it('is deterministic', () => {
    expect(buildAttention(1, 2, false)).toEqual(buildAttention(1, 2, false));
    expect(buildAttention(1, 0, false).matrix).not.toEqual(buildAttention(1, 2, false).matrix);
  });

  it('causal mask removes future weights and re-normalises each row', () => {
    const masked = buildAttention(0, 2, true);
    masked.matrix.forEach((row, i) => {
      row.forEach((weight, j) => {
        if (j > i) expect(weight).toBe(0);
      });
    });
    rowSums(masked.matrix).forEach((sum) => expect(sum).toBeCloseTo(1, 10));
    expect(masked.matrix[0][0]).toBeCloseTo(1, 10);
  });

  it('applyCausalMask keeps zero rows safe and never returns NaN', () => {
    const result = applyCausalMask([
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]);
    expect(result.flat().every(Number.isFinite)).toBe(true);
    expect(result[2][2]).toBe(1);
    rowSums(result).forEach((sum) => expect(sum).toBeCloseTo(1, 10));
  });

  it('returns outgoing weights sorted and flags masked future tokens', () => {
    const weights = buildAttention(0, 1, true);
    const source = 2;
    const outgoing = outgoingWeights(weights, source);
    expect(outgoing).toHaveLength(weights.tokens.length);
    expect(outgoing[3].masked).toBe(true);
    expect(outgoing[3].isFuture).toBe(true);
    const sorted = sortedOutgoing(weights, source);
    expect(sorted[0].weight).toBeGreaterThanOrEqual(sorted[sorted.length - 1].weight);
    expect(topTarget(weights, source)?.index).toBe(sorted[0].index);
    expect(outgoing[source].weight).toBeGreaterThan(0);
  });

  it('labels heads clearly', () => {
    expect(headLabel(0)).toBe('Head 01');
    expect(headLabel(2)).toBe('Head 03');
  });
});
