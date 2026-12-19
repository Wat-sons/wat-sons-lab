import { useState, type CSSProperties } from 'react';
import { useLocale, useLocalized, type Locale } from '../../i18n/locale';
import {
  ATTENTION_HEADS,
  ATTENTION_SENTENCES,
  buildAttention,
  getAttentionSentence,
  headHint,
  headLabel,
  outgoingWeights,
  topTarget,
} from '../../lib/attention';

const INITIAL_SENTENCE = 0;
const INITIAL_HEAD = 2;
const INITIAL_SOURCE = ATTENTION_SENTENCES[INITIAL_SENTENCE].tokens.length - 1;

interface AttentionCopy {
  sectionLabel: string;
  sentenceLegend: string;
  sentenceGroupLabel: string;
  headLegend: string;
  headGroupLabel: string;
  causalLabel: string;
  causalOn: string;
  causalOff: string;
  sentenceChooseLabel: string;
  tokenCount: (tokens: number, head: string) => string;
  tokenGroupLabel: string;
  noteBefore: string;
  noteAfter: string;
  noteMasked: string;
  noteEnd: string;
  matrixHead: string;
  rowActive: (row: number) => string;
  heatmapLabel: string;
  cornerLabel: string;
  rowLabel: (token: string) => string;
  cellTitle: (from: string, to: string, value: string) => string;
  maskedCell: string;
  legendLow: string;
  legendHigh: string;
  legendMasked: string;
  detailLabel: string;
  sourceQuery: string;
  weightsHeading: string;
  toTarget: string;
  targetLabel: (token: string) => string;
  maskedValue: string;
  topTarget: string;
  atWeight: (weight: string) => string;
  causalNote: string;
  noCausalNote: string;
  footLead: string;
  footJoin: string;
  footBody: string;
  sampleLabel: (index: number, total: number, note: string) => string;
  none: string;
  summary: (
    head: string,
    causalOn: boolean,
    sentence: string,
    source: string,
    topToken: string,
    topWeight: string,
    weights: string,
  ) => string;
}

const COPY: Record<Locale, AttentionCopy> = {
  en: {
    sectionLabel: 'Attention Atlas attention reader demo',
    sentenceLegend: 'Sentence / local sample',
    sentenceGroupLabel: 'Choose a sample sentence',
    headLegend: 'Head',
    headGroupLabel: 'Choose an illustrative attention head',
    causalLabel: 'Causal mask',
    causalOn: 'on — future tokens hidden',
    causalOff: 'off — full row visible',
    sentenceChooseLabel: 'Sentence / choose a source token',
    tokenCount: (tokens, head) => `${tokens} tokens · ${head}`,
    tokenGroupLabel: 'Choose the source token to inspect',
    noteBefore: 'Inspecting ',
    noteAfter: ' as the source. Rows are queries, columns are keys; each row sums to 1.0',
    noteMasked: ' after masking',
    noteEnd: '.',
    matrixHead: 'Attention matrix / source ↓ × target →',
    rowActive: (row) => `Row ${row} active`,
    heatmapLabel:
      'Attention heatmap. Outgoing values for the selected source are listed beside the matrix.',
    cornerLabel: 'from / to',
    rowLabel: (token) => `Inspect source token ${token}`,
    cellTitle: (from, to, value) => `${from} → ${to}: ${value}`,
    maskedCell: 'masked',
    legendLow: 'Low 0.0',
    legendHigh: 'High 1.0',
    legendMasked: 'masked future',
    detailLabel: 'Selected row readout',
    sourceQuery: 'Source query',
    weightsHeading: 'Outgoing weights',
    toTarget: 'to target',
    targetLabel: (token) => `Inspect ${token} as a source token`,
    maskedValue: 'masked',
    topTarget: 'Top target',
    atWeight: (weight) => `at ${weight}`,
    causalNote: 'Causal mask: future tokens are removed before each row is re-normalised.',
    noCausalNote: 'No causal mask: every token in the sentence is a candidate target.',
    footLead: 'Illustrative weights — not a live model.',
    footJoin: ' ',
    footBody:
      'Values come from small deterministic rules applied to the sample sentences, then softmaxed per row. No trained model is queried.',
    sampleLabel: (index, total, note) => `Sample ${index} / ${total} · ${note}`,
    none: 'none',
    summary: (head, causalOn, sentence, source, topToken, topWeight, weights) =>
      `${head}, ${causalOn ? 'causal mask on' : 'causal mask off'}. Sentence: ${sentence}. Source token: ${source}. Top target: ${topToken} at ${topWeight}. Outgoing weights: ${weights}.`,
  },
  zh: {
    sectionLabel: 'Attention Atlas 注意力阅读器演示',
    sentenceLegend: '句子 / 本地样本',
    sentenceGroupLabel: '选择示例句子',
    headLegend: '注意力头',
    headGroupLabel: '选择一个示意注意力头',
    causalLabel: '因果掩码',
    causalOn: '开 — 隐藏未来 token',
    causalOff: '关 — 整行可见',
    sentenceChooseLabel: '句子 / 选择源 token',
    tokenCount: (tokens, head) => `${tokens} 个 token · ${head}`,
    tokenGroupLabel: '选择要查看的源 token',
    noteBefore: '正在查看源 token ',
    noteAfter: '：行为 query，列为 key，每行权重之和为 1.0',
    noteMasked: '（已应用掩码）',
    noteEnd: '。',
    matrixHead: '注意力矩阵 / 源 ↓ × 目标 →',
    rowActive: (row) => `第 ${row} 行高亮`,
    heatmapLabel: '注意力热力图。所选源的输出权重列在矩阵旁。',
    cornerLabel: '从 / 到',
    rowLabel: (token) => `查看源 token ${token}`,
    cellTitle: (from, to, value) => `${from} → ${to}：${value}`,
    maskedCell: '已掩码',
    legendLow: '低 0.0',
    legendHigh: '高 1.0',
    legendMasked: '已掩码的未来 token',
    detailLabel: '所选行读数',
    sourceQuery: '源 query',
    weightsHeading: '输出权重',
    toTarget: '指向目标',
    targetLabel: (token) => `将 ${token} 设为源 token 查看`,
    maskedValue: '已掩码',
    topTarget: '最高权重目标',
    atWeight: (weight) => `权重 ${weight}`,
    causalNote: '因果掩码：每行在重新归一化之前，会先移除未来 token。',
    noCausalNote: '未启用因果掩码：句子中的每个 token 都是候选目标。',
    footLead: '示意权重 — 并非实时模型。',
    footJoin: '',
    footBody:
      '数值来自应用于示例句子的简单确定性规则，再逐行做 softmax。整个演示不会查询任何训练好的模型。',
    sampleLabel: (index, total, note) => `样本 ${index} / ${total} · ${note}`,
    none: '无',
    summary: (head, causalOn, sentence, source, topToken, topWeight, weights) =>
      `${head}，${causalOn ? '因果掩码已开启' : '因果掩码已关闭'}。句子：${sentence}。源 token：${source}。最高权重目标：${topToken}（权重 ${topWeight}）。输出权重：${weights}。`,
  },
};

export function AttentionDemo() {
  const { locale } = useLocale();
  const c = useLocalized(COPY);
  const [sentenceIndex, setSentenceIndex] = useState(INITIAL_SENTENCE);
  const [head, setHead] = useState(INITIAL_HEAD);
  const [causal, setCausal] = useState(false);
  const [sourceIndex, setSourceIndex] = useState(INITIAL_SOURCE);

  const weights = buildAttention(sentenceIndex, head, causal);
  const tokens = weights.tokens;
  const safeSource = Math.min(tokens.length - 1, Math.max(0, sourceIndex));
  const outgoing = outgoingWeights(weights, safeSource);
  const top = topTarget(weights, safeSource);
  const maxOutgoing = Math.max(...outgoing.map((item) => item.weight), 0.0001);
  const currentSentence = getAttentionSentence(sentenceIndex, locale);
  const headText = headLabel(head, locale);
  const headHintText = headHint(head, locale);

  const outgoingText = outgoing
    .filter((item) => !item.masked)
    .map((item) => `${item.token} ${item.weight.toFixed(2)}`)
    .join(', ');

  const summaryText = c.summary(
    headText,
    causal,
    currentSentence.tokens.join(' '),
    tokens[safeSource],
    top?.token ?? c.none,
    (top?.weight ?? 0).toFixed(2),
    outgoingText,
  );

  const chooseSentence = (index: number) => {
    setSentenceIndex(index);
    setSourceIndex(ATTENTION_SENTENCES[index].tokens.length - 1);
  };

  return (
    <section className="demo-workspace container" aria-label={c.sectionLabel}>
      <div className="demo-panel attn-panel">
        <div className="attn-controls">
          <fieldset className="demo-fieldset attn-controls__sentences">
            <legend className="mono">{c.sentenceLegend}</legend>
            <div className="segmented segmented--wrap" role="group" aria-label={c.sentenceGroupLabel}>
              {ATTENTION_SENTENCES.map((sentence, index) => (
                <button
                  key={sentence.id}
                  type="button"
                  className={`segment segment--sentence ${sentenceIndex === index ? 'is-active' : ''}`}
                  aria-pressed={sentenceIndex === index}
                  onClick={() => chooseSentence(index)}
                  data-cursor="link"
                >
                  {getAttentionSentence(index, locale).label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="demo-fieldset attn-controls__heads">
            <legend className="mono">{c.headLegend}</legend>
            <div className="segmented" role="group" aria-label={c.headGroupLabel}>
              {ATTENTION_HEADS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`segment segment--compact ${head === item ? 'is-active' : ''}`}
                  aria-pressed={head === item}
                  onClick={() => setHead(item)}
                  data-cursor="link"
                >
                  {headLabel(item, locale)}
                </button>
              ))}
            </div>
            <p className="attn-controls__hint">{headHintText}</p>
          </fieldset>

          <button
            type="button"
            role="switch"
            aria-checked={causal}
            className={`switch ${causal ? 'is-on' : ''}`}
            onClick={() => setCausal((value) => !value)}
            data-cursor="link"
            data-causal-switch
          >
            <span className="switch__copy">
              <span className="switch__label">{c.causalLabel}</span>
              <span className="switch__hint">{causal ? c.causalOn : c.causalOff}</span>
            </span>
            <span className="switch__track" aria-hidden="true">
              <span className="switch__thumb" />
            </span>
          </button>
        </div>

        <div className="attn-sentence">
          <div className="attn-sentence__head">
            <span className="mono">{c.sentenceChooseLabel}</span>
            <span className="mono attn-sentence__count">
              {c.tokenCount(tokens.length, headText)}
            </span>
          </div>
          <div className="attn-sentence__tokens" role="group" aria-label={c.tokenGroupLabel}>
            {tokens.map((token, index) => (
              <button
                key={`${token}-${index}`}
                type="button"
                className={`sentence-token ${index === safeSource ? 'is-active' : ''}`}
                aria-pressed={index === safeSource}
                onClick={() => setSourceIndex(index)}
                data-cursor="link"
                data-token={token}
              >
                <span className="sentence-token__num mono">{String(index + 1).padStart(2, '0')}</span>
                <span>{token}</span>
              </button>
            ))}
          </div>
          <p className="attn-sentence__note">
            <span className="attn-sentence__swatch" aria-hidden="true" />
            {c.noteBefore}
            <strong>“{tokens[safeSource]}”</strong>
            {c.noteAfter}
            {causal ? c.noteMasked : ''}
            {c.noteEnd}
          </p>
        </div>

        <div className="attn-layout">
          <div className="attn-matrix-card">
            <div className="attn-matrix-card__head">
              <span className="mono">{c.matrixHead}</span>
              <span className="mono attn-matrix-card__head-note">{c.rowActive(safeSource + 1)}</span>
            </div>
            <div
              className="attn-heatmap"
              style={{ '--n': tokens.length } as CSSProperties}
              role="group"
              aria-label={c.heatmapLabel}
            >
              <div className="attn-heatmap__headrow" aria-hidden="true">
                <span className="attn-heatmap__corner mono">{c.cornerLabel}</span>
                {tokens.map((token, index) => (
                  <span key={`${token}-${index}`} className="attn-heatmap__col mono">
                    {token}
                  </span>
                ))}
              </div>
              {weights.matrix.map((row, rowIndex) => (
                <div className="attn-heatmap__row" key={rowIndex}>
                  <button
                    type="button"
                    className={`attn-rowlabel ${rowIndex === safeSource ? 'is-active' : ''}`}
                    aria-pressed={rowIndex === safeSource}
                    aria-label={c.rowLabel(tokens[rowIndex])}
                    onClick={() => setSourceIndex(rowIndex)}
                    data-cursor="link"
                  >
                    {tokens[rowIndex]}
                  </button>
                  {row.map((weight, colIndex) => {
                    const isMasked = causal && colIndex > rowIndex;
                    return (
                      <span
                        key={colIndex}
                        aria-hidden="true"
                        title={c.cellTitle(
                          tokens[rowIndex],
                          tokens[colIndex],
                          isMasked ? c.maskedCell : weight.toFixed(2),
                        )}
                        className={`attn-cell ${rowIndex === safeSource ? 'is-row' : ''} ${
                          isMasked ? 'is-masked' : ''
                        } ${rowIndex === safeSource && colIndex === top?.index ? 'is-peak' : ''}`}
                        style={{ '--w': weight, '--c': colIndex } as CSSProperties}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="attn-legend">
              <span className="mono">{c.legendLow}</span>
              <span className="attn-legend__scale" aria-hidden="true" />
              <span className="mono">{c.legendHigh}</span>
              <span className="attn-legend__mask">
                <i aria-hidden="true" /> {c.legendMasked}
              </span>
            </div>
          </div>

          <aside className="attn-detail" aria-label={c.detailLabel}>
            <div className="attn-detail__source">
              <span className="mono">{c.sourceQuery}</span>
              <strong>“{tokens[safeSource]}”</strong>
              <span className="mono">
                {headText} · {headHintText}
              </span>
            </div>

            <div className="attn-detail__weights-head">
              <h2>{c.weightsHeading}</h2>
              <span className="mono">{c.toTarget}</span>
            </div>
            <ul className="attn-weights">
              {outgoing.map((item) => (
                <li
                  key={item.index}
                  className={`${item.masked ? 'is-masked' : ''} ${item.index === top?.index ? 'is-top' : ''}`}
                >
                  <button
                    type="button"
                    className="attn-weights__target"
                    onClick={() => setSourceIndex(item.index)}
                    data-cursor="link"
                    aria-label={c.targetLabel(item.token)}
                  >
                    {item.token}
                  </button>
                  <span className="attn-weights__track" aria-hidden="true">
                    <span
                      style={{ '--w': item.masked ? 0 : item.weight / maxOutgoing } as CSSProperties}
                    />
                  </span>
                  <span className="attn-weights__value mono">
                    {item.masked ? c.maskedValue : item.weight.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="attn-top-target">
              <span className="mono">{c.topTarget}</span>
              <strong>
                {top?.token} <span>{c.atWeight((top?.weight ?? 0).toFixed(2))}</span>
              </strong>
              <p>{causal ? c.causalNote : c.noCausalNote}</p>
            </div>
          </aside>
        </div>

        <div className="attn-panel__foot">
          <p>
            <strong>{c.footLead}</strong>
            {c.footJoin}
            {c.footBody}
          </p>
          <span className="mono">
            {c.sampleLabel(sentenceIndex + 1, ATTENTION_SENTENCES.length, currentSentence.note)}
          </span>
        </div>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {summaryText}
        </p>
      </div>
    </section>
  );
}
