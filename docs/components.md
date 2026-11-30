# 通用组件

全局样式（`src/style/style.css`）里 `label` / `input` / `select` / `textarea` / `button` 默认是 `position: absolute`，为旧的坐标式布局保留；新的卡片布局（Database / Scene）在各自的 `<style scoped>` 里把控件改回 `static`，用 flex / grid 排列。

## Icon

内联 SVG 图标，`name` 取 `file-plus` / `folder` / `save` / `map` / `database` / `archive` / `list` / `zap` / `grid`。24×24 viewBox、`stroke: currentColor`、默认 17px，颜色跟随父级。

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
