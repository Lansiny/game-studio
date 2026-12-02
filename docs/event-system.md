# 事件系统设计

地图事件与公共事件的设计与实现记录。E1（数据模型、解释器、运行时、模板示例）已实现；事件编辑器尚未做，按文末里程碑推进。

外部参考：Wolf 的指令分类与窗口拼装做法见 `reference-wolf-event-commands.md`（资料，不是规格）。

## 目标与范围

- 地图事件：放在场景格子上、由触发器启动的一段命令。
- 公共事件：不放在地图上、可被地图事件调用的一段命令；支持命令列表与脚本两种形态。
- 事件命令的解释与执行（运行时）。
- 两套编辑器：场景右栏的事件列表/事件页编辑，公共事件编辑器。
- 设计原则：**复用三类数据库的模型**。命令、参数、开关、变量都尽量做成数据类，编辑器按属性定义自动生成表单；不照搬 RMMZ 的命令编号与页面结构。
- 结构参考 Wolf RPG Editor：事件页只存条件、触发器与公共事件编号，命令全部放在公共事件里；数据都走可编辑数据库。
- 非目标：内联脚本命令、插件、战斗、菜单、事件移动路线、图片/BGM 等表现类命令（列在二期）；脚本能力只放在公共事件里。

## 设计原则

现有数据库是「数据类 → 数据项 → 数据属性」三级，属性有 8 种类型（数值 / 字符串 / 开关 / 资源路径 / 数据项引用 / 选项 / 场景选择 / 禁用），编辑控件由类型决定。事件系统直接沿用这套：

- **命令 = 数据类**：每种命令是系统数据库里的一个独立数据类（`kind: 'command'`、`key` 稳定标识），类的属性就是命令参数；命令实例只存 `key + indent + value`，`value` 和 `DataItem.value` 同构（按属性 id 存）。
- **表单自动生成**：命令编辑器按命令类的属性列表渲染控件，复用数据库编辑器那套控件；新增一种命令只需要在数据库里加一个命令类，再在解释器注册一个处理器，编辑器不用改代码。
- **开关/变量 = 数据类**：系统数据库新增「开关」「变量」两个类，数据项就是开关/变量本身（名字、说明、变量的初始值）。事件条件、命令参数用「数据项引用」类型指向它们。
- **条件 = 表达式列表**：页面条件不再固定「开关 1/开关 2/变量」，而是可增删的条件列表，支持引用开关、变量或任意数据类的属性（例如「角色 1 的等级 >= 5」）。
- **处理器仍在代码里**：数据驱动的是「命令有哪些参数、表单长什么样」，命令语义（文字、场所移动、等待……）由解释器的处理器实现。这是灵活性和可控性的分界。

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
  conditions: EventCondition[] // 全部满足才生效
  graphic: {
    characterName: string // 相对 Assets 的路径，如 Graphic\Characters\rmmv_character\Actor1.png
    characterIndex: number // 0..7，图集里的 4×2 个角色
    direction: number // 2 下 / 4 左 / 6 右 / 8 上
    pattern: number // 0..2
    tileId: number // 二期，0 表示用角色图
  }
  trigger: 0 | 1 | 2 | 3 | 4 // 0 决定键 / 1 玩家接触 / 2 事件接触 / 3 自动执行 / 4 并行处理
  priority: 0 | 1 | 2 // 0 在玩家下方 / 1 同层 / 2 在玩家上方
  through: boolean // true 可穿过（玩家能踩上去）；同层且不可穿过的事件会挡住玩家
  commonEventId: number // 执行内容：公共事件编号，0 表示空页
}

interface EventCondition {
  source: 0 | 1 | 2 // 0 开关 / 1 变量 / 2 数据项属性
  switchId: number // source 0：系统数据库「开关」类的数据项 id
  variableId: number // source 1：系统数据库「变量」类的数据项 id
  db: 'gameDB' | 'storeDB' | 'systemDB' // source 2：数据所在数据库
  classId: number // source 2：数据类 id
  itemId: number // source 2：数据项 id
  attrId: number // source 2：属性 id
  operator: 0 | 1 | 2 | 3 | 4 | 5 // 等于 / 大于等于 / 小于等于 / 大于 / 小于 / 不等于
  value: unknown // 比较值
}

interface Command {
  key: string // 命令类的 key，解释器按它找处理器
  indent: number // 分支层级，编辑器维护，解释器用它判断 if/else/endIf 归属
  value: Record<number, unknown> // 参数，按命令类的属性 id 存
  extra?: Record<string, unknown> // 动态参数（公共事件实参、条件分支的条件列表）
}

interface CommonEvent {
  id: number
  name: string
  kind: 0 | 1 // 0 命令列表 / 1 脚本
  trigger: 0 | 1 | 2 // 0 无 / 1 自动执行 / 2 并行处理
  switchId: number // 自动/并行时用来启停，0 表示不用；指向「开关」类数据项
  commands: Command[] // kind 0
  script: {
    // kind 1
    params: ScriptParam[]
    returns: ScriptParam[]
    body: string // JavaScript 函数体，要返回值就写 return
  }
}
```

- 场景文件里 `event` 从 `{ id }[]` 升级为 `Event[]`；读到旧数据（没有 `pages`）时按空事件补齐。
- **事件页不内嵌命令**：页面只存 `commonEventId`，命令全部放在公共事件里（Wolf 式）。新建事件页时编辑器自动建一个同名公共事件并填好编号，减少一步操作。
- 公共事件放 `Data/CommonEvent.json`，是 `CommonEvent[]`；编号全项目唯一，从 1 开始。删除公共事件时，引用它的事件页把 `commonEventId` 置 0，编辑器先提示。
- 事件编号在场景内唯一，从 1 开始。

## 系统数据库里的命令类、开关类、变量类

模板项目在系统数据库末尾追加了 10 个命令类、1 个窗口样式类、1 个开关类、1 个变量类（当前编号 22–34），编号固定、不要重排（跨库引用同样依赖类下标）。

**命令类**：每个命令一个数据类。

- `kind: 'command'`，`key` 是稳定标识，解释器按它找处理器，和类顺序无关。
- 类 `label` 是命令名，`note` 是说明（命令选择器里显示）。
- `attr[0]` 固定是 `处理器`（类型 0，禁用，不显示在表单里），值等于 `key`；其余属性就是命令参数。
- `itemList` 只有一条数据项，存各参数的默认值；插入命令时用它初始化 `value`。

**开关类 / 变量类**：`kind: 'switch'` / `'variable'`，数据项 id 就是运行时编号；变量类的 `初始值` 属性给运行时初值。

### MVP 命令定义

| 类 id | 命令名   | key               | 参数属性（label: 类型）                                   | 说明                         |
| ----- | -------- | ----------------- | --------------------------------------------------------- | ---------------------------- |
| 22    | 显示文字 | `text`            | 说话人:2、内容:2、位置:6(下/中/上)、背景:6(窗口/暗淡/透明)、窗口样式:5(引用窗口样式类 32) | 内容支持多行；样式见 `docs/window-system.md` |
| 23    | 场所移动 | `transfer`        | 场景:7、x:1、y:1、朝向:6(保留/下/左/右/上)、淡入淡出:6(黑场/白场/无) | 场景选择复用场景列表 |
| 24    | 等待     | `wait`            | 帧数:1                                                    | 60 帧 = 1 秒                 |
| 25    | 公共事件 | `callCommonEvent` | 公共事件:8                                                | 实参动态生成，见下           |
| 26    | 开关操作 | `switch`          | 开关:5(引用开关类)、值:3                                  | 开/关                        |
| 27    | 条件分支 | `if`              | —（条件列表放 `extra.conditions`）                        | 配「否则」「结束分支」使用   |
| 28    | 否则     | `else`            | —                                                         | 只作为分支分隔               |
| 29    | 结束分支 | `endIf`           | —                                                         | 分支结束                     |
| 30    | 开关     | —                 | `kind: 'switch'`，属性「说明」                            | 每个开关一条数据项           |
| 31    | 变量     | —                 | `kind: 'variable'`，属性「初始值」                        | 每个变量一条数据项           |
| 33    | 关闭窗口 | `closeWindow`     | —                                                         | 关闭消息窗，见 `docs/window-system.md` |
| 34    | 显示选项 | `choice`          | 选项:2（每行一个）、取消项:2、取消时返回值:1、窗口样式:5(引用类 32)、位置:6(下/中/上)、背景:6、结果变量:5(引用变量类 31) | 选中下标写入变量，见 `docs/window-system.md` |

- 类型 8「公共事件」是新增的属性类型：下拉选 `CommonEvent.json` 里的公共事件；数据库编辑器也要支持这个类型（E2）。
- 数据库里这些类的名称统一带「事件命令：」前缀（如「事件命令：显示文字」），类列表里一眼能认出；`key` 不变，解释器仍按 `key` 分发。
- 条件分支的条件列表复用 `EventCondition` 结构，`extra.conditions` 存一份，编辑体验与页面条件一致。
- 公共事件命令的实参放 `extra.args`（按被调公共事件的参数表生成），返回值放 `extra.storeVariableId`。
- 命令实例的 `value` 在插入时用属性默认值初始化；之后属性定义变化由编辑器做兼容（缺的补默认、多的保留）。

### 新增一种命令的流程

1. 在系统数据库加一个命令类：`kind: 'command'`、`key`、参数属性、一条默认值数据项。
2. 在 `src/runtime/commands.ts` 的 `HANDLERS` 里注册同名 `key`。
3. 编辑器（E2）自动列出新命令、按属性生成表单；动态参数需要的话，在 `extra` 约定里加字段。

## 开关与变量

- 定义：系统数据库「开关」「变量」类，数据项 id 就是运行时编号。
- 状态：运行时 `Game` 持有 `switches: Record<number, boolean>`、`variables: Record<number, number>`；变量初值取数据项「初始值」属性。
- 引用：命令参数、页面条件、公共事件启停开关都通过数据项引用（类型 5）或条件来源指向它们。
- 命名与说明直接在数据库编辑器里改，不需要单独的「开关名表」。

## 页面条件

- `EventPage.conditions` 是列表，全部满足才生效；空列表表示无条件。
- 每行：来源（开关 / 变量 / 数据项属性）、比较方式、比较值。
  - 开关：数据项为真。
  - 变量：与数值比较。
  - 数据项属性：选数据类、数据项、属性，再比较（数值或字符串，按属性类型决定控件）。
- 运行时求值统一走「数据查询」：`classId + itemId + attrId → value`，和数据库编辑器的取值方式一致。
- 独立开关（A/B/C/D）二期作为第四种来源加入。

## 公共事件的两种形态

```ts
interface ScriptParam {
  name: string
  type: 0 | 1 | 2 | 3 // 0 数字 / 1 字符串 / 2 布尔 / 3 任意
  default: unknown
}
```

- 事件页只引用公共事件：页面执行时按 `commonEventId` 找到公共事件并运行；页面本身不存命令。
- 命令列表模式：普通命令序列，可被「公共事件」命令调用，也能用自动/并行触发器。
- 脚本模式：`body` 作为函数体执行，签名 `function (game, args)`；`args` 按参数表顺序传入。
- 执行：`new Function('game', 'args', body)`，`await fn(game, args)`；返回 Promise 时解释器等待，期间玩家锁定（并行脚本除外）。
- 错误：抛错时运行时停在错误遮罩上，显示公共事件名和错误信息。
- 调用：公共事件命令的实参按被调事件的参数表**可视化生成**——每个参数一行，常量/变量下拉切换，数字框/文本框/勾选框按类型；返回值用变量下拉（含「不保存」）。作者不手写 `args` 结构。
- 脚本可用的 `game` API：

| 成员                                         | 说明                       |
| -------------------------------------------- | -------------------------- |
| `game.scene`                                 | 当前场景数据               |
| `game.player`                                | `{ x, y, dir }`            |
| `game.switches.get(id)` / `.set(id, value)`  | 开关读写                   |
| `game.variables.get(id)` / `.set(id, value)` | 变量读写                   |
| `game.showText(lines, speaker?)`             | 弹消息窗，等确认后 resolve |
| `game.transfer(sceneId, x, y, direction?)`   | 场所移动，等转场结束       |
| `game.wait(frames)`                          | 等待若干帧                 |
| `game.callCommonEvent(id, ...args)`          | 调用其他公共事件           |
| `game.log(...args)`                          | 输出到开发者工具           |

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

- 安全边界：脚本由项目作者编写、在本机运行；Electron 开了 Node 集成，无法真正沙箱，只提示「只运行可信项目」。
- 编辑器：公共事件页顶部切「命令列表 / 脚本」；脚本模式显示参数表（名称、类型、默认值）、返回值表、代码框（等宽字体、Tab 缩进、保存时 `new Function` 语法检查并定位行）；两种模式互斥，切换保留另一份数据。

## 触发器与执行规则

- 页面选择：从最后一页往前找，第一个条件全部满足的页生效；没有满足的页时事件不显示。
- 决定键：玩家面向事件、相邻、按下确认键（Z / Enter / 空格）时启动。
- 玩家接触：玩家走进事件所在格时启动。
- 事件接触：二期（事件移动路线做好之后）。
- 自动执行：页面条件满足就启动，结束后立刻重新检查；玩家被锁定。
- 并行处理：页面条件满足时启动，不锁玩家，可同时有多个。
- 优先级只影响绘制顺序：同层时玩家与事件按 y 排序，0 画在玩家下方、2 画在上方。
- 阻挡：同层（`priority = 1`）且 `through = false` 的事件会挡住玩家；NPC 用这种配置 + 决定键。场景切换事件（出门 / 进门 / 路口）设 `through = true` + 玩家接触，玩家能踩上格子触发。
- 事件执行期间玩家输入锁定；消息窗、等待、场所移动都让解释器暂停。
- 同一时间只有一个「普通」解释器（决定键/接触/自动执行共用），并行事件各自一个解释器。

## 编辑器

### 场景编辑器

- 右栏新增「事件」页签：列表显示编号、名称、坐标、页数；按钮：新建、删除、编辑。
- 事件模式画布按坐标绘制事件图标（角色图首帧，没有角色图时画编号方块），点击选中、拖拽改坐标（吸附格子），右键菜单：新建、编辑、删除。
- 双击事件打开事件编辑页。

### 事件编辑页

- 顶部：名称、坐标、页面标签（新建/复制/删除页面）。
- 条件区：条件列表，每行按来源切换控件（开关 / 变量 / 数据项属性），可增删。
- 图像区：角色图选择（限制 `Assets/Graphic/Characters/`）、角色索引、朝向、图案。
- 触发器/优先级：下拉。
- 可穿过：勾选框（`through`）。默认不勾选（NPC 挡住玩家）；场景切换事件勾选后玩家能踩上去，配合「玩家接触」触发器。
- 执行内容：公共事件下拉（显示编号与名称）+「编辑公共事件」按钮；新建页面时自动建一个同名公共事件并填好编号，页面只存编号。
- 命令行编辑在公共事件编辑器里进行（见下）。

### 公共事件编辑器

- 左侧列表（编号、名称、类型、触发器、开关）、右侧名称/类型/触发器/开关 + 命令行或脚本编辑；命令行组件与地图事件共用。
- 命令行列表：显示缩进层级；按钮：插入（命令选择器，列出「事件命令」类的数据项，按 note 分组）、编辑（按属性自动生成表单）、删除、上移、下移。
- 条件分支：插入时自动生成 `if` + `endIf`，可在分支内插命令、在 `if`/`else` 之间切换；缩进由编辑器维护，不允许手改。
- 公共事件命令：选好公共事件后，按参数表生成实参行，返回值选变量。

## 运行时

模块划分：

- `src/runtime/interpreter.ts`：解释器。`frames` 是调用栈（每帧命令列表 + 下标）；`run()` 是 async 循环，处理器返回的 Promise 会让它挂起；`callCommonEvent()` 压栈、`jumpIfFalse()/skipElse()` 处理分支跳转。
- `src/runtime/commands.ts`：处理器表 `HANDLERS`，按命令 `key` 分发；`commandParam()` 按命令类属性 label 取参数。
- `src/runtime/event.ts`：事件实例。`page(game)` 从最后一页往前找第一个条件满足的页。
- `src/runtime/conditions.ts`：条件求值（开关 / 变量 / 数据项属性），以及 `systemClass()`、`readItemValue()` 等数据查询。
- `src/runtime/script.ts`：脚本公共事件的编译（`new Function('game','args',body)`）、参数绑定与返回值写变量。
- `src/runtime/game.ts`：持有 `events`、`switches`、`variables`、`interpreter`、`message`、`pendingTransfer`；每帧检测触发器、推进等待与移动。
- `src/runtime/renderer.ts`：按优先级把事件与玩家排序绘制；事件图形用角色图切帧（48×48、3×4 图案、4×2 区块）。
- `src/runtime/GameRuntime.vue`：消息窗、转场遮罩、确认键、脚本错误遮罩、HUD。

关键行为：

- 页面启动：选中页后按 `commonEventId` 找到公共事件，压栈执行；编号为 0 的页不执行。
- 显示文字：把「内容」按行拆开，弹出消息窗，等待确认键（Z / 回车 / 空格）。
- 场所移动：淡出 240ms → 切到目标场景、玩家放到目标格、重建世界、相机 `snapCamera` → 淡入；开关/变量/玩家状态保留。
- 等待：按帧倒计时（`dt * 60`）。
- 公共事件：命令列表压栈执行；脚本类型直接 await，返回值写变量；递归深度上限未加（E3）。
- 条件分支：`if` 按条件列表求值，不成立时跳到同缩进的 `else` 或 `endIf`；`indent` 决定归属。
- 自动执行：每帧在没有解释器时检查，执行完自然回到检查；死循环风险由「条件变化」保证。
- 并行处理：未实现（E3）。

## 文件与模块清单

- `src/types.d.ts`：`Event`、`EventPage`、`EventCondition`、`Command`、`CommonEvent`、`ScriptParam`；属性类型加 8（公共事件）；`DataClass.kind/key`。
- `src/project/reader.ts`：`normalizeEvent/normalizeEventPage/normalizeCommand/normalizeCommonEvent`，读项目时补齐旧数据。
- `src/store/index.ts`：`commonEvent` 改为 `CommonEvent[]`。
- `src/runtime/interpreter.ts`、`commands.ts`、`event.ts`、`conditions.ts`、`script.ts`：新增。
- `src/runtime/game.ts`、`renderer.ts`、`GameRuntime.vue`：接入事件、消息窗、转场、确认键。
- `template/Data/SystemDB.json`：8 个命令类、开关类、变量类。
- `template/Data/CommonEvent.json`：示例公共事件「向导」。
- `template/Scene/Map_0000.json`：引用该公共事件的地图事件。
- 尚未做（E2）：`src/views/Scene.vue` 的事件页签/事件编辑页、`src/views/CommonEvent.vue`、`Database.vue` 的类型 8 控件、`CommandList/CommandForm/ConditionList` 组件。

## 里程碑

| 阶段 | 内容                                                                 | 验收                                               |
| ---- | -------------------------------------------------------------------- | -------------------------------------------------- |
| E0   | 本设计文档                                                           | 文档评审通过                                       |
| E1   | 数据模型与命令/开关/变量类、条件求值、解释器与 8 个处理器、消息窗与场所移动、脚本公共事件运行时；模板项目放一个公共事件和引用它的地图事件 | 已完成（`RUNTIME_SMOKE_OK`：行动键触发、文字、开关、脚本传参返回 42、场所移动） |
| E2   | 事件编辑器（列表、条件列表、命令行与自动表单）与公共事件编辑器（命令列表 / 脚本两种模式） | 能在编辑器里建事件、写命令、定义脚本参数并保存 |
| E3   | 条件分支完整交互、变量、独立开关、玩家接触/并行处理、公共事件的自动/并行 | 条件分支与并行事件可用                             |
| E4   | 二期命令：选项、变量运算、移动路线、音频、图片                       | 按需排期                                           |

E1 之前不做场景切换的运行时硬编码；「场所移动」只作为事件命令实现。

窗口样式与「显示文字」的样式参数（W1）先于 E2 编辑器落地，见 `docs/window-system.md`；E2 的命令表单会自动带出「窗口样式」下拉。

## 取舍与待定

- 取舍：数据驱动命令让「加命令」只需改数据库 + 注册处理器，表单自动生成；代价是属性定义与命令语义分离，解释器仍要写处理器，动态参数（公共事件实参、条件分支）要约定 `extra` 字段。
- 事件页只引用公共事件（Wolf 式），简单逻辑也要先建公共事件；编辑器用「新建页自动建同名公共事件」抵消这一步。
- 不兼容 RMMZ 的命令编号与页面结构；以后要导入 RMMZ 地图，需要一层「RMMZ code → 命令 key」的转换（二期）。
- 事件图形的图块模式（`tileId`）需要支持自动图块，二期再定。
- 事件移动路线会引入事件自身的移动与碰撞，和玩家移动共用一套逻辑，二期拆。
- 独立开关、物品条件、事件接触在 E3 之后按需补。
