interface PreviewProps {
  running: boolean;
}

const COLUMNS = ['TYPE', 'FIELD', 'TYPE', 'FIELD', 'TYPE', 'FIELD'];
const WORD = 'TYPE'.split('');

export function TypefieldPreview({ running }: PreviewProps) {
  return (
    <div className={`art art--type ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">Typefield / Specimen 001</span>
        <span className="art__data art__data--type">Rule-based · no uploads</span>
      </div>

      <div className="type__stage" aria-hidden="true">
        <div className="type__columns">
          {COLUMNS.map((column, index) => (
            <div
              className={`type__column type__column--${index % 2 === 0 ? 'solid' : 'outline'}`}
              key={`${column}-${index}`}
              style={{ '--i': index } as React.CSSProperties}
            >
              {Array.from({ length: 5 }, (_, row) => (
                <span key={row}>{column}</span>
              ))}
            </div>
          ))}
        </div>
        <span className="type__reg type__reg--tl">+</span>
        <span className="type__reg type__reg--tr">+</span>
        <span className="type__reg type__reg--bl">+</span>
        <span className="type__reg type__reg--br">+</span>
        <div className="type__word">
          {WORD.map((letter, index) => (
            <span key={`${letter}-${index}`} style={{ '--i': index } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        <span className="type__baseline" />
        <span className="type__stage-label type__stage-label--left">Aa</span>
        <span className="type__stage-label type__stage-label--right">900 / 112</span>
      </div>

      <div className="art__foot art__foot--type">
        <span>Archivo variable / 900</span>
        <span>Track −0.05</span>
        <span>Repeat · Tilt</span>
      </div>
    </div>
  );
}
