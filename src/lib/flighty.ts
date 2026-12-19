import type { Locale } from '../i18n/locale';

export type FlightRouteId = 'sha-hnd' | 'pvg-sin' | 'pek-lhr';
export type FlightWindow = 14 | 30 | 60;

export interface FlightRoute {
  id: FlightRouteId;
  from: string;
  to: string;
  routeCode: string;
  city: string;
  baseFare: number;
  phase: number;
  note: string;
}

export interface FarePoint {
  index: number;
  dateLabel: string;
  isoDate: string;
  fare: number;
}

export interface FareSummary {
  best: FarePoint;
  current: FarePoint;
  low: number;
  high: number;
  median: number;
  typicalLow: number;
  typicalHigh: number;
  signal: { label: string; note: string };
}

export const FLIGHTY_ROUTES: readonly FlightRoute[] = [
  {
    id: 'sha-hnd',
    from: 'SHA',
    to: 'HND',
    routeCode: 'SHA → HND',
    city: 'Shanghai → Tokyo',
    baseFare: 2480,
    phase: 0.4,
    note: 'Weekend city break',
  },
  {
    id: 'pvg-sin',
    from: 'PVG',
    to: 'SIN',
    routeCode: 'PVG → SIN',
    city: 'Shanghai → Singapore',
    baseFare: 1860,
    phase: 1.9,
    note: 'Year-end escape',
  },
  {
    id: 'pek-lhr',
    from: 'PEK',
    to: 'LHR',
    routeCode: 'PEK → LHR',
    city: 'Beijing → London',
    baseFare: 5980,
    phase: 3.2,
    note: 'Long-haul shoulder',
  },
] as const;

export const FLIGHTY_WINDOWS: readonly FlightWindow[] = [14, 30, 60] as const;
export const FLIGHTY_START_UTC = Date.UTC(2026, 11, 20);
export const FLIGHTY_DEMO_START_LABEL = '20 Dec 2026';

/** Route names and notes are display copy; codes, fares and geometry stay in FLIGHTY_ROUTES. */
const ROUTE_ZH: Record<FlightRouteId, { city: string; note: string }> = {
  'sha-hnd': { city: '上海 → 东京', note: '周末城市短途' },
  'pvg-sin': { city: '上海 → 新加坡', note: '年末出游' },
  'pek-lhr': { city: '北京 → 伦敦', note: '长途平季' },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type FareSignalTone = 'floor' | 'below' | 'above';

const SIGNAL_COPY: Record<Locale, Record<FareSignalTone, { label: string; note: string }>> = {
  en: {
    floor: { label: 'At the floor', note: 'Close to the lowest demo fare in this window.' },
    below: { label: 'Below the middle', note: 'Sitting under the window’s median demo fare.' },
    above: { label: 'Above the middle', note: 'Higher than the window’s median demo fare.' },
  },
  zh: {
    floor: { label: '接近低点', note: '接近本窗口内的最低演示票价。' },
    below: { label: '低于中位', note: '低于本窗口的演示票价中位数。' },
    above: { label: '高于中位', note: '高于本窗口的演示票价中位数。' },
  },
};

function addUtcDays(ms: number, days: number): number {
  return ms + days * 86400000;
}

export function formatFareDate(utcMs: number, locale: Locale = 'en'): string {
  const date = new Date(utcMs);
  if (locale === 'zh') {
    return `${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
  }
  return `${String(date.getUTCDate()).padStart(2, '0')} ${MONTHS[date.getUTCMonth()]}`;
}

export function formatFare(value: number): string {
  return `¥${Math.round(value).toLocaleString('en-US')}`;
}

export function getFlightRoute(routeId: FlightRouteId, locale: Locale = 'en'): FlightRoute {
  const route = FLIGHTY_ROUTES.find((item) => item.id === routeId) ?? FLIGHTY_ROUTES[0];
  if (locale === 'zh') return { ...route, ...ROUTE_ZH[route.id] };
  return route;
}

/**
 * Deterministic 60-day fare preview. No randomness, no network, no pretence of live pricing.
 * The shape dips toward the middle of the window and climbs again toward departure.
 */
export function buildFareSeries(
  routeId: FlightRouteId,
  days: number = 60,
  locale: Locale = 'en',
): FarePoint[] {
  const route = getFlightRoute(routeId);
  const safeDays = Math.max(1, Math.min(60, Math.floor(days)));
  const points: FarePoint[] = [];
  for (let i = 0; i < safeDays; i += 1) {
    const u = safeDays === 1 ? 0.3 : i / (safeDays - 1);
    const wave = 0.07 * Math.sin(i * 0.52 + route.phase) + 0.028 * Math.cos(i * 1.13 + route.phase * 0.5);
    const trend = 0.29 * Math.pow(u - 0.3, 2);
    const raw = route.baseFare * (1 + trend + wave);
    const fare = Math.round(raw / 10) * 10;
    const utcMs = addUtcDays(FLIGHTY_START_UTC, i);
    points.push({
      index: i,
      dateLabel: formatFareDate(utcMs, locale),
      isoDate: new Date(utcMs).toISOString().slice(0, 10),
      fare,
    });
  }
  return points;
}

export function buildFareWindow(
  routeId: FlightRouteId,
  windowDays: FlightWindow,
  locale: Locale = 'en',
): FarePoint[] {
  return buildFareSeries(routeId, 60, locale).slice(0, windowDays);
}

function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid];
}

function percentileOf(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * p;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  const weight = position - lower;
  return Math.round(sorted[lower] * (1 - weight) + sorted[upper] * weight);
}

export function summarizeFares(points: readonly FarePoint[], locale: Locale = 'en'): FareSummary {
  if (points.length === 0) {
    throw new Error(
      locale === 'zh' ? '无法汇总空的票价序列。' : 'Cannot summarize an empty fare series.',
    );
  }
  const fares = points.map((point) => point.fare);
  let best = points[0];
  for (const point of points) {
    if (point.fare < best.fare) best = point;
  }
  const current = points[points.length - 1];
  const low = Math.min(...fares);
  const high = Math.max(...fares);
  const median = medianOf(fares);
  const typicalLow = percentileOf(fares, 0.25);
  const typicalHigh = percentileOf(fares, 0.75);

  let tone: FareSignalTone;
  if (current.fare <= low * 1.045) {
    tone = 'floor';
  } else if (current.fare <= median) {
    tone = 'below';
  } else {
    tone = 'above';
  }
  const signal = { ...SIGNAL_COPY[locale][tone] };
  return { best, current, low, high, median, typicalLow, typicalHigh, signal };
}

export function nearestFareIndex(points: readonly FarePoint[], ratio: number): number {
  if (points.length === 0) return 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  return Math.round(clamped * (points.length - 1));
}
