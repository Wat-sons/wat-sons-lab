import { useId, useState } from 'react';
import { useStudyPreviewCopy, type StudySampleQuestion } from '../../i18n/studyPreviewCopy';
import { ArrowUpRight, ExternalIcon } from '../Icons';

interface PreviewProps {
  running: boolean;
}

type SampleKind = StudySampleQuestion['kind'];
type Result = 'correct' | 'wrong';
const KINDS: SampleKind[] = ['single', 'multi', 'judge'];

function letter(index: number) {
  return String.fromCharCode(65 + index);
}

function sameSet(a: readonly number[], b: readonly number[]) {
  return a.length === b.length && [...a].sort((x, y) => x - y).every((value, i) => value === [...b].sort((x, y) => x - y)[i]);
}

/**
 * Study Archive's miniature study desk. Three original sample questions stand in
 * for the live banks; real bank totals are shown, but no bank question is copied.
 */
export function StudyPreview({ running }: PreviewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const c = useStudyPreviewCopy();
  const [kind, setKind] = useState<SampleKind>('single');
  const [selections, setSelections] = useState<Record<SampleKind, number[]>>({ single: [], multi: [], judge: [] });
  const [results, setResults] = useState<Partial<Record<SampleKind, Result>>>({});
  const [wrongBook, setWrongBook] = useState<SampleKind[]>([]);
  const question = c.questions[kind];
  const chosen = selections[kind];
  const result = results[kind];
  const answeredCount = KINDS.filter((item) => results[item]).length;
  const correctCount = KINDS.filter((item) => results[item] === 'correct').length;
  const progress = Math.round((answeredCount / KINDS.length) * 100);
  const answerLetters = question.answer.map(letter).join(' / ');

  const settle = (next: number[]) => {
    const correct = sameSet(next, question.answer);
    const nextResult: Result = correct ? 'correct' : 'wrong';
    setResults((previous) => ({ ...previous, [kind]: nextResult }));
    if (!correct) setWrongBook((previous) => (previous.includes(kind) ? previous : [...previous, kind]));
  };

  const choose = (index: number) => {
    if (result) return;
    if (question.kind === 'multi') {
      setSelections((previous) => {
        const current = previous[kind];
        const next = current.includes(index) ? current.filter((item) => item !== index) : [...current, index].sort((a, b) => a - b);
        return { ...previous, [kind]: next };
      });
      return;
    }
    const next = [index];
    setSelections((previous) => ({ ...previous, [kind]: next }));
    settle(next);
  };

  const confirmMulti = () => {
    if (result || question.kind !== 'multi' || chosen.length === 0) return;
    settle(chosen);
  };

  const reset = () => {
    setSelections({ single: [], multi: [], judge: [] });
    setResults({});
    setWrongBook([]);
    setKind('single');
  };

  return (
    <div
      className={`art art--study art--interactive ${running ? 'is-running' : ''}`}
      data-running={running}
      data-preview="study"
      data-study-type={kind}
      data-study-answered={answeredCount}
      data-study-correct={correctCount}
      data-study-wrong={wrongBook.length}
    >
      <div className="art__head">
        <span className="art__kicker">{c.kicker}</span>
        <span className="art__data">{c.data}</span>
      </div>

      <div className="study-banks" aria-label={c.banksLabel}>
        {c.banks.map((bank) => (
          <div className="study-bank" key={bank.id} data-study-bank={bank.id}>
            <span className="study-bank__code mono">{bank.code}</span>
            <strong className="study-bank__title">{bank.title}</strong>
            <span className="study-bank__meta mono">{bank.meta}</span>
          </div>
        ))}
      </div>
      <p className="study-note mono">{c.bankNote}</p>

      <div className="study-toolbar">
        <span className="art__mini-label">{c.typesLabel}</span>
        <div className="study-types" role="group" aria-label={c.typesLabel}>
          {KINDS.map((item) => (
            <button
              key={item}
              type="button"
              className={`art__chip study-type ${item === kind ? 'is-active' : ''}`}
              aria-pressed={item === kind}
              onClick={() => setKind(item)}
              data-study-type-tab={item}
              data-cursor="link"
            >
              {c.types[item]}
            </button>
          ))}
        </div>
        <span className="study-sample-index mono">{c.sampleLabel(KINDS.indexOf(kind) + 1)}</span>
      </div>

      <div className="study-question">
        <div className="study-question__meta">
          <span className="study-flag mono">{c.sampleFlag}</span>
          <span className="study-kind mono">{c.typePrompt[kind]}</span>
        </div>
        <p className="study-question__prompt" id={`${uid}-study-prompt`}>
          {question.prompt}
        </p>
        <div className="study-options" role="group" aria-labelledby={`${uid}-study-prompt`}>
          {question.options.map((option, index) => {
            const selected = chosen.includes(index);
            const correctOption = question.answer.includes(index);
            const revealed = Boolean(result);
            return (
              <button
                key={index}
                type="button"
                className={`study-option ${selected ? 'is-selected' : ''} ${
                  revealed && correctOption ? 'is-correct' : ''
                } ${revealed && selected && !correctOption ? 'is-wrong' : ''}`}
                aria-pressed={selected}
                disabled={Boolean(result)}
                onClick={() => choose(index)}
                data-study-option={index}
                data-cursor="link"
              >
                <span className="study-option__letter mono" aria-hidden="true">
                  {letter(index)}
                </span>
                <span className="study-option__text">{option}</span>
                {revealed && correctOption ? <span className="study-option__mark" aria-hidden="true">✓</span> : null}
                {revealed && selected && !correctOption ? (
                  <span className="study-option__mark" aria-hidden="true">×</span>
                ) : null}
              </button>
            );
          })}
        </div>

        {question.kind === 'multi' && !result ? (
          <div className="study-confirm-row">
            <span className="study-hint mono">{c.multiHint}</span>
            <button
              type="button"
              className="art__reset study-confirm"
              onClick={confirmMulti}
              disabled={chosen.length === 0}
              data-study-confirm
              data-cursor="link"
            >
              {c.confirm}
            </button>
          </div>
        ) : !result ? (
          <p className="study-hint mono">{c.selectHint}</p>
        ) : null}

        <div className="study-feedback" role="status" aria-live="polite">
          {result ? (
            <>
              <p className={`study-feedback__verdict study-feedback__verdict--${result}`}>
                <span aria-hidden="true">{result === 'correct' ? '✓' : '×'}</span>
                {result === 'correct' ? c.feedbackCorrect : c.feedbackWrong}
              </p>
              <p className="study-feedback__answer mono">{c.answerLine(answerLetters)}</p>
              <p className="study-feedback__explain">
                <span className="mono">{c.explanationLabel}</span>
                {question.explanation}
              </p>
            </>
          ) : null}
        </div>
      </div>

      <div className="study-progress" aria-label={c.progressLabel}>
        <div className="study-progress__head">
          <span className="mono">{c.progressLabel}</span>
          <span className="study-progress__note mono">{c.progressNote}</span>
        </div>
        <div
          className="study-progress__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={answeredCount}
          aria-label={c.progressLabel}
        >
          <span className="study-progress__fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="study-stats">
          <span>
            <b>{answeredCount}</b> {c.stats.answered}
          </span>
          <span>
            <b>{correctCount}</b> {c.stats.correct}
          </span>
          <span className={wrongBook.length > 0 ? 'has-wrong' : ''}>
            <b>{wrongBook.length}</b> {c.stats.wrongBook}
          </span>
        </div>
        <p className="study-wrong-note">{c.wrongBookNote}</p>
      </div>

      <div className="study-actions">
        <button
          type="button"
          className="art__reset study-reset"
          onClick={reset}
          disabled={answeredCount === 0 && chosen.length === 0}
          data-study-reset
          data-cursor="link"
        >
          {c.reset}
        </button>
        <a
          className="art__reset study-entry"
          href="https://wat-sons.github.io/quiz/"
          target="_blank"
          rel="noopener noreferrer"
          data-study-entry
          data-cursor="link"
        >
          {c.entry}
          <ExternalIcon size={11} />
        </a>
      </div>

      <div className="art__foot study-foot">
        <span>{c.foot}</span>
        <a href="https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz" target="_blank" rel="noopener noreferrer">
          {c.source}
          <ArrowUpRight size={11} />
        </a>
      </div>
    </div>
  );
}
