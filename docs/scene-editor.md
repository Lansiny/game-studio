# 场景编辑器

场景编辑器是编辑器的主线功能，目前只有骨架：左栏元数据可用，右侧画布还没有绘制逻辑。

顺序上排在元件编辑器之后（见 `tileset-editor.md`）：瓦片绘制要等元件集的切分方式与编号约定定下来，所以 M2 先做地图元件，M3 再做场景。

## 结构

```
.scene-layout（grid：280px + 自适应）
  ├─ 场景目录面板
  │    ├─ SelectionList      场景列表（flex 撑满）
  │    ├─ 名称 input
  │    ├─ 宽（格）input
  │    └─ 高（格）input
  └─ 场景设计面板
       └─ .boundary 滚动容器
            ├─ canvas.map         只设了尺寸和棋盘格背景图，未 drawImage
            └─ div 网格覆盖层     每个 tileList 元素一个 div，点击记录 currentCellIndex
```

- `cellSize` 在 `data` 里声明为 32，`mounted` 里改成 48；暂固定 48×48，之后跟随「游戏基本设置」的图块尺寸。
- 画布尺寸 = `width * cellSize` × `height * cellSize`，外层 `.boundary` 负责滚动。
- 网格层用 `display: inline-grid` + `grid-template-columns: auto ...`（按 `width` 拼 N 个 `auto`）。
- 单元格样式：`editMode === 'event'` 时选中格显示虚线框；`editMode === 'layer'` 时所有格都有 hover 虚线。

## 状态

| 字段               | 说明                                                      |
| ------------------ | --------------------------------------------------------- |
| `scene`            | 打开项目时从 `store.getters.scene` 取的深拷贝副本；改动 200ms 防抖后自动回写 store |
| `currentSceneIndex`| 当前场景下标                                              |
| `currentLayerIndex`| 当前图层下标（默认 0）                                    |
| `currentCellIndex` | 当前格子下标（默认 0）                                    |
| `editMode`         | `'layer'`（图层）/ `'event'`（事件）/ `'preview'`（预览），目前只有前两个有分支 |
| `cellSize`         | 格子边长                                                  |

## 已实现

- 场景列表增删改：选中、上下键、复制（`onCopyScene`）、粘贴（`onPasteScene`，保留目标 id）、删除（`onDelScene`，只删末尾）、改名、改宽高。
- 删除仍只删末尾：type 7 引用与场景文件名都按场景下标走，删中间项需要同时重映射所有引用，留到场景事件一起做。
- 网格覆盖层与 `tileList` 长度同步显示，点击格子会记下 `currentCellIndex`。

## 未实现

- `drawCell()` / `drawOtherLayer()` / `drawCurrentLayer()` 均为空函数 —— 画布从没画过任何瓦片或图像。
- 没有工具栏（画笔 / 橡皮 / 油漆桶 / 选择 / 图层切换 / 缩放）。
- 没有加载 `Tileset`，也没有把 `tileList` 的数字解释成图集切片；元件集的数据结构与切分见 `tileset-editor.md`。
- `editMode === 'event'` 只有选中框，没有事件编辑面板。
- 预览模式、远景/遮罩、事件层合成都还没有。

## 与数据的对应

场景结构见 `data-model.md`。要点：

- `layer[i].tileList` 是长度 `width * height` 的扁平数组，下标 = `y * width + x`，元素是瓦片编号：`0` 表示空，`n`（≥1）对应所用元件集的第 `n - 1` 块。
- `layer[i].tileList === null` 时该层是“单图模式”，整层用 `layer[i].mapImgPath`。
- `isTileMap` 为 1 时走网格，为 0 时每层一张整图（两种模式互斥，编辑器还没做切换 UI）。
- 保存时由 `store.commit('saveProject')` 按数组顺序重排 `id` 并重写成 `Scene/Map_<4 位补零>.json`，同时清掉多出来的旧文件。
