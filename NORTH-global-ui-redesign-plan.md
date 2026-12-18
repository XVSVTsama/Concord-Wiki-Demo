# NORTH Editorial UI 重构计划（原型执行版）

> **执行说明：** 这是共享工作区中的工程计划；逐任务推进，所有模板、样式、脚本和站点内容改动都要有可检查结果。产品对齐已完成，按 1A / 2C / 3C / 4B / 5A 开始隔离原型；全站迁移与生产部署等待原型审阅。

**目标：** 将 Concord Wiki 的三语站点界面重构为基于 NORTH 暖炭黑/暖米白、古铜金、衬线标题和自托管字体的 Editorial 文档系统，彻底移除 Material 页面 DOM 和现有站点壳层。

**架构建议：** 保留 MkDocs 1.6.1 作为 Markdown/i18n/静态构建引擎，使用 `theme.name: null` 与独立模板目录实现全新页面壳层，并移除 `mkdocs-material` 依赖。由项目拥有导航、目录、搜索界面、移动抽屉、Reader 工具、组件样式和客户端脚本；保留 `static-i18n`，替换 Material 特有短代码与搜索/emoji 集成，用 MkDocs core search + Jieba 预处理维持中文查询能力。

**技术栈：** MkDocs 1.6.1、MkDocs static-i18n、Jinja standalone theme、语义化 HTML、CSS custom properties、原生 JavaScript、Jieba 中文索引预处理、自托管 OFL 字体。

**范围：** 全站中文/英文/俄文；501 个 Markdown 页面 / 167 个逻辑路由；首页、配置详情、MITM、Mesh、手册、表格、代码示例。参考 HTML 的 UI 设计教材正文不迁入 Concord Wiki；只迁移其设计系统、布局规则、组件和交互机制，并把交互数据绑定到真实站点/配置内容。

## 已确认决策

- 全站壳层与组件重构，三语同壳同交互。
- 完全脱离 Material DOM、CSS、模板与 Python 依赖。桌面使用顶部主导航与右侧页面目录；移动端使用菜单抽屉。
- 默认暖炭黑/古铜金主题，提供暖米白主题切换；使用自托管 NORTH 字体组。
- 删除全站现有 `concord-new-*` 特有差异标记类、紫色徽标和“Concord 新增/架构”徽标呈现；保留标题正文语义，不引入同类紫色替代徽章。
- 顶栏依次为简介、手册、配置、MITM、Mesh，每项展开完整树，保留多种查找路径。
- 按 2C，GRID、TRACE、Reader 与全部实验统一放进全站工具抽屉，任何页面均可打开；相关页面也可提供直达入口。
- 按 3C，TRACE 对站点组件说明 token/布局实现，对字段说明行为、版本和来源证据；缺少版本证据时明确说明。
- 按 5A，Reader 字号、密度与动效偏好本地持久化，跨页跨语言共享；系统 reduced-motion 始终优先。
- 按 4B，代码示例、表格和说明正文全部逐页手写语义 HTML；先完成首页、全局配置和 Surge script 的中英俄九页原型，再迁移其余三语内容。保留 MkDocs 构建、原路由、锚点和真实内容语义。
- 保留现有站点功能，包括搜索、语言切换、主题切换、编辑链接、GitHub 统计、版本下载和社群链接。
- 先交付首页、一个配置详情页和一个长表格页原型，再迁移全站。
- 维持当前页面路径、三语配对、锚点链接和 SEO canonical/hreflang。

## 现状与不可丢失内容

- `mkdocs.yml`：现有 YAML 导航、三语后缀模式、搜索、Git revision 日期、Material 功能配置及众多导航标签翻译。导航目前有 154 个叶节点；不可只从 nav 生成路由，因为 13 个页面文件当前不在 nav 中，但仍可能被正文链接。
- `docs/`：501 个 Markdown 文件，167 个中文/英文/俄文路由集合；大量 fenced YAML/JS、代码行号锚点、手工 heading IDs、表格、警告块、18 个含 tab 标记的文件、Mermaid DNS 图、raw HTML 和 1,155 个相对链接。
- `overrides/main.html`：约 1,610 行 Material DOM 耦合 CSS/JS；包括当前主题状态、效果降级、公告、GitHub 仓库统计、版本下载挂钩、加载提示与语言文案。
- `.github/workflows/deploy.yml`：运行 `mkdocs build --strict`、更新项目统计回退值、发布 `site/`；统计刷新脚本当前写入 `overrides/main.html`，模板迁移时要同步变更。
- Material 扩展耦合点：`material/search` 搜索后端、`:material-*:` / `:octicons-*:` 短代码、Twemoji generator、palette/font/features、theme DOM。要彻底移除包，需要逐项替换这些入口。
- `static-i18n` 的 suffix 模式、导航翻译、语言 URL、alternate links 和 sitemap 为通用能力；建议保留并设置 `reconfigure_material: false`、`reconfigure_search: false`，由自定义主题提供语言选择器与三语 UI 标签。

## 建议文件结构

```text
theme/
  main.html                 # 独立页面壳层、SEO、语言与主题上下文
  404.html                  # 独立错误页
  search.html               # 可选的无 JS 搜索回退页
  partials/                 # 顶栏、Mega-nav、目录、面包屑、页脚、公告
  assets/css/               # tokens、shell、content、tables、labs、responsive
  assets/js/                 # navigation、search、reader-tools、labs、progress
  assets/fonts/              # OFL 自托管字体子集及 license
  assets/icons/              # 小型 inline SVG sprite / icon partials
  data/site-stats.json      # Pages build 刷新的 GitHub fallback 数据
plugins/                    # 仅在 core search 无法满足中文质量时放自定义构建插件
NORTH-global-ui-redesign-plan.md
```

重构期间允许先保留 `overrides/main.html` 作为旧实现对照；原型确认后移除它和 Material 特有 DOM 依赖。避免把 CSS/JS 再合并成一个巨型模板。

## 阶段计划

### 阶段 0：对齐边界

- [x] 1A：顶栏五项入口及各自完整导航树。
- [x] 2C：全部实验统一放进全站工具抽屉。
- [x] 3C：TRACE 根据目标切换站点实现或配置证据。
- [x] 4B：代码、表格、说明正文全部手写 HTML，原型先行。
- [x] 5A：Reader 偏好本地持久化、跨语言共享，尊重系统 reduced-motion。

### 阶段 1：独立主题与原型

- [x] 创建 standalone theme 和最小 Jinja 页面模板，不继承 `base.html`；实现三语页面 title/description、canonical、hreflang、OG/Twitter、edit link、语言切换和主题状态。
- [x] 在隔离配置 `mkdocs.north.yml` 验证 `theme.name: null`、custom theme dir 与 static-i18n 组合；关闭 Material-only reconfigure，验证默认 MkDocs search plugin 生成三语 search index。
- [x] 将自有三语 `reader-search.json` 绑定 command palette，并保留 MkDocs core search 输出：`/` 与 `Ctrl/Cmd+K` 打开、方向键/Enter/Escape、结果高亮、无障碍 live region。保持静态页面在 JS 不可用时可阅读。
- [x] 评估核心搜索索引对中文的效果；用 Jieba 构建中文词项或采用自定义分词扩展，确保页面名、配置字段和中文关键词可以查询。
- [x] 自托管 DM Sans、DM Mono、Playfair Display、Noto Serif SC、Noto Sans SC 的必要字重与中文子集；随资产提供 OFL 许可证，避免运行时 Google Fonts 请求。
- [x] 将首页改为 NORTH Editorial 信息架构：Concord 介绍、快速进入配置/手册/MITM/Mesh、关键功能入口、真实仓库统计和版本下载；不复制教材中的 UI 设计章节内容。
- [x] 使用 `docs/config/general.md` 为配置详情原型、`docs/config/mitm/modules/surge/script.md` 为表格原型；首页及两类详情各完成中文/英文/俄文。
- [x] 原型检查：全新 shell、导航树、当前路径面包屑、右侧 TOC、代码、表格、三语标签、深浅主题和移动 drawer。只在本地/预览构建，不部署为默认站点。

### 阶段 2：完成共享 Reader 系统

- [x] 实现 NORTH 令牌：暖炭黑、暖米白、古铜金、状态色、边框/间距、12 列栅格、少量方角、明确排印层级、纸面感但不使用液态玻璃。
- [x] 实现桌面顶部 Mega-nav、active state、面包屑、右侧 TOC；移动端抽屉支持多级导航、焦点管理、Esc 关闭、当前页定位和触控目标。
- [x] 实现深浅主题切换、语言选择、缩放/阅读密度偏好、GRID overlay、TRACE overlay、阅读进度指示。Reader 偏好跨页跨语言持久化，系统 reduced-motion 优先。
- [x] 实现站点级搜索、链接/语言切换、page edit link、前后页、GitHub repo stats、release downloads、社群链接、非官方声明。
- [x] 保留并翻译所有 shell 文案、aria label、错误/空状态、快捷键提示；按当前 HTML lang 输出正确语言元数据。

### 阶段 3：迁移内容组件与代表页面

- [x] 为配置片段、对照、注意事项、来源/行为 Trace、可复制参数清单定义少量可复用 Editorial HTML 组件。保留代码块可复制、行号、heading IDs。
- [ ] 重设 admonitions、Markdown tables、tabs、details、Mermaid 和 raw HTML 渲染；保持现有 1,155 个相对链接和手工 heading anchors。
- [x] 对长表格提供可选筛选/排序/紧凑度；只在数据语义允许时提供选中、复制或批量操作，不把静态文档表格伪装成交互数据库。
- [x] 把 NORTH 各项实验互动映射到真实读者任务后再加进相关页面，不新增 UI 设计教材章节、不造示例配置行为。
- [x] 按用户批准的手工 HTML 边界，对中文/英文/俄文代表页逐页迁移；其余页面继续由 Markdown 组件渲染。

### 阶段 4：全站迁移与清理

- [ ] 迁移 167 个逻辑路由的三语壳层，保留所有 URL、nav 页面、无 nav 页面、heading anchors、relative links、CNAME、robots.txt、sitemap 和校验文件。
- [ ] 删除旧 Material override 的全部 DOM 选择器、Material palette/features 与专用短代码；替换 Markdown 中实际使用的 Material/Octicons icons。
- [ ] 更新 `requirements.txt`：显式声明 MkDocs 核心与插件版本，删除 `mkdocs-material` 依赖。
- [ ] 更新 Deploy workflow 的仓库统计 fallback 目标，从 `overrides/main.html` 移至新的数据文件；保留自动刷新、缓存与失败 fallback 行为。
- [ ] 扫描仓库确保没有遗留 `.md-header*` / `.md-sidebar*` DOM 依赖、Material 搜索资源及 `concord-new-*` 标记类/徽标文案。

### 阶段 5：发布验证

- [ ] 执行 `mkdocs build --strict`；确认 `site/` 生成中文、`/en/`、`/ru/`、404、sitemap、search index 和静态资产。
- [ ] 检查首页、配置页、MITM、Mesh、完整示例、长表格页三语 URL；验证 canonical、hreflang、语言切换、编辑链接、目录锚点、跨页链接和未列 nav 页面。
- [ ] 验证搜索：中文单字/多词配置搜索、英文、俄文、模糊字段、快捷键、键盘选择、无结果状态；与旧 Material 搜索结果做代表性对比。
- [ ] 在桌面和 360px 窄屏检查断点、长俄文标签、代码横滚、表格横滚、抽屉焦点与关闭行为、右侧 TOC 的移动替代方式。
- [ ] 检查键盘和屏幕阅读器：语义导航、可见 focus、dialog focus trap/restore、aria-current/aria-expanded、排序 aria-sort、结果 live region、颜色非唯一状态编码、reduced-motion。
- [ ] 检查离线/JS 错误时主要文档正文与链接可读；不依赖外部 Google Fonts/GitHub API 才能显示主要内容。
- [ ] 构建通过且用户批准后，按正式发布流程提交、推送、等待 GitHub Pages 成功并核验线上三语页面和 sitemap。

## 已确认选项与可检查结果

| 选择 | 决策 | 原型检查 |
|---|---|---|
| 1A | 五项顶栏，每项完整树 | 桌面 Mega-nav、移动抽屉和完整导航 |
| 2C | 所有实验放全站抽屉 | 任意页面打开 Reader、GRID、TRACE 及参考实验对应工具 |
| 3C | 上下文 TRACE | 站点布局/token；配置行为、版本与来源 |
| 4B | 代码、表格、说明正文全部手写 HTML | 三类页面 × 三语九个版本，保留全部字段、锚点和来源 |
| 5A | 偏好本地持久化 | 页面与语言切换后字号、密度、动效保持 |

原型使用独立 worktree、`mkdocs.north.yml`、`theme-north/` 与 `prototype/` 覆盖层，保留生产配置、原始内容和依赖。构建 hook 提供 HTML TOC 与 Jieba 搜索词项；九页手写 HTML 供用户审阅，其余页只作为导航/搜索兼容性背景。重点验证俄文长标签、360px 长表格、中文搜索、键盘抽屉和跨语言偏好。

## 复核边界与发布门槛

- 本阶段在隔离 worktree 实现原型，不改主工作区生产文件。
- 原型交付为独立 worktree/预览构建，不推送或部署为默认站点，直到用户审阅并确认。
- 所有三语 shell/UI 文案同批提供；页面正文语言与现有 URL 保持不变。
- 全站 UI 迁移和生产发布必须在原型确认后执行。

## 原型验收记录

- 已完成首页、全局配置、Surge script 的中英俄九页手写 HTML，保留 80 个原始标题锚点、67 份代码示例和全部原始链接。
- 最终独立 strict build 与内容/路由/链接检查通过：501 个文档源、502 个 HTML 输出、154 个导航叶节点、6,716 条三语搜索记录；代表页 1,705 个本地链接目标全部有效。
- Chromium 的 9 项壳层及 12 项 Reader 交互检查全部通过，未捕获页面脚本异常；覆盖 360px 俄文、键盘焦点、搜索、主题/偏好持久化、GRID、TRACE、复制、表格筛选/排序/半选/导出、重置及减少动态效果。
- 八份自托管 WOFF2 共 1,102,348 字节，附七份 OFL；当前 807 个 CJK 字符和俄文字母覆盖已复核。构建环境未安装 Material。
- 工具、内容与字体的独立复核已完成。生产文件、部署工作流和线上站点保持原状；全站逐页迁移、剩余组件清理及正式发布继续等待原型审阅。

## 动效与平滑处理补充验收

- 对照两份 NORTH 参考 HTML，补齐 650ms/18px 入场与滚动揭示、70ms 错峰、360ms 折叠、420ms 弹窗进入和280ms 退出，并采用原 Editorial 缓动。
- 导航、语言菜单、Reader、搜索、确认框、代码折叠、配置对照、GRID/TRACE、主题颜色、按钮/开关、表格行反馈和首页网络插图共用动效与阅读偏好。
- 修正首次动效初始化顺序；搜索索引处理避开弹窗入场；打开弹窗时暂停背景装饰动效。关闭状态在原生关闭事件和焦点清理后完成；桌面断点恢复到可见导航入口。
- 最终 strict build、内容/路由/1,705个本地链接检查通过；原有9项壳层和12项Reader回归、13项独立动效检查、13项额外中断复核全部通过，无页面脚本异常。两组动效检查有覆盖重叠，分别保留报告。
- 已导出当前构建对应的7.51秒真实浏览器动图及更新ZIP；归档CRC、逐文件匹配、便携预览启动和9条资源/路由请求均通过。
- 更新包：/sdcard/Download/DSH-Go/Concord-NORTH-20261218-142947/Concord-NORTH-prototype.zip
- SHA-256：9e7e3bf18c4a55b9dc246b01f78a130affb457eb66ebf4a5c13cdab17233c806
- 全站迁移与生产发布继续暂停，等待原型审阅。
