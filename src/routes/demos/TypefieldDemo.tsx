import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ResetIcon, ShuffleIcon } from '../../components/Icons';
import { useLocale, useLocalized, type Locale } from '../../i18n/locale';

type CompositionMode = 'still' | 'echo' | 'tilt';

const MODES: readonly CompositionMode[] = ['still', 'echo', 'tilt'];
const MAX_LENGTH = 10;
const DEFAULTS = {
  size: 112,
  weight: 900,
  tracking: -5,
  mode: 'still' as CompositionMode,
  seed: 0,
};

interface TypefieldCopy {
  defaultText: string;
  sectionAria: string;
  stageHead: (mode: string, seed: string) => string;
  ruleBadge: string;
  stageFootWeight: (weight: number, tracking: string) => string;
  stageFootSize: (size: number, mode: string) => string;
  controlsAria: string;
  eyebrow: string;
  heading: string;
  intro: string;
  wordLabel: string;
  placeholder: string;
  fieldNote: (count: number) => string;
  sizeLabel: string;
  sizeValueText: (size: number) => string;
  weightLabel: string;
  weightValueText: (weight: number) => string;
  trackingName: string;
  trackingValueText: (tracking: string) => string;
  compositionLegend: string;
  compositionGroupAria: string;
  modeNames: Record<CompositionMode, string>;
  shuffle: string;
  reset: string;
  copyCurrent: string;
  copyStatusReset: string;
  copyStatusCopied: string;
  copyStatusUnavailable: string;
  sideNoteStrong: string;
  sideNoteBody: string;
  liveRegion: (
    word: string,
    size: number,
    weight: number,
    tracking: string,
    mode: string,
    seed: number,
  ) => string;
  clipboardText: (
    word: string,
    size: number,
    weight: number,
    tracking: string,
    mode: string,
    seed: number,
  ) => string;
}

const COPY = {
  en: {
    defaultText: 'TYPE',
    sectionAria: 'Typefield type stage demo',
    stageHead: (mode, seed) => `Live specimen / ${mode} / seed ${seed}`,
    ruleBadge: 'Rule-based · no uploads',
    stageFootWeight: (weight, tracking) => `Archivo var / wght ${weight} / ${tracking}`,
    stageFootSize: (size, mode) => `${size}px / ${mode}`,
    controlsAria: 'Typefield controls',
    eyebrow: 'Type controls',
    heading: 'One line, four dials.',
    intro:
      'Type up to ten characters, then shape the line. Shuffle cycles the composition and its offset seed. Everything is computed here, in your browser — no model, no uploads.',
    wordLabel: 'Word or phrase',
    placeholder: 'TYPE',
    fieldNote: (count) => `${count}/10 characters · empty falls back to TYPE`,
    sizeLabel: 'Size',
    sizeValueText: (size) => `${size} pixels`,
    weightLabel: 'Weight',
    weightValueText: (weight) => `Variable weight ${weight}`,
    trackingName: 'Tracking',
    trackingValueText: (tracking) => `${tracking} tracking`,
    compositionLegend: 'Composition',
    compositionGroupAria: 'Choose a composition mode',
    modeNames: { still: 'still', echo: 'echo', tilt: 'tilt' },
    shuffle: 'Shuffle composition',
    reset: 'Reset',
    copyCurrent: 'Copy current settings',
    copyStatusReset: 'Specimen reset.',
    copyStatusCopied: 'Settings copied to clipboard.',
    copyStatusUnavailable: 'Clipboard unavailable — the settings remain on screen.',
    sideNoteStrong: 'Local demo — rules, type & no uploads.',
    sideNoteBody: ' The stage is decorative; the controls and readouts carry the same information in text.',
    liveRegion: (word, size, weight, tracking, mode, seed) =>
      `Live specimen: ${word}. Size ${size} pixels, weight ${weight}, tracking ${tracking}, composition ${mode}, seed ${seed}.`,
    clipboardText: (word, size, weight, tracking, mode, seed) =>
      [
        'WAT—SONS / LAB — Typefield specimen',
        `Word: ${word}`,
        `Size: ${size}px`,
        `Weight: ${weight}`,
        `Tracking: ${tracking}`,
        `Composition: ${mode}`,
        `Seed: ${seed}`,
        'Rule-based demo — no model, no uploads.',
      ].join('\n'),
  },
  zh: {
    defaultText: '字样',
    sectionAria: 'Typefield 字体舞台演示',
    stageHead: (mode, seed) => `实时样本 / ${mode} / 种子 ${seed}`,
    ruleBadge: '规则驱动 · 零上传',
    stageFootWeight: (weight, tracking) => `Archivo var / wght ${weight} / ${tracking}`,
    stageFootSize: (size, mode) => `${size}px / ${mode}`,
    controlsAria: 'Typefield 控制面板',
    eyebrow: '字体控制',
    heading: '一行字，四个旋钮。',
    intro:
      '最多输入十个字符，再塑造这一行字。「打乱构图」会轮换构图，并更新偏移种子。一切都在你的浏览器里计算——没有模型，也不上传内容。',
    wordLabel: '文字或短语',
    placeholder: '字样',
    fieldNote: (count) => `${count}/10 字符 · 留空时回退为「字样」`,
    sizeLabel: '字号',
    sizeValueText: (size) => `${size} 像素`,
    weightLabel: '字重',
    weightValueText: (weight) => `可变字重 ${weight}`,
    trackingName: '字距',
    trackingValueText: (tracking) => `字距 ${tracking}`,
    compositionLegend: '构图',
    compositionGroupAria: '选择构图模式',
    modeNames: { still: '静止', echo: '重影', tilt: '倾斜' },
    shuffle: '打乱构图',
    reset: '重置',
    copyCurrent: '复制当前设置',
    copyStatusReset: '样本已重置。',
    copyStatusCopied: '设置已复制到剪贴板。',
    copyStatusUnavailable: '剪贴板不可用——设置仍保留在屏幕上。',
    sideNoteStrong: '本地演示 —— 规则、字体与零上传。',
    sideNoteBody: '舞台仅作装饰；控件与读数以文字承载同样的信息。',
    liveRegion: (word, size, weight, tracking, mode, seed) =>
      `实时样本：${word}。字号 ${size} 像素，字重 ${weight}，字距 ${tracking}，构图：${mode}，种子 ${seed}。`,
    clipboardText: (word, size, weight, tracking, mode, seed) =>
      [
        'WAT—SONS / LAB — Typefield 样本',
        `文字：${word}`,
        `字号：${size}px`,
        `字重：${weight}`,
        `字距：${tracking}`,
        `构图：${mode}`,
        `种子：${seed}`,
        '规则驱动演示——没有模型，也不上传内容。',
      ].join('\n'),
  },
} as const satisfies Record<Locale, TypefieldCopy>;

function trackingLabel(tracking: number): string {
  const sign = tracking < 0 ? '−' : '+';
  return `${sign}${(Math.abs(tracking) / 100).toFixed(2)}em`;
}

export function TypefieldDemo() {
  const { locale } = useLocale();
  const c = useLocalized(COPY);
  const [text, setText] = useState(c.defaultText);
  const [size, setSize] = useState(DEFAULTS.size);
  const [weight, setWeight] = useState(DEFAULTS.weight);
  const [tracking, setTracking] = useState(DEFAULTS.tracking);
  const [mode, setMode] = useState<CompositionMode>(DEFAULTS.mode);
  const [seed, setSeed] = useState(DEFAULTS.seed);
  const [copyStatus, setCopyStatus] = useState('');

  const composingRef = useRef(false);
  const previousLocaleRef = useRef(locale);
  const previousDefaultRef = useRef(c.defaultText);

  // Switching language swaps the untouched opening specimen; custom text survives.
  useEffect(() => {
    if (previousLocaleRef.current === locale) return;
    previousLocaleRef.current = locale;
    const previousDefault = previousDefaultRef.current;
    previousDefaultRef.current = c.defaultText;
    setText((current) => (current === previousDefault ? c.defaultText : current));
    setCopyStatus('');
  }, [locale, c.defaultText]);

  const modeLabel = c.modeNames[mode];
  // While an IME is composing, the field may briefly hold more than ten keystrokes;
  // the stage and the counter never show more than the limit.
  const displayText = (text.length > 0 ? text : c.defaultText).slice(0, MAX_LENGTH);
  const characters = Array.from(displayText);
  // CJK glyphs are roughly 1.8× as wide as the Latin glyphs this fit curve was tuned for.
  // Weighting wide characters keeps long Chinese specimens inside the stage on mobile.
  const visualUnits = characters.reduce(
    (sum, character) => sum + (/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(character) ? 1.8 : 1),
    0,
  );
  const fit = Math.min(1, 5 / Math.max(4, locale === 'zh' ? visualUnits : displayText.length));
  const count = Math.min(text.length, MAX_LENGTH);
  const dirty =
    text !== c.defaultText ||
    size !== DEFAULTS.size ||
    weight !== DEFAULTS.weight ||
    tracking !== DEFAULTS.tracking ||
    mode !== DEFAULTS.mode ||
    seed !== DEFAULTS.seed;

  const stageStyle = {
    '--type-size': `${size}px`,
    '--type-fit': fit,
    '--type-weight': weight,
    '--type-tracking': `${(tracking / 100).toFixed(2)}em`,
  } as CSSProperties;

  const shuffle = () => {
    const currentIndex = MODES.indexOf(mode);
    setMode(MODES[(currentIndex + 1) % MODES.length]);
    setSeed((previous) => previous + 1);
  };

  const reset = () => {
    composingRef.current = false;
    setText(c.defaultText);
    setSize(DEFAULTS.size);
    setWeight(DEFAULTS.weight);
    setTracking(DEFAULTS.tracking);
    setMode(DEFAULTS.mode);
    setSeed(DEFAULTS.seed);
    setCopyStatus(c.copyStatusReset);
  };

  const copySettings = async () => {
    const settings = c.clipboardText(
      displayText,
      size,
      weight,
      trackingLabel(tracking),
      modeLabel,
      seed,
    );
    try {
      await navigator.clipboard.writeText(settings);
      setCopyStatus(c.copyStatusCopied);
    } catch {
      setCopyStatus(c.copyStatusUnavailable);
    }
  };

  return (
    <section className="demo-workspace container" aria-label={c.sectionAria}>
      <div className="type-demo__layout">
        <div
          className={`type-demo__stage type-demo__stage--${mode}`}
          data-mode={mode}
          data-seed={seed}
          style={stageStyle}
        >
          <div className="type-demo__stage-head">
            <span className="mono">{c.stageHead(modeLabel, String(seed).padStart(2, '0'))}</span>
            <span className="type-demo__badge">{c.ruleBadge}</span>
          </div>

          <div className="type-demo__columns" aria-hidden="true">
            {Array.from({ length: 6 }, (_, index) => (
              <span
                key={index}
                className={index % 2 === 0 ? 'type-demo__column' : 'type-demo__column type-demo__column--outline'}
              >
                {displayText.repeat(2)}
              </span>
            ))}
          </div>

          {mode === 'echo' ? (
            <>
              <div className="type-demo__ghost type-demo__ghost--up" aria-hidden="true">
                {displayText}
              </div>
              <div className="type-demo__ghost type-demo__ghost--down" aria-hidden="true">
                {displayText}
              </div>
            </>
          ) : null}

          <div className="type-demo__word" aria-hidden="true" data-display-word>
            {characters.map((character, index) => {
              const offset =
                mode === 'tilt'
                  ? ((index + seed) % 2 === 0 ? -1 : 1) * (9 + ((index + seed) % 3) * 5)
                  : mode === 'echo'
                    ? (index % 2 === 0 ? -1 : 1) * 7
                    : 0;
              const tilt =
                mode === 'tilt' ? (((index + seed) % 3) - 1) * 3 : mode === 'echo' ? (index % 2 === 0 ? -2 : 2) : 0;
              return (
                <span
                  key={`${character}-${index}`}
                  style={{ '--i': index, '--offset': `${offset}px`, '--tilt': `${tilt}deg` } as CSSProperties}
                >
                  {character === ' ' ? '\u00a0' : character}
                </span>
              );
            })}
          </div>

          <span className="type-demo__reg type-demo__reg--tl" aria-hidden="true">+</span>
          <span className="type-demo__reg type-demo__reg--tr" aria-hidden="true">+</span>
          <span className="type-demo__reg type-demo__reg--bl" aria-hidden="true">+</span>
          <span className="type-demo__reg type-demo__reg--br" aria-hidden="true">+</span>

          <div className="type-demo__stage-foot">
            <span className="mono type-demo__aa" aria-hidden="true">Aa</span>
            <span className="mono">{c.stageFootWeight(weight, trackingLabel(tracking))}</span>
            <span className="mono">{c.stageFootSize(size, modeLabel)}</span>
          </div>
        </div>

        <aside className="demo-panel type-demo__controls" aria-label={c.controlsAria}>
          <div>
            <p className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              <span>{c.eyebrow}</span>
            </p>
            <h2 className="demo-panel-title">{c.heading}</h2>
            <p className="demo-panel-text">{c.intro}</p>
          </div>

          <div className="field type-demo__word-field">
            <label htmlFor="type-text">{c.wordLabel}</label>
            <input
              id="type-text"
              name="type-text"
              type="text"
              value={text}
              onChange={(event) => {
                const next = event.target.value;
                setText(composingRef.current ? next : next.slice(0, MAX_LENGTH));
              }}
              onCompositionStart={() => {
                composingRef.current = true;
              }}
              onCompositionEnd={(event) => {
                composingRef.current = false;
                setText(event.currentTarget.value.slice(0, MAX_LENGTH));
              }}
              onBlur={(event) => {
                // A cancelled or interrupted IME session must not leave a draft over the limit.
                composingRef.current = false;
                setText(event.currentTarget.value.slice(0, MAX_LENGTH));
              }}
              placeholder={c.placeholder}
              aria-describedby="type-text-note"
              autoComplete="off"
              spellCheck={false}
            />
            <span className="mono type-demo__field-note" id="type-text-note">
              {c.fieldNote(count)}
            </span>
          </div>

          <div className="type-sliders">
            <div className="type-slider">
              <div className="type-slider__head">
                <label htmlFor="type-size">{c.sizeLabel}</label>
                <output htmlFor="type-size">{size}px</output>
              </div>
              <input
                id="type-size"
                type="range"
                min={64}
                max={160}
                step={1}
                value={size}
                onChange={(event) => setSize(Number(event.target.value))}
                aria-valuetext={c.sizeValueText(size)}
                style={{ '--pct': `${((size - 64) / (160 - 64)) * 100}%` } as CSSProperties}
              />
              <div className="type-slider__scale mono" aria-hidden="true">
                <span>64</span>
                <span>160</span>
              </div>
            </div>
            <div className="type-slider">
              <div className="type-slider__head">
                <label htmlFor="type-weight">{c.weightLabel}</label>
                <output htmlFor="type-weight">{weight}</output>
              </div>
              <input
                id="type-weight"
                type="range"
                min={400}
                max={900}
                step={50}
                value={weight}
                onChange={(event) => setWeight(Number(event.target.value))}
                aria-valuetext={c.weightValueText(weight)}
                style={{ '--pct': `${((weight - 400) / (900 - 400)) * 100}%` } as CSSProperties}
              />
              <div className="type-slider__scale mono" aria-hidden="true">
                <span>400</span>
                <span>900</span>
              </div>
            </div>
            <div className="type-slider">
              <div className="type-slider__head">
                <label htmlFor="type-tracking">{c.trackingName}</label>
                <output htmlFor="type-tracking">{trackingLabel(tracking)}</output>
              </div>
              <input
                id="type-tracking"
                type="range"
                min={-6}
                max={14}
                step={1}
                value={tracking}
                onChange={(event) => setTracking(Number(event.target.value))}
                aria-valuetext={c.trackingValueText(trackingLabel(tracking))}
                style={{ '--pct': `${((tracking + 6) / (14 + 6)) * 100}%` } as CSSProperties}
              />
              <div className="type-slider__scale mono" aria-hidden="true">
                <span>−0.06</span>
                <span>+0.14</span>
              </div>
            </div>
          </div>

          <fieldset className="type-demo__modes">
            <legend className="mono">{c.compositionLegend}</legend>
            <div className="segmented segmented--three" role="group" aria-label={c.compositionGroupAria}>
              {MODES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`segment segment--compact ${mode === item ? 'is-active' : ''}`}
                  aria-pressed={mode === item}
                  onClick={() => setMode(item)}
                  data-cursor="link"
                >
                  {c.modeNames[item]}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="type-demo__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={shuffle}
              data-type-shuffle
              data-cursor="link"
            >
              {c.shuffle}
              <ShuffleIcon size={16} />
            </button>
            <button
              type="button"
              className="btn"
              onClick={reset}
              disabled={!dirty}
              data-type-reset
              data-cursor="link"
            >
              {c.reset}
              <ResetIcon size={14} />
            </button>
          </div>

          <div className="type-demo__copy-row">
            <button type="button" className="text-link" onClick={copySettings} data-cursor="link">
              {c.copyCurrent}
            </button>
            <span className="type-demo__copy-status" role="status" aria-live="polite">
              {copyStatus}
            </span>
          </div>

          <p className="demo-side-note">
            <strong>{c.sideNoteStrong}</strong>
            {c.sideNoteBody}
          </p>
        </aside>
      </div>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {c.liveRegion(displayText, size, weight, trackingLabel(tracking), modeLabel, seed)}
      </p>
    </section>
  );
}
