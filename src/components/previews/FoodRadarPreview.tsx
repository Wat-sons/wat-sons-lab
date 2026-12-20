import { useId, useState } from 'react';
import { useFoodRadarPreviewCopy, type FoodRadarPreviewCopy } from '../../i18n/foodRadarPreviewCopy';
import { ResetIcon } from '../Icons';

interface PreviewProps {
  running: boolean;
}

type BrandId = 'mcdonald' | 'kfc' | 'tastin';
type RangeId = '7d' | '30d';
type ProductId = keyof FoodRadarPreviewCopy['items'];

interface FoodProduct {
  id: ProductId;
  /** Sample price now (always the last point of `series`). */
  now: number;
  /** Sample “was” price — invented for this plate, not an official menu price. */
  was: number;
  /** Sample cabbage line: a demo threshold, not a scraped price. */
  line: number;
  /** Fixed sample timestamp shown in the sample log. */
  time: string;
  /** Fixed, deterministic 30-day sample series; the last value equals `now`. */
  series: readonly number[];
}

interface FoodBrand {
  id: BrandId;
  products: readonly FoodProduct[];
}

/**
 * DEMO DATA ONLY. The real Deal Radar is a static snapshot report (no trend
 * charts, no store filters, no cross-brand comparison). These sample combos,
 * prices, thresholds and 30-point series are fixed, invented illustrations.
 */
const FOOD_BRANDS: readonly FoodBrand[] = [
  {
    id: 'mcdonald',
    products: [
      {
        id: 'mcd-grilled-combo',
        now: 9.9,
        was: 19.9,
        line: 12.0,
        time: '08:40',
        series: [
          15.9, 15.9, 14.9, 14.9, 13.9, 13.9, 12.9, 13.9, 14.9, 15.9,
          15.9, 14.9, 13.9, 12.9, 11.9, 11.9, 12.9, 13.9, 13.9, 12.9,
          11.9, 10.9, 10.9, 11.9, 10.9, 10.9, 10.9, 9.9, 9.9, 9.9,
        ],
      },
      {
        id: 'mcd-wings-combo',
        now: 13.9,
        was: 25.9,
        line: 12.0,
        time: '09:15',
        series: [
          18.9, 18.9, 17.9, 17.9, 16.9, 16.9, 15.9, 14.9, 14.9, 15.9,
          16.9, 17.9, 17.9, 16.9, 15.9, 15.9, 14.9, 12.9, 14.9, 16.9,
          16.9, 15.9, 15.9, 15.9, 15.9, 15.9, 14.9, 14.9, 13.9, 13.9,
        ],
      },
      {
        id: 'mcd-fries-box',
        now: 6.9,
        was: 12.0,
        line: 7.5,
        time: '11:05',
        series: [
          10.9, 10.9, 9.9, 9.9, 8.9, 8.9, 8.5, 8.9, 9.9, 9.9,
          10.9, 9.9, 8.9, 8.5, 7.9, 7.9, 8.5, 8.9, 8.9, 8.5,
          7.9, 8.5, 8.9, 8.9, 8.9, 8.5, 7.9, 7.5, 6.9, 6.9,
        ],
      },
    ],
  },
  {
    id: 'kfc',
    products: [
      {
        id: 'kfc-zinger-combo',
        now: 11.9,
        was: 21.9,
        line: 13.0,
        time: '08:20',
        series: [
          19.9, 18.9, 18.9, 17.9, 17.9, 16.9, 15.9, 15.9, 16.9, 17.9,
          17.9, 16.9, 15.9, 14.9, 14.9, 15.9, 16.9, 16.9, 15.9, 14.9,
          13.9, 13.9, 13.9, 14.9, 14.9, 13.9, 12.9, 12.9, 12.9, 11.9,
        ],
      },
      {
        id: 'kfc-beijing-wrap',
        now: 14.9,
        was: 24.9,
        line: 13.0,
        time: '10:10',
        series: [
          21.9, 21.9, 20.9, 19.9, 19.9, 18.9, 18.9, 17.9, 18.9, 19.9,
          19.9, 18.9, 17.9, 16.9, 12.9, 17.9, 18.9, 18.9, 17.9, 16.9,
          16.9, 15.9, 16.9, 16.9, 16.9, 15.9, 16.9, 15.9, 15.9, 14.9,
        ],
      },
      {
        id: 'kfc-egg-tart',
        now: 10.9,
        was: 16.9,
        line: 12.0,
        time: '12:05',
        series: [
          14.9, 14.9, 13.9, 13.9, 12.9, 12.9, 12.9, 11.9, 12.9, 13.9,
          13.9, 12.9, 12.9, 13.9, 14.9, 13.9, 12.9, 12.9, 11.9, 9.9,
          12.9, 12.9, 12.9, 13.9, 13.9, 12.9, 12.9, 11.9, 11.9, 10.9,
        ],
      },
    ],
  },
  {
    id: 'tastin',
    products: [
      {
        id: 'tastin-spicy-burger',
        now: 10.9,
        was: 19.9,
        line: 12.5,
        time: '09:30',
        series: [
          17.9, 17.9, 16.9, 16.9, 15.9, 15.9, 14.9, 15.9, 16.9, 17.9,
          16.9, 15.9, 15.9, 14.9, 13.9, 13.9, 14.9, 15.9, 15.9, 14.9,
          13.9, 12.9, 13.9, 14.9, 13.9, 13.9, 12.9, 12.9, 11.9, 10.9,
        ],
      },
      {
        id: 'tastin-duck-burger',
        now: 16.9,
        was: 26.9,
        line: 15.0,
        time: '11:40',
        series: [
          23.9, 23.9, 22.9, 21.9, 21.9, 20.9, 20.9, 19.9, 20.9, 21.9,
          21.9, 20.9, 19.9, 18.9, 18.9, 19.9, 20.9, 20.9, 19.9, 18.9,
          17.9, 18.9, 19.9, 19.9, 19.9, 18.9, 18.9, 17.9, 17.9, 16.9,
        ],
      },
      {
        id: 'tastin-thick-fries',
        now: 8.9,
        was: 13.9,
        line: 8.0,
        time: '12:20',
        series: [
          12.9, 12.9, 11.9, 11.9, 10.9, 10.9, 11.9, 11.9, 12.9, 12.9,
          11.9, 11.9, 10.9, 10.9, 11.9, 11.9, 7.9, 10.9, 10.9, 9.9,
          10.9, 10.9, 11.9, 11.9, 11.9, 10.9, 10.9, 9.9, 9.9, 8.9,
        ],
      },
    ],
  },
];

const TREND_DAYS = 30;
const DEFAULT_BRAND: BrandId = 'mcdonald';
const DEFAULT_PRODUCT: ProductId = 'mcd-grilled-combo';
const DEFAULT_RANGE: RangeId = '7d';
const RANGES: readonly { id: RangeId; days: number }[] = [
  { id: '7d', days: 7 },
  { id: '30d', days: 30 },
];

const CHART = { width: 320, height: 140, left: 33, right: 306, top: 16, bottom: 102 } as const;

const money = (value: number): string => `¥${value.toFixed(1)}`;

function axisMoney(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `¥${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}`;
}

interface PlotPoint {
  x: number;
  y: number;
}

/** Catmull-Rom → cubic Bézier, so the sample line reads like a drawn curve, not a dashboard. */
function buildSmoothPath(points: readonly PlotPoint[]): string {
  if (points.length === 0) return '';
  const first = points[0];
  let path = `M ${first.x.toFixed(2)} ${first.y.toFixed(2)}`;
  if (points.length === 1) return path;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[Math.max(0, index - 1)];
    const current = points[index];
    const next = points[index + 1];
    const afterNext = points[Math.min(points.length - 1, index + 2)];
    const controlA = {
      x: current.x + (next.x - previous.x) / 6,
      y: current.y + (next.y - previous.y) / 6,
    };
    const controlB = {
      x: next.x - (afterNext.x - current.x) / 6,
      y: next.y - (afterNext.y - current.y) / 6,
    };
    path += ` C ${controlA.x.toFixed(2)} ${controlA.y.toFixed(2)}, ${controlB.x.toFixed(2)} ${controlB.y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
  }
  return path;
}

/**
 * Explanatory plate for Wat-sons/deal-radar. It is an interactive illustration:
 * every price, “was” figure, cabbage line and 30-day series below is fixed demo
 * data, not a scraped or live deal. The real project is a static snapshot report.
 */
export function FoodRadarPreview({ running }: PreviewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '') || 'food';
  const c = useFoodRadarPreviewCopy();
  const [brandId, setBrandId] = useState<BrandId>(DEFAULT_BRAND);
  const [productId, setProductId] = useState<ProductId>(DEFAULT_PRODUCT);
  const [range, setRange] = useState<RangeId>(DEFAULT_RANGE);

  const brand = FOOD_BRANDS.find((item) => item.id === brandId) ?? FOOD_BRANDS[0];
  const product = brand.products.find((item) => item.id === productId) ?? brand.products[0];
  const days = range === '7d' ? 7 : 30;
  const windowPrices = product.series.slice(TREND_DAYS - days);
  const pointCount = windowPrices.length;
  const now = product.now;
  const hit = now <= product.line;
  const gap = Math.abs(product.line - now);
  const hitCount = brand.products.filter((item) => item.now <= item.line).length;

  const low = Math.min(...windowPrices);
  const avg = Math.round((windowPrices.reduce((sum, price) => sum + price, 0) / pointCount) * 10) / 10;
  const firstPrice = windowPrices[0];
  const labels = windowPrices.map((_, index) => `D-${pointCount - 1 - index}`);

  // Sample price ruler: all three values share one sample scale from zero.
  const rulerMax = Math.max(1, Math.ceil(Math.max(now, product.was, product.line)));
  const nowWidth = `${(now / rulerMax) * 100}%`;
  const wasWidth = `${(product.was / rulerMax) * 100}%`;
  const lineWidth = `${(product.line / rulerMax) * 100}%`;
  const lineMarkLeft = `${(product.line / rulerMax) * 100}%`;

  // Trend geometry: the sample domain always includes the cabbage line.
  const domain = [...windowPrices, product.line];
  const domainHigh = Math.max(...domain);
  const domainLow = Math.min(...domain);
  const padding = Math.max(0.4, (domainHigh - domainLow) * 0.16);
  const axisMin = Math.floor((domainLow - padding) * 2) / 2;
  let axisMax = Math.ceil((domainHigh + padding) * 2) / 2;
  if (axisMax - axisMin < 1.5) axisMax = axisMin + 1.5;
  const yFor = (price: number) =>
    CHART.top + ((axisMax - price) / (axisMax - axisMin)) * (CHART.bottom - CHART.top);
  const xFor = (index: number) =>
    CHART.left + (index / Math.max(1, pointCount - 1)) * (CHART.right - CHART.left);
  const plotted = windowPrices.map((price, index) => ({
    x: xFor(index),
    y: yFor(price),
    price,
    label: labels[index],
  }));
  const linePath = buildSmoothPath(plotted);
  const lastPoint = plotted[pointCount - 1];
  const areaPath = `${linePath} L ${lastPoint.x.toFixed(2)} ${CHART.bottom} L ${plotted[0].x.toFixed(2)} ${CHART.bottom} Z`;
  const lineY = yFor(product.line);
  const thresholdLabelY = lineY - 5 < CHART.top + 4 ? lineY + 10 : lineY - 5;
  const lowIndex = windowPrices.reduce(
    (best, price, index) => (price <= windowPrices[best] ? index : best),
    0,
  );
  const lowPoint = plotted[lowIndex];
  const showLowMarker = lowIndex !== pointCount - 1;
  const yTicks = [axisMax, (axisMax + axisMin) / 2, axisMin];
  const dayTickIndices = [0, Math.floor((pointCount - 1) / 2), pointCount - 1];
  const dayTickAnchor = (index: number) => (index === 0 ? 'start' : index === pointCount - 1 ? 'end' : 'middle');

  const chartAria = c.chartAria(
    c.items[product.id],
    days,
    money(firstPrice),
    money(now),
    money(low),
    money(avg),
    money(product.line),
    hit,
  );

  const chooseBrand = (nextBrandId: BrandId) => {
    if (nextBrandId === brandId) return;
    const nextBrand = FOOD_BRANDS.find((item) => item.id === nextBrandId) ?? FOOD_BRANDS[0];
    setBrandId(nextBrand.id);
    setProductId(nextBrand.products[0].id);
  };

  const reset = () => {
    setBrandId(DEFAULT_BRAND);
    setProductId(DEFAULT_PRODUCT);
    setRange(DEFAULT_RANGE);
  };

  const areaId = `${uid}-food-area`;

  return (
    <div
      className={`art art--food-radar art--interactive ${running ? 'is-running' : ''}`}
      data-preview="food-radar"
      data-running={running}
      data-food-brand={brand.id}
      data-food-product={product.id}
      data-food-range={range}
      data-food-price={now.toFixed(1)}
      data-food-low={low.toFixed(1)}
      data-food-avg={avg.toFixed(1)}
      data-food-hit={hit ? 'true' : 'false'}
    >
      <div className="art__head">
        <span className="art__kicker">{c.kicker}</span>
        <span className="art__data">{c.data}</span>
      </div>

      <div className="food__tape" aria-hidden="true">
        <div className="food__tape-track">
          {[0, 1].map((copy) => (
            <span className="food__tape-copy" key={copy}>
              {c.tape.repeat(9)}
            </span>
          ))}
        </div>
      </div>

      <div className="art__controls food__controls">
        <p className="food__controls-hint" aria-hidden="true">
          {c.controlsHint}
        </p>
        <div className="food__control-row" role="group" aria-label={c.brandsAria}>
          {FOOD_BRANDS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`art__chip food__brand ${item.id === brand.id ? 'is-active' : ''}`}
              aria-pressed={item.id === brand.id}
              onClick={() => chooseBrand(item.id)}
              data-food-brand={item.id}
            >
              <span className="food__brand-no" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="food__brand-label">{c.brands[item.id]}</span>
            </button>
          ))}
        </div>
        <div className="food__control-row food__control-row--products" role="group" aria-label={c.productsAria}>
          {brand.products.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`art__chip food__product ${item.id === product.id ? 'is-active' : ''}`}
              aria-pressed={item.id === product.id}
              onClick={() => setProductId(item.id)}
              data-food-product={item.id}
            >
              {c.items[item.id]}
            </button>
          ))}
        </div>
      </div>

      <div className="food__main">
        <div className="food__board">
        <div className={`food__quote ${hit ? 'is-hit' : 'is-miss'}`}>
          <div className="food__product-head">
            <span className="food__eyebrow">
              <span>{c.brands[brand.id]}</span>
              <span aria-hidden="true">·</span>
              <span>{c.sampleItem}</span>
            </span>
            <span className="food__stamp" aria-hidden="true">
              <b>{c.stampTop}</b>
              <i>{c.stampBottom}</i>
            </span>
          </div>

          <p className="food__product-name">{c.items[product.id]}</p>

          <div className="food__price-row">
            <div className="food__price-now">
              <span className="food__price-label">{c.now}</span>
              <strong className="food__price">
                <span className="food__currency">¥</span>
                {now.toFixed(1)}
              </strong>
            </div>
            <div className="food__price-aside">
              <span className="food__was">
                {c.was} <s>{money(product.was)}</s>
              </span>
              <span className="food__off">{c.discount(now, product.was)}</span>
            </div>
          </div>

          <div className="food__verdict" role="status" aria-atomic="true">
            <span className="food__verdict-tag">
              <i className="food__verdict-dot" aria-hidden="true" />
              {hit ? c.hit : c.miss}
            </span>
            <span className="food__verdict-text">{hit ? c.belowLine : c.aboveLine}</span>
            <span className="food__verdict-diff">{hit ? c.diffBelow(money(gap)) : c.diffAbove(money(gap))}</span>
          </div>

          <div className="food__compare">
            <div className="food__compare-head">
              <span className="food__section-title">{c.compareTitle}</span>
            </div>
            <dl className="food__ruler">
              <div className="food__ruler-row food__ruler-row--now">
                <dt>{c.nowLabel}</dt>
                <dd className="food__ruler-viz" aria-hidden="true">
                  <span className="food__ruler-track">
                    <span className="food__ruler-fill" style={{ width: nowWidth }} />
                    <i className="food__ruler-mark" style={{ left: lineMarkLeft }} />
                  </span>
                </dd>
                <dd className="food__ruler-value">{money(now)}</dd>
              </div>
              <div className="food__ruler-row food__ruler-row--was">
                <dt>{c.was}</dt>
                <dd className="food__ruler-viz" aria-hidden="true">
                  <span className="food__ruler-track">
                    <span className="food__ruler-fill" style={{ width: wasWidth }} />
                    <i className="food__ruler-mark" style={{ left: lineMarkLeft }} />
                  </span>
                </dd>
                <dd className="food__ruler-value">{money(product.was)}</dd>
              </div>
              <div className="food__ruler-row food__ruler-row--line">
                <dt>{c.line}</dt>
                <dd className="food__ruler-viz" aria-hidden="true">
                  <span className="food__ruler-track food__ruler-track--line">
                    <span className="food__ruler-fill" style={{ width: lineWidth }} />
                  </span>
                </dd>
                <dd className="food__ruler-value">{money(product.line)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="food__trend">
          <div className="food__trend-head">
            <div className="food__trend-heading">
              <span className="food__section-title">{c.trendTitle}</span>
              <span className="food__mini">{c.windowNote(days)}</span>
            </div>
            <div className="food__ranges" role="group" aria-label={c.rangeAria}>
              {RANGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`art__chip food__range ${range === item.id ? 'is-active' : ''}`}
                  aria-pressed={range === item.id}
                  onClick={() => setRange(item.id)}
                  data-food-range={item.id}
                >
                  {c.ranges[item.id]}
                </button>
              ))}
            </div>
          </div>

          <div className="food__chart-wrap">
            <svg
              className="food__chart"
              data-food-trend=""
              viewBox={`0 0 ${CHART.width} ${CHART.height}`}
              role="img"
              aria-label={chartAria}
            >
              <defs>
                <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--food-sage)" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="var(--food-sage)" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {yTicks.map((tick, index) => {
                const tickY = yFor(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={CHART.left}
                      x2={CHART.right}
                      y1={tickY}
                      y2={tickY}
                      className={index === yTicks.length - 1 ? 'food__chart-base' : 'food__chart-grid'}
                    />
                    <text x={CHART.left - 6} y={tickY + 2.8} textAnchor="end" className="food__chart-axis">
                      {axisMoney(tick)}
                    </text>
                  </g>
                );
              })}

              <path d={areaPath} fill={`url(#${areaId})`} className="food__chart-area" />
              <path
                d={linePath}
                pathLength={1}
                className="food__chart-pencil"
                transform="translate(1.3 1.7)"
              />
              <path d={linePath} pathLength={1} className="food__chart-line" />

              <line
                x1={CHART.left}
                x2={CHART.right}
                y1={lineY}
                y2={lineY}
                className="food__chart-threshold"
              />
              <text x={CHART.left + 3} y={thresholdLabelY} className="food__chart-threshold-label">
                {c.line} {money(product.line)}
              </text>

              <line
                x1={lastPoint.x}
                x2={lastPoint.x}
                y1={lastPoint.y + 4}
                y2={CHART.bottom}
                className="food__chart-current-rule"
              />
              {showLowMarker ? (
                <circle cx={lowPoint.x} cy={lowPoint.y} r="3.1" className="food__chart-low-dot" />
              ) : null}
              <circle cx={lastPoint.x} cy={lastPoint.y} r="7" className="food__chart-current-ring" />
              <circle cx={lastPoint.x} cy={lastPoint.y} r="3.4" className="food__chart-current-dot" />

              {dayTickIndices.map((index) => (
                <text
                  key={labels[index]}
                  x={plotted[index].x}
                  y={CHART.height - 9}
                  textAnchor={dayTickAnchor(index)}
                  className="food__chart-day"
                >
                  {labels[index]}
                </text>
              ))}
            </svg>

            <div className="food__sr sr-only">
              <table data-food-trend-table="">
                <caption>{c.tableCaption(c.items[product.id], days)}</caption>
                <thead>
                  <tr>
                    <th scope="col">{c.tableDay}</th>
                    <th scope="col">{c.tablePrice}</th>
                  </tr>
                </thead>
                <tbody>
                  {plotted.map((point, index) => (
                    <tr key={point.label}>
                      <th scope="row">{labels[index]}</th>
                      <td>{money(point.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="food__legend" aria-hidden="true">
            <span className="food__legend-item">
              <i className="food__legend-swatch food__legend-swatch--price" />
              {c.legendPrice}
            </span>
            <span className="food__legend-item">
              <i className="food__legend-swatch food__legend-swatch--line" />
              {c.legendLine}
            </span>
            <span className="food__legend-item">
              <i className="food__legend-swatch food__legend-swatch--low" />
              {c.legendLow}
            </span>
          </div>

          <div className="food__readout" role="status" aria-atomic="true">
            <dl className="food__readout-list">
              <div className="food__readout-cell">
                <dt>{c.nowLabel}</dt>
                <dd>{money(now)}</dd>
              </div>
              <div className="food__readout-cell">
                <dt>{c.lowLabel}</dt>
                <dd>{money(low)}</dd>
              </div>
              <div className="food__readout-cell">
                <dt>{c.avgLabel}</dt>
                <dd>{money(avg)}</dd>
              </div>
            </dl>
          </div>
        </div>
        </div>

        <div className="food__log" role="group" aria-label={c.logAria}>
        <div className="food__log-head">
          <span className="food__section-title food__log-title">
            <i className="food__log-dot" aria-hidden="true" />
            {c.logTitle}
          </span>
          <span className="food__hits">{c.hits(hitCount, brand.products.length)}</span>
        </div>
        <ul className="food__log-list">
          {brand.products.map((item) => {
            const itemHit = item.now <= item.line;
            return (
              <li
                key={item.id}
                className={`food__log-row ${itemHit ? 'is-hit' : 'is-miss'} ${item.id === product.id ? 'is-current' : ''}`}
                aria-current={item.id === product.id ? 'true' : undefined}
              >
                <span className="food__log-time">{item.time}</span>
                <span className="food__log-tag">{itemHit ? c.logHit : c.logMiss}</span>
                <span className="food__log-name">{c.items[item.id]}</span>
                <span className="food__log-price">{money(item.now)}</span>
                <span className="food__log-line">
                  {c.lineShort} {money(item.line)}
                </span>
              </li>
            );
          })}
        </ul>
        </div>
      </div>

      <div className="art__foot food__foot">
        <p className="food__note">{c.footNote}</p>
        <div className="food__foot-actions">
          <a
            className="food__entry"
            href="https://wat-sons.github.io/deal-radar/"
            target="_blank"
            rel="noopener noreferrer"
            data-food-entry=""
          >
            <span>{c.entry}</span>
            <span className="food__entry-arrow" aria-hidden="true">
              ↗
            </span>
            <span className="food__sr sr-only">{c.entryNewTab}</span>
          </a>
          <button
            type="button"
            className="art__reset food__reset"
            onClick={reset}
            aria-label={c.resetAria}
            data-food-reset=""
          >
            <ResetIcon size={11} />
            <span>{c.reset}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
