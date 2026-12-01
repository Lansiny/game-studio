import type { DataClass, Scene, SystemConfig, Tileset } from '@/types'

export default {
  // 编辑器默认名称
  defaultTitle: 'Game Studio',
  // 数据类的数量上限
  MaxDataClassQuantity: 1000,
  // 数据项的数量上限
  MaxDataItemQuantity: 10000,
  // 属性的数量上限
  MaxDataAttrQuantity: 1000,
  // 自定义选项的数量上限
  MaxDataAttrOptionQuantity: 100,
  // 场景编辑器中最大场景数量
  MaxSceneQuantity: 10000,
  // 地图元件集数量上限
  MaxTilesetQuantity: 1000,
  // 网格地图最大尺寸,这里以格子数计量
  MaxTileMapSize: 200,
  // 角色开启「是否偏移」时，绘制向上偏移的像素
  characterOffsetY: 6,
  // 数据类空模板
  // namingMode 数据项命名方式: 0手动, 1参照,
  // copyClass 如果namingMode值为1,那么这里选择参考的数据类型
  // attr.type 属性类型 0-禁用 1-数值, 2-字符串, 3-开关, 4-资源路径, 5-数据项, 6-自定义选项, 7场景选择
  // attr.defaultValue 属性默认值,有些类型需要设置默认值.(attr.type为4时默认值为空字符串,attr.type为6时默认值为0)
  // attr.constraintDir 指定目录,如果attr.type为4,那么这里选择的目录用于限制可选的资源类型
  // attr.quoteClass 引用类型,如果attr.type为5,那么这里指定的类型用于限制可选的数据项
  // attr.quoteDB 引用数据库,如果attr.type为5且要引用别的数据库,这里填 gameDB / storeDB / systemDB;空表示当前数据库
  dataClassTemplate: {
    id: 0,
    label: '',
    note: '',
    namingMode: 0,
    copyClass: 0,
    attr: [{ id: 0, label: '', note: '', type: 0, defaultValue: null, constraintDir: '', quoteClass: 0, quoteDB: '', options: [''] }],
    itemList: [{ id: 0, label: '', note: '', value: {} }],
  } satisfies DataClass,
  sceneTemplate: {
    id: 0,
    name: '新建地图',
    width: 20,
    height: 15,
    isTileMap: true,
    tilesetId: 0,
    layer: [
      { mapImgPath: null, tileList: null },
      { mapImgPath: null, tileList: null },
      { mapImgPath: null, tileList: null },
      { mapImgPath: null, tileList: null },
      { mapImgPath: null, tileList: null },
    ],
    event: [],
  } satisfies Scene,
  // 游戏基本设置空模板；新项目复制 template/ 后缺的字段按这里补
  systemConfigTemplate: {
    gameTitle: '',
    gameVersion: '0.1.0',
    width: 768,
    height: 576,
    fps: 60,
    tileWidth: 48,
    tileHeight: 48,
    startSceneId: 0,
    startX: 0,
    startY: 0,
    playerClass: 0,
    playerItem: 0,
    playerStep: 1,
    eventStep: 1,
    fontFamilies: ['Microsoft YaHei UI', 'Microsoft YaHei', 'SimHei', 'sans-serif'],
    playerSpeedLevel: 2,
    eventSpeedLevel: 2,
  } satisfies SystemConfig,
  // 地图元件集空模板；块尺寸默认跟随游戏基本设置
  tilesetTemplate: {
    id: 0,
    name: '新建元件集',
    image: '',
    tileWidth: 48,
    tileHeight: 48,
    margin: 0,
    spacing: 0,
    columns: 16,
    rows: 16,
    kind: 0,
    passability: [],
    animation: [],
  } satisfies Tileset,
}
