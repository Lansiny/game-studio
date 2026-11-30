# 游戏基本设置

`Data/SystemConfig.json` 是编辑器和游戏运行时共用的全局配置。编辑器入口：顶部工具栏最右侧的齿轮按钮，或菜单「游戏 → 游戏基本设置」。

## 字段

| 字段           | 默认 | 说明                                                                 |
| -------------- | ---- | -------------------------------------------------------------------- |
| `gameTitle`    | `''` | 游戏标题；同时拼进编辑器窗口标题 `<gameTitle> - Game Studio`          |
| `width`        | 768  | 游戏画面宽（像素），320–3840                                          |
| `height`       | 576  | 游戏画面高（像素），240–2160                                          |
| `maxFPS`       | 60   | 运行帧率上限，1–240                                                   |
| `minFPS`       | 12   | 运行帧率下限，1–240；不能大于上限                                     |
| `tileWidth`    | 48   | 图块宽，**只支持 32 / 48**                                            |
| `tileHeight`   | 48   | 图块高，跟随 `tileWidth`（正方形图块）                                |
| `startSceneId` | 0    | 运行时出生场景，`Scene` 数组下标                                      |
| `startX`       | 0    | 出生格坐标 x，0..场景宽-1                                             |
| `startY`       | 0    | 出生格坐标 y，0..场景高-1                                             |
| `playerClass`  | 0    | 玩家角色所在数据类（`GameDB` 下标）                                   |
| `playerItem`   | 0    | 该数据类里的数据项下标                                                |
| `moveSpeed`    | 4    | 角色移动速度（格/秒），0.5–20，步长 0.5                               |

```jsonc
{
  "gameTitle": "新建项目",
  "width": 768,
  "height": 576,
  "maxFPS": 60,
  "minFPS": 12,
  "tileWidth": 48,
  "tileHeight": 48,
  "startSceneId": 0,
  "startX": 0,
  "startY": 0,
  "playerClass": 0,
  "playerItem": 0,
  "moveSpeed": 4
}
```

## 运行时怎么用

- 窗口 / 画布尺寸取 `width × height`；图块尺寸取 `tileWidth / tileHeight`。
- 进游戏后按 `startSceneId` 读场景，角色放在 `startX, startY`，镜头跟随，移动速度按 `moveSpeed` 格/秒换算。
- 角色属性从 `GameDB[playerClass].itemList[playerItem]` 取；行走图字段等「角色资源」之后再定。
- 帧率约束交给运行时的渲染循环。

## 编辑器里的约束

- 图块尺寸只给 `32 × 32` 和 `48 × 48` 两个选项，不开放自由输入；读取到其他值时按 48 处理。
- 场景编辑器画布格子尺寸、网格、「适应窗口」都跟随这里的图块尺寸；改动后已打开的场景会立即按新尺寸重绘。
- 新建元件集时，单块尺寸取当前图块尺寸；已有元件集保留自己记录的单块尺寸（它是切图来源），不会被全局设置强行改写。
- 出生坐标按当前起始场景的宽高夹取；换场景时也会把坐标夹回范围内。
- 编辑 200ms 防抖写回 store 并置未保存标记；落盘走全局「全部保存」/ Ctrl+S。
- 老项目的 `SystemConfig.json` 缺字段时，`readProject` 与 `loadProject` 都会按 `src/settings.ts` 的 `systemConfigTemplate` 补默认值。

## 未实现

- 角色行走图 / 脸图、初始装备等角色资源字段。
- 字体、音量、存档槽数量。
- 游戏测试（从编辑器直接启动运行时并跳到出生点）。
