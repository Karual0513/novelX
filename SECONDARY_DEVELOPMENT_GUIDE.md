# NOVEL_READER 二次开发入口指南

## 1. 这份文档解决什么问题

这份指南不是重复项目结构说明，而是回答二次开发时最实际的几个问题：

- 新功能应该先看哪里。
- 不同类型的修改应该改哪些文件。
- 哪些地方是高频入口，哪些地方不要随便动。
- 前端逻辑、存储逻辑、Tauri 原生能力之间如何分层。

如果你是接手这个项目继续开发，建议先读这份，再结合 PROJECT_STRUCTURE.md 查看完整目录说明。

## 2. 先建立正确认识

这个项目目前是一个轻量桌面应用，核心特点如下：

1. 前端没有使用 Vue Router，页面切换由 App.vue 手动控制。
2. 没有集中状态管理，组件之间主要靠 localStorage 和 window 自定义事件同步。
3. 书籍正文不存 localStorage，只保存文件路径和章节索引；正文文件本体保存在应用数据目录。
4. Tauri 主要提供文件系统、对话框、窗口控制、打包能力，Rust 业务逻辑很少。

因此，二次开发时最重要的是分清 4 层：

- 页面层：src/views
- 组件层：src/components
- 数据与规则层：src/utils
- 桌面壳层：src-tauri

## 3. 二次开发总入口

### 3.1 先看这几个文件

如果你只想快速进入项目，先按顺序看下面几个文件：

1. src/main.js
2. src/App.vue
3. src/views/BookShelf.vue
4. src/views/Reader.vue
5. src/utils/storage.js
6. src/utils/fileParser.js
7. src/utils/chapterDetector.js
8. src-tauri/tauri.conf.json

这 8 个文件基本能覆盖项目 80% 的业务路径。

### 3.2 每个文件的入口价值

| 文件 | 为什么先看 |
| --- | --- |
| src/main.js | 应用启动入口，理解挂载点和全局初始化起点 |
| src/App.vue | 视图切换、全局样式、窗口状态恢复都在这里 |
| src/views/BookShelf.vue | 导入小说、删除小说、设置面板、窗口按钮都从这里进入 |
| src/views/Reader.vue | 阅读体验、快捷键、进度保存、章节切换都在这里 |
| src/utils/storage.js | 所有持久化入口都在这里统一读写 |
| src/utils/fileParser.js | 导入 txt、读取正文、保存到本地目录都由这里负责 |
| src/utils/chapterDetector.js | 章节识别问题基本都要改这里 |
| src-tauri/tauri.conf.json | 窗口属性、权限、打包配置都会影响前端行为 |

## 4. 常见开发需求从哪里入手

这一节是最核心的部分。你要做什么，就先跳到对应入口。

### 4.1 改首页书架 UI

优先修改：

- src/views/BookShelf.vue
- src/components/BookCard.vue

适合在这里做的事：

- 改页面布局。
- 改书籍卡片样式。
- 增加搜索框、排序按钮、分组展示。
- 增加书籍额外信息，如最近阅读时间、章节进度。

如果新增的字段需要保存：

- 同步修改 src/utils/storage.js
- 必要时修改 src/utils/constants.js

### 4.2 改阅读器排版和阅读体验

优先修改：

- src/views/Reader.vue
- src/components/SettingsPanel.vue
- src/utils/constants.js

适合在这里做的事：

- 改字体、行高、页边距、正文宽度。
- 改上下章按钮样式。
- 增加沉浸模式、夜间模式、分页模式。
- 改顶部栏自动隐藏逻辑。
- 改滚动条显示方式。

改这类功能时要特别注意：

- Reader.vue 里既有章节切换，也有滚动位置保存，两者容易互相影响。
- SettingsPanel.vue 新增设置项后，要同步考虑默认值和持久化兼容。

### 4.3 改章节识别规则

优先修改：

- src/utils/chapterDetector.js
- src/utils/constants.js

适合在这里做的事：

- 支持“序章”“楔子”“终章”“番外”。
- 支持更多中文标题格式。
- 减少误把正文行识别为章节标题的情况。
- 优化章节编号提取。

建议修改顺序：

1. 先改 constants.js 里的 CHAPTER_PATTERNS。
2. 再改 chapterDetector.js 里的 detectChapters 和 extractChapterNumber。
3. 最后在书架导入流程中验证 chapterIndex 是否符合预期。

### 4.4 改导入小说逻辑

优先修改：

- src/utils/fileParser.js
- src/views/BookShelf.vue
- src-tauri/tauri.conf.json

适合在这里做的事：

- 支持更多文件格式。
- 增加编码识别或 GBK/GB2312 真正转码。
- 导入前校验文件大小、扩展名、内容有效性。
- 更改小说保存目录。
- 增加批量导入。

注意点：

- 只改前端逻辑不够，文件读写权限要和 tauri.conf.json 对应。
- 如果改了保存目录，清缓存逻辑也要一起改。

### 4.5 改设置面板

优先修改：

- src/components/SettingsPanel.vue
- src/utils/constants.js
- src/utils/storage.js

典型场景：

- 新增主题预设。
- 新增字号范围或字体选项。
- 增加背景图、段首缩进、正文对齐方式。
- 增加窗口行为设置，例如启动时置顶、启动时透明度。

标准改法：

1. 在 constants.js 增加默认值或可选项。
2. 在 SettingsPanel.vue 增加控件。
3. 在 storage.js 确保旧数据也能合并出默认值。
4. 在使用该设置的页面组件中消费这个字段。

### 4.6 改快捷键逻辑

优先修改：

- src/components/KeyBindingsPanel.vue
- src/views/Reader.vue
- src/utils/constants.js
- src/utils/storage.js

适合在这里做的事：

- 新增快捷键动作。
- 修改默认快捷键。
- 增加快捷键冲突提示。
- 支持组合键，比如 Ctrl+Shift+X。

注意点：

- 目前项目只保存单个 event.key，不支持真正的组合键结构。
- 如果要支持组合键，数据结构和显示逻辑都要一起调整。

### 4.7 改窗口样式和桌面行为

优先修改：

- src-tauri/tauri.conf.json
- src/App.vue
- src/views/BookShelf.vue
- src/views/Reader.vue

适合在这里做的事：

- 改默认窗口大小。
- 改是否透明、是否无边框、是否有阴影。
- 调整最小宽高。
- 改标题栏行为。
- 增加窗口置顶、托盘、快捷最小化等能力。

注意点：

- 只改前端样式不会改变原生窗口行为。
- 只改 tauri.conf.json 不一定能满足交互，还可能需要同步改前端按钮与状态逻辑。

### 4.8 改本地存储结构

优先修改：

- src/utils/storage.js
- src/utils/constants.js
- 对应消费这些字段的页面或组件

适合在这里做的事：

- 增加书签数据。
- 增加最近打开时间。
- 增加阅读统计。
- 增加多套主题配置。

最重要的原则：

- 不要直接假设老用户 localStorage 一定有新字段。
- getSettings、getKeyBindings 这类读取函数应该继续保留“默认值合并”能力。

### 4.9 改 Tauri 原生能力或新增 Rust 功能

优先修改：

- src-tauri/src/lib.rs
- src-tauri/Cargo.toml
- src-tauri/tauri.conf.json

适合在这里做的事：

- 新增原生命令供前端调用。
- 注册新插件。
- 扩展文件系统能力。
- 增加系统级行为，例如托盘、开机启动、全局快捷键。

建议做法：

1. 先确认是否真的需要 Rust 侧实现。
2. 能通过现有 Tauri 插件和前端完成的，优先别引入额外复杂度。
3. 必须增加原生命令时，再修改 lib.rs 和 Cargo.toml。

## 5. 推荐的改动路径

为了避免改着改着把逻辑打散，建议按下面路径推进：

### 5.1 UI 类改动

1. 先改页面组件或子组件。
2. 如果涉及配置项，再改 constants.js。
3. 如果需要保存，再改 storage.js。

### 5.2 功能类改动

1. 先改 utils 中的规则或数据接口。
2. 再改 views 中的使用逻辑。
3. 最后补 SettingsPanel 或交互控件。

### 5.3 桌面能力类改动

1. 先确认 tauri.conf.json 是否已有权限。
2. 不够就补权限或插件。
3. 再改前端调用。

## 6. 当前项目的真实数据流

理解这个数据流，开发时就不容易改乱。

### 6.1 导入一本书时发生了什么

1. BookShelf.vue 调用 openFileDialog。
2. fileParser.js 打开系统文件对话框。
3. 读取 txt 内容。
4. 将正文保存到应用数据目录 books 下。
5. BookShelf.vue 调用 detectChapters 生成 chapterIndex。
6. 只把书籍元数据和章节索引写入 localStorage。

### 6.2 打开阅读器时发生了什么

1. App.vue 切换 currentView 到 reader。
2. Reader.vue 根据 bookId 从 localStorage 取书籍元数据。
3. Reader.vue 再根据 path 从本地文件系统读取完整正文。
4. 用 chapterIndex 的 startLine/endLine 切出当前章节。
5. 滚动时持续保存 scrollPosition。

### 6.3 修改设置时发生了什么

1. SettingsPanel.vue 改动 settings。
2. storage.js 持久化到 localStorage。
3. 通过 window.dispatchEvent 通知其他组件。
4. App.vue 或 Reader.vue 重新读取设置并更新样式。

## 7. 哪些地方不要一上来就改

### 7.1 不建议优先动的地方

| 路径 | 原因 |
| --- | --- |
| src-tauri/target | 构建产物，不是源码 |
| node_modules | 第三方依赖目录 |
| package-lock.json | 自动生成锁文件 |
| src-tauri/Cargo.lock | 自动生成锁文件 |
| .git | Git 内部目录 |

### 7.2 谨慎修改的地方

| 文件 | 风险 |
| --- | --- |
| src/utils/storage.js | 改坏会影响本地数据兼容 |
| src/utils/fileParser.js | 改坏会导致导入失败或文件读写异常 |
| src/utils/chapterDetector.js | 改坏会导致章节目录错乱 |
| src-tauri/tauri.conf.json | 改坏会直接影响权限、窗口和打包 |
| src/App.vue | 改坏会影响全局样式与主视图切换 |

## 8. 建议优先补齐的几个开发缺口

如果你准备长期维护，这几个方向优先级比较高：

### 8.1 真正的编码识别与转码

当前 README 提到支持 GBK/GB2312，但 fileParser.js 里没有真正完成这件事。

入口：

- src/utils/fileParser.js
- 可能需要新增依赖或调整读取策略

### 8.2 文档与代码同步

当前 README 的项目结构说明和实际代码有一些不一致。

入口：

- README.md
- PROJECT_STRUCTURE.md

### 8.3 事件通信收口

当前设置变更、标题变更、快捷键状态同步都依赖 window 事件，简单但容易散。

后续可以考虑：

- 保持现状，但统一事件名常量。
- 或引入更清晰的状态管理方式。

入口：

- src/App.vue
- src/views/Reader.vue
- src/views/BookShelf.vue
- src/components/SettingsPanel.vue
- src/components/KeyBindingsPanel.vue

### 8.4 增加真正的页面组织能力

当前页面切换只靠 App.vue 中的 currentView，如果后面页面变多，会变得难维护。

可以考虑后续引入：

- Vue Router
- 或至少抽离更明确的视图状态管理

## 9. 建议的接手阅读顺序

如果是新同学接手，建议按照下面顺序读代码：

1. 先看 src/App.vue，理解应用如何切换视图。
2. 再看 src/views/BookShelf.vue，理解导入和书架管理。
3. 再看 src/views/Reader.vue，理解阅读体验和进度保存。
4. 再看 src/utils/storage.js，理解本地数据结构。
5. 再看 src/utils/fileParser.js，理解文件导入和正文读取。
6. 最后看 src-tauri/tauri.conf.json，理解窗口和权限边界。

## 10. 实战入口速查表

| 你想做的事 | 先改哪里 | 可能还要改哪里 |
| --- | --- | --- |
| 改书架视觉 | src/views/BookShelf.vue | src/components/BookCard.vue |
| 增加书籍搜索 | src/views/BookShelf.vue | src/utils/storage.js |
| 增加书签功能 | src/views/Reader.vue | src/utils/storage.js, src/components/SettingsPanel.vue |
| 优化章节识别 | src/utils/chapterDetector.js | src/utils/constants.js |
| 支持更多导入格式 | src/utils/fileParser.js | src-tauri/tauri.conf.json, src/views/BookShelf.vue |
| 增加主题系统 | src/components/SettingsPanel.vue | src/utils/constants.js, src/utils/storage.js, src/App.vue |
| 增加快捷键动作 | src/components/KeyBindingsPanel.vue | src/views/Reader.vue, src/utils/constants.js |
| 改窗口透明和尺寸 | src-tauri/tauri.conf.json | src/App.vue, src/views/Reader.vue |
| 增加托盘或系统能力 | src-tauri/src/lib.rs | src-tauri/Cargo.toml, src-tauri/tauri.conf.json |

## 11. 一句话结论

这个项目的二次开发，通常遵循一个非常稳定的入口规律：

- 改界面：先看 src/views 和 src/components
- 改规则：先看 src/utils/constants.js 和 src/utils/chapterDetector.js
- 改数据：先看 src/utils/storage.js
- 改导入和文件：先看 src/utils/fileParser.js
- 改桌面能力：先看 src-tauri/tauri.conf.json 和 src-tauri/src/lib.rs

只要你按这个顺序进入，基本不会迷路。