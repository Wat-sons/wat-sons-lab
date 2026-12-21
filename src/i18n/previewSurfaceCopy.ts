import { useLocale } from './locale';

const pad = (value: number) => String(value).padStart(2, '0');

const en = {
  realCapture: 'REAL CAPTURE',
  labInteractive: 'LAB INTERACTIVE DEMO',
  projectLabel: (number: string) => `WAT—SONS / PROJECT ${number}`,
  viewProject: 'VIEW PROJECT',
  captureOf: (index: number, total: number) => `CAPTURE ${pad(index)} / ${pad(total)}`,
  capturedOn: (date: string) => `CAPTURED ${date}`,
  mobileCapture: 'MOBILE CAPTURE',
  switchCapture: 'Switch real screenshot',
  openCase: 'Open case file',
  openLive: 'Open live project',
  openSource: 'Source',
  unavailableTitle: 'Preview unavailable',
  unavailableBody:
    'No verified capture is filed for this project yet. The real project and its source are still linked below — no stand-in image is shown.',
  unavailableAlt: 'Preview capture not available',
  gallery: {
    kicker: 'REAL PROJECT CAPTURE',
    title: 'Actual screens from the live project',
    hint: 'Captured with Playwright from the live site. Click a screenshot to enlarge; use the thumbnails to switch screens.',
    enlarge: 'Click to enlarge',
    openLive: 'Open live page',
    sourcePage: 'Source page',
    previous: 'Previous screenshot',
    next: 'Next screenshot',
    close: 'Close screenshot viewer',
    viewer: (name: string) => `${name} — real project screenshots`,
    thumbnails: 'Screenshot thumbnails',
    swipeHint: 'Arrow keys or swipe to switch · Esc to close',
    captured: 'Captured',
    version: 'Source version',
    viewport: 'Viewport',
    unknownVersion: 'not recorded',
    unavailable: 'Preview capture unavailable for this project.',
    screenshotAlt: (description: string) => description,
    showCapture: (label: string, position: string) => `Show ${label} — ${position}`,
  },
};

const zh: typeof en = {
  realCapture: '真实截图',
  labInteractive: '实验交互演示',
  projectLabel: (number) => `WAT—SONS / 项目 ${number}`,
  viewProject: '查看项目',
  captureOf: (index, total) => `截图 ${pad(index)} / ${pad(total)}`,
  capturedOn: (date) => `截取于 ${date}`,
  mobileCapture: '移动端截图',
  switchCapture: '切换真实截图',
  openCase: '打开案卷',
  openLive: '打开真实项目',
  openSource: '源码',
  unavailableTitle: '截图暂不可用',
  unavailableBody:
    '这个项目还没有登记已核实的真实截图。下方仍提供真实项目与源码入口——不会用替代图冒充。',
  unavailableAlt: '暂无项目截图',
  gallery: {
    kicker: '真实项目截图',
    title: '来自线上项目的真实画面',
    hint: '由 Playwright 从线上站点截取。点击截图可放大；用缩略图切换页面。',
    enlarge: '点击放大',
    openLive: '打开线上页面',
    sourcePage: '来源页面',
    previous: '上一张截图',
    next: '下一张截图',
    close: '关闭截图查看器',
    viewer: (name) => `${name} —— 真实项目截图`,
    thumbnails: '截图缩略图',
    swipeHint: '方向键或滑动切换 · Esc 关闭',
    captured: '截取时间',
    version: '源码版本',
    viewport: '视口',
    unknownVersion: '未记录',
    unavailable: '这个项目暂无可用的真实截图。',
    screenshotAlt: (description) => description,
    showCapture: (label, position) => `查看 ${label} —— ${position}`,
  },
};

export const PREVIEW_SURFACE_COPY = { en, zh };

export function usePreviewSurfaceCopy() {
  const { locale } = useLocale();
  return PREVIEW_SURFACE_COPY[locale];
}
