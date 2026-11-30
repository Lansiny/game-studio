// 数据模型类型。只给编辑器（Volar / TS）做补全与检查，不参与构建。

/** 属性类型：0 禁用 / 1 数值 / 2 字符串 / 3 开关 / 4 资源路径 / 5 数据项选择 / 6 自定义选项 / 7 场景选择 */
export type AttrType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

/** 属性取值：字符串、数值、开关（0/1）或引用下标 */
export type AttrValue = string | number | boolean | null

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
  /** 仅 type 6：选项名称 */
  options: string[]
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
  event: { id: number }[]
}

export interface SystemConfig {
  gameTitle: string
  width: number
  height: number
  maxFPS: number
  minFPS: number
}
