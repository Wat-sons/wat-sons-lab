# WAT—SONS / LAB 实施计划

> 依据：[INTERACTION-SPEC.md](./INTERACTION-SPEC.md)  
> 执行方式：单线实现 + 分阶段自测；开发前文档先行，先写核心纯函数测试，再实现 UI 与 E2E 验收。

## 文件所有权

- 全部应用代码、样式、测试与文档由本次实现统一创建，避免并行写入冲突。
- 外部输入仅来自用户需求与本规范；没有给定真实仓库/联系方式，按规范第 6.8 节处理。

## 阶段与验证点

1. **工程基线**：`package.json`、Vite/TS 配置、字体依赖、Playwright 配置；`npm run typecheck` 通过。
2. **纯逻辑（测试先行）**：`urlState`、`filterProjects`、`palette`、`flighty`、`attention`、`ledger`、`xcpc`；Vitest 先失败后通过。
3. **数据与全局层**：项目登记表、主题（含无闪烁启动脚本）、SiteContext、Cursor、Magnetic、Header/ScrollProgress、全局快捷键。
4. **首页**：Hero → 五条 Selected Works 与专属预览 → Project Index → Field Notes → Colophon。
5. **叠层**：项目详情（焦点陷阱、inert、ESC/遮罩/关闭/焦点还原/URL/来源）与命令面板（combobox、方向键、Enter、分类、空状态、GitHub/主题动作）。
6. **Demo 路由**：五个可操作 Demo 与 404；每个 Demo 的真实状态流转与持久化。
7. **响应式与质量**：移动端、触屏预览、reduced-motion、对比度、最小触控、axe；视觉截图审阅与修正。
8. **验收**：`npm run typecheck`、`npm run test`、`npm run build`、`npm run test:e2e` 全部通过；写 `docs/QA-REPORT.md` 并附截图。

## 风险与处理

- **焦点叠加**：命令面板由 App 层持有，详情位于页面内；面板打开时整页 `inert`，详情快捷键监听在 inert 时不响应；关闭顺序由顶层（面板）到详情。
- **触摸预览**：用 `(hover: none), (pointer: coarse)` 与视口观察自动播放，并用显式按钮提供等价控制；reduced-motion 禁用播放。
- **URL 与滚动冲突**：筛选/详情使用 `replaceState` 型 search 更新，不改滚动；导航到 Demo 再返回保留案卷 URL。
- **无真实仓库**：GitHub 入口必须是真实 200 级目的地，采用真实 GitHub 搜索并明确标为 search；README 与 UI 同步说明。
- **字体/视觉**：用自托管 fontsource 变量字体，避免外链与 FOUT 抖动；截图验收浅/深与移动三套。

