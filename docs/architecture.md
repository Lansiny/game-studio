# 工程架构

## 技术栈

| 层         | 选型                                                     |
| ---------- | -------------------------------------------------------- |
| 外壳       | Electron 45（单窗口）                                    |
| 渲染层     | Vue 3.5，组件全部使用 Options API 且保持 JS，通过 JSDoc 引用类型 |
| 状态       | Vuex 4，单一 store（TypeScript，strict），业务数据以**对象**存于 `state.data`，getter 返回深拷贝，mutation 置脏标记 |
| 构建       | vue-cli 5（webpack 5）+ TypeScript（ts-loader）、`vue-cli-plugin-electron-builder` |
| 样式       | 原生 CSS（`src/style/`），不再引入 scss |

Node 版本下限由 Electron 45 决定：`>= 22.12.0`（见 `package.json` 的 `engines`）。

素材格式与 RPG Maker MV 一致（48×48 图块，A1–A5/B/C 分类）。游戏运行时（M4）的渲染与移动可参考 RPG Maker MZ 的实现：`js/rmmz_core.js` 的 `Tilemap`（自动图块图案表、图层合成）、`js/rmmz_objects.js` 的 `Game_Map`（通行判定、坐标换算）。本地参考项目在 `E:\Workspace\RMMZ\Project1`，不进仓库。

## 进程与权限模型

- **主进程**：`src/background.ts`。创建 1280×720 窗口（最小尺寸同）、维护原生菜单、注册 `app://` 协议、注册四条 IPC 通道。
- **无 preload 脚本**。`webPreferences` 为 `nodeIntegration: true` + `contextIsolation: false` + `webSecurity: false`，因此渲染进程里直接 `window.require('fs' | 'path' | 'electron')`。
- **IPC 七条**：
  - `menu-action`（主 → 渲染）：菜单项被点击，载荷是 handle 字符串（`openProject` / `closeProject` / `gameTest` / `toScene` …）。
  - `menu-state`（渲染 → 主）：项目打开 / 关闭后通知主进程重建菜单，切换各菜单项的可用状态。
  - `dialog:open`（渲染 → 主，`invoke`）：系统文件 / 目录对话框，返回选中路径数组（取消时为 `[]`）。
  - `dialog:message`（渲染 → 主，`invoke`）：系统消息框（提示 / 未保存确认），返回被点按钮的下标。
  - `runtime:open`（渲染 → 主，`invoke`）：按项目路径、游戏宽高、标题新开一个游戏运行时窗口。
  - `runtime:bootstrap`（渲染 → 主，`invoke`）：运行时窗口取回要读的项目路径。
  - `runtime:close`（渲染 → 主）：运行时窗口里按 Esc 关闭自己。
- 文件读写仍然由渲染进程直接调 `fs`，不经过 IPC。
- 开发态由 `vue-cli-service electron:serve` 起 webpack dev server，主进程用 `WEBPACK_DEV_SERVER_URL` 加载；生产态 `createProtocol('app')` + `app://./index.html`。

## 目录结构

```
src/
  background.ts          主进程入口（webpack target: electron-main）
  menu.ts                原生菜单模板（buildMenuTemplate）
  main.ts                渲染进程入口：按 ?mode=game 挂编辑器（App）或游戏运行时（GameRuntime）
  App.vue                应用外壳：视图切换 + 菜单动作分发 + 游戏测试入口
  settings.ts            常量与数据模板（上限、dataClassTemplate、sceneTemplate）
  types.d.ts             数据模型类型（TS 与 JSDoc 共用）
  shims-vue.d.ts         *.vue 模块声明
  shims-env.d.ts         window.require 声明
  shims-assets.d.ts      样式 / 图片模块声明
  views/
    Database.vue         数据库编辑器（GameDB / StoreDB / SystemDB 三合一，靠 currentDB 区分）
    Scene.vue            场景编辑器（布局、面板、场景数据）
    CommonEvent.vue      公共事件编辑器（占位）
    Tileset.vue          地图元件编辑器（最小版）
    Settings.vue         游戏基本设置（SystemConfig 表单）
    About.vue            关于（占位）
  components/
    Icon.vue             内联 SVG 图标（工具栏 / 按钮用）
    SceneCanvas.vue      场景画布：图层绘制、网格、缩放、hover / click
    SelectionList.vue    列表控件（选择 / 剪贴板 / 键盘导航）
  tileset/
    autotile.js          自动图块：邻居掩码、A2/A3/A4 分组与图案表、四角拼图
  project/
    reader.ts            项目目录读取 + SystemConfig 归一化（编辑器与运行时共用）
  runtime/
    GameRuntime.vue      游戏窗口外壳：启动、主循环、键盘、HUD
    game.ts              运行时状态：场景、玩家、整格移动、通行度碰撞、相机
    renderer.ts          离屏地图缓存、图层绘制、角色切图
  store/index.ts         打开 / 新建 / 保存 / 关闭项目与全部文件读写（TypeScript）
  style/                 reset.css + style.css（CSS 变量）
```

外部目录（不在 `src` 内，运行时读取）：

- `template/`：示例项目，即“打开项目”要选的目录结构样板。
- `public/font/`：NotoSans 系列字体，`public/index.html` 里 `@font-face` 引用。

## 状态流

单例 store，`state.data` 里每个业务数据直接是对象（数组 / 对象），写盘时才序列化：

```js
state.data = { scene, gameDB, storeDB, systemDB, commonEvent, tileset, systemConfig }
```

读写模式是「深拷贝 → 本地编辑 → 回写」：

1. 视图 `mounted` 时 `loadData()`：从 `this.$store.getters.gameDB` 等处取**深拷贝副本**（getter 内部 `JSON.parse(JSON.stringify(...))`），存到组件 `data`。
2. 编辑发生在组件副本上；`dataList` / `scene` 的深层变化由组件里的深度 watcher 捕获，200ms 防抖后 `saveData()` 把副本 `commit` 回 store。
3. 「暂存」按钮 = 立即 `saveData()`；切换视图时组件被卸载，`beforeDestroy` 会把还没回写的改动立即写回，不会丢。
4. 全局保存（Ctrl+S 或菜单「全部保存」）在 `App.vue` 的 `saveAll()` 里依次调用各视图 `saveData()`，最后 `commit('saveProject')` 写盘。

**未保存标记**：`writeXxx` 系列 mutation 会把 `state.dirty` 置真，`saveProject` / `loadProject` / `closeProject` 置假。`App.vue` 的 `windowTitle` 计算属性在脏状态下给标题加 `未保存·` 前缀（`未保存·项目名 - Game Studio`）；关闭项目、新建项目、打开项目前若有未保存改动，会先弹系统确认框（`dialog:message`），取消则中止操作。

## 界面外壳

- 顶部工具栏在 `App.vue`（`.app-toolbar`，高 38px），从左到右：
  - 文件组：新建项目 / 打开项目 / 全部保存（保存按钮在项目未打开时禁用，有未保存改动时图标高亮）；
  - `#editor-tools` 工具槽：编辑器专属工具由各视图用 `<Teleport to="#editor-tools">` 注入，内容开头自带分隔线；切走时组件卸载，工具自动消失。场景编辑器在这里放模式、图层、工具、显示/缩放；
  - 弹性空白、未保存徽标；
  - 最右是 6 个互斥的编辑器图标按钮，直接改 `currentWindow`，项目没打开时整组禁用；效果和菜单「窗口」里的对应项一样。
- 工具槽的约定：工具状态留在各视图自己的 `data` 里，不进 store；新编辑器照同一方式把工具 Teleport 进来。
- 视图可用高度：Database 用 `window.innerHeight - 38`（`App.vue.handleResize` 算出的 `innerH`）；Scene 与 Tileset 用 `position: absolute; inset: 0` 的 grid 自适应。
- 深色主题：`src/style/style.css` 的 `:root` 定义 `--bg-*` / `--text-*` / `--accent` 等 token，控件、面板、列表统一引用；`background.ts` 里的 `nativeTheme.themeSource = 'dark'` 让原生菜单、系统对话框、滚动条一起变深。
- 编辑器页的布局是 CSS grid 三栏卡片（`.db-layout` / `.scene-layout`），面板叫 `.panel`，不再用绝对定位拼坐标。

## 视图切换

没有 vue-router。`App.vue` 的 `currentWindow` 字符串决定渲染哪个视图，`v-if` 硬切：

```
toAbout（初始） | toScene | toGameDB | toStoreDB | toSystemDB | toCommonEvent | toTileset
```

菜单由主进程维护：`src/menu.ts` 的 `buildMenuTemplate({ isOpened, ... })` 拼模板，`background.ts` 的 `applyMenu(isOpened)` 负责重建。打开项目后渲染进程发 `menu-state: true`，解锁「全部保存 / 关闭项目 / 窗口」等菜单项；关闭项目时发 `false`，退回初始状态。

## 启动流程

1. `src/background.ts` 创建窗口 —— 开发态加载 dev server，生产态加载 `app://`。
2. 渲染进程 `src/main.ts` 挂载 `App.vue`；`App.vue` 的 `windowTitle` 计算属性输出 `settings.defaultTitle`，`currentWindow = 'toAbout'`。
3. 用户「打开项目」→ `store.dispatch('openProject')`：经 IPC 弹系统对话框 → 递归扫描项目目录成文件清单 → 按固定文件名取 `Data/*.json`、按 `Map_NNNN.json` 拼场景数组 → `commit('loadProject')` → `isOpened = true`，标题变为 `systemConfig.gameTitle - Game Studio`。
4. 用户「新建项目」→ 选一个空目录 → `store.dispatch('createProject', dir)`：把 `template/` 递归复制过去、把 `SystemConfig.gameTitle` 改成目录名，再按第 3 步的流程载入。
5. 用户「游戏测试」（F5 / 工具栏播放键 / 菜单）→ `App.vue` 先 `saveAll()` 落盘，再 `runtime:open` 让主进程开一个 `?mode=game` 的新窗口；运行时窗口自己 `readProject` 读盘，Esc 关闭。

## 工程约定

- **写盘是原子的**：`store/index.ts` 的 `writeFileAtomic` 先写 `<目标>.tmp` 再 `rename`，中途失败不会留下半个 JSON。
- **数据类型**：根目录 `tsconfig.json` 开了 `strict`，配 `@/*` 路径与 `allowJs`。数据层（`settings.ts` / `store/index.ts` / `main.ts`）是 TypeScript；界面组件保持 JS，用 JSDoc `import('@/types').DataClass` 取类型。`yarn typecheck` 实际执行 `tsc --noEmit`。
- **构建目标只面向 Electron**：`.browserslistrc` 只写 `Chrome >= 150`（Electron 45 的 Chromium 是 156）；`package.json` 用 `resolutions` 钉住新版 `caniuse-lite`，避免旧数据把目标解析成空集。
- **打包只出 x64**：Electron 44 起不再发布 32 位 Windows 二进制，`vue.config.js` 的 `arch` 只留 `x64`。

## 快捷键

| 位置     | 键                       | 行为                                     |
| -------- | ------------------------ | ---------------------------------------- |
| 菜单     | Ctrl+O                   | 打开项目（accel 由菜单项提供）           |
| 菜单     | Ctrl+S                   | 全部保存（打开项目后可用）               |
| 菜单     | F5                       | 重新加载页面                             |
| 菜单     | F12                      | 开关 DevTools                            |
| 列表控件 | Ctrl+X / Ctrl+C / Ctrl+V | 剪切 / 复制 / 粘贴                       |
| 列表控件 | Ctrl+D                   | 清空选中项                               |
| 列表控件 | Insert / Delete          | 在选中项后插入 / 删除选中项              |
| 列表控件 | ↑ / ↓                    | 上下移动选中项                           |
| 场景编辑 | B / E / G / I            | 切换画笔 / 橡皮 / 油漆桶 / 吸管          |
| 场景编辑 | 1 – 5                    | 切换当前图层（不超过场景层数）           |
| 场景编辑 | Ctrl+Z                   | 撤销当前场景的上一笔                     |
| 场景编辑 | Ctrl+Y / Ctrl+Shift+Z    | 重做                                     |

菜单快捷键由 Electron 的 `accelerator` 提供；列表快捷键绑在 `SelectionList` 的 `li` 上；场景编辑器的工具与图层键由 `Scene.vue` 在挂载期间监听 `window` 的 keydown，输入框聚焦时不拦截。
