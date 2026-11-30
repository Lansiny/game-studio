# 工程架构

## 技术栈

| 层         | 选型                                                     |
| ---------- | -------------------------------------------------------- |
| 外壳       | Electron 45（单窗口）                                    |
| 渲染层     | Vue 3.5，全部使用 Options API（`data` / `computed` / `mounted` / `methods`） |
| 状态       | Vuex 4，单一 store，业务数据以 **JSON 字符串**存于 `state.data` |
| 构建       | vue-cli 5（webpack 5）、`vue-cli-plugin-electron-builder` |
| 样式       | 原生 CSS + 少量 `<style lang="scss">`；配色走 `src/style/style.css` 的 CSS 变量 |

Node 版本下限由 Electron 45 决定：`>= 22.12.0`（见 `package.json` 的 `engines`）。

## 进程与权限模型

- **主进程**：`src/background.js`。创建 1280×720 窗口（最小尺寸同）、关闭硬件加速、去掉应用菜单、注册 `app://` 协议、注册 `open-devtools` 通道。
- **无 preload 脚本**。`webPreferences` 为 `nodeIntegration: true` + `contextIsolation: false` + `webSecurity: false`，因此渲染进程里直接 `window.require('fs' | 'path' | 'electron' | '@electron/remote')`。
- **IPC 只有一条**：渲染进程 `ipcRenderer.send('open-devtools')` ← 主进程 `ipcMain.on('open-devtools')` 切换 DevTools 开关。其余能力（文件读写、目录选择）都走渲染进程直连 Node。
- 开发态由 `vue-cli-service electron:serve` 起 webpack dev server，主进程用 `WEBPACK_DEV_SERVER_URL` 加载；生产态 `createProtocol('app')` + `app://./index.html`。

## 目录结构

```
src/
  background.js          主进程入口（webpack target: electron-main）
  main.js                渲染进程入口：createApp -> use(store) -> mount
  App.vue                应用外壳：菜单 + 视图切换 + 全局快捷键
  settings.js            常量与数据模板（上限、dataClassTemplate、sceneTemplate）
  layout/Menu.vue        自绘菜单栏（无原生菜单）
  views/
    Database.vue         数据库编辑器（GameDB / StoreDB / SystemDB 三合一，靠 currentDB 区分）
    Scene.vue            场景编辑器
    CommonEvent.vue      公共事件编辑器（占位）
    Tileset.vue          地图元件编辑器（占位）
    About.vue            关于（占位）
  components/
    Box.vue              带标题的绝对定位面板
    SelectionList.vue    列表控件（选择 / 剪贴板 / 键盘导航）
    Tree.vue             树控件（未完成）
    Dialog.vue           空壳
    Label.vue            绝对定位 label 包装
  store/index.js         全部文件读写都在这一个文件里
  style/                 reset.css + style.css（CSS 变量）
```

外部目录（不在 `src` 内，运行时读取）：

- `template/`：示例项目，即“打开项目”要选的目录结构样板。
- `public/font/`：NotoSans 系列字体，`public/index.html` 里 `@font-face` 引用。

## 状态流

单例 store，`state.data` 里 **每个业务数据是一段 JSON 字符串**，不是对象：

```js
state.data = { scene, gameDB, storeDB, systemDB, commonEvent, tileset, systemConfig } // 全为字符串
```

读写模式是「快照 → 本地编辑 → 回写」：

1. 视图 `mounted` 时 `loadData()`：从 `this.$store.getters.gameDB` 等处取 **解析后的副本**，存到组件 `data`（如 `dataList`）。
2. 编辑全部发生在组件本地副本上，不经过 store。
3. 视图的 `saveData()`：`this.$store.commit('writeGameDB', this.dataList)` 把副本 `JSON.stringify` 回 store。
4. 全局保存（Ctrl+S 或菜单「全部保存」）在 `App.vue` 的 `saveAll()` 里依次调用各视图的 `saveData()`，最后 `commit('saveProject')` 写盘。

即：**中间状态只存在于组件里，关掉视图就丢**。数据库页的「暂存」按钮 = 第 3 步；「全部保存」= 第 4 步。

## 视图切换

没有 vue-router。`App.vue` 的 `currentWindow` 字符串决定渲染哪个视图，`v-if` 硬切：

```
toAbout（初始） | toScene | toGameDB | toStoreDB | toSystemDB | toCommonEvent | toTileset
```

菜单项的可用状态由 `App.vue` 的 `menu` 数据里的 `disabled` 控制，打开项目后 `changeMenuDisabledStatus('open')` 全量解锁；关闭项目时 `changeMenuDisabledStatus('close')` 按白名单（新建/打开/重载/DevTools/退出/编辑器选项/说明/关于）重新加锁。

## 启动流程

1. `src/background.js` 创建窗口 —— 开发态加载 dev server，生产态加载 `app://`。
2. 渲染进程 `src/main.js` 挂载 `App.vue`；`App.vue` 先 `document.title = settings.defaultTitle`，`currentWindow = 'toAbout'`。
3. 用户「打开项目」→ `store.commit('openProject')`：弹目录选择框 → 递归扫描项目目录成文件清单 → 按固定文件名取 `Data/*.json`、按 `Map_NNNN.json` 拼场景数组 → `isOpened = true`，标题改为 `systemConfig.gameTitle - Game Studio`。

## 快捷键

| 位置     | 键                       | 行为                                     |
| -------- | ------------------------ | ---------------------------------------- |
| 全局     | F5                       | `location.reload()`                      |
| 全局     | F12                      | 开关 DevTools（发 IPC 给主进程）         |
| 全局     | Ctrl+O                   | 打开项目                                 |
| 全局     | Ctrl+S                   | 全部保存（仅在 `isOpened` 时生效）       |
| 列表控件 | Ctrl+X / Ctrl+C / Ctrl+V | 剪切 / 复制 / 粘贴                       |
| 列表控件 | Ctrl+D                   | 清空选中项                               |
| 列表控件 | Insert / Delete          | 入栈 / 出栈                              |
| 列表控件 | ↑ / ↓                    | 上下移动选中项                           |

全局快捷键监听挂在 `window` 上且从不移除；只判断 `ctrlKey`，没有 `metaKey`（macOS 无效）。
