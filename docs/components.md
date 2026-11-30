# 通用组件

所有组件的定位都依赖 `src/style/style.css` 里的全局规则：`label` / `input` / `select` / `textarea` / `button` 一律 `position: absolute`。因此业务视图里的控件都用 `style="left: ...; top: ..."` 定位，坐标相对最近的定位祖先。

## Box

带标题的绝对定位面板，是页面分区的基本单位。

| prop    | 类型   | 默认     | 说明                 |
| ------- | ------ | -------- | -------------------- |
| `label` | string | `''`     | 标题，浮在边框上     |
| `x`/`y` | string | `'0px'`  | 定位偏移             |
| `w`     | string | `'300px'`| 宽                   |
| `h`     | string | `'200px'`| 高                   |

结构：`.box`（相对定位基准）→ `.box-label` + `.box-body.clearfix` → 插槽。`margin-top: 10px` 用来给标题留位。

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
- id 列宽：`max` 的位数 × 7 + 4；`max` 是 10 的整数次幂时少算一位（如 10000 → 4 位）。
- 显示文本：对象取 `item[label]`，字符串直接用；都是空的则显示 `<空>`。`title` 悬停显示全名。
- `ondblclick` 目前没有调用方。

## Menu

自绘菜单栏（主进程用 `Menu.setApplicationMenu(null)` 去掉了原生菜单）。

| prop   | 类型  | 说明                                                                 |
| ------ | ----- | -------------------------------------------------------------------- |
| `menu` | array | `[{ label, submenu: [{ label, handle, type, disabled } \| { type: 'divider' }] }]` |

- `type`：`'action'` 立即执行 / `'openWindow'` 切视图后由父组件处理 / `'divider'` 分隔线。
- 事件：`clickMenuItem(handle, type, disabled)`，`disabled` 为真时父组件直接忽略。
- 下拉宽度 = `120 + 8 * 最长标签字符数`。
- 点击展开，展开时鼠标滑过其它顶级菜单会跟随切换；有一个 `z-index: 999` 的透明遮罩用来点击关闭。

## 其他

`Tree` / 对话框这类控件还没有需求，等对应的编辑器做起来再按实际交互重写。
