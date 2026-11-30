# 配置与文案

## 文案

界面文案是**直接写在组件里的中文字面量**，没有语言包、没有语言切换入口：

- 菜单标签在 `App.vue` 的 `data()` 里定义。
- 按钮、占位符、悬停提示散在 `Database.vue` / `Scene.vue` 的模板里。

加文案就是改组件；不需要考虑翻译与同步。

## settings.js

编辑器常量与空模板，被各视图 `mounted` 时读取。

| 常量                        | 值                   | 用途                                   |
| --------------------------- | -------------------- | -------------------------------------- |
| `defaultTitle`              | `'Game Studio'`      | 窗口标题后缀                           |
| `MaxDataClassQuantity`      | `1000`               | 单个库的类数量上限                     |
| `MaxDataItemQuantity`       | `10000`              | 单个类的数据项上限                     |
| `MaxDataAttrQuantity`       | `1000`               | 单个类的属性上限                       |
| `MaxDataAttrOptionQuantity` | `100`                | 单个自定义选项属性的选项数上限         |
| `MaxSceneQuantity`          | `10000`              | 场景数量上限（文件名 4 位补零的由来）  |
| `MaxTileMapSize`            | `200`                | 场景宽/高的格数上限                    |

另有三个结构模板：

- `dataClassTemplate`：新建类 / 数据项 / 属性时的空壳。默认带 1 个空属性（`type: 0`）、1 个只有 `[null]` 的数据项。
- `sceneTemplate`：新建场景时的默认值（20×15、`isTileMap: true`、3 层）。

`dataClassTemplate` 是**全局单例对象**：`Database.vue` 的「清空」会先把它的 `itemList[0]` 取出来再改（见 `QA.md`），改动会留在模板上，影响后续新建项。
