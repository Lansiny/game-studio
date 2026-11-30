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
    Graphic/{Animation,Background,Character,Cover}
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
2. 场景按数组顺序遍历，用 `scene[i].id` 生成文件名 `Scene/Map_<4 位补零>.json`。

> 现状约束：数组下标（打开时）和 `id`（保存时）必须是同一套编号；`id` 目前等于数组下标，也等于文件名序号。

## DataClass（数据类）

`GameDB` / `StoreDB` / `SystemDB` 都是 `DataClass[]`：

| 字段         | 类型   | 说明                                                          |
| ------------ | ------ | ------------------------------------------------------------- |
| `id`         | number | 在数组中的序号，插入时取 `length`，粘贴时保留目标位置的 id     |
| `label`      | string | 类名                                                          |
| `note`       | string | 注释（可多行）                                                |
| `namingMode` | 0 / 1  | 0 手动命名；1 参照 `copyClass` 的数据项名称                   |
| `copyClass`  | number | `namingMode === 1` 时参照的类下标                             |
| `attr`       | array  | 属性定义，见下                                                |
| `itemList`   | array  | 数据项，见下                                                  |

### 属性（`attr[i]`）

| 字段            | 说明                                                             |
| --------------- | ---------------------------------------------------------------- |
| `id`            | 与数组下标相同                                                   |
| `label`         | 属性名；**空名称的属性不参与编辑模式的显示**                     |
| `note`          | 注释                                                             |
| `type`          | 0 禁用 / 1 数值 / 2 字符串 / 3 开关 / 4 资源路径 / 5 数据项选择 / 6 自定义选项 / 7 场景选择 |
| `defaultValue`  | 新建数据项时的初值，类型切换时重置（见下表）                     |
| `constraintDir` | 仅 `type === 4`：`Assets` 下的相对目录，用 `/` 分隔，用于限制可选资源 |
| `quoteClass`    | 仅 `type === 5`：被引用的数据类下标（不是类 id）                 |
| `options`       | 仅 `type === 6`：选项名称数组，数据项里存的是选项下标            |

切换属性类型时 `defaultValue` 的重置规则（`Database.vue` 的 `handleChangeAttrType`）：

| type | 0    | 1   | 2  | 3   | 4  | 5   | 6   | 7                    |
| ---- | ---- | --- | -- | --- | -- | --- | --- | -------------------- |
| 初值 | null | 0   | '' | 0   | '' | 0   | 0   | 不重置（保留旧值）   |

### 数据项（`itemList[j]`）

| 字段    | 说明                                             |
| ------- | ------------------------------------------------ |
| `id`    | 与数组下标相同                                   |
| `label` | 数据项名称                                       |
| `note`  | 注释                                             |
| `value` | **与 `attr` 按下标一一对应的取值数组**           |

`value` 与 `attr` 的对齐规则是当前结构的核心约束：

- 新增属性：往该类**所有**数据项的 `value` 末尾 `push('')`（不是 `defaultValue`）。
- 删除属性：所有数据项的 `value` 末尾 `pop()`。
- 新增数据项：按每个 `attr.defaultValue` 依次填充 `value`。
- 因此 `value.length` 应恒等于 `attr.length`；`value[k]` 属于 `attr[k]`。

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
  "event": [{ "id": 0 }] // 格子事件，元素目前只有 id
}
```

- `tileList` 长度 = `width * height`，元素是瓦片编号，`0` 表示空。
- `mapImgPath` 是 `Assets` 下相对路径；`isTileMap === 0` 时按层各用一张整图。
- 场景层数没有字段约束：项目模板 `Map_0000.json` 是 **5 层**，而 `settings.sceneTemplate` 新建时是 **3 层**。

## SystemConfig（游戏基本设置）

```json
{ "gameTitle": "新建项目", "width": 768, "height": 576, "maxFPS": 60, "minFPS": 12 }
```

`gameTitle` 会拼到窗口标题里（`<gameTitle> - Game Studio`）。

## 模板项目里的数据

`template/Data` 是作者手写的示例，用来表达目标游戏系统的形状：

- **GameDB**：`0 角色`（全名/昵称/初始等级/最高等级/职业→引用类 1）、`1 职业`（描述）；角色 3 条、职业 3 条。
- **StoreDB**：`0 (VN)数值`、`1 (VS)字符串`、`2 (VB)开关` —— 三种全局变量的占位类。
- **SystemDB**：20 个类（下标 0–19），其中 12 个是空占位（只有一行空属性）。有内容的：

| id  | 类名         | 属性要点                                                                 |
| --- | ------------ | ------------------------------------------------------------------------ |
| 0   | 场景设置列表 | 地图ID(type7)、启用网格编辑(type3)、地图元件集(type1)、远景图像(type5→类8)、远景横/纵速度(type1)、遮罩图像(type5→类9)、遮罩横/纵速度(type1)、BGM(type5→类3)、BGS(type5→类4)，另有两行空属性 |
| 3   | BGM列表      | 资源路径(type4, `Audio\BGM`)                                             |
| 4   | BGS列表      | 资源路径(type4, `Audio\BGS`)                                             |
| 5   | ME列表       | 资源路径(type4, `Audio\ME`)                                              |
| 6   | SE列表       | 资源路径(type4, `Audio\SE`)                                              |
| 8   | 远景列表     | 资源路径(type4, `Graphic\Background`)                                    |
| 9   | 遮罩列表     | 图像路径(type4, `Graphic\Cover`)                                         |
| 10  | 字体颜色列表 | R/G/B(0~255)、A(0~1)，均为数值                                          |
| 12  | 位置列表     | 地图ID(type7)、X(type1)、Y(type1)                                        |

- **Tileset.json / CommonEvent.json**：空数组。
- **Scene**：只有 `Map_0000.json` 一张 3×3、5 层的空地图。
