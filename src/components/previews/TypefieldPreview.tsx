import { useId, useState, type CSSProperties } from 'react';
import { usePreviewCopy } from '../../i18n/previewCopy';
import { ResetIcon } from '../Icons';

interface PreviewProps {
  running: boolean;
}

const MODES = ['still', 'echo', 'tilt'] as const;
type PreviewMode = (typeof MODES)[number];
const DEFAULTS = { size: 112, weight: 900, tracking: -5, mode: 'still' as PreviewMode };
const COLUMNS = ['TYPE', 'FIELD', 'TYPE', 'FIELD', 'TYPE', 'FIELD'];
const WORD = 'TYPE'.split('');

function trackingLabel(tracking: number): string {
  const sign = tracking < 0 ? '−' : '+';
  return `${sign}${(Math.abs(tracking) / 100).toFixed(2)}em`;
}

/**
 * Operable miniature of the type stage. Font size, weight and letter spacing are real
 * range inputs; the three compositions reshape the specimen live. Rule-based, no uploads.
 */
export function TypefieldPreview({ running }: PreviewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const c = usePreviewCopy();
  const [size, setSize] = useState(DEFAULTS.size);
  const [weight, setWeight] = useState(DEFAULTS.weight);
  const [tracking, setTracking] = useState(DEFAULTS.tracking);
  const [mode, setMode] = useState<PreviewMode>(DEFAULTS.mode);
  const dirty =
    size !== DEFAULTS.size || weight !== DEFAULTS.weight || tracking !== DEFAULTS.tracking || mode !== DEFAULTS.mode;

  const reset = () => {
    setSize(DEFAULTS.size);
    setWeight(DEFAULTS.weight);
    setTracking(DEFAULTS.tracking);
    setMode(DEFAULTS.mode);
  };

  const stageStyle = {
    '--type-size': `${size}px`,
    '--type-weight': weight,
    '--type-tracking': `${(tracking / 100).toFixed(2)}em`,
  } as CSSProperties;

  const sizeId = `${uid}-size`;
  const weightId = `${uid}-weight`;
  const trackingId = `${uid}-tracking`;

  return (
    <div
      className={`art art--type art--interactive ${running ? 'is-running' : ''}`}
      data-running={running}
      data-mode={mode}
    >
      <div className="art__head">
        <span className="art__kicker">{c.type.kicker}</span>
        <span className="art__data art__data--type">{c.type.data}</span>
      </div>

      <div className="type__stage" style={stageStyle}>
        <div className="type__columns" aria-hidden="true">
          {COLUMNS.map((column, index) => (
            <div
              className={`type__column type__column--${index % 2 === 0 ? 'solid' : 'outline'}`}
              key={`${column}-${index}`}
              style={{ '--i': index } as CSSProperties}
            >
              {Array.from({ length: 5 }, (_, row) => (
                // Decorative lettering is generated in CSS so reduced-motion axe
                // checks do not treat these aria-hidden background glyphs as content.
                <span key={row} data-column-letter={column} />
              ))}
            </div>
          ))}
        </div>
        <span className="type__reg type__reg--tl" aria-hidden="true">+</span>
        <span className="type__reg type__reg--tr" aria-hidden="true">+</span>
        <span className="type__reg type__reg--bl" aria-hidden="true">+</span>
        <span className="type__reg type__reg--br" aria-hidden="true">+</span>
        <div className="type__word" aria-hidden="true">
          {WORD.map((letter, index) => (
            <span key={`${letter}-${index}`} style={{ '--i': index } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        <span className="type__baseline" aria-hidden="true" />
        <span className="type__stage-label type__stage-label--left" aria-hidden="true">Aa</span>
        <span className="type__stage-label type__stage-label--right" aria-hidden="true">
          {weight} / {size}
        </span>
      </div>

      <div className="art__controls art__controls--type">
        <label className="art__slider" htmlFor={sizeId}>
          <span className="art__mini-label">{c.type.size}</span>
          <input
            id={sizeId}
            type="range"
            min={64}
            max={160}
            step={4}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            aria-valuetext={c.type.sizeValue(size)}
            data-preview-control="size"
          />
          <output htmlFor={sizeId}>{c.type.sizeValue(size)}</output>
        </label>
        <label className="art__slider" htmlFor={weightId}>
          <span className="art__mini-label">{c.type.weight}</span>
          <input
            id={weightId}
            type="range"
            min={400}
            max={900}
            step={50}
            value={weight}
            onChange={(event) => setWeight(Number(event.target.value))}
            aria-valuetext={c.type.weightValue(weight)}
            data-preview-control="weight"
          />
          <output htmlFor={weightId}>{c.type.weightValue(weight)}</output>
        </label>
        <label className="art__slider" htmlFor={trackingId}>
          <span className="art__mini-label">{c.type.tracking}</span>
          <input
            id={trackingId}
            type="range"
            min={-6}
            max={14}
            step={1}
            value={tracking}
            onChange={(event) => setTracking(Number(event.target.value))}
            aria-valuetext={c.type.trackingValue(trackingLabel(tracking))}
            data-preview-control="tracking"
          />
          <output htmlFor={trackingId}>{c.type.trackingValue(trackingLabel(tracking))}</output>
        </label>
        <div className="art__mode-row">
          <span className="art__mini-label">{c.type.modeAria}</span>
          <div className="art__chip-group" role="group" aria-label={c.type.modeAria}>
            {MODES.map((item) => (
              <button
                key={item}
                type="button"
                className="art__chip"
                aria-pressed={mode === item}
                onClick={() => setMode(item)}
                data-mode-chip={item}
              >
                {c.type.modes[item]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="art__foot art__foot--type">
        <span>Archivo variable / {weight}</span>
        <span>Track {trackingLabel(tracking)}</span>
        <button
          type="button"
          className="art__reset art__reset--inline"
          onClick={reset}
          disabled={!dirty}
          aria-label={`${c.reset} — ${c.type.kicker}`}
          data-preview-reset
        >
          <ResetIcon size={11} />
          {c.reset}
        </button>
      </div>
    </div>
  );
}
