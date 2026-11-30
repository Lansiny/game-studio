# 数据库编辑器

`Database.vue` 一个组件同时服务三个库，靠 prop `currentDB`（`gameDB` / `storeDB` / `systemDB`）区分：`loadData()` 与 `saveData()` 只是按这三个值去取/写对应的 store 数据，其余逻辑完全共用。

## 界面分区

| 区域     | 位置                     | 内容                                                                 |
| -------- | ------------------------ | -------------------------------------------------------------------- |
| 数据类   | 左，宽 288px             | 类名输入框、类列表、剪切/复制/粘贴/清空/入栈/出栈、注释框            |
| 中间栏   | 中，宽 288px             | 编辑模式显示**数据项列表**，定义模式显示**属性列表**（同样的按钮组） |
| 工具栏   | 右，高 56px              | 编辑/定义模式切换、命名模式、参照类、更新数据、暂存                  |
| 编辑区   | 右，工具栏下方           | 编辑模式：当前数据项的各属性表单；定义模式：当前属性的类型与参数     |

列表高度随窗口变化：`classBoxH = innerH - 288`，编辑区高度跟着 `classBoxH` 走；最右侧宽度 `editBoxW = innerW - 590`。

## 两种模式

**编辑模式**（`currentMode === 0`）：编辑 `DataItem`，按每个属性的 `type` 渲染不同控件。

| type | 控件                                                                 |
| ---- | -------------------------------------------------------------------- |
| 1    | `input[type=number]`，滚轮步进                                        
| 2    | `textarea`，聚焦时可拖拽放大（`resize: both` + 抬高层级），失焦还原 284×20 |
| 3    | `checkbox`                                                           |
| 4    | 文本框 + 「选择」按钮：弹系统文件框，默认定位到 `Assets/<constraintDir>`，存相对 `Assets` 的路径 |
| 5    | 下拉，选项来自 `dataList[quoteClass].itemList`，值为下标             |
| 6    | 下拉，选项来自 `attr.options`，值为下标                              |
| 7    | 下拉，选项来自 `store.getters.scene`，值为场景下标                   |

**定义模式**（`currentMode === 1`）：编辑 `Attr`。选 `type` 后下方参数区按类型显示：初始值（1/2/3）、默认选择目录（4，弹目录框写 `constraintDir`）、指定数据类（5）、选项列表（6，可入栈/出栈）。

## 列表行为（三个列表共用）

- 组件：`SelectionList`，`name` 取值 `data-class` / `data-item` / `data-attr` / `data-attr-option`。
- 选中用 `:active` 下标；点击、上下键都只移动下标。
- **增删是“栈式”**：
  - 入栈 `onInsert` = 在末尾 `push` 新空项；
  - 出栈 `onDel` = 删掉**末尾**一项，而不是选中项；
  - 剪切 = 复制 + 清空；清空用模板重置当前项（保留 id）。
- 每个列表有上限制约，见 `settings.js`（类 1000 / 项 10000 / 属性 1000 / 自定义选项 100）。
- 删除类、属性时会把索引往回收一格，避免越界。

## 数据项命名

- `namingMode = 0`：手动填数据项名称。
- `namingMode = 1`：数据项名称输入框禁用，改为参照 `copyClass` 对应类的同名下标数据项。
- **同步是手动的**：点工具栏「更新数据」，才按 `copyClass.itemList[i].label` 覆盖本类所有数据项名称；改完参照类不会自动刷新。
- 同一个「更新数据」按钮还会重新拉一次场景列表（给 type 7 用）。

## 暂存与保存

- 「暂存」= `saveData()` = 把当前组件副本写回 Vuex（内存），不落盘。
- 真正的落盘只在菜单「全部保存」/ Ctrl+S → `App.vue.saveAll()` → 各视图 `saveData()` + `commit('saveProject')`。
- 切换视图（`v-if` 卸载）会丢掉未暂存的本地修改。

## 现状约束

- `value` 数组用**过滤后的下标**读写：`valueEditList` / `attrEditList` 会先滤掉 `label` 为空白的属性，但模板里又拿过滤后的 `index` 去写 `currentItem.value[index]`。只要属性表中间夹了空名称属性，取值就会错位（`SystemDB` 的 0 号类就是这种数据，见 `QA.md`）。
- 属性类型切到 7 时 `defaultValue` 不重置，会沿用上一个类型的值。
- 数字输入的 `min` / `max` 从未绑定，`handleChangeInputNumber` 的 clamp 实际上不生效。
