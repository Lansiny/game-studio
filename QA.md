# 待定事项

> **怎么问**：提出问题，给出选项(包括推荐选项)，说明原因。
>
> **怎么答**：写在每题下面的 `**你的回答：**` 后面（同一行、或换行写都行）。写法随意：`A` ｜ `A，不过我想……` ｜ `按推荐` ｜ `跳过`。
>
> **默认策略**：没回答的、影响小的一律**按【推荐】做**，用户事后否决再返工；只有 🔴 会停下来等 —— 它卡住当前里程碑。
>
> **图例**：🔴 卡里程碑 ｜🟡 影响后续设计 ｜🟢 可边做边定 ｜⛔ 搁置 ｜✅ 已拍板/已实现 ｜🆕 新增 ｜⚠️ 已推翻

## 已拍板

### 定位

- ✅ 项目参考的是 **Wolf RPG Editor**（三级数据库是其最大特征），不是 RPG Maker。

### 数据模型

- ✅ **属性取值改为按属性 id 建索引的对象**：`DataItem.value` 从位置数组改成 `{ [attrId]: value }`。没有历史项目需要迁移，可以直接改。属性 id 一经分配不再复用（原 Q1，选 C）。
- ✅ **列表增删改成操作选中项**：「插入」插到当前项之后，「删除」删当前项，文案与快捷键同步改（原 Q2，选 B）。
- ✅ **场景默认 5 层**：`settings.sceneTemplate` 与示例项目 `Map_0000.json` 对齐（原 Q8，选 A）。
- ✅ **保存前重排场景 id**：按顺序重写 `Scene/Map_NNNN.json`，保证文件名连续（原 Q7，选 A）。

### 工程

- ✅ 里程碑顺序：M1 项目生命周期 → M2 场景编辑器 → M3 地图元件编辑器（原 Q3，选 A）。
- ⚠️ 渲染进程保持直连 Node（`nodeIntegration`），**但已移除 `@electron/remote`**：系统文件 / 目录对话框改走 `ipcRenderer.invoke('dialog:open')`（原 Q4 选 A，2026-11-30 用户改为现在就改）。
- ✅ 不做严格 lint：删除 `.eslintrc.js`，只保留 `.prettierrc`（原 Q5，选 B）。
- ✅ 数据层使用 TypeScript（2026-11-30 拍板）：`settings` / `store` / 入口改为 `.ts` 并开启 `strict`，界面组件保持 JS + JSDoc 类型引用。
- ✅ 菜单使用 Electron 原生菜单（2026-11-30 拍板）：主进程维护模板，渲染进程经 `menu-action` / `menu-state` 通信，删除自绘 `Menu.vue`。
- ✅ 未保存保护放在 M1 做：脏标记 + 关闭/退出前确认（原 Q6，选 A）。
- ✅ 打包链路搁置到 M6 整体重做（原 Q9，选 A）。

### 交接约定

- ✅ 文档按「README 放里程碑与进度 / `docs/` 放现状 / `QA.md` 放问题」三处分工，拆成多个文件。
- ✅ 不再维护多语言：已移除 `vue-i18n` 与 `language/` 目录，界面文案直接写成中文字面量。
- ✅ 本轮只更新依赖，构建与打包链路暂不处理。

## 待拍板

暂无。

## 直接修（已修复，备查）

| #  | 位置 | 现象 | 处理 |
| -- | --- | --- | --- |
| B1 | `src/views/Database.vue` 编辑模式 | 用 `valueEditList` 的过滤下标写 `currentItem.value[index]`，空名称属性会把后续取值整体错位 | ✅ 编辑模式按 `attr.id` 读写，空名称属性只影响显示 |
| B2 | `src/views/Database.vue`、`src/views/Scene.vue` | 下方向键边界用 `max - 1`（1000/10000）而不是 `list.length - 1`，越界后当前项为 `undefined`，模板取 `.label` 直接抛错 | ✅ 改成 `index < list.length - 1` |
| B3 | `src/views/Database.vue` 清空数据项 | 没有先深拷贝，直接改 `settings.dataClassTemplate.itemList[0]` 并 `push`，模板数组越用越长 | ✅ 先深拷贝，再按属性表重算取值 |
| B4 | `src/views/Database.vue` 粘贴选项 | 写入 `this.tmpDefineOpt`（未定义），应为 `tmpOpt` | ✅ 改用 `tmpOpt` |
| B5 | `src/views/Database.vue` 类型切换 | 属性类型切到 7（场景选择）时 `defaultValue` 不重置 | ✅ 补分支，初值重置为 0 |
| B6 | `src/store/index.js` `closeProject` | 把各数据置成空字符串 `''`，getter 里的 `JSON.parse('')` 必抛 | ✅ 改为 `'[]'` / `'{}'` |

仅 Windows 的写法（`store/index.js` 的 `split('\\')`、全局快捷键只判断 `ctrlKey`）与当前「只出 Windows 版」的定位一致，不算缺陷。
