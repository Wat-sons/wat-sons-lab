import { useLocale } from './locale';

export interface StudySampleQuestion {
  kind: 'single' | 'multi' | 'judge';
  prompt: string;
  options: string[];
  /** Index for single/judge, sorted indices for multi. */
  answer: number[];
  explanation: string;
}

export const STUDY_PREVIEW_COPY = {
  en: {
    kicker: 'Study Archive / sample desk',
    data: 'SAMPLE QUESTIONS · NOT FROM THE LIVE BANKS',
    banksLabel: 'Real banks, sample questions',
    bankNote: 'Counts are real; the three questions below are written for this preview.',
    banks: [
      { id: 'blockchain', code: 'BANK A / BLOCKCHAIN', title: 'Blockchain final revision', meta: '100 questions · 7 modules · single choice' },
      { id: 'xisi', code: 'BANK B / XISI THOUGHT', title: 'Xisi thought self-test', meta: '346 questions · 18 chapters · 198 single / 140 multi / 8 judge' },
    ],
    typesLabel: 'Question type',
    types: { single: 'Single', multi: 'Multiple', judge: 'True / False' },
    sampleLabel: (index: number) => `Sample 0${index} / 03`,
    sampleFlag: 'ORIGINAL SAMPLE — NOT FROM THE LIVE BANKS',
    selectHint: 'Choose an answer to see how the practical loop feels.',
    multiHint: 'Select every correct option, then confirm.',
    confirm: 'Check answer',
    feedbackCorrect: 'Correct',
    feedbackWrong: 'Not quite',
    answerLine: (letters: string) => `Correct answer: ${letters}`,
    explanationLabel: 'Why',
    progressLabel: 'Sample progress',
    progressNote: 'DEMO PROGRESS · ONLY IN THIS PREVIEW',
    stats: { answered: 'Answered', correct: 'Correct', wrongBook: 'Wrong book' },
    reset: 'Reset sample',
    entry: 'Open the real Study Archive',
    source: 'Source in parent repo',
    foot: '2 banks · 446 questions · local-first · PWA',
    wrongBookNote: 'A wrong answer joins the demo wrong book. The real app keeps its own notebook in your browser.',
    typePrompt: { single: 'One correct option', multi: 'More than one correct option', judge: 'True or false' },
    questions: {
      single: {
        kind: 'single',
        prompt: 'Which revision habit makes a wrong answer most useful later?',
        options: [
          'Hide it so the score looks better',
          'Write down why it was wrong, then retry it later',
          'Read the answer once and move on',
          'Only revisit it the night before the test',
        ],
        answer: [1],
        explanation:
          'A wrong answer becomes useful when the reason is captured and the question comes back in a later pass. That is the loop behind the real app’s wrong-answer notebook and retry pass.',
      },
      multi: {
        kind: 'multi',
        prompt: 'Which two habits help a review session stay active? (Select both.)',
        options: [
          'Checking an answer immediately after committing to it',
          'Reading every explanation before trying any question',
          'Returning to missed questions in a second pass',
          'Keeping the session short enough to stay attentive',
        ],
        answer: [0, 2],
        explanation:
          'Commit, check, and revisit misses. Reading explanations before attempting anything and long passive sessions are not the active loop this preview demonstrates.',
      },
      judge: {
        kind: 'judge',
        prompt: 'True or false: keeping practice progress only in the browser means it does not sync to another device.',
        options: ['True', 'False'],
        answer: [0],
        explanation:
          'True. The real Study Archive stores answers and imports in localStorage on the current browser; there is no account or server sync. Exportable progress is not part of the current app.',
      },
    } as Record<'single' | 'multi' | 'judge', StudySampleQuestion>,
  },
  zh: {
    kicker: 'Study Archive / 示例学习台',
    data: '原创示例题 · 非真实题库',
    banksLabel: '真实题库，示例题目',
    bankNote: '数量是真实的；下面三道题是为本展板另写的。',
    banks: [
      { id: 'blockchain', code: '题库 A / 区块链', title: '区块链期末刷题', meta: '100 题 · 7 个模块 · 单选' },
      { id: 'xisi', code: '题库 B / 习思想', title: '习思想自测题库', meta: '346 题 · 18 章 · 198 单选 / 140 多选 / 8 判断' },
    ],
    typesLabel: '题型',
    types: { single: '单选', multi: '多选', judge: '判断' },
    sampleLabel: (index: number) => `示例 0${index} / 03`,
    sampleFlag: '原创示例题 —— 不是真实题库内容',
    selectHint: '选一个答案，感受一下真实的复习小循环。',
    multiHint: '选出全部正确项，然后确认答案。',
    confirm: '确认答案',
    feedbackCorrect: '回答正确',
    feedbackWrong: '回答错误',
    answerLine: (letters: string) => `正确答案：${letters}`,
    explanationLabel: '解析',
    progressLabel: '示例进度',
    progressNote: '演示进度 · 仅存在于本预览',
    stats: { answered: '已答', correct: '正确', wrongBook: '错题本' },
    reset: '重置示例',
    entry: '打开真实刷题小站',
    source: '父仓库源码',
    foot: '2 个题库 · 446 题 · 本地优先 · PWA',
    wrongBookNote: '答错会进入演示错题本；真实应用把错题本保存在各自浏览器里。',
    typePrompt: { single: '只有一个正确选项', multi: '不止一个正确选项', judge: '判断对错' },
    questions: {
      single: {
        kind: 'single',
        prompt: '以下哪种复习习惯，最容易让一道错题在未来真正有用？',
        options: [
          '把错题藏起来，让分数好看一点',
          '写下当初为什么错，并在一段时间后重做',
          '看一遍答案就翻页',
          '只在考前一晚再看一次',
        ],
        answer: [1],
        explanation:
          '写下错误原因，并在之后的复习里再做一次，错题才会变成经验。这正是真实应用里错题本与重做错题的设计逻辑。',
      },
      multi: {
        kind: 'multi',
        prompt: '以下哪两个习惯，能让一次刷题保持主动？（选择两项）',
        options: [
          '作出选择后立刻核对答案',
          '先把所有解析读完，再开始做题',
          '把错过的题放进下一轮再练',
          '把一次练习控制得足够短，保持专注',
        ],
        answer: [0, 2],
        explanation:
          '先作答、再核对，并回到错题。先读完所有解析、长时间被动阅读，都不是这个展板想演示的主动循环。',
      },
      judge: {
        kind: 'judge',
        prompt: '判断：如果练习进度只存在浏览器里，它不会自动同步到另一台设备。',
        options: ['对', '错'],
        answer: [0],
        explanation:
          '对。真实 Study Archive 把作答与导入记录存在当前浏览器的 localStorage 里，没有账号或服务器同步；当前应用也没有进度导出功能。',
      },
    } as Record<'single' | 'multi' | 'judge', StudySampleQuestion>,
  },
} as const;

export function useStudyPreviewCopy() {
  const { locale } = useLocale();
  return STUDY_PREVIEW_COPY[locale];
}

export type StudyPreviewCopy = (typeof STUDY_PREVIEW_COPY)['en'];
