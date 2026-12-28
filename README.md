# 高校经典题库

双击 [university_problem_bank.html](university_problem_bank.html) 即可刷题，不需要启动服务。移动题库时将同级的 `离散数学` 文件夹一起带走，才能从题卡跳回 PDF。外部参考资料需要联网，打开指定页的效果取决于 PDF 阅读器。

## 使用

- 在顶部切换离散数学和理论力学。首次使用默认打开离散数学，已有记录时沿用上次选中的课程。
- 在侧栏组合筛选讲次、题型、来源类型、难度、参考来源与练习状态。手机上先点“课程单元与条件筛选”。选好后点“专注刷题”生成练习卷，调整筛选会退出当前练习卷。
- 内置离散数学选择题为单选，判断题可直接点选。选择记录仅在本次页面中保留，重新抽卷会清除选项。其他题型可以先写笔记再展开解析。掌握状态由自己标记。
- 收藏、掌握状态、笔记与个人课程保存在当前浏览器本地。继续使用原文件路径和浏览器配置有助于保留记录。课程 JSON 导出包含题目和解析，不含个人进度。恢复默认题库会清空自建内容及进度。
- 离散数学目前对应 17 份课件（第 5–18、20–22 讲），每讲 8 题。详见[逐讲索引](离散数学逐讲索引.md)。课件目录没有提供第 1–4、19 讲。

## 项目维护

使用 Node.js 22 或更新版本。首次安装和重新构建可在项目根目录运行以下命令。在 Windows PowerShell 中可用 `npm.cmd` 调用 npm。

```sh
npm ci
npm run check
```

`npm run build` 编译样式、内嵌公式字体和脚本、合并课程数据，生成根目录 HTML 与逐讲索引。直接修改这两个生成文件会在重建时丢失。`npm test` 检查数据、公式、代表题数值与构建产物。另有可选的 `node tests/browser.cjs`，需要本机已安装 Edge 并能加载 Playwright。

| 路径 | 用途 |
| --- | --- |
| `src/index.html`、`src/styles.css` | 页面模板、样式 |
| `src/state.js`、`src/filters.js` | 进度、本地存储与筛选 |
| `src/questions.js`、`src/render.js` | 题型、选项反馈、解析与题卡 |
| `src/format.js`、`src/practice.js`、`src/events.js` | 数学排版、练习卷与交互 |
| `data/mechanics.json` | 原版理论力学完整数据 |
| `data/discrete/course.json` | 离散数学讲次、顺序与课件文件名 |
| `data/discrete/Lxx.json` | 每讲题目，按数组顺序显示 |
| `data/discrete/sources.json` | 参考资料名称、机构和链接 |
| `scripts/`、`tests/` | 构建脚本与测试 |

## 加题

以 [L05.json](data/discrete/L05.json) 为例复制同题型的记录，分配唯一且稳定的题号。题号和课程 ID 共同关联个人记录。用 `page` 指定起始页，`ref` 对应来源表的键，`location` 填题号或参考主题，`origin` 填“习题改编”或“考点拓展”。选择和判断题的 `correct` 为从 0 开始的选项下标。数学公式用单个美元符号包围，JSON 中的反斜线需要转义。

若在页面中手动修改或导入同 ID 课程，浏览器会优先加载这份个人版本。核验工程的新版本时可使用独立浏览器配置，避免清除旧记录。只导入可信来源的课程 JSON，旧题库支持在题目中嵌入 SVG。

页面使用 Tailwind CSS、KaTeX 和 Lucide。版本由 package-lock.json 固定，许可证保留在生成的 HTML 中。
