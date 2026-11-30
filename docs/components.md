# 通用组件

全局样式（`src/style/style.css`）里 `label` / `input` / `select` / `textarea` / `button` 默认是 `position: absolute`，为旧的坐标式布局保留；新的卡片布局（Database / Scene）在各自的 `<style scoped>` 里把控件改回 `static`，用 flex / grid 排列。

## Icon

内联 SVG 图标，24×24 viewBox、`stroke: currentColor`、默认 17px，颜色跟随父级。现有图标：

- 工具栏 / 编辑器：`file-plus`、`folder`、`save`、`map`、`database`、`archive`、`list`、`zap`、`grid`
- 场景工具：`pencil`、`eraser`、`bucket`、`pipette`、`zoom-in`、`zoom-out`、`fit`、`play`、`undo`、`redo`、`eye`

## SceneCanvas

场景画布，负责把 `scene` 画出来并处理鼠标交互；布局和面板在 `Scene.vue`。

| prop               | 类型   | 默认   | 说明                                     |
| ------------------ | ------ | ------ | ---------------------------------------- |
| `scene`            | object | 必填   | 当前场景                                 |
| `tileset`          | object | `null` | 当前场景引用的元件集                     |
| `zoom`             | number | `1`    | 缩放比例（只影响 CSS 尺寸）              |
| `showGrid`         | bool   | `true` | 是否显示网格                             |
| `preview`          | bool   | `false`| 预览模式：隐藏网格、hover、选中框        |
| `mode`             | string | `'map'`| `'map'` / `'event'`，事件模式叠遮罩      |
| `activeLayerIndex` | number | `0`    | 状态栏取块编号用的当前层                 |
| `selectedIndex`    | number | `-1`   | 选中的格子下标                           |
| `tool`             | string | `'brush'` | `'brush'` / `'eraser'` / `'bucket'` / `'pipette'` |
| `currentTile`      | number | `1`    | 画笔写入的块编号（A2 时是组编号）        |
| `visibleLayers`    | Array  | `[]`   | 逐层可见性；下标对应图层，`false` 不画   |

事件：`hover-cell`（`{x, y, index, tile}` 或 `null`）、`click-cell`（`{x, y, index}`）、`zoom-change`（`{ direction, clientX, clientY }`，滚轮 / Ctrl+滚轮）、`paint-cell`（`{index, tile}`）、`fill-region`（`{indices, tile}`）、`pick-tile`（块编号）、`stroke-start` / `stroke-end`（一次笔画的首尾，父组件用它记撤销快照）。

- 中键按住拖拽由组件内部处理：找最近的 `.viewport` 滚动容器，按位移改 `scrollLeft` / `scrollTop`，拖拽期间临时监听 window 的 `mousemove` / `mouseup`。

- 画布内部尺寸 = `width*48 × height*48`，`zoom` 只改 `style` 宽高。
- 图片按 `Assets` 相对路径转成 `file://` URL 后用 `new Image()` 加载，加载完自动重绘。
- 图层从下往上画；`tileList` 为 `null` 时画整张 `mapImgPath`。
- 元件集 `kind === 2` / `3` / `4` 时走 `src/tileset/autotile.js`：按同组邻居算 8 位掩码；A2 查 `FLOOR_AUTOTILE_TABLE` 的 48 个图案（2×3 组），A3 查 `WALL_AUTOTILE_TABLE` 的 16 个图案（2×2 组），A4 按墙顶 / 墙侧分带分别用两张表；把 4 个 24×24 小角拼成 48×48。其余类别按单块切图。
- 网格、hover、选中框是 canvas 上方的覆盖层。
- 只有网格模式、地图模式、非预览时接受绘制；右键拖拽固定擦除；油漆桶在组件内按四邻接算区域后一次性发 `fill-region`。


## SelectionList

列表控件，三个数据库列表、选项列表、场景列表都用它。

| prop        | 类型   | 默认                  | 说明                                 |
| ----------- | ------ | --------------------- | ------------------------------------ |
| `name`      | string | 必填                  | 回调里回传的事件源标识               |
| `list`      | array  | `[{label:'',note:''}]`| 数据；元素可以是对象，也可以是字符串 |
| `label`     | string | `'label'`             | 取哪一列作为显示名                   |
| `styleList` | object | `{}`                  | 列表容器的行内样式（位置/尺寸）      |
| `max`       | number | `1000`                | 只用于计算 id 列宽                   |
| `active`    | number | `0`                   | 当前选中下标                         |
| `isShowId`  | bool   | `true`                | 是否显示 id 列                       |

事件（全部带 `(index, name)`）：`onclick`、`ondblclick`、`cut`、`copy`、`paste`、`clear`、`del`、`insert`、`selectUp`、`selectDown`。

- 快捷键绑定在 `li[tabindex="-1"]` 上：Ctrl+X/C/V/D、Insert、Delete、↑、↓。
- 行高 26px、字号 14px；hover 用 `--bg-3`，选中用 `--accent-soft` + 左侧 2px 强调条；id 列用 `--text-disabled` 和等宽数字。
- 放进卡片时用 `styleList="{ position: 'static', flex: '1 1 0', minHeight: '0' }"` 让它撑满剩余高度。
- id 列宽：`max` 的位数 × 7 + 4；`max` 是 10 的整数次幂时少算一位（如 10000 → 4 位）。
- 显示文本：对象取 `item[label]`，字符串直接用；都是空的则显示 `<空>`。`title` 悬停显示全名。
- `ondblclick` 目前没有调用方。

## 菜单

菜单不是组件：使用 Electron 原生菜单，模板与状态在主进程（`src/menu.ts` + `background.ts`）。渲染进程只负责用 `ipcRenderer.on('menu-action')` 接收点击、用 `ipcRenderer.send('menu-state', isOpened)` 通知主进程重建菜单。

## 其他

`Tree` / 对话框这类控件还没有需求，等对应的编辑器做起来再按实际交互重写。
