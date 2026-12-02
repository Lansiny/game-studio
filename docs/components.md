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

## Modal

`src/components/Modal.vue`：通用弹窗。`teleport` 到 body，props `visible` / `title` / `width`，footer 插槽放按钮；Esc 与点遮罩关闭；打开时锁滚动。内部表单控件统一 `position: static`（全局 `input/select/textarea` 是绝对定位，直接放进弹窗会跑到左上角）。

## 事件编辑器组件

`src/components/event/` 与 `src/event/commandMeta.js`，供公共事件编辑器使用：

- `CommandPicker.vue`：两栏选择器。props `visible` / `groups`（`[{ id, label, items }]`），emit `pick`（命令 key）与 `update:visible`；顶部分类、右侧命令列表与搜索，双击/Enter 插入。
- `CommandForm.vue`：按命令类属性生成表单。props `visible` / `command` / `commandClass` / `context`；跳过 type 0（隐藏处理器）；`if` 内嵌条件列表编辑器；`callCommonEvent` 生成实参行与结果存储行；emit `save`。
- `SignatureForm.vue`：参数表（名称/类型/默认值，≤8）、局部变量表（≤16）、返回值表；命令型只能 1 个返回并选来源，脚本型可多条；emit `save`。
- `DefaultValueEditor.vue`：按类型渲染默认值控件（数字、字符串、开关、任意）。
- `src/components/fields/FieldControl.vue`：通用字段控件，覆盖属性类型 1–8、10；`allowRef` 时显示「常量 / 参数·x / 局部·y」来源切换；type 4 走 `dialog:open` 并限制目录；type 10 只列当前事件的参数与局部变量。
- `src/event/commandMeta.js`：命令分类（`CATEGORY_DEFS`）、图标、标签去前缀、命令摘要、缩进计算、`if/else/endIf` 结构查找与删除范围、移动限制、编号生成。

`src/views/CommonEvent.vue` 是它们的使用方：三栏布局、列表、命令列表、撤销栈与 store 写回。

## 菜单

菜单不是组件：使用 Electron 原生菜单，模板与状态在主进程（`src/menu.ts` + `background.ts`）。渲染进程只负责用 `ipcRenderer.on('menu-action')` 接收点击、用 `ipcRenderer.send('menu-state', isOpened)` 通知主进程重建菜单。

## 其他

`Tree` 与更通用的对话框控件还没有需求，等对应编辑器做起来再按实际交互重写。
