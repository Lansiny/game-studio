// 数据模型类型。只给编辑器（Volar / TS）做补全与检查，不参与构建。

/** 属性类型：0 禁用 / 1 数值 / 2 字符串 / 3 开关 / 4 资源路径 / 5 数据项选择 / 6 自定义选项 / 7 场景选择 / 8 公共事件；9 取值来源 / 10 局部变量选择 见事件命令 */
export type AttrType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

/** 属性取值：字符串、数值、开关（0/1）或引用下标 */
export type AttrValue = string | number | boolean | null

/** 命令参数引用：取当前公共事件帧的参数或局部变量 */
export interface ValueRef {
  source: 'param' | 'local'
  index: number
}

/** 命令参数的存储值：常量或引用 */
export type CommandValue = AttrValue | ValueRef

export interface Attr {
  /** 类内唯一编号，删除后不复用 */
  id: number
  label: string
  note: string
  type: AttrType
  defaultValue: AttrValue
  /** 仅 type 4：Assets 下的相对目录 */
  constraintDir: string
  /** 仅 type 5：被引用的数据类下标 */
  quoteClass: number
  /** 仅 type 5：被引用数据类所在的数据库；空表示当前数据库 */
  quoteDB?: 'gameDB' | 'storeDB' | 'systemDB' | ''
  /** 仅 type 6：选项名称 */
  options: string[]
  /** type 1/2 时允许改成取参数或局部变量 */
  allowRef?: boolean
}

export interface DataItem {
  id: number
  label: string
  note: string
  /** 键是属性 id */
  value: Record<number, AttrValue>
}

export interface DataClass {
  id: number
  label: string
  note: string
  /** 0 手动命名；1 参照 copyClass */
  namingMode: 0 | 1
  copyClass: number
  attr: Attr[]
  itemList: DataItem[]
  /** 事件系统用：普通数据类省略；command 事件命令定义 / switch 开关定义 / variable 变量定义 / window 窗口样式 */
  kind?: 'data' | 'command' | 'switch' | 'variable' | 'window'
  /** 仅 command：稳定标识，解释器按它找处理器，改类顺序不影响引用 */
  key?: string
}

export interface SceneLayer {
  /** isTileMap 为 false 时整层使用这张图 */
  mapImgPath: string | null
  /** 长度 = width * height，0 表示空 */
  tileList: number[] | null
}

export interface Scene {
  id: number
  name: string
  width: number
  height: number
  isTileMap: boolean | number
  tilesetId: number
  layer: SceneLayer[]
  event: Event[]
}

/** 页面条件：source 0 开关 / 1 变量 / 2 数据项属性 */
export interface EventCondition {
  source: 0 | 1 | 2
  /** source 0：系统数据库「开关」类的数据项 id */
  switchId: number
  /** source 1：系统数据库「变量」类的数据项 id */
  variableId: number
  /** source 2：数据所在数据库 / 数据类 id / 数据项 id / 属性 id */
  db: 'gameDB' | 'storeDB' | 'systemDB'
  classId: number
  itemId: number
  attrId: number
  /** 0 等于 / 1 大于等于 / 2 小于等于 / 3 大于 / 4 小于 / 5 不等于 */
  operator: 0 | 1 | 2 | 3 | 4 | 5
  value: AttrValue
}

export interface EventGraphic {
  /** Assets 下相对路径 */
  characterName: string
  /** 0..7，图集里的 4×2 个角色 */
  characterIndex: number
  /** 2 下 / 4 左 / 6 右 / 8 上 */
  direction: number
  /** 0..2 */
  pattern: number
  /** 二期：图块图形，0 表示用角色图 */
  tileId: number
}

export interface EventPage {
  conditions: EventCondition[]
  graphic: EventGraphic
  /** 0 决定键 / 1 玩家接触 / 2 事件接触 / 3 自动执行 / 4 并行处理 */
  trigger: 0 | 1 | 2 | 3 | 4
  /** 0 在玩家下方 / 1 同层 / 2 在玩家上方 */
  priority: 0 | 1 | 2
  /** true 表示可穿过（玩家能踩上去）；同层且不可穿过的事件会挡住玩家 */
  through: boolean
  /** 执行内容：公共事件编号，0 表示空页 */
  commonEventId: number
}

export interface Event {
  id: number
  name: string
  x: number
  y: number
  pages: EventPage[]
}

/** 事件命令实例：key 对应系统数据库「事件命令」类的 key，value 按该命令的属性 id 存 */
export interface Command {
  key: string
  /** 分支层级，编辑器维护 */
  indent: number
  value: Record<number, CommandValue>
  /** 动态参数：公共事件实参、条件分支的条件列表 */
  extra?: Record<string, unknown>
}

export interface ScriptParam {
  name: string
  /** 0 数字 / 1 字符串 / 2 布尔 / 3 任意 */
  type: 0 | 1 | 2 | 3
  default: AttrValue
}

export interface CommonEvent {
  id: number
  name: string
  /** 0 命令列表 / 1 脚本 */
  kind: 0 | 1
  /** 0 无 / 1 自动执行 / 2 并行处理 */
  trigger: 0 | 1 | 2
  /** 自动/并行时用来启停，指向「开关」类数据项，0 表示不用 */
  switchId: number
  /** 入参：每次调用绑定，命令型与脚本型共用 */
  params: ScriptParam[]
  /** 局部变量：每次调用新建作用域，初始值取 default */
  locals: ScriptParam[]
  /** 返回值声明；脚本型可多条，命令型最多一条 */
  returns: ScriptParam[]
  /** 命令型：事件结束时从参数/局部变量/常量取值回传调用方 */
  returnSource?: {
    scope: 0 | 1 | 2
    index?: number
    value?: AttrValue
  }
  commands: Command[]
  script: {
    body: string
  }
}

export interface SystemConfig {
  gameTitle: string
  /** 游戏版本号，显示用 */
  gameVersion: string
  /** 游戏画面尺寸（像素），只能从常见分辨率里选 */
  width: number
  height: number
  /** 帧率：30 或 60 */
  fps: number
  /** 图块像素尺寸，编辑器渲染与运行时共用；只支持 32 / 48 */
  tileWidth: number
  tileHeight: number
  /** 运行时起始位置：场景下标 + 格坐标 */
  startSceneId: number
  startX: number
  startY: number
  /** 玩家角色：GameDB 的数据类下标与数据项下标 */
  playerClass: number
  playerItem: number
  /** 玩家 / 事件的移动步幅：0.5 半格，1 一格 */
  playerStep: number
  eventStep: number
  /** 字体候选，第一个是主字体，后三个备用 */
  fontFamilies: string[]
  /** 玩家 / 事件的默认移动速度档位（SystemDB「移动速度」类的数据项下标 0..5） */
  playerSpeedLevel: number
  eventSpeedLevel: number
}

export interface Tileset {
  id: number
  name: string
  /** Assets 下相对路径，用 \ 分隔 */
  image: string
  /** 单块像素宽，暂固定 48 */
  tileWidth: number
  /** 单块像素高，暂固定 48 */
  tileHeight: number
  /** 图片四周留白 */
  margin: number
  /** 块间距 */
  spacing: number
  /** 每行列数 */
  columns: number
  /** 行数，由图片尺寸推算 */
  rows: number
  /** 类别：0 普通（B/C 物件）；2 地面自动图块（A2，2×3 图块为一组） */
  kind: number
  /** 每块通行度：阻挡掩码，1 下 / 2 左 / 4 右 / 8 上；0 四面可走，15 四面全堵。A2 时按组存 */
  passability: number[]
  /** 动画帧组，预留 */
  animation: unknown[]
}
