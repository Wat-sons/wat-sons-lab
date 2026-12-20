import { CATEGORIES, getCategoryById, type CategoryId } from '../data/categories';
import type { Project } from '../data/projects';
import type { PageSection } from '../data/sections';
import type { Locale } from '../i18n/locale';
import { projectTypeLabel } from '../i18n/projectLabels';
import { normalizeSearchText, queryTokens } from './filterProjects';
import type { FilterState } from './urlState';

export type PaletteGroupId = 'projects' | 'jump' | 'github' | 'actions';

export interface PaletteGroupMeta {
  id: PaletteGroupId;
  label: string;
  number: string;
}

export const PALETTE_GROUPS: readonly PaletteGroupMeta[] = [
  { id: 'projects', label: 'Register', number: 'A' },
  { id: 'jump', label: 'Jump to', number: 'B' },
  { id: 'github', label: 'Source', number: 'C' },
  { id: 'actions', label: 'Actions', number: 'D' },
] as const;

const PALETTE_GROUPS_ZH: readonly PaletteGroupMeta[] = [
  { id: 'projects', label: '登记表', number: 'A' },
  { id: 'jump', label: '跳转', number: 'B' },
  { id: 'github', label: '源码', number: 'C' },
  { id: 'actions', label: '操作', number: 'D' },
] as const;

export function getPaletteGroups(locale: Locale = 'en'): readonly PaletteGroupMeta[] {
  return locale === 'zh' ? PALETTE_GROUPS_ZH : PALETTE_GROUPS;
}

export type PaletteAction =
  | { kind: 'open-project'; slug: Project['id'] }
  | { kind: 'jump-section'; sectionId: PageSection['id'] }
  | { kind: 'open-source'; url: string; slug: Project['id'] }
  | { kind: 'toggle-theme' }
  | { kind: 'toggle-locale' };

export interface PaletteItem {
  id: string;
  group: PaletteGroupId;
  title: string;
  subtitle: string;
  trailing: string;
  action: PaletteAction;
}

export interface PaletteModel {
  items: PaletteItem[];
  groups: Array<{ meta: PaletteGroupMeta; items: PaletteItem[] }>;
  isEmpty: boolean;
  query: string;
  category: CategoryId;
  locale: Locale;
}

function matches(haystackParts: string[], query: string): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return true;
  const haystack = normalizeSearchText(haystackParts.join(' '));
  return tokens.every((token) => haystack.includes(token));
}

const TERMS = {
  en: {
    project: ['project', 'case file', 'open', 'file', 'work', 'product', 'tool', 'experiment', 'archive'],
    jump: ['jump', 'section', 'go to'],
    github: ['github', 'source', 'repository', 'repo', 'code'],
    theme: ['theme', 'appearance', 'light', 'dark', 'mode', 'colour', 'color', 'switch', 'toggle'],
    language: ['language', 'locale', 'english', 'chinese', 'interface language'],
  },
  zh: {
    project: ['项目', '案卷', '打开', '文件', '登记表', '作品', '产品', '工具', '实验', '档案'],
    jump: ['跳转', '分区', '前往', '去往'],
    github: ['github', '源码', '源代码', '仓库', '仓库地址', '代码', 'source', 'repository', 'repo'],
    theme: ['主题', '外观', '浅色', '深色', '颜色', '模式', '切换', 'theme', 'light', 'dark'],
    language: ['语言', '中文', '英文', '界面语言', 'language', 'locale', 'english', 'chinese'],
  },
} as const;

function typeLabel(project: Project, locale: Locale): string {
  return projectTypeLabel(project.type, locale);
}

export function buildPalette(input: {
  projects: readonly Project[];
  sections: readonly PageSection[];
  filters: FilterState;
  theme: 'light' | 'dark';
  locale?: Locale;
}): PaletteModel {
  const { projects, sections, filters, theme } = input;
  const locale: Locale = input.locale ?? 'en';
  const zh = locale === 'zh';
  const terms = TERMS[locale];
  const query = filters.query.trim();
  const category = filters.category;
  const items: PaletteItem[] = [];

  const projectPool = projects.filter((project) => category === 'all' || project.category === category);

  for (const project of projectPool) {
    const categoryName = getCategoryById(project.category, locale).label;
    if (
      matches(
        [
          project.name,
          project.nameZh,
          project.id.replace(/-/g, ' '),
          project.number,
          typeLabel(project, locale),
          project.type,
          project.type === 'product' || project.type === 'tool' ? 'shipped project live' : '',
          project.type === 'experiment' ? 'lab experiment study prototype' : '',
          project.type === 'archive' ? 'archive legacy old home' : '',
          '项目 已上线 作品 真实 实验 归档',
          categoryName,
          project.summary,
          project.description,
          project.useCase,
          project.stack.join(' '),
          project.fields.join(' '),
          project.paletteKeywords.join(' '),
          ...terms.project,
        ],
        query,
      )
    ) {
      items.push({
        id: `project-${project.id}`,
        group: 'projects',
        title: project.name,
        subtitle: `${typeLabel(project, locale)} · ${categoryName} · ${project.description}`,
        trailing: zh ? '打开案卷' : 'Open case file',
        action: { kind: 'open-project', slug: project.id },
      });
    }
  }

  if (category === 'all') {
    for (const section of sections) {
      if (
        matches(
          [section.label, section.navLabel, section.hint, section.number, ...terms.jump, ...section.keywords],
          query,
        )
      ) {
        items.push({
          id: `section-${section.id}`,
          group: 'jump',
          title: section.label,
          subtitle: `${section.number} · ${section.hint}`,
          trailing: zh ? '跳转到此分区' : 'Jump to section',
          action: { kind: 'jump-section', sectionId: section.id },
        });
      }
    }
  }

  for (const project of projectPool) {
    const categoryName = getCategoryById(project.category, locale).label;
    const isSourceInRegister = project.githubSignals === 'none';
    const isParent = project.githubSignals === 'parent';
    if (
      matches(
        [
          ...terms.github,
          ...TERMS.zh.github,
          ...TERMS.en.github,
          project.name,
          project.nameZh,
          categoryName,
          typeLabel(project, locale),
          project.stack.join(' '),
          project.fields.join(' '),
          project.paletteKeywords.join(' '),
          isSourceInRegister ? 'lab experiment source study' : 'repository repo project source',
          isParent ? 'parent repo subdirectory quiz' : '',
        ],
        query,
      )
    ) {
      const sourceTitle = isSourceInRegister
        ? zh
          ? `本站源码 — ${project.name}`
          : `Source in this register — ${project.name}`
        : isParent
          ? zh
            ? `父仓库源码 — ${project.name}`
            : `Source in parent repository — ${project.name}`
          : zh
            ? `GitHub 仓库 — ${project.name}`
            : `GitHub repository — ${project.name}`;
      const sourceSubtitle = isSourceInRegister
        ? zh
          ? '本站仓库里的演示组件'
          : 'Demo component inside the wat-sons-lab repo'
        : isParent
          ? `${project.github?.repo ?? 'Wat-sons/Wat-sons.github.io'} · ${project.sourcePath}`
          : project.github?.repo ?? 'Public GitHub repository';
      items.push({
        id: `source-${project.id}`,
        group: 'github',
        title: sourceTitle,
        subtitle: sourceSubtitle,
        trailing: zh ? '打开 GitHub ↗' : 'Open GitHub ↗',
        action: { kind: 'open-source', url: project.githubUrl, slug: project.id },
      });
    }
  }

  const themeTarget = theme === 'dark' ? 'light' : 'dark';
  if (category === 'all' && matches([...terms.theme, ...TERMS.en.theme, ...TERMS.zh.theme], query)) {
    items.push({
      id: 'action-theme',
      group: 'actions',
      title: zh ? `切换到${themeTarget === 'light' ? '浅色' : '深色'}主题` : `Switch to ${themeTarget} theme`,
      subtitle: zh ? '改变登记表的纸色、墨色与信号色' : 'Changes the register’s paper, ink and signal colour',
      trailing: zh ? '应用' : 'Apply',
      action: { kind: 'toggle-theme' },
    });
  }

  if (category === 'all' && matches([...terms.language, ...TERMS.en.language, ...TERMS.zh.language], query)) {
    items.push({
      id: 'action-locale',
      group: 'actions',
      title: zh ? 'Switch to English' : '切换到中文',
      subtitle: zh ? '把界面语言切换为 English' : 'Switch the interface language to 简体中文',
      trailing: zh ? '切换' : 'Switch',
      action: { kind: 'toggle-locale' },
    });
  }

  const groups = getPaletteGroups(locale)
    .map((meta) => ({
      meta,
      items: items.filter((item) => item.group === meta.id),
    }))
    .filter((group) => group.items.length > 0);

  return {
    items,
    groups,
    isEmpty: items.length === 0,
    query,
    category,
    locale,
  };
}

export function paletteSummary(model: PaletteModel): string {
  if (model.locale === 'zh') {
    if (model.isEmpty) return '没有找到命令';
    const label = getCategoryById(model.category, 'zh').label;
    const suffix = model.category === 'all' ? '' : ` · ${label}`;
    return `${model.items.length} 条命令${suffix}`;
  }
  if (model.isEmpty) return 'No commands found';
  const label = getCategoryById(model.category, 'en').label ?? 'ALL';
  const suffix = model.category === 'all' ? '' : ` in ${label}`;
  return `${model.items.length} ${model.items.length === 1 ? 'command' : 'commands'}${suffix}`;
}

export const PALETTE_CATEGORIES = CATEGORIES;
