import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useLocale } from '../../i18n/locale';
import { usePreviewCopy } from '../../i18n/previewCopy';
import {
  FLIGHTY_ROUTES,
  buildFareWindow,
  formatFare,
  getFlightRoute,
  summarizeFares,
  type FlightRouteId,
} from '../../lib/flighty';

interface PreviewProps {
  running: boolean;
}

const WINDOW_DAYS = 30;

/**
 * Operable miniature of the fare field. It is a simulation drawn for this register:
 * airport-node chips switch the generated route, and the chart is a real slider —
 * click/tap a day or use the arrow keys. Flights stored by the real project are not used here.
 */
export function FlightyPreview({ running }: PreviewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { locale } = useLocale();
  const c = usePreviewCopy();
  const routes = FLIGHTY_ROUTES.map((item) => getFlightRoute(item.id, locale));
  const [routeId, setRouteId] = useState<FlightRouteId>('sha-hnd');
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const points = buildFareWindow('sha-hnd', WINDOW_DAYS);
    return summarizeFares(points, locale).best.index;
  });
  const route = getFlightRoute(routeId, locale);
  const points = buildFareWindow(routeId, WINDOW_DAYS, locale);
  const summary = summarizeFares(points, locale);
  const n = points.length;
  const safeIndex = Math.min(Math.max(0, selectedIndex), n - 1);
  const selected = points[safeIndex];
  const xFor = (index: number) => 24 + (index / Math.max(1, n - 1)) * 372;
  const yFor = (fare: number) =>
    summary.high === summary.low ? 118 : 156 - ((fare - summary.low) / (summary.high - summary.low)) * 74;
  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xFor(index).toFixed(1)} ${yFor(point.fare).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xFor(n - 1).toFixed(1)} 164 L ${xFor(0).toFixed(1)} 164 Z`;
  const bestX = xFor(summary.best.index);
  const bestY = yFor(summary.best.fare);
  const selX = xFor(safeIndex);
  const selY = yFor(selected.fare);
  const labelOnLeft = bestX > 290;
  const lowLabelX = labelOnLeft ? bestX - 12 : bestX + 12;
  const lowLabelAnchor = labelOnLeft ? 'end' : 'start';

  const chooseRoute = (nextRouteId: FlightRouteId) => {
    setRouteId(nextRouteId);
    const nextPoints = buildFareWindow(nextRouteId, WINDOW_DAYS, locale);
    setSelectedIndex(summarizeFares(nextPoints, locale).best.index);
  };

  const selectAtClientX = (clientX: number, rect: DOMRect) => {
    if (rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * 420;
    const ratio = (svgX - 24) / 372;
    setSelectedIndex(Math.round(Math.min(1, Math.max(0, ratio)) * (n - 1)));
  };

  const onChartPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    selectAtClientX(event.clientX, event.currentTarget.getBoundingClientRect());
  };

  const onChartKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex(Math.max(0, safeIndex - 1));
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex(Math.min(n - 1, safeIndex + 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSelectedIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSelectedIndex(n - 1);
    }
  };

  return (
    <div
      className={`art art--flighty art--interactive ${running ? 'is-running' : ''}`}
      data-running={running}
      data-route={routeId}
      data-selected-index={safeIndex}
    >
      <div className="art__head">
        <span className="art__kicker">{c.flighty.kicker}</span>
        <span className="art__data">{c.flighty.data}</span>
      </div>

      <div className="art__controls" role="group" aria-label={c.flighty.routesAria}>
        {routes.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`art__chip art__node-chip ${routeId === item.id ? 'is-active' : ''}`}
            aria-pressed={routeId === item.id}
            onClick={() => chooseRoute(item.id)}
            data-route-id={item.id}
          >
            <span className="art__node-dot" aria-hidden="true" />
            {item.from}
            <span aria-hidden="true">→</span>
            {item.to}
            <span className="art__node-city">{item.city}</span>
          </button>
        ))}
      </div>

      <div className="flighty__readout">
        <div>
          <span className="flighty__route-code">{route.routeCode}</span>
          <span className="flighty__city">{route.city}</span>
        </div>
        <div className="flighty__number">
          <span className="flighty__price">{formatFare(selected.fare)}</span>
          <span className="flighty__price-note">
            {c.flighty.reading(selected.dateLabel)} · {c.flighty.window}
          </span>
        </div>
      </div>

      <svg
        className="flighty__chart flighty__chart--interactive"
        viewBox="0 0 420 170"
        role="slider"
        tabIndex={0}
        aria-label={c.flighty.chartAria}
        aria-valuemin={0}
        aria-valuemax={n - 1}
        aria-valuenow={safeIndex}
        aria-valuetext={c.flighty.chartValue(selected.dateLabel, formatFare(selected.fare))}
        onPointerDown={onChartPointerDown}
        onKeyDown={onChartKeyDown}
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
          {route.from}
        </text>
        <text x="378" y="55" textAnchor="middle" className="flighty__code">
          {route.to}
        </text>
        <text x="212" y="55" textAnchor="middle" className="flighty__route-meta">
          {c.flighty.data.toUpperCase()}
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
        <line
          x1={selX}
          x2={selX}
          y1={selY + 6}
          y2="164"
          className="flighty__sel-rule"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx={selX} cy={selY} r="4.2" className="flighty__sel-dot" />
        <text x="24" y="166" className="flighty__axis-label">
          {points[0].dateLabel.toUpperCase()}
        </text>
        <text x="396" y="166" textAnchor="end" className="flighty__axis-label">
          {points[n - 1].dateLabel.toUpperCase()}
        </text>
      </svg>

      <div className="art__foot">
        <span>{route.city}</span>
        <span>{c.flighty.foot}</span>
      </div>
    </div>
  );
}
