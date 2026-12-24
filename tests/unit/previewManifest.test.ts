import { describe, expect, it } from 'vitest';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import {
  CAPTURE_LABELS,
  PREVIEW_MANIFEST,
  formatCaptureDate,
  getCaptureLabel,
  getDesktopCaptures,
  getDesktopCover,
  getMobileCover,
  getProjectPreview,
  previewImageUrl,
} from '../../src/data/preview-manifest';
import { PROJECTS } from '../../src/data/projects';

const FORMAL_IDS = ['flightly', 'study-archive', 'xcpc-vp-tracker', 'food-price-radar'] as const;
const EXPECTED_COUNTS: Record<(typeof FORMAL_IDS)[number], number> = {
  flightly: 4,
  'study-archive': 5,
  'xcpc-vp-tracker': 5,
  'food-price-radar': 6,
};

describe('REAL PROJECT PREVIEW manifest', () => {
  it('registers exactly the four shipped projects with real screenshot sets', () => {
    expect(PREVIEW_MANIFEST.schemaVersion).toBe(1);
    expect(Object.keys(PREVIEW_MANIFEST.projects).sort()).toEqual([...FORMAL_IDS].sort());
    for (const id of FORMAL_IDS) {
      const record = getProjectPreview(id);
      expect(record, id).toBeDefined();
      expect(record?.projectId).toBe(id);
      expect(record?.captures).toHaveLength(EXPECTED_COUNTS[id]);
      const roles = record?.captures.map((capture) => capture.role) ?? [];
      expect(roles.filter((role) => role === 'cover-desktop')).toHaveLength(1);
      expect(roles.filter((role) => role === 'cover-mobile')).toHaveLength(1);
      expect(roles.filter((role) => role === 'detail').length).toBeGreaterThanOrEqual(2);
      expect(record?.capturedAt).toMatch(/^2026-12-(20|22|24)T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(record?.sourceVersion).toMatch(/^(main|gh-pages)@[a-f0-9]{7,}$/);
    }
    expect(getProjectPreview('attention-atlas')).toBeUndefined();
    expect(getProjectPreview('data-driven-homepage')).toBeUndefined();
  });

  it('records the required metadata on every capture', () => {
    for (const id of FORMAL_IDS) {
      const record = getProjectPreview(id)!;
      const project = PROJECTS.find((entry) => entry.id === id)!;
      for (const capture of record.captures) {
        expect(capture.projectId).toBe(id);
        expect(capture.id.length).toBeGreaterThan(0);
        expect(capture.imagePath).toMatch(new RegExp(`^previews/[a-z-]+/[a-z-]+\\.webp$`));
        expect(capture.sourceUrl.startsWith(project.demoUrl ?? '')).toBe(true);
        expect(capture.sourceUrl.startsWith('https://wat-sons.github.io/')).toBe(true);
        expect(capture.pageDescription.en.length).toBeGreaterThan(10);
        expect(capture.pageDescription.zh.length).toBeGreaterThan(5);
        expect(capture.alt.en.length).toBeGreaterThan(10);
        expect(capture.alt.zh.length).toBeGreaterThan(5);
        expect(capture.capturedAt).toMatch(/^2026-12-(20|22|24)T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
        expect(capture.sourceVersion).toMatch(/^(main|gh-pages)@[a-f0-9]{7,}$/);
        if (capture.role === 'cover-mobile') {
          expect(capture.viewport).toMatchObject({ width: 390, height: 844, dpr: 1 });
        } else {
          expect(capture.viewport).toMatchObject({ width: 1440, height: 1000, dpr: 1 });
        }
        if (capture.id === 'mobile') expect(capture.role).toBe('cover-mobile');
        else if (capture.role === 'cover-desktop') expect(capture.id).toBe('desktop');
        else expect(capture.role).toBe('detail');
      }
    }
  });

  it('points at real, existing WebP files and records their byte size', () => {
    const seen = new Set<string>();
    for (const id of FORMAL_IDS) {
      for (const capture of getProjectPreview(id)!.captures) {
        expect(seen.has(capture.imagePath)).toBe(false);
        seen.add(capture.imagePath);
        const file = path.resolve(process.cwd(), 'public', capture.imagePath);
        expect(statSync(file).isFile(), file).toBe(true);
        const buffer = readFileSync(file);
        expect(buffer.subarray(0, 4).toString('ascii')).toBe('RIFF');
        expect(buffer.subarray(8, 12).toString('ascii')).toBe('WEBP');
        expect(buffer.length).toBeGreaterThan(12_000);
        expect(buffer.length).toBeLessThan(450_000);
      }
    }
    expect(seen.size).toBe(20);
  });

  it('separates desktop switcher captures from the mobile cover', () => {
    for (const id of FORMAL_IDS) {
      const record = getProjectPreview(id)!;
      const desktop = getDesktopCaptures(record);
      const mobile = getMobileCover(record);
      const cover = getDesktopCover(record);
      expect(cover?.role).toBe('cover-desktop');
      expect(desktop.every((capture) => capture.viewport.width === 1440)).toBe(true);
      expect(desktop.some((capture) => capture.role === 'cover-mobile')).toBe(false);
      expect(desktop).toHaveLength(EXPECTED_COUNTS[id] - 1);
      expect(mobile?.viewport).toMatchObject({ width: 390, height: 844 });
      expect(getCaptureLabel(desktop[0], 'en')).toBe('Overview');
      expect(getCaptureLabel(desktop[0], 'zh')).toBe('总览');
      expect(Object.keys(CAPTURE_LABELS).length).toBeGreaterThanOrEqual(11);
    }
  });

  it('builds capture URLs under the deployment base and formats dates', () => {
    expect(previewImageUrl('previews/flightly/desktop.webp')).toMatch(/previews\/flightly\/desktop\.webp$/);
    expect(previewImageUrl('/previews/flightly/desktop.webp')).not.toContain('//previews');
    expect(formatCaptureDate('2026-12-20T13:35:46.324Z')).toBe('20.12.2026');
    expect(formatCaptureDate('nonsense')).toBe('nonsense');
  });

  it('keeps stale generated/interpretive simulation wording out of formal preview data', () => {
    const manifest = readFileSync(path.resolve(process.cwd(), 'src/data/preview-manifest.json'), 'utf8');
    expect(manifest).not.toMatch(/localhost|127\.0\.0\.1/);
    expect(manifest).not.toMatch(/DEMO DATA|placeholder|simulated/i);
    for (const id of FORMAL_IDS) {
      const project = PROJECTS.find((entry) => entry.id === id)!;
      expect(project.previewKind).toBe('real-capture');
      expect(project.previewMode).toBe('capture');
      expect(project.cover.kind).toBe('real-capture');
      expect(project.inPageStudy).toBe(false);
      expect(project.previewNote.toLowerCase()).toContain('real capture');
      expect(project.previewNote).not.toMatch(/DEMO DATA|placeholder|interpretive simulation/i);
    }
    for (const id of ['attention-atlas', 'ledgerline', 'typefield']) {
      expect(PROJECTS.find((entry) => entry.id === id)?.previewKind).toBe('lab-interactive');
    }
  });
});
