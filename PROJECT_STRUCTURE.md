# NOVEL_READER 项目结构与可修改说明

## 1. 项目定位

NOVEL_READER 是一个基于 Vue 3 + Vite + Tauri 2 的本地小说阅读器。

- 前端负责界面、阅读流程、设置面板、书架管理。
- Tauri 负责桌面窗口能力、文件系统访问、原生打包。
- 数据主要保存在两处：
  - 小说正文文件：保存到系统应用数据目录下的 books 文件夹。
  - 书籍索引、阅读进度、设置、快捷键、窗口状态：保存在浏览器 localStorage。

当前代码没有使用 Vue Router、Pinia、后端业务命令体系，整体是一个偏轻量的单窗口应用。

## 2. 整体架构

### 2.1 运行链路

1. 启动时由 index.html 挂载 Vue 应用。
2. src/main.js 创建 Vue 实例并挂载 App.vue。
3. App.vue 在书架视图和阅读视图之间切换，并负责窗口状态恢复、全局样式变量同步。
4. 书架页负责导入 txt 小说、生成章节索引、保存书籍元数据。
5. 阅读页按书籍路径重新读取全文，再根据章节索引切片展示内容。
6. Tauri 提供文件读写、对话框、窗口控制和打包能力。

### 2.2 真正的高频修改入口

如果后续要继续开发，通常优先改这些文件：

- src/views/BookShelf.vue：书架布局、导入流程、窗口控制按钮。
- src/views/Reader.vue：阅读体验、快捷键、章节切换、自动隐藏头部。
- src/components/SettingsPanel.vue：所有阅读设置、缓存清理、窗口标题设置。
- src/components/KeyBindingsPanel.vue：快捷键录制与显示逻辑。
- src/utils/chapterDetector.js：章节识别规则。
- src/utils/constants.js：默认主题、字体、快捷键、存储键名。
- src/utils/fileParser.js：导入 txt 文件与落盘逻辑。
- src-tauri/tauri.conf.json：窗口外观、权限、打包配置。

## 3. 根目录说明

### 3.1 仓库与工程级目录

| 路径 | 作用 | 是否建议直接修改 |
| --- | --- | --- |
| .git/ | Git 元数据目录。保存提交历史、分支、对象库。 | 否 |
| .github/ | GitHub 工作流和仓库自动化配置。 | 按需修改 |
| .vscode/ | VS Code 工作区推荐配置。 | 按需修改 |
| node_modules/ | npm 依赖安装目录。自动生成。 | 否 |
| public/ | Vite 原样拷贝到前端构建产物中的静态资源。 | 可修改 |
| screenshots/ | README 展示截图。仅文档资源。 | 可修改 |
| src/ | Vue 前端业务源码。 | 是 |
| src-tauri/ | Tauri/Rust 工程、桌面配置和构建入口。 | 是 |

### 3.2 根目录文件

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| index.html | Web 容器页，定义挂载点、网页标题、favicon。当前仍保留默认 Tauri/Vite 标题与图标。 | 可改，适合改网页标题、favicon、meta 信息 |
| LICENSE | 开源许可证文件。 | 通常不改 |
| package.json | 前端依赖、脚本命令入口。 | 常改，增加依赖或脚本时修改 |
| package-lock.json | npm 锁定文件，记录精确依赖版本。 | 不手改，随 npm install 自动更新 |
| README.md | 面向使用者的项目说明。 | 可改，适合补充安装、功能、截图、已知问题 |
| RELEASE_GUIDE.md | 发布流程说明，主要对应 GitHub Actions 发布。 | 可改 |
| vite.config.js | Vite 开发服务器和 Tauri 开发协同配置。 | 可改，但要理解 Tauri 端口约束 |
| .gitignore | Git 忽略规则。 | 可改 |

## 4. .github 与 .vscode

### 4.1 .github/workflows

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| .github/workflows/release.yml | 当推送 v 开头 tag 时自动构建 Windows/macOS 安装包并创建 GitHub Release。 | 可改，适合改发布平台、Release 文案、构建参数 |

可修改点：

- 增减构建平台。
- 修改 releaseBody 中的发布说明。
- 调整 Tauri Action 参数或 Node/Rust 版本。

### 4.2 .vscode

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| .vscode/extensions.json | 给开发者推荐 Vue、Tauri、Rust 相关扩展。 | 可改，但影响仅限编辑器提示 |

## 5. public 与 screenshots

### 5.1 public

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| public/vite.svg | 默认 Vite 图标。当前可作为网页 favicon 来源。 | 可改，建议替换为项目图标 |
| public/tauri.svg | 默认 Tauri 静态图标资源。 | 可改或删除未使用资源 |

### 5.2 screenshots

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| screenshots/img.png | README 截图资源。 | 可替换 |
| screenshots/img_1.png | README 截图资源。 | 可替换 |
| screenshots/img_2.png | README 截图资源。 | 可替换 |
| screenshots/img_3.png | README 截图资源。 | 可替换 |
| screenshots/img_4.png | README 截图资源。 | 可替换 |

## 6. src 前端源码

### 6.1 目录职责

| 路径 | 作用 |
| --- | --- |
| src/assets/ | 前端资源文件。当前只有 Vue 默认图标。 |
| src/components/ | 可复用界面组件。 |
| src/utils/ | 工具函数、常量、存储封装。 |
| src/views/ | 页面级组件，承载主要业务流程。 |

src/assets 当前文件：

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| src/assets/vue.svg | Vue 默认示例图标资源，当前项目业务中未见直接使用。 | 可删除、替换或保留 |

### 6.2 入口文件

| 文件 | 作用 | 可修改部分 |
| --- | --- | --- |
| src/main.js | 前端启动入口，创建 Vue 应用并挂载 App.vue。 | 一般不需要改；若后续接入全局插件、状态管理、错误上报，可从这里开始 |
| src/App.vue | 应用根组件，控制书架/阅读页切换，恢复窗口位置与大小，设置全局背景和文字样式变量。 | 可改，适合调整视图切换逻辑、全局主题变量、窗口状态恢复策略 |

说明：

- App.vue 目前通过 currentView 和 currentBookId 做手工视图切换，没有使用路由。
- 窗口位置状态保存在 localStorage 中，并通过 Tauri window API 恢复。

### 6.3 views 页面组件

| 文件 | 作用 | 可修改部分 |
| --- | --- | --- |
| src/views/BookShelf.vue | 书架页面。负责展示书籍列表、导入小说、删除小说、打开设置面板、控制窗口按钮、透明度切换。 | 高优先级可改；适合改首页布局、导入按钮、空状态、卡片展示、书籍管理逻辑 |
| src/views/Reader.vue | 阅读器页面。负责读取整本书内容、按章节展示、保存阅读进度、响应快捷键、目录导航、设置面板、头部自动隐藏。 | 高优先级可改；适合改阅读排版、翻页方式、章节切换逻辑、滚动条交互、快捷键行为 |

BookShelf.vue 的关键职责：

- 调用 openFileDialog 导入 txt 小说。
- 用 detectChapters 生成章节索引。
- 将书籍索引保存到 localStorage。
- 删除书籍时同时删除应用数据目录中的小说文件。
- 响应设置变更和窗口标题更新。

Reader.vue 的关键职责：

- 通过书籍 path 重新读取完整正文，而不是依赖 localStorage 缓存正文。
- 根据 chapterIndex 中的 startLine 和 endLine 切片得到当前章节内容。
- 持续保存 chapterIndex + scrollPosition 到 localStorage。
- 根据快捷键执行上一章、下一章、透明度切换、翻页、老板键最小化。

### 6.4 components 可复用组件

| 文件 | 作用 | 可修改部分 |
| --- | --- | --- |
| src/components/BookCard.vue | 书架中的单本书卡片，负责显示标题、字数、导入日期、删除按钮。 | 可改，适合改卡片样式、附加元数据、封面逻辑 |
| src/components/ChapterNav.vue | 左侧章节导航抽屉，展示当前书的章节列表并滚动到当前章节。 | 可改，适合改目录布局、搜索章节、编号显示规则 |
| src/components/KeyBindingsPanel.vue | 快捷键设置弹窗，负责录制按键、保存映射、恢复默认值。 | 可改，适合加组合键、冲突检测、禁用某键逻辑 |
| src/components/SettingsPanel.vue | 阅读设置侧边栏，负责字体、颜色、透明度、窗口标题、缓存清理以及打开快捷键设置。 | 高优先级可改；适合新增主题、布局参数、缓存策略与设置项 |

组件修改建议：

- 如果只是改 UI 风格，优先改组件内 template 和 style。
- 如果涉及持久化字段，组件修改要同步更新 src/utils/constants.js 和 src/utils/storage.js。
- 如果新增跨组件通信，当前项目主要使用 window.dispatchEvent 方案，需要保持事件名一致。

### 6.5 utils 工具模块

| 文件 | 作用 | 可修改部分 |
| --- | --- | --- |
| src/utils/constants.js | 章节识别正则、默认字体、颜色预设、默认阅读设置、默认快捷键、显示名称、localStorage 键名。 | 高优先级可改；适合改默认配置和全局枚举 |
| src/utils/storage.js | localStorage 的统一封装，负责书籍、设置、阅读进度、快捷键、透明度状态、窗口状态的读写。 | 高优先级可改；适合新增持久化字段或调整存储结构 |
| src/utils/chapterDetector.js | 章节识别和章节号提取逻辑。 | 高优先级可改；适合扩展更多章节格式、修复误判 |
| src/utils/fileParser.js | 文件读取、Tauri 对话框、导入 txt、保存到应用数据目录等逻辑。 | 高优先级可改；适合扩展编码支持、多格式导入、导入验证 |

具体说明：

#### src/utils/constants.js

- 改默认主题、默认字体、默认快捷键，从这里入手。
- 改 localStorage key 时要谨慎，已有用户数据会受到影响。
- CHAPTER_PATTERNS 决定 detectChapters 的首轮判定范围。

#### src/utils/storage.js

- 这是前端数据层核心封装。
- 如果要新增“书签”“阅读统计”“最近阅读列表”等功能，优先在这里扩展读写接口。
- 修改存储结构时最好增加兼容逻辑，避免老用户本地数据失效。

#### src/utils/chapterDetector.js

- extractChapterNumber 负责从标题里提取章节号。
- detectChapters 负责按行扫描正文并切出章节边界。
- 当前逻辑对 txt 文本较友好，但对非标准章节格式可能误判或漏判。

适合改动的方向：

- 增加“序章”“楔子”“终章”“番外”等特殊标题支持。
- 增加更复杂的中文数字解析。
- 增加更严格的误判过滤规则。

#### src/utils/fileParser.js

- openFileDialog 是导入入口。
- readFileFromPath 是阅读页读取正文的底层方法。
- 当前 detectAndConvertEncoding 只做了乱码提醒，没有真正做 GBK/GB2312 转码。

如果要增强导入能力，这个文件是第一修改点。

## 7. src-tauri 桌面端工程

### 7.1 目录职责

| 路径 | 作用 | 是否建议修改 |
| --- | --- | --- |
| src-tauri/src/ | Rust 入口代码与 Tauri Builder。 | 按需修改 |
| src-tauri/icons/ | 应用打包图标。 | 可修改 |
| src-tauri/capabilities/ | Tauri 能力定义文件。 | 可修改 |
| src-tauri/target/ | Rust 构建输出目录。自动生成。 | 否 |

### 7.2 src-tauri 根目录文件

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| src-tauri/Cargo.toml | Rust crate 配置、Tauri 插件依赖声明。 | 可改，新增 Rust 依赖或插件时修改 |
| src-tauri/Cargo.lock | Rust 依赖锁文件。 | 不手改，随 Cargo 自动更新 |
| src-tauri/build.rs | Tauri 构建脚本入口。 | 通常不改 |
| src-tauri/tauri.conf.json | Tauri 应用主配置，定义应用名、版本号、窗口属性、前端构建命令、权限和打包信息。 | 高优先级可改 |
| src-tauri/.gitignore | Rust/Tauri 子工程忽略规则。 | 可改 |

### 7.3 src-tauri/src

| 文件 | 作用 | 可修改部分 |
| --- | --- | --- |
| src-tauri/src/main.rs | 原生入口。Windows release 下隐藏额外控制台窗口，然后调用库入口。 | 一般不改 |
| src-tauri/src/lib.rs | Tauri Builder 主入口，注册 fs、dialog、opener 插件，并保留一个 greet 示例命令。 | 可改，适合新增原生命令、注册更多插件 |

说明：

- 当前业务几乎都在前端完成，Rust 侧只有插件初始化，没有实际业务逻辑。
- lib.rs 里的 greet 命令目前看起来未被前端使用，属于默认模板残留。

### 7.4 src-tauri/capabilities

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| src-tauri/capabilities/default.json | 默认 capability 定义，包含 core 与 opener 默认权限。 | 可改，但当前主权限实际上主要在 tauri.conf.json 内声明 |

说明：

- 当前项目在 tauri.conf.json 中直接配置了较完整的 permissions。
- 如果后续按能力拆分权限模型，这里会变得更重要。

### 7.5 src-tauri/icons

这些文件用于跨平台打包图标，通常由同一套源图批量生成。

| 文件 | 作用 | 修改建议 |
| --- | --- | --- |
| src-tauri/icons/32x32.png | 小尺寸 PNG 图标。 | 可替换 |
| src-tauri/icons/128x128.png | 标准 PNG 图标。 | 可替换 |
| src-tauri/icons/128x128@2x.png | 高分屏 PNG 图标。 | 可替换 |
| src-tauri/icons/icon.icns | macOS 图标包。 | 可替换 |
| src-tauri/icons/icon.ico | Windows 图标包。 | 可替换 |
| src-tauri/icons/icon.png | 通用源图。 | 可替换 |
| src-tauri/icons/Square30x30Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square44x44Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square71x71Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square89x89Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square107x107Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square142x142Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square150x150Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square284x284Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/Square310x310Logo.png | Windows 平台方形图标资源。 | 可替换 |
| src-tauri/icons/StoreLogo.png | Windows 商店相关图标资源。 | 可替换 |

## 8. 生成目录与不建议直接修改的内容

### 8.1 node_modules

- 这是 npm 安装出来的第三方依赖目录。
- 不要直接修改其中源码，升级依赖应通过 package.json 和 npm 命令完成。

### 8.2 src-tauri/target

- 这是 Rust/Tauri 的构建输出目录。
- 包含 debug、release、incremental、deps、build 等中间产物。
- 这些文件会被重新生成，不适合作为业务修改入口。

你在目录树里看到的这些内容都属于构建缓存：

- src-tauri/target/debug/build/
- src-tauri/target/debug/deps/
- src-tauri/target/debug/examples/
- src-tauri/target/debug/incremental/
- src-tauri/target/flycheck0/

建议：

- 排查编译问题时可以看日志。
- 功能开发不要在这里改任何文件。

## 9. 修改建议总表

### 9.1 最适合日常功能开发的文件

| 场景 | 优先修改文件 |
| --- | --- |
| 改书架 UI、导入按钮、书籍列表 | src/views/BookShelf.vue, src/components/BookCard.vue |
| 改阅读排版、翻页、章节跳转 | src/views/Reader.vue, src/components/ChapterNav.vue |
| 改设置项、主题、透明度、窗口标题 | src/components/SettingsPanel.vue, src/utils/constants.js |
| 改快捷键 | src/components/KeyBindingsPanel.vue, src/utils/constants.js, src/views/Reader.vue |
| 改章节识别规则 | src/utils/chapterDetector.js |
| 改导入逻辑、文件编码、存储目录 | src/utils/fileParser.js, src-tauri/tauri.conf.json |
| 改数据结构、持久化字段 | src/utils/storage.js |
| 改窗口大小、透明、标题栏、权限 | src-tauri/tauri.conf.json, src/App.vue |
| 增加原生命令或系统能力 | src-tauri/src/lib.rs, src-tauri/Cargo.toml |

### 9.2 修改时要特别注意的文件

| 文件 | 注意点 |
| --- | --- |
| src/utils/storage.js | 直接影响用户本地数据兼容性 |
| src/utils/chapterDetector.js | 识别规则变化会影响所有书籍目录效果 |
| src/utils/fileParser.js | 涉及文件权限、编码、导入路径 |
| src-tauri/tauri.conf.json | 权限改错会导致文件对话框、读写、窗口控制失效 |
| src/App.vue | 会影响全局样式变量和窗口状态恢复 |

### 9.3 一般不要直接修改的文件或目录

| 路径 | 原因 |
| --- | --- |
| node_modules/ | 第三方依赖，重装后会被覆盖 |
| src-tauri/target/ | 构建产物，随编译重新生成 |
| package-lock.json | 锁文件，交给 npm 管理 |
| src-tauri/Cargo.lock | 锁文件，交给 Cargo 管理 |
| .git/ | 仓库内部元数据 |

## 10. 当前项目的几个实际观察

结合当前仓库内容，可以注意下面几点：

1. index.html 仍是默认模板标题和默认 vite.svg favicon，和“摸鱼神器”产品名不一致。
2. README.md 中展示的项目结构比当前实际代码多出 router、TitleBar 等内容，文档和代码并不完全同步。
3. Rust 侧几乎没有业务逻辑，主要逻辑集中在 Vue 前端。
4. 文件编码处理还比较初级，虽然 README 提到支持 GBK/GB2312，但 fileParser.js 里并没有真正转码实现。
5. 权限主要集中写在 tauri.conf.json 中，而不是完全依赖 capabilities/default.json。

## 11. 推荐的后续维护方式

如果你后面还要继续迭代这个项目，建议按下面的分层去改：

- 界面层：src/views 与 src/components
- 规则层：src/utils/constants.js 与 src/utils/chapterDetector.js
- 数据层：src/utils/storage.js
- 文件接入层：src/utils/fileParser.js
- 桌面壳层：src-tauri/tauri.conf.json 与 src-tauri/src/lib.rs

这样能避免把 UI、存储、原生能力耦合在一起，后期扩展会轻松很多。