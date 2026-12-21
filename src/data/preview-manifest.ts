import rawManifest from './preview-manifest.json';

/**
 * Canonical screenshot manifest. Kept as JSON so scripts/capture-previews.mjs
 * can update it safely; this module adds types + URL helpers.
 *
 * Do not edit image paths by hand: run `npm run capture:previews` or
 * `npm run capture:previews -- --project=flighty` instead.
 */

export type PreviewCaptureRole = 'cover-desktop' | 'cover-mobile' | 'detail';

export interface CaptureText {
  en: string;
  zh: string;
}

export interface PreviewCapture {
  id: string;
  projectId: string;
  role: PreviewCaptureRole;
  /** Relative to the public root, e.g. previews/flighty/desktop.webp */
  imagePath: string;
  sourceUrl: string;
  pageDescription: CaptureText;
  alt: CaptureText;
  viewport: { width: number; height: number; dpr: number };
  capturedAt: string;
  sourceVersion: string | null;
}

export interface ProjectPreviewRecord {
  projectId: string;
  name: string;
  directory: string;
  capturedAt: string;
  sourceVersion: string | null;
  captures: PreviewCapture[];
}

export interface PreviewManifestData {
  schemaVersion: number;
  generatedAt?: string;
  projects: Record<string, ProjectPreviewRecord>;
}

export const PREVIEW_MANIFEST = rawManifest as unknown as PreviewManifestData;

export function getProjectPreview(projectId: string): ProjectPreviewRecord | undefined {
  return PREVIEW_MANIFEST.projects[projectId];
}

/** Public-root relative path → deploy-base aware URL. */
export function previewImageUrl(imagePath: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  return `${base}${imagePath.replace(/^\/+/, '')}`;
}

export function getDesktopCaptures(record: ProjectPreviewRecord): PreviewCapture[] {
  return record.captures.filter(
    (capture) => capture.role === 'cover-desktop' || capture.role === 'detail',
  );
}

export function getMobileCover(record: ProjectPreviewRecord): PreviewCapture | undefined {
  return record.captures.find((capture) => capture.role === 'cover-mobile');
}

export function getDesktopCover(record: ProjectPreviewRecord): PreviewCapture | undefined {
  return record.captures.find((capture) => capture.role === 'cover-desktop');
}

/** e.g. "20.12.2026" — stable human label used on capture strips. */
export function formatCaptureDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getUTCFullYear()}`;
}

/** Human labels for capture switcher chips and gallery thumbnails. */
export const CAPTURE_LABELS: Record<string, CaptureText> = {
  desktop: { en: 'Overview', zh: '总览' },
  routes: { en: 'Route studio', zh: '航线工作室' },
  analytics: { en: 'Price analysis', zh: '价格分析' },
  mobile: { en: 'Mobile', zh: '移动端' },
  practice: { en: 'Practice', zh: '练习' },
  exam: { en: 'Exam mode', zh: '考试模式' },
  wrongbook: { en: 'Wrong book', zh: '错题本' },
  dashboard: { en: 'Player HUD', zh: '玩家面板' },
  archive: { en: 'Archive', zh: '比赛档案' },
  matrix: { en: 'Problem matrix', zh: '题目矩阵' },
  deals: { en: 'Today’s deals', zh: '今日白菜价' },
  brands: { en: 'Brand zone', zh: '品牌专区' },
  rules: { en: 'Price rules', zh: '价格规则' },
};

export function getCaptureLabel(capture: PreviewCapture, locale: 'en' | 'zh'): string {
  return CAPTURE_LABELS[capture.id]?.[locale] ?? capture.id;
}
