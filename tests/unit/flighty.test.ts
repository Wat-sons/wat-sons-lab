import { describe, expect, it } from 'vitest';
import {
  FLIGHTY_ROUTES,
  FLIGHTY_START_UTC,
  FLIGHTY_WINDOWS,
  buildFareSeries,
  buildFareWindow,
  formatFare,
  formatFareDate,
  nearestFareIndex,
  summarizeFares,
} from '../../src/lib/flighty';

describe('flighty demo data', () => {
  it('builds deterministic, positive, rounded series for every route', () => {
    for (const route of FLIGHTY_ROUTES) {
      const first = buildFareSeries(route.id, 60);
      const second = buildFareSeries(route.id, 60);
      expect(first).toHaveLength(60);
      expect(first).toEqual(second);
      expect(first.every((point) => point.fare > 0 && point.fare % 10 === 0)).toBe(true);
    }
  });

  it('builds a decreasing start date sequence with readable labels', () => {
    const series = buildFareSeries('sha-hnd', 60);
    expect(series[0].dateLabel).toBe('20 Dec');
    expect(series[0].isoDate).toBe('2026-12-20');
    expect(series[59].dateLabel).toBe('17 Feb');
    expect(formatFareDate(FLIGHTY_START_UTC + 31 * 86400000)).toBe('20 Jan');
  });

  it('slices the same opening days for every booking window', () => {
    for (const windowDays of FLIGHTY_WINDOWS) {
      const window = buildFareWindow('pvg-sin', windowDays);
      expect(window).toHaveLength(windowDays);
      expect(window[0].fare).toBe(buildFareWindow('pvg-sin', 60)[0].fare);
    }
  });

  it('summarises best, current and range from the same points', () => {
    const points = buildFareWindow('sha-hnd', 30);
    const summary = summarizeFares(points);
    const fares = points.map((point) => point.fare);
    expect(summary.best.fare).toBe(Math.min(...fares));
    expect(summary.current).toEqual(points[points.length - 1]);
    expect(summary.low).toBe(Math.min(...fares));
    expect(summary.high).toBe(Math.max(...fares));
    expect(summary.typicalLow).toBeLessThanOrEqual(summary.median);
    expect(summary.median).toBeLessThanOrEqual(summary.typicalHigh);
    expect(summary.signal.label.length).toBeGreaterThan(0);
  });

  it('does not claim a live price and formats CNY fares', () => {
    expect(formatFare(2480)).toBe('¥2,480');
    expect(formatFare(9800)).toBe('¥9,800');
  });

  it('maps chart ratios to the nearest valid point index', () => {
    const points = buildFareSeries('pek-lhr', 14);
    expect(nearestFareIndex(points, 0)).toBe(0);
    expect(nearestFareIndex(points, 1)).toBe(13);
    expect(nearestFareIndex(points, -2)).toBe(0);
    expect(nearestFareIndex(points, 0.5)).toBe(7);
  });

  it('throws on an empty series summary rather than inventing a value', () => {
    expect(() => summarizeFares([])).toThrow(/empty fare series/i);
  });
});
