import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useLocale, useLocalized, type Locale } from '../../i18n/locale';
import {
  FLIGHTY_ROUTES,
  FLIGHTY_WINDOWS,
  buildFareWindow,
  formatFare,
  getFlightRoute,
  nearestFareIndex,
  summarizeFares,
  type FlightRouteId,
  type FlightWindow,
} from '../../lib/flighty';

const WIDTH = 760;
const HEIGHT = 320;
const LEFT = 56;
const RIGHT = 24;
const TOP = 46;
const BOTTOM = 44;
const PLOT_W = WIDTH - LEFT - RIGHT;
const PLOT_H = HEIGHT - TOP - BOTTOM;

const INITIAL_ROUTE: FlightRouteId = 'sha-hnd';
const INITIAL_WINDOW: FlightWindow = 30;

interface FlightyCopy {
  sectionLabel: string;
  routeLegend: string;
  routeGroupLabel: string;
  routeNodesLegend: string;
  routeNodesGroupLabel: string;
  windowLegend: string;
  windowGroupLabel: string;
  days: (days: number) => string;
  readingLabel: (date: string) => string;
  previewFareCny: string;
  lowestObserved: string;
  demoLowest: (date: string) => string;
  typicalRange: string;
  windowMedian: (fare: string) => string;
  demoSignal: string;
  fareHistory: (days: number, city: string) => string;
  previewData: string;
  chartLabel: string;
  chartHint: string;
  readAsTable: string;
  tableCaption: (routeCode: string, days: number) => string;
  dateHeader: string;
  fareHeader: string;
  asideLabel: string;
  routeComparison: string;
  asideTitle: string;
  asideText: (days: number) => string;
  lowestPreview: (date: string) => string;
  howWired: string;
  wiredNotes: readonly [string, string, string];
  stamps: readonly [string, string, string];
  announceLoaded: string;
  announceBest: (routeCode: string, days: number, fare: string, date: string) => string;
  announceDay: (date: string, fare: string) => string;
}

const COPY: Record<Locale, FlightyCopy> = {
  en: {
    sectionLabel: 'Flighty in-page simulated fare study',
    routeLegend: 'Route / demo',
    routeGroupLabel: 'Choose a preview route',
    routeNodesLegend: 'Airport nodes / simulated',
    routeNodesGroupLabel: 'Switch the simulated route by airport nodes',
    windowLegend: 'Booking window',
    windowGroupLabel: 'Choose a booking window',
    days: (days) => `${days} days`,
    readingLabel: (date) => `Reading / ${date}`,
    previewFareCny: 'Preview fare · CNY',
    lowestObserved: 'Lowest observed',
    demoLowest: (date) => `${date} · demo lowest`,
    typicalRange: 'Typical range / middle 50%',
    windowMedian: (fare) => `Window median ${fare}`,
    demoSignal: 'Demo signal',
    fareHistory: (days, city) => `Fare history · ${days}-day preview · ${city}`,
    previewData: 'Preview data',
    chartLabel:
      'Demo fare history chart. Move the pointer over the chart or use the left and right arrow keys to read a day.',
    chartHint: 'Hover / tap the chart to read a day · focus it and use ← → · Preview data only',
    readAsTable: 'Read the preview as a table',
    tableCaption: (routeCode, days) =>
      `${routeCode} preview fares for the next ${days} days — demo data`,
    dateHeader: 'Date',
    fareHeader: 'Preview fare (CNY)',
    asideLabel: 'Route comparison and demo notes',
    routeComparison: 'Route comparison',
    asideTitle: 'Three preview routes.',
    asideText: (days) =>
      `Compare the lowest demo fare in the current ${days}-day window. Choosing a route updates the field and resets the reading to its lowest point.`,
    lowestPreview: (date) => `lowest preview · ${date}`,
    howWired: 'How this demo is wired',
    wiredNotes: [
      'Every fare comes from a deterministic 60-day demo series; nothing is live pricing.',
      'Window switches slice the same opening dates, so routes are comparable within a window.',
      '“Demo signal” compares the last preview fare with the window median. It is a rule, not advice.',
    ],
    stamps: ['Preview', 'No live fares', 'CNY'],
    announceLoaded:
      'Fare preview loaded. Press left and right arrow keys to read individual days.',
    announceBest: (routeCode, days, fare, date) =>
      `${routeCode}, ${days}-day preview. Lowest demo fare ${fare} on ${date}.`,
    announceDay: (date, fare) => `${date}: ${fare} preview fare.`,
  },
  zh: {
    sectionLabel: 'Flighty 页内模拟票价研究',
    routeLegend: '航线 / 演示',
    routeGroupLabel: '选择预览航线',
    routeNodesLegend: '机场节点 / 模拟',
    routeNodesGroupLabel: '通过机场节点切换模拟航线',
    windowLegend: '预订窗口',
    windowGroupLabel: '选择预订窗口',
    days: (days) => `${days} 天`,
    readingLabel: (date) => `读数 / ${date}`,
    previewFareCny: '预览票价 · CNY',
    lowestObserved: '最低观测价',
    demoLowest: (date) => `${date} · 演示最低价`,
    typicalRange: '典型区间 / 中间 50%',
    windowMedian: (fare) => `窗口中位数 ${fare}`,
    demoSignal: '演示信号',
    fareHistory: (days, city) => `票价走势 · ${days} 天预览 · ${city}`,
    previewData: '预览数据',
    chartLabel: '演示票价走势图。将指针移到图表上，或按左右方向键逐日读取。',
    chartHint: '悬停 / 轻点图表逐日读取 · 聚焦后用 ← → · 仅为预览数据',
    readAsTable: '以表格查看预览',
    tableCaption: (routeCode, days) =>
      `${routeCode} 未来 ${days} 天的预览票价 — 演示数据`,
    dateHeader: '日期',
    fareHeader: '预览票价（CNY）',
    asideLabel: '航线对比与演示说明',
    routeComparison: '航线对比',
    asideTitle: '三条预览航线。',
    asideText: (days) =>
      `比较当前 ${days} 天窗口内的最低演示票价。切换航线会更新票价场，并把读数重置到最低点。`,
    lowestPreview: (date) => `最低预览 · ${date}`,
    howWired: '演示的运作方式',
    wiredNotes: [
      '所有票价都来自一条确定性的 60 天演示序列，不包含任何实时价格。',
      '切换窗口只是截取同一组起始日期，因此同一窗口内各航线可以直接比较。',
      '“演示信号”把窗口最后一天的预览票价与窗口中位数作比较。它只是一条规则，不构成建议。',
    ],
    stamps: ['预览', '无实时票价', 'CNY'],
    announceLoaded: '票价预览已加载。按左右方向键逐日读取。',
    announceBest: (routeCode, days, fare, date) =>
      `${routeCode}，${days} 天预览。最低演示票价 ${fare}，出现在 ${date}。`,
    announceDay: (date, fare) => `${date}：预览票价 ${fare}。`,
  },
};

/**
 * The live status is stored as a small descriptor so it can be re-read in the active locale
 * after a language switch, without changing what each interaction announces.
 */
type FareAnnouncement =
  | { kind: 'loaded' }
  | { kind: 'best' }
  | { kind: 'day'; index: number };

function initialIndex(routeId: FlightRouteId, windowDays: FlightWindow): number {
  return summarizeFares(buildFareWindow(routeId, windowDays)).best.index;
}

export function FlightyDemo() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { locale } = useLocale();
  const c = useLocalized(COPY);
  const [routeId, setRouteId] = useState<FlightRouteId>(INITIAL_ROUTE);
  const [windowDays, setWindowDays] = useState<FlightWindow>(INITIAL_WINDOW);
  const [selectedIndex, setSelectedIndex] = useState(() => initialIndex(INITIAL_ROUTE, INITIAL_WINDOW));
  const [announcement, setAnnouncement] = useState<FareAnnouncement>({ kind: 'loaded' });
  const svgRef = useRef<SVGSVGElement>(null);
  const points = buildFareWindow(routeId, windowDays, locale);
  const summary = summarizeFares(points, locale);
  const route = getFlightRoute(routeId, locale);
  const safeIndex = Math.min(Math.max(0, selectedIndex), points.length - 1);
  const selectedPoint = points[safeIndex];
  const n = points.length;
  const baselineY = HEIGHT - BOTTOM;
  const xFor = (index: number) => LEFT + (index / Math.max(1, n - 1)) * PLOT_W;
  const yFor = (fare: number) =>
    summary.high === summary.low
      ? TOP + PLOT_H / 2
      : TOP + (1 - (fare - summary.low) / (summary.high - summary.low)) * PLOT_H;
  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xFor(index).toFixed(1)} ${yFor(point.fare).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xFor(n - 1).toFixed(1)} ${baselineY} L ${xFor(0).toFixed(1)} ${baselineY} Z`;
  const selectedX = xFor(safeIndex);
  const selectedY = yFor(selectedPoint.fare);
  const tooltipX = Math.min(Math.max(selectedX, LEFT + 54), WIDTH - RIGHT - 54);
  const tooltipY = Math.max(selectedY - 10, TOP + 8);
  const tickRatios = [0, 0.5, 1];
  const xTickIndexes = [0, Math.floor((n - 1) / 2), n - 1];
  const signalTone = summary.current.fare <= summary.median ? 'below' : 'above';
  const announcedPoint = announcement.kind === 'day' ? points[announcement.index] : undefined;
  const announcementText =
    announcement.kind === 'loaded'
      ? c.announceLoaded
      : announcement.kind === 'day' && announcedPoint
        ? c.announceDay(announcedPoint.dateLabel, formatFare(announcedPoint.fare))
        : c.announceBest(
            route.routeCode,
            windowDays,
            formatFare(summary.best.fare),
            summary.best.dateLabel,
          );

  const selectRoute = (nextRouteId: FlightRouteId) => {
    setRouteId(nextRouteId);
    const nextPoints = buildFareWindow(nextRouteId, windowDays, locale);
    const nextSummary = summarizeFares(nextPoints, locale);
    setSelectedIndex(nextSummary.best.index);
    setAnnouncement({ kind: 'best' });
  };

  const selectWindow = (nextWindow: FlightWindow) => {
    setWindowDays(nextWindow);
    const nextPoints = buildFareWindow(routeId, nextWindow, locale);
    const nextSummary = summarizeFares(nextPoints, locale);
    setSelectedIndex(nextSummary.best.index);
    setAnnouncement({ kind: 'best' });
  };

  const selectFromClientX = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * WIDTH;
    const ratio = (svgX - LEFT) / PLOT_W;
    setSelectedIndex(nearestFareIndex(points, ratio));
  };

  const onStagePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    selectFromClientX(event.clientX);
  };

  const onStagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    selectFromClientX(event.clientX);
  };

  const stepSelection = (nextIndex: number) => {
    const clamped = Math.min(n - 1, Math.max(0, nextIndex));
    setSelectedIndex(clamped);
    setAnnouncement({ kind: 'day', index: clamped });
  };

  const onChartKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepSelection(safeIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepSelection(safeIndex + 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      stepSelection(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      stepSelection(n - 1);
    }
  };

  const tooltipLabel = `${selectedPoint.dateLabel} · ${formatFare(selectedPoint.fare)}`;

  return (
    <section className="demo-workspace container" aria-label={c.sectionLabel}>
      <div className="demo-panel fare-panel">
        <div className="fare-toolbar">
          <fieldset className="demo-fieldset">
            <legend className="mono">{c.routeLegend}</legend>
            <div className="segmented segmented--wrap" role="group" aria-label={c.routeGroupLabel}>
              {FLIGHTY_ROUTES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`segment ${routeId === item.id ? 'is-active' : ''}`}
                  aria-pressed={routeId === item.id}
                  onClick={() => selectRoute(item.id)}
                  data-cursor="link"
                >
                  <span>{item.routeCode}</span>
                  <small>{getFlightRoute(item.id, locale).city}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="demo-fieldset demo-fieldset--window">
            <legend className="mono">{c.windowLegend}</legend>
            <div className="segmented" role="group" aria-label={c.windowGroupLabel}>
              {FLIGHTY_WINDOWS.map((days) => (
                <button
                  key={days}
                  type="button"
                  className={`segment segment--compact ${windowDays === days ? 'is-active' : ''}`}
                  aria-pressed={windowDays === days}
                  onClick={() => selectWindow(days)}
                  data-cursor="link"
                >
                  {c.days(days)}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="fare-nodes" role="group" aria-label={c.routeNodesGroupLabel}>
          <span className="mono fare-nodes__label">{c.routeNodesLegend}</span>
          <div className="fare-nodes__list">
            {FLIGHTY_ROUTES.map((item) => {
              const nodeRoute = getFlightRoute(item.id, locale);
              const selected = routeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`fare-node ${selected ? 'is-active' : ''}`}
                  aria-pressed={selected}
                  onClick={() => selectRoute(item.id)}
                  data-cursor="link"
                  data-node-route={item.id}
                >
                  <span className="fare-node__dot" aria-hidden="true" />
                  <strong>{nodeRoute.from}</strong>
                  <span aria-hidden="true">→</span>
                  <strong>{nodeRoute.to}</strong>
                  <span className="fare-node__city">{nodeRoute.city}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="fare-readout">
          <div className="fare-readout__cell">
            <span className="mono">{c.readingLabel(selectedPoint.dateLabel)}</span>
            <strong>{formatFare(selectedPoint.fare)}</strong>
            <span className="fare-readout__sub mono">{c.previewFareCny}</span>
          </div>
          <div className="fare-readout__cell">
            <span className="mono">{c.lowestObserved}</span>
            <strong>{formatFare(summary.best.fare)}</strong>
            <span className="fare-readout__sub mono">{c.demoLowest(summary.best.dateLabel)}</span>
          </div>
          <div className="fare-readout__cell">
            <span className="mono">{c.typicalRange}</span>
            <strong>
              {formatFare(summary.typicalLow)}–{formatFare(summary.typicalHigh)}
            </strong>
            <span className="fare-readout__sub mono">{c.windowMedian(formatFare(summary.median))}</span>
          </div>
          <div className={`fare-readout__cell fare-signal fare-signal--${signalTone}`}>
            <span className="mono">{c.demoSignal}</span>
            <strong>{summary.signal.label}</strong>
            <span className="fare-readout__sub">{summary.signal.note}</span>
          </div>
        </div>

        <div className="fare-chart">
          <div className="fare-chart__head">
            <span className="mono">{c.fareHistory(windowDays, route.city)}</span>
            <span className="mono fare-chart__head-note">
              <span aria-hidden="true">●</span> {c.previewData}
            </span>
          </div>
          <div
            className="fare-chart__stage"
            role="group"
            tabIndex={0}
            aria-label={c.chartLabel}
            onKeyDown={onChartKeyDown}
            onPointerMove={onStagePointerMove}
            onPointerDown={onStagePointerDown}
            data-cursor="default"
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              className="fare-chart__svg"
              role="presentation"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient id={`${uid}-fare-area`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {tickRatios.map((ratio) => {
                const value = Math.round(summary.high - (summary.high - summary.low) * ratio);
                const y = TOP + ratio * PLOT_H;
                return (
                  <g key={ratio}>
                    <line
                      x1={LEFT}
                      x2={WIDTH - RIGHT}
                      y1={y}
                      y2={y}
                      className="fare-chart__gridline"
                    />
                    <text x={LEFT - 10} y={y + 3} textAnchor="end" className="fare-chart__ylabel">
                      {formatFare(value)}
                    </text>
                  </g>
                );
              })}
              {xTickIndexes.map((index) => (
                <text
                  key={index}
                  x={xFor(index)}
                  y={HEIGHT - 14}
                  textAnchor={index === 0 ? 'start' : index === n - 1 ? 'end' : 'middle'}
                  className="fare-chart__xlabel"
                >
                  {points[index].dateLabel}
                </text>
              ))}
              <path d={areaPath} fill={`url(#${uid}-fare-area)`} className="fare-chart__area" />
              <path d={linePath} className="fare-chart__line" />
              <line
                x1={selectedX}
                x2={selectedX}
                y1={TOP}
                y2={baselineY}
                className="fare-chart__cursor"
              />
              <circle cx={selectedX} cy={selectedY} r="12" className="fare-chart__cursor-ring" />
              <circle cx={selectedX} cy={selectedY} r="5" className="fare-chart__cursor-dot" />
              <g transform={`translate(${tooltipX}, ${tooltipY})`} className="fare-chart__tooltip">
                <rect x="-51" y="-34" width="102" height="26" rx="2" />
                <text x="0" y="-17" textAnchor="middle">
                  {tooltipLabel}
                </text>
              </g>
            </svg>
          </div>
          <p className="fare-chart__hint mono">{c.chartHint}</p>
          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {announcementText}
          </p>
        </div>

        <details className="demo-details">
          <summary>{c.readAsTable}</summary>
          <div className="demo-table-wrap">
            <table className="demo-table">
              <caption className="sr-only">
                {c.tableCaption(route.routeCode, windowDays)}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{c.dateHeader}</th>
                  <th scope="col">{c.fareHeader}</th>
                </tr>
              </thead>
              <tbody>
                {points.map((point) => (
                  <tr key={point.isoDate}>
                    <td>{point.dateLabel}</td>
                    <td>{formatFare(point.fare)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>

      <aside className="demo-panel fare-side" aria-label={c.asideLabel}>
        <div>
          <p className="eyebrow">
            <span className="eyebrow__mark" aria-hidden="true" />
            <span>{c.routeComparison}</span>
          </p>
          <h2 className="demo-panel-title">{c.asideTitle}</h2>
          <p className="demo-panel-text">{c.asideText(windowDays)}</p>
        </div>
        <div className="fare-compare-list">
          {FLIGHTY_ROUTES.map((item) => {
            const itemSummary = summarizeFares(buildFareWindow(item.id, windowDays, locale), locale);
            const selected = item.id === routeId;
            return (
              <button
                key={item.id}
                type="button"
                className={`fare-compare ${selected ? 'is-active' : ''}`}
                onClick={() => selectRoute(item.id)}
                aria-pressed={selected}
                data-cursor="link"
              >
                <span className="fare-compare__code">{item.routeCode}</span>
                <span className="fare-compare__city">{getFlightRoute(item.id, locale).city}</span>
                <span className="fare-compare__fare">
                  <strong>{formatFare(itemSummary.best.fare)}</strong>
                  <small>{c.lowestPreview(itemSummary.best.dateLabel)}</small>
                </span>
              </button>
            );
          })}
        </div>
        <div className="demo-side-notes">
          <h3 className="mono">{c.howWired}</h3>
          <ul>
            {c.wiredNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
        <div className="demo-side-stamp" aria-hidden="true">
          {c.stamps.map((stamp) => (
            <span key={stamp}>{stamp}</span>
          ))}
        </div>
      </aside>
    </section>
  );
}
