# Game Studio

## 简介

RPG 游戏数据编辑器（Windows 桌面端，Electron + Vue 3）。

用「数据类 → 数据项 → 数据属性」三级数据库描述游戏数据，配合场景编辑器、地图元件与公共事件编辑器，最终产出游戏运行时可直接读取的 JSON 项目目录（见 `docs/data-model.md`）。

参考对象是 **Wolf RPG Editor**，三级数据库正是它最大的特征。

技术栈：Electron 45 / Vue 3.5（Options API）/ Vuex 4 / vue-cli 5（webpack 5）。数据层（`settings` / `store`）用 TypeScript 编写并做严格类型检查，界面层保持 JS + JSDoc 类型引用。

## 里程碑

| 里程碑 | 交付物 | 状态 |
| -------- | ---------------------------------------------------------------------- | -------- |
| **M0 修缮与交接** | 依赖升级、已知缺陷修复、`docs/` 需求与设计文档、工程化（数据层 TypeScript / 原子写 / 构建目标） | 已完成 |
| **M1 项目生命周期** | 新建项目（复制 `template/` 并改名）、关闭 / 新建 / 打开前的未保存确认、标题脏标记 | 已完成 |
| **M2 地图元件编辑器** | 图块集切分、编号、四方向通行度、A2/A3/A4/B/C 素材分类与自动图块布局 | 进行中（切分、通行度、A2/A3/A4 可用） |
| **M3 场景编辑器** | 绘制与图层合成、工具栏（画笔 / 橡皮 / 油漆桶 / 吸管）、缩放滚动、自动图块拼接 | 进行中（绘制与 A2/A3/A4 拼接可用） |
| **M4 游戏运行时原型** | 读项目、渲染地图与角色、四方向移动 + 通行度碰撞、镜头跟随、最小 HUD | 进行中（原型可用） |
| **M5 自动图块与动画** | A1 动画帧、A2/A3/A4 在运行时的过渡联调 | 未开始 |
| **M6 事件系统（地图事件 + 公共事件）** | 事件数据与解释器、命令集（文字 / 场所移动 / 等待 / 公共事件 / 开关）、脚本公共事件（传参 / 返回值）、事件编辑器、触发器 | 规划（`docs/event-system.md`） |
| **M7 游戏基本设置** | 标题与版本、分辨率与帧率、图块尺寸、出生点、玩家角色、步幅与速度档位、字体 | 进行中（表单可用） |
| **M8 测试与部署** | 项目导出、运行时联调收尾 | 未开始（暂不作为目标） |

> 素材分工：A1/A2 共用四角自动图块逻辑（A1 额外有动画，要等运行时才能调）；A4 是迷宫墙体，常与 A1/A2 搭配；A3 是房屋屋顶与外墙；B/C 是场景物件，不分室内外。游戏运行时因此前移到 M4，动画与自动过渡放到 M5 联调。

> 当前阶段只保证开发态可用，构建与打包链路（electron-builder / NSIS）不列入计划。

## 开发进度

| 模块 | 状态 | 说明 |
| ---------------- | -------- | ------------------------------------------------------------------ |
| 打开 / 关闭 / 保存项目 | 可用 | 选 `*.project`，递归扫描目录，读写 `Data/` 与 `Scene/`；保存走临时文件 + 改名；有脏标记，标题显示 `未保存·`，关闭 / 新建 / 打开前确认 |
| 界面与工具栏 | 可用 | 深色主题，顶部 38px 图标工具栏（新建 / 打开 / 保存 + 6 个互斥编辑器切换），编辑器页是三栏卡片布局 |
| 三大数据库 | 可用 | 类 / 数据项 / 属性三级编辑，8 种属性类型齐全；取值按属性 id 存对象，列表增删作用于选中项 |
| 场景编辑器 | 进行中 | 三栏布局、画布按图层贴图、图层可见性（眼睛 / 仅显示当前层）、滚轮缩放与中键拖拽平移、网格/预览、地图与事件模式、色块面板、画笔/橡皮/油漆桶/吸管与撤销重做、Delete/方向键、A2/A3/A4 自动图块按邻居拼接；事件系统未做 |
| 地图元件编辑器 | 可用（最小版） | 元件集新建/复制/删除、选图、切分预览与编号、点块选中、缩放适应、切分余量提示、引用场景数、四方向通行度（方向器 + 拖拽批量刷）、A2/A3/A4 按组切分与通行度；A1 动画未做，块尺寸固定 48 |
| 游戏运行时 | 原型可用 | 独立窗口、读项目、地图与自动图块渲染、角色切图与偏移、四方向整格移动、通行度碰撞、镜头跟随、HUD |
| 公共事件编辑器 | 占位 | 空组件；事件系统整体设计见 `docs/event-system.md`（未实现） |
| 游戏基本设置 | 可用 | 标题与版本、常见分辨率、帧率 30/60、图块 32/48、出生点、玩家角色、玩家/事件步幅、默认速度档位（六档来自系统数据库）、四字体回退；缺字段的老项目自动补默认值 |
| 新建项目 | 可用 | 选一个空目录，复制 `template/` 并把 `SystemConfig.gameTitle` 改成目录名 |
| 编辑器选项 / 说明手册 | 未开始 | 菜单项已挂，无实现 |
| 打包与安装 | 未维护 | electron-builder 22 + 管理员权限，暂不处理 |

## 快速开始

需要 Node.js `>= 22.12.0`。

```bash
yarn install          # 依赖已配好 npmmirror 源与 electron 镜像
yarn electron:serve   # 开发态（启动 webpack dev server + Electron 窗口）
yarn build            # 只编译渲染进程
yarn typecheck        # 只做 TypeScript 类型检查（数据层）
yarn electron:build   # 打包（当前不维护）
```

没有全局 `yarn` 时用 `npx -y yarn@1.22.22 <命令>` 代替，例如 `npx -y yarn@1.22.22 electron:serve`。开发态必须经由 yarn 启动：仓库里有 `yarn.lock`，vue-cli 找不到 `yarn` 命令时会直接报 `The project seems to require yarn but it's not installed.`（`npx vue-cli-service electron:serve` 会踩到这一条）。`electron` 的二进制改为首次使用时下载，`yarn install` 后第一次启动会稍慢。

`electron:serve` 走 `.tools/electron-serve.js`，会先清掉 `ELECTRON_RUN_AS_NODE`。DSH 等工具的命令行会预设 `ELECTRON_RUN_AS_NODE=1`，不清掉时 Electron 以纯 Node 运行，启动即报 `TypeError: Cannot set properties of undefined (setting 'themeSource')`；绕开脚本直接执行 `npx vue-cli-service electron:serve` 仍会踩到。

单独的 `yarn serve` 不可用：渲染进程在模块顶层就 `window.require('electron')`，脱离 Electron 会直接报错。

## 目录

```
src/          渲染进程（Vue 应用）+ 主进程入口 background.ts
public/       静态资源：字体、图标、index.html
template/     示例项目（“打开项目”可指向它）
docs/         需求与设计文档
QA.md         待拍板的问题清单
```

## 文档

- 工程规矩：[`AGENTS.md`](AGENTS.md)
- 需求与设计：[`docs/README.md`](docs/README.md)
- 地图元件：[`docs/tileset-editor.md`](docs/tileset-editor.md)
- 待拍板清单：[`QA.md`](QA.md)
