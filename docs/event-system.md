# 事件系统设计

地图事件与公共事件的设计稿。当前只有设计，没有实现；实现按文末里程碑推进。

## 目标与范围

- 地图事件：放在场景格子上、由触发器启动的一段命令。
- 公共事件：不放在地图上、可被地图事件调用的一段命令。
- 事件命令的解释与执行（运行时）。
- 两套编辑器：场景右栏的事件列表/事件页编辑，公共事件编辑器。
- 非目标：内联脚本命令（355）、插件、战斗、菜单、事件移动路线、图片/BGM 等表现类命令（列在二期）；脚本能力只放在公共事件里。

## 数据模型

```ts
interface Event {
  id: number
  name: string
  x: number
  y: number
  pages: EventPage[]
}

interface EventPage {
  conditions: {
    switch1Id: number // 0 表示不检查
    switch2Id: number
    variableId: number // 0 表示不检查
    variableValue: number // 变量 >= 该值
    selfSwitch: 'A' | 'B' | 'C' | 'D' | '' // 二期，MVP 恒为 ''
    itemId: number // 0 表示不检查
  }
  graphic: {
    characterName: string // 相对 Assets 的路径，如 Graphic\Characters\rmmv_character\Actor1.png
    characterIndex: number // 0..7，图集里的 4×2 个角色
    direction: number // 2 下 / 4 左 / 6 右 / 8 上
    pattern: number // 0..2
    tileId: number // 二期，0 表示用角色图
  }
  trigger: 0 | 1 | 2 | 3 | 4 // 0 决定键 / 1 玩家接触 / 2 事件接触 / 3 自动执行 / 4 并行处理
  priority: 0 | 1 | 2 // 0 在玩家下方 / 1 同层 / 2 在玩家上方
  commands: Command[]
}

interface Command {
  code: number
  indent: number // 只由编辑器按分支层级自动写入，解释器用它判断 411/412 的归属
  parameters: Record<string, unknown>
}

interface CommonEvent {
  id: number
  name: string
  trigger: 0 | 1 | 2 // 0 无 / 1 自动执行 / 2 并行处理
  switchId: number // 自动/并行时用来启停，0 表示不用
  commands: Command[]
}
```

- 场景文件里 `event` 从 `{ id }[]` 升级为 `Event[]`；读到旧数据（没有 `pages`）时按空事件补齐。
- 公共事件放 `Data/CommonEvent.json`，是 `CommonEvent[]`。公共事件有两种形态：`kind: 0` 命令列表（用事件命令拼装）、`kind: 1` 脚本（直接写 JavaScript，可带参数和返回值，见下一节）。
- 开关/变量名表放 `SystemConfig`：`switchNames: string[]`、`variableNames: string[]`，下标 1 开始，`[0]` 恒为空字符串；运行时只认编号，名字只给编辑器显示。
- 事件编号在场景内唯一，从 1 开始；公共事件编号全项目唯一，从 1 开始。

## 公共事件的两种形态

```ts
interface ScriptParam {
  name: string
  type: 0 | 1 | 2 | 3 // 0 数字 / 1 字符串 / 2 布尔 / 3 任意
  default: unknown
}

interface CommonEvent {
  id: number
  name: string
  kind: 0 | 1 // 0 命令列表 / 1 脚本
  trigger: 0 | 1 | 2 // 0 无 / 1 自动执行 / 2 并行处理
  switchId: number
  commands: Command[] // kind 0
  script: {
    // kind 1
    params: ScriptParam[]
    returns: ScriptParam[] // 目前只取第一个；多返回值由脚本直接写变量
    body: string // JavaScript 函数体，要返回值就写 return
  }
}
```

- 命令列表模式：就是普通的事件命令序列，可被 117 调用，也能用自动/并行触发器。
- 脚本模式：`body` 作为函数体执行，签名是 `function (game, args)`；`args` 是按 `params` 顺序传入的数组。
- 执行：`const fn = new Function('game', 'args', body)`，`const result = await fn(game, args)`。
- 支持 `async`：脚本返回 Promise 时解释器等待，期间玩家锁定（并行脚本除外），所以可以 `await game.showText(...)`、`await game.wait(...)`。
- 错误处理：抛错时运行时停在错误遮罩上，显示公共事件名和错误信息，不静默吞掉。

调用脚本公共事件的命令（117 扩展）：

```ts
{ commonEventId, args: [{ kind: 0 常量 / 1 变量, value }], storeVariableId }
```

- `kind: 0` 直接传字面量；`kind: 1` 取变量的当前值。
- `storeVariableId` 不为 0 时把返回值写入该变量；返回值只取第一个，多值场景让脚本 `game.variables.set(id, value)` 或返回对象（读取对象字段的命令二期再加）。
- 命令编辑器按公共事件声明的参数**可视化生成表单**：选好公共事件后，每个参数一行，显示名称与类型；常量/变量用下拉切换，数字、字符串、布尔分别用数字框、文本框、勾选框；返回值用变量下拉（含「不保存」）。不要求作者手写 `args` 结构。

脚本可用的 `game` API：

| 成员                                        | 说明                                         |
| ------------------------------------------- | -------------------------------------------- |
| `game.scene`                                | 当前场景数据                                 |
| `game.player`                               | `{ x, y, dir }`                              |
| `game.switches.get(id)` / `.set(id, value)` | 开关读写                                     |
| `game.variables.get(id)` / `.set(id, value)`| 变量读写                                     |
| `game.showText(lines, speaker?)`            | 弹消息窗，等确认后 resolve                   |
| `game.transfer(sceneId, x, y, direction?)`  | 场所移动，等转场结束                         |
| `game.wait(frames)`                         | 等待若干帧                                   |
| `game.callCommonEvent(id, ...args)`         | 调用其他公共事件，返回其返回值               |
| `game.log(...args)`                         | 输出到开发者工具                             |

示例（参数 `gold`，返回布尔）：

```js
if (game.variables.get(1) >= gold) {
  game.variables.set(1, game.variables.get(1) - gold)
  await game.showText(['买下了。'])
  return true
}
await game.showText(['金币不够。'])
return false
```

- 安全边界：脚本是项目作者自己写的、在本机运行；Electron 开了 Node 集成，无法真正沙箱，只提示「只运行可信项目」。脚本不额外注入 `require`/`window`，但通过全局对象仍可触达，属已知取舍。
- 脚本模式的编辑器：公共事件页顶部切换「命令列表 / 脚本」；脚本模式显示参数表（名称、类型、默认值）、返回值类型、代码框（等宽字体、Tab 缩进、保存时用 `new Function` 做语法检查，报错定位到行）。
- 参数与返回值都在表格里可视化增删改（名称、类型、默认值），不用写代码声明；代码框只写函数体，参数按表格顺序绑定到 `args`，返回值按表格第一项解释。
- 命令 117 的表单随公共事件切换：选到脚本事件时按参数表生成输入行、按返回值生成变量下拉；选到命令列表事件时只显示「公共事件」下拉，不显示参数区。
- 脚本模式与命令列表模式互斥，切换时保留另一份数据，切回不丢。

## 事件命令（MVP）

命令结构与 RMMZ 同构（`code` + `indent` + `parameters`），编号沿用 RMMZ 的编号，方便以后对照文档或导入地图。

| code | 名称         | parameters                                                                 |
| ---- | ------------ | -------------------------------------------------------------------------- |
| 0    | 结束         | `{}`，每条命令列表最后一项                                                  |
| 101  | 显示文字     | `{ speaker: string, background: 0 窗口 / 1 暗淡 / 2 透明, position: 0 下 / 1 中 / 2 上 }`，后面跟若干 401 |
| 401  | 文字行       | `{ text: string }`，一行一句                                                |
| 111  | 条件分支     | `{ type: 0 开关 / 1 变量, switchId, variableId, operator, value }`          |
| 411  | 否则         | `{}`                                                                        |
| 412  | 结束分支     | `{}`                                                                        |
| 117  | 公共事件     | `{ commonEventId, args: [{ kind: 0 常量 / 1 变量, value }], storeVariableId }` |
| 121  | 开关操作     | `{ switchId: number, value: 0 关 / 1 开 }`                                  |
| 201  | 场所移动     | `{ sceneId: number, x: number, y: number, direction: 2/4/6/8 或 0 保留, fade: 0 黑场 / 1 白场 / 2 无 }` |
| 230  | 等待         | `{ frames: number }`，60 帧 = 1 秒                                          |

变量比较的 `operator`：0 等于、1 大于等于、2 小于等于、3 大于、4 小于、5 不等于。

二期命令（编号先占位，不进 MVP）：102 显示选项 / 402 选项分支 / 103 输入数字、122 变量操作、123 独立开关、201 的淡入淡出组合、205 移动路线、241/245/249 音频、231 图片、355 脚本。

## 触发器与执行规则

- 页面选择：从最后一页往前找，第一个条件全部满足的页生效；条件不满足的事件不显示。
- 决定键：玩家面向事件、相邻、按下确认键（Z / Enter / 空格）时启动。
- 玩家接触：玩家走进事件所在格时启动。
- 事件接触：二期（事件移动路线做好之后）。
- 自动执行：页面条件满足就启动，结束后立刻重新检查；玩家被锁定。
- 并行处理：页面条件满足时启动，不锁玩家，可同时有多个。
- 优先级只影响绘制顺序：同层时玩家与事件按 y 排序，0 画在玩家下方、2 画在上方。
- 事件执行期间玩家输入锁定；消息窗、等待、场所移动都让解释器暂停，直到条件满足。
- 同一时间只有一个「普通」解释器（决定键/接触/自动执行共用），并行事件各自一个解释器。

## 编辑器

### 场景编辑器

- 右栏新增「事件」页签：列表显示编号、名称、坐标、页数；按钮：新建、删除、编辑。
- 事件模式（画布）上按坐标绘制事件图标（角色图首帧，没有角色图时画编号方块），点击选中、拖拽改坐标（吸附格子），右键菜单：新建事件、编辑、删除。
- 双击事件或点「编辑」打开事件编辑页（同视图内的第三栏或覆盖面板）。

### 事件编辑页

- 顶部：名称、坐标（x/y）、页面标签（新建/复制/删除页面）。
- 条件区：开关 1/2、变量及阈值、物品（下拉来自数据库）。
- 图像区：角色图选择（限制 `Assets/Graphic/Characters/`）、角色索引（0..7）、朝向、图案。
- 触发器/优先级：下拉。
- 命令行列表：显示缩进层级；按钮：插入（命令选择器，按「消息/流程/角色/场景」分组）、编辑（弹出该命令的表单）、删除、上移、下移。
- 条件分支的命令行由 111/411/412 组成，缩进由编辑器维护；不允许手动改 `indent`。
- 每个命令一个表单组件，按 `code` 注册到 `CommandEditor` 注册表；新增命令只需加表单和解释器分支。

### 公共事件编辑器

- 左侧列表（编号、名称、触发器、开关）、右侧名称/触发器/开关 + 命令行列表；命令行组件与地图事件共用。

## 运行时

模块划分：

- `src/runtime/interpreter.ts`：解释器。字段：`commands`、`index`、`indent`、`wait`（无 / 消息 / 帧 / 转场）、调用栈。方法：`run()`、`update(dt)`、`isRunning()`。
- `src/runtime/event.ts`：事件实例。根据开关/变量选择页面、保存当前页、坐标、图形；`triggerOf()`、`canStart()`。
- `src/runtime/game.ts`：持有 `events`、`switches`、`variables`、`message`、`transfer` 状态；每帧检测触发器并启动解释器。
- `src/runtime/renderer.ts`：按优先级把事件与玩家排序绘制；事件图形用角色图切帧（48×48、3×4 图案、4×2 区块），方向/图案取页面配置。
- `src/runtime/GameRuntime.vue`：消息窗（底部窗口、说话人、多行、确认键推进）、转场遮罩、并行解释器列表。

关键行为：

- 显示文字：101 收集后续 401 行，弹出消息窗，等待确认键，确认后继续。
- 场所移动：淡出（0.3 秒）→ 重新读目标场景（或复用已加载数据）→ 玩家放到目标格、相机 `snapCamera` → 淡入；开关/变量/玩家状态保留。
- 等待：按帧倒计时。
- 公共事件：压栈执行，返回后继续；递归深度上限 100。
- 自动执行：执行完后立即重新检查页面条件，避免死循环由「条件变化」保证；编辑器提示风险。
- 并行处理：每帧各自 `update(dt)`，不锁玩家。

## 文件与模块清单

- `src/types.d.ts`：`Event`、`EventPage`、`Command`、`CommonEvent`；`SystemConfig.switchNames/variableNames`。
- `src/settings.ts`：`systemConfigTemplate` 补两个空名表；事件/命令默认模板。
- `src/store/index.ts`：读写 `scene.event` 与 `CommonEvent.json`；旧数据补齐。
- `src/runtime/interpreter.ts`、`src/runtime/event.ts`、`src/runtime/script.ts`：新增（`script.ts` 负责脚本公共事件的编译、参数绑定与错误包装）。
- `src/runtime/game.ts`、`src/runtime/renderer.ts`、`src/runtime/GameRuntime.vue`：接入事件、消息窗、转场。
- `src/views/Scene.vue`：事件页签、事件模式绘制、事件编辑页。
- `src/components/CommandList.vue`、`src/components/CommandEditor.vue`（命令表单注册表）：新增。
- `src/views/CommonEvent.vue`：从占位改为公共事件编辑器。

## 里程碑

| 阶段 | 内容                                                                 | 验收                                               |
| ---- | -------------------------------------------------------------------- | -------------------------------------------------- |
| E0   | 本设计文档                                                           | 文档评审通过                                       |
| E1   | 数据模型（含脚本公共事件）、开关/变量名表、解释器、显示文字、场所移动、等待、公共事件调用、开关操作、脚本公共事件运行时；地图事件的决定键/自动执行触发 | 模板项目能通过事件切场景、弹对话、改开关，能调用带参数/返回值的脚本事件 |
| E2   | 事件编辑器（列表、页面、命令行与各命令表单，117 按参数表生成可视化表单）与公共事件编辑器（命令列表 / 脚本两种模式，参数与返回值表格化） | 能在编辑器里建事件、写命令、定义脚本参数并保存 |
| E3   | 条件分支、变量、独立开关、玩家接触/并行处理、公共事件的自动/并行     | 条件分支与并行事件可用                             |
| E4   | 二期命令：选项、变量运算、移动路线、音频、图片                       | 按需排期                                           |

E1 之前不做场景切换的运行时硬编码；「场所移动」只作为事件命令实现。

## 待定

- 事件图形的图块模式（`tileId`）需要支持自动图块，二期再定。
- 事件移动路线（205）会引入事件自身的移动与碰撞，和玩家移动共用一套逻辑，二期拆。
- 脚本命令是否允许（安全与调试成本），暂不开放。
- 从 RMMZ 地图导入事件时，`401` 行、缩进与 `parameters` 基本能直接映射；图形路径和编号需要转换层。
