# 配置与文案

## 文案

界面文案是**直接写在组件里的中文字面量**，没有语言包、没有语言切换入口：

- 菜单标签在 `src/menu.ts` 的 `buildMenuTemplate` 里定义。
- 按钮、占位符、悬停提示散在 `Database.vue` / `Scene.vue` 的模板里。

加文案就是改组件；不需要考虑翻译与同步。

## settings.ts

编辑器常量与空模板（TypeScript，模板用 `satisfies` 约束到数据模型类型），被各视图 `mounted` 时读取。

| 常量                        | 值                   | 用途                                   |
| --------------------------- | -------------------- | -------------------------------------- |
| `defaultTitle`              | `'Game Studio'`      | 窗口标题后缀                           |
| `MaxDataClassQuantity`      | `1000`               | 单个库的类数量上限                     |
| `MaxDataItemQuantity`       | `10000`              | 单个类的数据项上限                     |
| `MaxDataAttrQuantity`       | `1000`               | 单个类的属性上限                       |
| `MaxDataAttrOptionQuantity` | `100`                | 单个自定义选项属性的选项数上限         |
| `MaxSceneQuantity`          | `10000`              | 场景数量上限（文件名 4 位补零的由来）  |
| `MaxTileMapSize`            | `200`                | 场景宽/高的格数上限                    |

有四个结构模板：

- `dataClassTemplate`：新建类 / 数据项 / 属性时的空壳。默认带 1 个空属性（`type: 0`）、1 个 `value` 为 `{}` 的数据项。
- `sceneTemplate`：新建场景时的默认值（20×15、`isTileMap: true`、5 层）。
- `tilesetTemplate`：新建元件集时的默认值（48×48、16 列、`kind: 0`）；实际新建时块尺寸取当前游戏基本设置的图块尺寸。
- `systemConfigTemplate`：`SystemConfig.json` 的默认值，用来给老项目补字段（标题、画面、图块 32/48、出生点、玩家角色、移动速度）。

模板是只读样板：各处用到时都先 `JSON.parse(JSON.stringify(...))` 深拷贝，不会改动模板本身。
