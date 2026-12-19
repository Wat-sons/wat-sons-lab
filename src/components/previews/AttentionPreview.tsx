import {
  ATTENTION_SENTENCES,
  buildAttention,
  headLabel,
  sortedOutgoing,
  topTarget,
} from '../../lib/attention';

interface PreviewProps {
  running: boolean;
}

const SENTENCE_INDEX = 0;
const HEAD = 2;
const SOURCE_INDEX = 5;
const WEIGHTS = buildAttention(SENTENCE_INDEX, HEAD, false);
const TOKENS = WEIGHTS.tokens;
const ROW = WEIGHTS.matrix[SOURCE_INDEX];
const TOP = sortedOutgoing(WEIGHTS, SOURCE_INDEX).slice(0, 3);
const TOP_TARGET = topTarget(WEIGHTS, SOURCE_INDEX);
const LEFT_X = 63;
const RIGHT_X = 237;
const Y_FOR = (index: number) => 18 + index * 27;

export function AttentionPreview({ running }: PreviewProps) {
  const sentence = ATTENTION_SENTENCES[SENTENCE_INDEX];
  const maxWeight = Math.max(...ROW);

  return (
    <div className={`art art--attn ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">Attention Atlas / {headLabel(HEAD)}</span>
        <span className="art__data">Illustrative · Demo data</span>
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
            {TOP.map((target, rank) => {
              const y1 = Y_FOR(SOURCE_INDEX);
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
            {TOKENS.map((token, index) => {
              const y = Y_FOR(index);
              return (
                <g key={`${token}-${index}`}>
                  <text x="0" y={y + 3} className={`attn__token ${index === SOURCE_INDEX ? 'is-source' : ''}`}>
                    {token}
                  </text>
                  <circle
                    cx={LEFT_X}
                    cy={y}
                    r={index === SOURCE_INDEX ? 4.8 : 3}
                    className={`attn__node ${index === SOURCE_INDEX ? 'is-source' : ''}`}
                  />
                  <text
                    x="300"
                    y={y + 3}
                    textAnchor="end"
                    className={`attn__token attn__token--right ${index === TOP_TARGET?.index ? 'is-target' : ''}`}
                  >
                    {token}
                  </text>
                  <circle
                    cx={RIGHT_X}
                    cy={y}
                    r={index === TOP_TARGET?.index ? 4.8 : 3}
                    className={`attn__node attn__node--right ${index === TOP_TARGET?.index ? 'is-target' : ''}`}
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
          <span className="art__label">6 × 6 / row {SOURCE_INDEX + 1}</span>
          <div
            className="attn__matrix"
            style={{ '--n': TOKENS.length } as React.CSSProperties}
            aria-hidden="true"
          >
            {WEIGHTS.matrix.map((row, rowIndex) =>
              row.map((weight, colIndex) => (
                <span
                  key={`${rowIndex}-${colIndex}`}
                  className={`attn__cell ${rowIndex === SOURCE_INDEX ? 'is-active' : ''} ${
                    rowIndex === SOURCE_INDEX && weight === maxWeight ? 'is-peak' : ''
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
          <span className="art__label">Source</span> <strong>{TOKENS[SOURCE_INDEX]}</strong>
        </span>
        <span>
          <span className="art__label">Top target</span>{' '}
          <strong>
            {TOP_TARGET?.token} · {(TOP_TARGET?.weight ?? 0).toFixed(2)}
          </strong>
        </span>
      </div>

      <div className="art__foot">
        <span>“{sentence.tokens.join(' ')}”</span>
        <span>Not a trained model</span>
      </div>
    </div>
  );
}
