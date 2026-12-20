import type { Locale } from './locale';
import type { ProjectStatus, ProjectType, VerificationLevel } from '../data/projects';

export const PROJECT_TYPE_LABELS: Record<Locale, Record<ProjectType, string>> = {
  en: { product: 'Product', tool: 'Tool', experiment: 'Lab experiment', archive: 'Archive' },
  zh: { product: '产品', tool: '工具', experiment: '实验室实验', archive: '档案' },
};

export const PROJECT_TYPE_PLURALS: Record<Locale, Record<ProjectType, string>> = {
  en: { product: 'Products', tool: 'Tools', experiment: 'Lab Experiments', archive: 'Archive' },
  zh: { product: '产品', tool: '工具', experiment: '实验室实验', archive: '档案' },
};

export const PROJECT_STATUS_LABELS: Record<Locale, Record<ProjectStatus, string>> = {
  en: { live: 'Live', 'live-snapshot': 'Live snapshot', lab: 'Lab experiment', archive: 'Archive' },
  zh: { live: '已上线', 'live-snapshot': '快照上线', lab: '实验室实验', archive: '归档' },
};

export const VERIFICATION_LABELS: Record<Locale, Record<VerificationLevel, string>> = {
  en: { verified: 'Verified', partial: 'Partial', pending: 'Pending' },
  zh: { verified: '已验证', partial: '部分核实', pending: '待确认' },
};

export function projectTypeLabel(type: ProjectType, locale: Locale = 'en'): string {
  return PROJECT_TYPE_LABELS[locale][type];
}

export function projectStatusLabel(status: ProjectStatus, locale: Locale = 'en'): string {
  return PROJECT_STATUS_LABELS[locale][status];
}

export function verificationLabel(level: VerificationLevel, locale: Locale = 'en'): string {
  return VERIFICATION_LABELS[locale][level];
}

export const PROJECT_TYPE_IDS = ['product', 'tool', 'experiment', 'archive'] as const;
