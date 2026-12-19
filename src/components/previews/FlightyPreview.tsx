import { useId } from 'react';
import {
  buildFareWindow,
  formatFare,
  getFlightRoute,
  summarizeFares,
} from '../../lib/flighty';

interface PreviewProps {
  running: boolean;
}

export function FlightyPreview({ running }: PreviewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const route = getFlightRoute('sha-hnd');
  const points = buildFareWindow('sha-hnd', 30);
  const summary = summarizeFares(points);
  const n = points.length;
  const xFor = (index: number) => 24 + (index / Math.max(1, n - 1)) * 372;
  const yFor = (fare: number) =>
    summary.high === summary.low
      ? 118
      : 156 - ((fare - summary.low) / (summary.high - summary.low)) * 74;
  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xFor(index).toFixed(1)} ${yFor(point.fare).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xFor(n - 1).toFixed(1)} 164 L ${xFor(0).toFixed(1)} 164 Z`;
  const bestX = xFor(summary.best.index);
  const bestY = yFor(summary.best.fare);
  const labelOnLeft = bestX > 290;
  const lowLabelX = labelOnLeft ? bestX - 12 : bestX + 12;
  const lowLabelAnchor = labelOnLeft ? 'end' : 'start';

  return (
    <div className={`art art--flighty ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">Flighty / Fare field</span>
        <span className="art__data">Preview · Demo data</span>
      </div>

      <div className="flighty__readout">
        <div>
          <span className="flighty__route-code">{route.routeCode}</span>
          <span className="flighty__city">{route.city}</span>
        </div>
        <div className="flighty__number">
          <span className="flighty__price">{formatFare(summary.current.fare)}</span>
          <span className="flighty__price-note">30-day window · last preview</span>
        </div>
      </div>

      <svg
        className="flighty__chart"
        viewBox="0 0 420 170"
        role="presentation"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--art-accent)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--art-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[86, 120, 154].map((y) => (
          <line
            key={y}
            x1="20"
            x2="400"
            y1={y}
            y2={y}
            className="flighty__gridline"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        <path d="M42 32 C140 6 282 8 378 32" className="flighty__route-base" />
        <path d="M42 32 C140 6 282 8 378 32" className="flighty__route-dash" />
        <circle cx="42" cy="32" r="5" className="flighty__node flighty__node--a" />
        <circle cx="42" cy="32" r="11" className="flighty__node-ring" />
        <circle cx="378" cy="32" r="5" className="flighty__node flighty__node--b" />
        <circle cx="378" cy="32" r="11" className="flighty__node-ring flighty__node-ring--late" />
        <circle cx="211" cy="13.5" r="2.6" className="flighty__waypoint" />
        <text x="42" y="55" textAnchor="middle" className="flighty__code">
          SHA
        </text>
        <text x="378" y="55" textAnchor="middle" className="flighty__code">
          HND
        </text>
        <text x="212" y="55" textAnchor="middle" className="flighty__route-meta">
          DIRECT · PREVIEW
        </text>

        <path d={areaPath} fill={`url(#${uid}-area)`} className="flighty__price-area" />
        <path d={linePath} className="flighty__price-line" vectorEffect="non-scaling-stroke" />
        <line
          x1={bestX}
          x2={bestX}
          y1={bestY}
          y2="164"
          className="flighty__best-rule"
          vectorEffect="non-scaling-stroke"
        />
        <g className="flighty__best-marker">
          <circle cx={bestX} cy={bestY} r="11" className="flighty__best-ring" />
          <circle cx={bestX} cy={bestY} r="4.6" className="flighty__best-dot" />
        </g>
        <text x={lowLabelX} y={Math.max(72, bestY - 10)} textAnchor={lowLabelAnchor} className="flighty__best-label">
          LOW · {formatFare(summary.best.fare)}
        </text>
        <text x="24" y="166" className="flighty__axis-label">
          20 DEC
        </text>
        <text x="396" y="166" textAnchor="end" className="flighty__axis-label">
          18 JAN
        </text>
      </svg>

      <div className="art__foot">
        <span>Route 01 / weekend city break</span>
        <span>LOW {summary.best.dateLabel.toUpperCase()}</span>
      </div>
    </div>
  );
}
