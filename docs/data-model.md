# 数据模型

编辑器的“项目”就是一个普通目录，游戏运行时直接读这些 JSON。`template/` 是标准样板。

## 目录约定

```
<项目根>/
  game.project            项目状态（当前模板内容为 `{}`，解析后整体存进 store 的 projectStatus）
  Data/
    GameDB.json           游戏数据库     -> store.data.gameDB
    StoreDB.json          储存数据库     -> store.data.storeDB
    SystemDB.json         系统数据库     -> store.data.systemDB
    CommonEvent.json      公共事件       -> store.data.commonEvent
    Tileset.json          地图元件集     -> store.data.tileset
    SystemConfig.json     游戏基本设置   -> store.data.systemConfig
  Scene/
    Map_0000.json         一个文件一个场景，文件名 4 位补零
    Map_0001.json
  Assets/                 资源根目录，所有资源路径都相对它
    Audio/{BGM,BGS,ME,SE}
    Graphic/{Animations,Characters,Parallaxes,Cover,Tilesets}
    Video/
  Font/                   游戏用字体
```

**打开**（`store.commit('openProject')`）：

1. 用户选 `*.project` 文件；取其所在目录为 `prefixPath`。
2. 递归扫描整个目录，得到“相对文件名 → 绝对路径”的树（`state.assetsPath` 存 `Assets` 子树的路径表）。
3. `Data/` 下 6 个文件按 **固定文件名** 取（缺一个就抛异常）。
4. `Scene/` 下按文件名里的数字填数组：`Map_0007.json` → `scene[7]`。文件名不连续时数组会有空洞。

**保存**（`store.commit('saveProject')`）：

1. `game.project` 和 6 个 `Data/*.json` 直接覆盖。
2. 场景按数组顺序重排 `id`（`scene[i].id = i`），再重写成 `Scene/Map_<4 位补零>.json`。
3. 删掉 `Scene/` 下序号 ≥ 场景数量的 `Map_NNNN.json`，避免删掉场景后旧文件在下次打开时复活。

> 打开时按文件名里的数字填数组（文件不连续就会留空洞），保存时按数组顺序重排 `id` 并重写文件名，两边最终一致。

## DataClass（数据类）

`GameDB` / `StoreDB` / `SystemDB` 都是 `DataClass[]`：

| 字段         | 类型   | 说明                                                          |
| ------------ | ------ | ------------------------------------------------------------- |
| `id`         | number | 在数组中的序号，插入 / 删除类后统一重排                       |
| `label`      | string | 类名                                                          |
| `note`       | string | 注释（可多行）                                                |
| `namingMode` | 0 / 1  | 0 手动命名；1 参照 `copyClass` 的数据项名称                   |
| `copyClass`  | number | `namingMode === 1` 时参照的类下标；类增删时自动位移，被删时归 0 |
| `attr`       | array  | 属性定义，见下                                                |
| `itemList`   | array  | 数据项，见下                                                  |

### 属性（`attr[i]`）

| 字段            | 说明                                                             |
| --------------- | ---------------------------------------------------------------- |
| `id`            | 类内唯一编号，新属性取现有最大 id + 1，删除后不再复用            |
| `label`         | 属性名；**空名称的属性不参与编辑模式的显示**                     |
| `note`          | 注释                                                             |
| `type`          | 0 禁用 / 1 数值 / 2 字符串 / 3 开关 / 4 资源路径 / 5 数据项选择 / 6 自定义选项 / 7 场景选择 |
| `defaultValue`  | 新建数据项时的初值，类型切换时重置（见下表）                     |
| `constraintDir` | 仅 `type === 4`：`Assets` 下的相对目录，用 `\` 分隔（如 `Graphic\Parallaxes`），用于限制可选资源 |
| `quoteClass`    | 仅 `type === 5`：被引用的数据类下标（不是类 id）；类增删时自动位移，被删时归 0 |
| `quoteDB`       | 仅 `type === 5`：被引用类所在的数据库，`gameDB` / `storeDB` / `systemDB`；省略或空表示当前数据库。跨库引用不参与本库的类增删位移 |
| `options`       | 仅 `type === 6`：选项名称数组，数据项里存的是选项下标            |

切换属性类型时 `defaultValue` 的重置规则（`Database.vue` 的 `handleChangeAttrType`）：

| type | 0    | 1   | 2  | 3   | 4  | 5   | 6   | 7   |
| ---- | ---- | --- | -- | --- | -- | --- | --- | --- |
| 初值 | null | 0   | '' | 0   | '' | 0   | 0   | 0   |

### 数据项（`itemList[j]`）

| 字段    | 说明                                             |
| ------- | ------------------------------------------------ |
| `id`    | 与数组下标相同，插入 / 删除后重排                |
| `label` | 数据项名称                                       |
| `note`  | 注释                                             |
| `value` | 取值对象，键是属性 `id`，值是该属性在这条数据项上的取值 |

`value` 是普通对象，不再与 `attr` 按下标对齐：

- 新增属性：给该类所有数据项补上 `value[新属性 id] = 该属性 defaultValue`。
- 删除属性：从所有数据项的 `value` 里删掉这个键。
- 新增数据项：按属性表逐项填默认值。
- 属性改名、调整顺序都不影响已存的取值。
- type 5 / type 6 / 场景选择的取值是**目标列表的下标**：插入 / 删除目标项时引用值会整体位移，被删目标的引用归 0。

## 场景（Scene）

`Scene/Map_NNNN.json` 一个文件一个场景：

```jsonc
{
  "id": 0,
  "name": "新建地图",
  "isTileMap": 1,        // 1 网格地图；0 单图模式（每层一张整图）
  "tilesetId": 0,        // 网格地图使用的元件集下标
  "width": 3,            // 单位：格
  "height": 3,
  "layer": [             // 自下而上叠放
    { "mapImgPath": null, "tileList": [0, 0, 0, 0, 0, 0, 0, 0, 0] }
  ],
  "event": [             // 地图事件，见 docs/event-system.md
    {
      "id": 1,
      "name": "向导",
      "x": 11,
      "y": 7,
      "pages": [
        {
          "conditions": [],          // 条件列表，空 = 无条件
          "graphic": { "characterName": "Graphic\\Characters\\rmmv_character\\Actor1.png", "characterIndex": 0, "direction": 2, "pattern": 0, "tileId": 0 },
          "trigger": 1,              // 0 决定键 / 1 玩家接触 / 2 事件接触 / 3 自动执行 / 4 并行处理
          "priority": 1,             // 0 在玩家下方 / 1 同层 / 2 在玩家上方
          "through": false,          // true 可穿过；同层且 false 的事件会挡住玩家
          "commonEventId": 1         // 执行内容：公共事件编号，0 表示空页
        }
      ]
    }
  ]
}
```

- `tileList` 长度 = `width * height`，元素是瓦片编号：`0` 表示空，`n`（≥1）对应所用元件集的第 `n - 1` 块（编号按行优先，见下）；元件集是 A2 时对应第 `n - 1` 组。
- `tilesetId` 是 `Data/Tileset.json` 数组的下标，只在 `isTileMap === 1` 时有意义。
- 场景格子尺寸暂固定 48×48，之后跟随「游戏基本设置」的图块尺寸；场景本身不存格尺寸，与元件集的块尺寸是两回事（目前恰好都是 48）。
- `mapImgPath` 是 `Assets` 下相对路径；`isTileMap === 0` 时按层各用一张整图。
- 场景层数没有字段约束：项目模板 `Map_0000.json` 与 `settings.sceneTemplate` 都是 **5 层**（层数由数据决定，编辑器不校验）。
- 事件页不存命令，只存 `commonEventId`；命令放在 `Data/CommonEvent.json` 里（Wolf 式）。

## 公共事件（CommonEvent）

`Data/CommonEvent.json` 是 `CommonEvent[]`：

```jsonc
{
  "id": 1,
  "name": "向导",
  "kind": 0,            // 0 命令列表 / 1 脚本
  "trigger": 0,         // 0 无 / 1 自动执行 / 2 并行处理
  "switchId": 0,        // 自动/并行时用哪个开关启停
  "params": [],         // 参数：{ name, type, default }，最多 8 个
  "locals": [],         // 局部变量：每次调用重置，最多 16 个
  "returns": [],        // 返回值描述
  "returnSource": { "scope": 0, "index": 0 }, // 命令型返回来源：0 参数 / 1 局部变量 / 2 常量
  "commands": [         // kind 0
    { "key": "text", "indent": 0, "value": { "1": "旅行者", "2": "欢迎来到 Game Studio。", "3": 0, "4": 0 } },
    { "key": "wait", "indent": 0, "value": { "1": 30 } }
  ],
  "script": { "body": "" } // kind 1
}
```

- 命令实例是 `{ key, indent, value, extra? }`：`key` 对应系统数据库里命令类的 `key`，`value` 按该类的属性 id 存参数。
- 参数/局部变量/返回值放在公共事件顶层（早期版本在 `script` 里，读取时自动迁移）。
- 属性带 `allowRef: true` 时，命令的 `value` 可以是常量，也可以是引用 `{ "source": "param" | "local", "index": 0 }`；编辑器给这类字段显示「常量 / 参数·名 / 局部·名」来源切换。
- 条件分支由 `if` / `else` / `endIf` 三条命令和 `indent` 组成；`extra.conditions` 存条件列表。
- 脚本公共事件的 `body` 是函数体，签名为 `function (game, args)`；`args` 按参数表顺序传入，局部变量通过 `game.getLocal(name)` / `game.setLocal(name, value)` 读写；详见 `docs/event-system.md`。

## Tileset（地图元件集）

`Data/Tileset.json` 是 `Tileset[]`，一套元件集对应一张图集：

```jsonc
{
  "id": 0,
  "name": "野外",
  "image": "Graphic\\Tilesets\\rmmv_tilesets\\B_outside.png",
  "tileWidth": 48,
  "tileHeight": 48,
  "margin": 0,
  "spacing": 0,
  "columns": 16,
  "rows": 12,
  "kind": 0,
  "passability": [0, 0, 9, 15],
  "animation": []
}
```

- 块编号行优先：`index = row * columns + column`；场景 `tileList` 存 `index + 1`（0 留给空）。
- `image` 相对 `Assets/`，用 `\` 分隔，推荐放在 `Graphic\Tilesets\`。
- `rows` 由图片高度与切分参数推算；`passability` 长度 = `rows * columns`（A2 按组，长度 = 组数），每项是四方向阻挡掩码：`1` 下、`2` 左、`4` 右、`8` 上，`0` 四面可走、`15` 四面全堵。`animation` 是预留字段。
- `kind`：`0` 普通元件（B/C 物件），`2` A2 地面（2×3 组，768×576 = 32 组），`3` A3 屋顶 / 外墙（2×2 组，768×384 = 32 组），`4` A4 迷宫墙（墙顶 3 行 / 墙侧 2 行交替分带，768×720 = 8×6 带 = 48 组）；自动图块的 `tileList` 存组编号，显示时按邻居拼四角或四边。
- 模板项目的 `Tileset.json` 有一条「室外草地」：`A2_outside.png`，`kind = 2`，16×12 图块（8×4 = 32 组），第 24 组灌木和第 32 组池塘的通行度是 15（四面全堵）。
- 模板里的示例素材在 `Assets/Graphic/Tilesets/rmmv_tilesets/`，是 RPG Maker MV 的 48×48 图集，按 `<主题>_<用途>.png` 命名；各类别的含义见 `tileset-editor.md` 的「素材分类与命名」。

编辑器的完整说明见 `tileset-editor.md`。

## SystemConfig（游戏基本设置）

```jsonc
{
  "gameTitle": "新建项目",
  "gameVersion": "0.1.0",
  "width": 768,          // 从常见分辨率列表里选
  "height": 576,
  "fps": 60,             // 只支持 30 / 60
  "tileWidth": 48,       // 只支持 32 / 48
  "tileHeight": 48,
  "startSceneId": 0,     // 运行时出生场景下标
  "startX": 0,
  "startY": 0,
  "playerClass": 0,      // 玩家角色所在数据类（GameDB 下标）
  "playerItem": 0,
  "playerStep": 1,       // 1 一格 / 0.5 半格
  "eventStep": 1,
  "fontFamilies": ["Microsoft YaHei UI", "Microsoft YaHei", "SimHei", "sans-serif"],
  "playerSpeedLevel": 2, // 系统数据库「移动速度」类里的档位下标
  "eventSpeedLevel": 2
}
```

- `gameTitle` 会拼到窗口标题里（`<gameTitle> - Game Studio`）。
- 图块尺寸同时决定场景编辑器画布格子、新建元件集的默认块尺寸和运行时的图块大小。
- 移动速度本身不在这里，而是定义在系统数据库的「移动速度」类里（六个档位）；这里只存玩家 / 事件的默认档位下标。
- 老项目缺字段时按 `src/settings.ts` 的 `systemConfigTemplate` 补默认值；`tileWidth / tileHeight` 不是 32 / 48 时按 48 处理，旧的 `maxFPS / minFPS / moveSpeed` 会迁移。
- 字段与编辑器行为的完整说明见 `game-settings.md`。

## 模板项目里的数据

`template/Data` 是作者手写的示例，用来表达目标游戏系统的形状：

- **GameDB**：`0 角色`（全名/昵称/初始等级/最高等级/职业→引用类 1/行走图(type4, `Graphic\Characters`)/行走图格式(type5→系统数据库类 21)/行走图区块(type1)）、`1 职业`（描述）；角色 3 条、职业 3 条。
- **StoreDB**：三个全局变量类：`0 (VN)数值`（`kind: "variable"`，属性「数值」= 初始值）、`1 (VS)字符串`（字符串变量，运行时未接）、`2 (VB)开关`（`kind: "switch"`，属性「是否开启」= 初始状态）。数据项 = 一个全局变量/开关，数据项 id 就是运行时编号；模板里有「示例变量」「选项结果」「示例开关」。
- **SystemDB**：34 个类（下标 0–33），其中 11 个是空占位（只有一行空属性）。有内容的：

| id  | 类名         | 属性要点                                                                 |
| --- | ------------ | ------------------------------------------------------------------------ |
| 0   | 场景设置列表 | 地图ID(type7)、启用网格编辑(type3)、地图元件集(type1)、远景图像(type5→类8)、远景横/纵速度(type1)、遮罩图像(type5→类9)、遮罩横/纵速度(type1)、BGM(type5→类3)、BGS(type5→类4)，另有两行空属性 |
| 3   | BGM列表      | 资源路径(type4, `Audio\BGM`)                                             |
| 4   | BGS列表      | 资源路径(type4, `Audio\BGS`)                                             |
| 5   | ME列表       | 资源路径(type4, `Audio\ME`)                                              |
| 6   | SE列表       | 资源路径(type4, `Audio\SE`)                                              |
| 8   | 远景列表     | 资源路径(type4, `Graphic\Parallaxes`)                                    |
| 9   | 遮罩列表     | 图像路径(type4, `Graphic\Cover`)                                         |
| 10  | 字体颜色列表 | R/G/B(0~255)、A(0~1)，均为数值                                          |
| 12  | 位置列表     | 地图ID(type7)、X(type1)、Y(type1)                                        |
| 20  | 移动速度     | 速度(type1, 格/秒)；六个数据项 = 六个档位（默认 1/2/4/6/8/12）            |
| 21  | 精灵图格式   | 帧宽/帧高/区块列数/区块行数/图案列数/图案行数(type1)、行走动画(type3)、方向数(type1)、是否偏移(type3)；六条预设见下 |
| 22–29 | 事件命令   | 每个类一种命令：`kind: "command"`、`key` 稳定标识、属性即命令参数；见 `docs/event-system.md` |
| 30  | 窗口样式     | `kind: "window"`；类型/窗口图片/四边边距/填充方式/背景色/透明度/边框/字号/行高/文字颜色/内边距/对齐；默认样式用 `Graphic\System\WindowBase.png` 九宫格，四边 6px；见 `docs/window-system.md` |
| 31  | 关闭窗口     | `kind: "command"`、`key: "closeWindow"`，无参数                          |
| 32  | 显示选项     | `kind: "command"`、`key: "choice"`；选项/取消项/取消时返回值/窗口样式(type5→类30)/位置/背景/结果变量(type5→储存数据库类0)；见 `docs/window-system.md` |
| 33  | 局部变量操作 | `kind: "command"`、`key: "localVar"`；目标(type10 参数/局部变量)、操作(赋值/加/减/乘/除)、值(可引用)；读写当前调用的作用域 |

### 角色行走图（精灵图格式）

一张行走图按三层切：

1. **区块**：整张图按「区块列数 × 区块行数」切成若干角色，区块编号从 0 开始，从左到右、从上到下数。
2. **图案**：每个区块里按「图案列数 × 图案行数」切帧，帧尺寸由「帧宽 / 帧高」给出。
3. **帧坐标**：`x = (区块列 + 图案列) * 帧宽`，`y = (区块行 + 图案行) * 帧高`。

方向按 RMMZ 约定：图案行 0 下、1 左、2 右、3 上；行走时图案列按 `0 → 1 → 2 → 1` 循环，停下显示中间帧（列 1）；「行走动画」关闭时始终显示中间帧。

格式里的「图案行数」是**几何行数**，决定一个区块在图上占多高（48×48 的标准图是 4 行，区块高 192）；「方向数」决定**渲染时是否按朝向换行**：1 始终画第一行，4 按朝向取行。渲染任何角色时每帧都只画 3 列 × 1 行，区别只在换不换行——NPC、宝箱、灯光、原地动画都是 1，只有可四方向移动的角色/事件才是 4。「是否偏移」开启时绘制整体向上偏移 6px（常量 `characterOffsetY` 在 `src/settings.ts`），让角色看起来站在格子上；关闭则按格子底边对齐。

`SystemDB` 的「精灵图格式」预设：

| id  | 名称                   | 帧宽×帧高 | 区块 | 图案 | 动画 | 方向数 | 偏移 |
| --- | ---------------------- | --------- | ---- | ---- | ---- | ------ | ---- |
| 0   | 标准 48×48（8 角色）   | 48×48     | 4×2  | 3×4  | 开   | 4      | 开   |
| 1   | 标准无动画 48×48（8 角色） | 48×48 | 4×2  | 3×4  | 关   | 1      | 关   |
| 2   | 大怪物 96×96（4 角色） | 96×96     | 1×4  | 3×1  | 开   | 1      | 开   |
| 3   | 大怪物 120×120（4 角色） | 120×120 | 1×4  | 3×1  | 开   | 1      | 开   |
| 4   | 大门 144×96（单角色）  | 144×96    | 1×1  | 3×4  | 关   | 1      | 关   |
| 5   | 水晶 48×96（32 角色）  | 48×96     | 4×8  | 3×1  | 关   | 1      | 关   |

`template/Assets/Graphic/Characters/rmmv_character` 下的素材对应关系：

- 576×384、无前缀 → 格式 0；带 `!`（不播行走动画）→ 格式 1。
- 576×768 → 格式 5（4×8 区块，单帧 48×96）。
- 288×384（`$BigMonster1`）→ 格式 2；360×480（`$BigMonster2`）→ 格式 3。
- 432×384（`!$Gate1`、`!$Gate2`）→ 格式 4。

角色数据项只存三个字段：「行走图」（Assets 相对路径）、「行走图格式」（系统数据库「精灵图格式」的类下标）、「行走图区块」（区块编号）。跨库引用按类下标记录，在系统数据库里增删类会让引用错位，需要回到角色属性里重选。

同一张 48×48 的图里可能混排两种素材：3 列 × 4 行是四方向行走（如 `Actor1.png`），3 列 × 1 行是原地帧动画（如 `!Flame.png` 里的火焰、`!Chest.png` 里的宝箱）。这类图需要建两条几何相同的格式（帧尺寸、区块、图案列数一致，只有「方向数 / 是否偏移 / 行走动画」不同），角色按自己用到的行为引用对应格式。

- **Tileset.json**：一条「室外草地」（A2_outside，kind 2，32 组）；**CommonEvent.json**：示例公共事件「向导」「选项示例」「问候（参数）」「加法（局部变量 + 返回）」。
- **Scene**：只有 `Map_0000.json` 一张 20×15、5 层的初始地图：第 0 层草地 + 十字沙路，第 1 层放池塘（第 32 组）和几丛灌木（第 24 组），其余层为空；出生点 (10, 7)；(11, 7) 放了一个「向导」事件（决定键触发、不可穿过，挡住玩家）。
