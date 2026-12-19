import { useState } from 'react';
import { useLocale } from '../../i18n/locale';
import { usePreviewCopy } from '../../i18n/previewCopy';
import {
  ATTENTION_HEADS,
  buildAttention,
  getAttentionSentence,
  headLabel,
  sortedOutgoing,
  topTarget,
} from '../../lib/attention';

interface PreviewProps {
  running: boolean;
}

const SENTENCE_INDEX = 0;
const LEFT_X = 63;
const RIGHT_X = 237;
const Y_FOR = (index: number) => 18 + index * 27;

/**
 * Operable miniature of the attention reader. Choose a token and a head; the wires,
 * selected row, readout and heat-map all recompute from the same illustrative matrix.
 * These are illustrative weights, never a trained model's output.
 */
export function AttentionPreview({ running }: PreviewProps) {
  const { locale } = useLocale();
  const c = usePreviewCopy();
  const [head, setHead] = useState(2);
  const [sourceIndex, setSourceIndex] = useState(5);
  const weights = buildAttention(SENTENCE_INDEX, head, false);
  const tokens = weights.tokens;
  const safeSource = Math.min(sourceIndex, tokens.length - 1);
  const row = weights.matrix[safeSource];
  const maxWeight = Math.max(...row);
  const top = sortedOutgoing(weights, safeSource).slice(0, 3);
  const bestTarget = topTarget(weights, safeSource);
  const sentence = getAttentionSentence(SENTENCE_INDEX, locale);

  return (
    <div className={`art art--attn art--interactive ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">Attention Atlas / {headLabel(head, locale)}</span>
        <span className="art__data">{c.attn.data}</span>
      </div>

      <div className="art__controls art__controls--stack">
        <div className="art__control-row">
          <span className="art__mini-label">{c.attn.sourceLabel}</span>
          <div className="art__chip-group" role="group" aria-label={c.attn.sourceAria}>
            {tokens.map((token, index) => (
              <button
                key={`${token}-${index}`}
                type="button"
                className="art__chip art__token-chip"
                aria-pressed={index === safeSource}
                aria-label={`${c.attn.sourceLabel}: ${token}`}
                onClick={() => setSourceIndex(index)}
                data-token-chip={token}
              >
                {token}
              </button>
            ))}
          </div>
        </div>
        <div className="art__control-row">
          <span className="art__mini-label">{c.attn.headLabel}</span>
          <div className="art__chip-group" role="group" aria-label={c.attn.headAria}>
            {ATTENTION_HEADS.map((item) => (
              <button
                key={item}
                type="button"
                className="art__chip"
                aria-pressed={item === head}
                aria-label={headLabel(item, locale)}
                onClick={() => setHead(item)}
                data-head-chip={item}
              >
                {String(item + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="attn__stage">
        <div className="attn__network">
          <svg
            viewBox="0 0 300 174"
            preserveAspectRatio="xMidYMid meet"
            role="presentation"
            aria-hidden="true"
            focusable="false"
          >
            {top.map((target, rank) => {
              const y1 = Y_FOR(safeSource);
              const y2 = Y_FOR(target.index);
              const path = `M ${LEFT_X} ${y1} C 122 ${y1}, 178 ${y2}, ${RIGHT_X} ${y2}`;
              const width = 1.3 + target.weight * 9;
              return (
                <path
                  key={target.index}
                  d={path}
                  className={`attn__wire attn__wire--${rank + 1}`}
                  style={{ strokeWidth: width, opacity: 0.36 + (target.weight / maxWeight) * 0.62 }}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
            {tokens.map((token, index) => {
              const y = Y_FOR(index);
              return (
                <g key={`${token}-${index}`}>
                  <text x="0" y={y + 3} className={`attn__token ${index === safeSource ? 'is-source' : ''}`}>
                    {token}
                  </text>
                  <circle
                    cx={LEFT_X}
                    cy={y}
                    r={index === safeSource ? 4.8 : 3}
                    className={`attn__node ${index === safeSource ? 'is-source' : ''}`}
                  />
                  <text
                    x="300"
                    y={y + 3}
                    textAnchor="end"
                    className={`attn__token attn__token--right ${index === bestTarget?.index ? 'is-target' : ''}`}
                  >
                    {token}
                  </text>
                  <circle
                    cx={RIGHT_X}
                    cy={y}
                    r={index === bestTarget?.index ? 4.8 : 3}
                    className={`attn__node attn__node--right ${index === bestTarget?.index ? 'is-target' : ''}`}
                  />
                </g>
              );
            })}
            <text x="0" y="171" className="attn__axis">
              QUERY
            </text>
            <text x="300" y="171" textAnchor="end" className="attn__axis">
              KEY
            </text>
          </svg>
        </div>

        <div className="attn__matrix-wrap">
          <span className="art__label">
            {tokens.length} × {tokens.length} / row {safeSource + 1}
          </span>
          <div
            className="attn__matrix"
            style={{ '--n': tokens.length } as React.CSSProperties}
            aria-hidden="true"
          >
            {weights.matrix.map((matrixRow, rowIndex) =>
              matrixRow.map((weight, colIndex) => (
                <span
                  key={`${rowIndex}-${colIndex}`}
                  className={`attn__cell ${rowIndex === safeSource ? 'is-active' : ''} ${
                    rowIndex === safeSource && weight === maxWeight ? 'is-peak' : ''
                  }`}
                  style={{ '--w': weight, '--i': colIndex } as React.CSSProperties}
                />
              )),
            )}
          </div>
          <div className="attn__legend">
            <span>0.0</span>
            <span className="attn__legend-scale" aria-hidden="true" />
            <span>1.0</span>
          </div>
        </div>
      </div>

      <div className="attn__readout">
        <span>
          <span className="art__label">{c.attn.source}</span> <strong>{tokens[safeSource]}</strong>
        </span>
        <span>
          <span className="art__label">{c.attn.topTarget}</span>{' '}
          <strong>
            {bestTarget?.token} · {(bestTarget?.weight ?? 0).toFixed(2)}
          </strong>
        </span>
      </div>

      <div className="art__foot">
        <span>“{sentence.tokens.join(' ')}”</span>
        <span>{c.attn.foot}</span>
      </div>
    </div>
  );
}
