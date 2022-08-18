export default {
  // 全局配置
  defaultTitle: 'Game Studio',

  MaxDataClassQuantity: 1000,
  MaxDataItemQuantity: 10000,
  MaxDataAttrQuantity: 1000,
  MaxDataAttrOptionQuantity: 100,

  // 数据类空模板
  // settingMode 条目设置方式: 0手动, 1关联指定类,
  // attr.type 属性类型: 0-N/A 1-数值, 2-字符串, 3-开关, 4-资源路径, 5-数据项, 6-自定义选项
  dataClassTemplate: {
    label: '',
    note: '',
    settingMode: 0,
    copyClass: 0,
    attr: [{ label: '', note: '', type: 0, defaultValue: null, constraintDir: '', quoteClass: 0, options: [''] }],
    itemList: [{ label: '', note: '', value: [null] }],
  },
  menuList: [
    {
      label: '项目',
      submenu: [
        { label: '新建项目', handle: 'newProject', type: 'ctrl', disabled: false },
        { label: '打开项目', handle: 'openProject', type: 'ctrl', disabled: false },
        { label: '全部保存', handle: 'saveAll', type: 'ctrl', disabled: true },
        { label: '关闭项目', handle: 'closeProject', type: 'ctrl', disabled: true },
        { type: 'divider' },
        { label: '编辑器设置', handle: 'settings', type: 'openWindow', disabled: false },
        { type: 'divider' },
        { label: '重新载入', handle: 'reload', type: 'ctrl', disabled: false },
        { label: '开发者工具', handle: 'devTools', type: 'ctrl', disabled: false },
        { label: '退出', handle: 'exit', type: 'ctrl', disabled: false },
      ],
    },
    {
      label: '窗口',
      submenu: [
        { label: '场景设计', handle: 'toScene', type: 'openWindow', disabled: true },
        { label: '游戏数据库', handle: 'toGameDB', type: 'openWindow', disabled: true },
        { label: '用户数据库', handle: 'toUserDB', type: 'openWindow', disabled: true },
        { label: '系统数据库', handle: 'toSystemDB', type: 'openWindow', disabled: true },
        { label: '公共事件', handle: 'toCommonEvent', type: 'openWindow', disabled: true },
        { label: '地图元件', handle: 'toTileset', type: 'openWindow', disabled: true },
      ],
    },
    {
      label: '游戏',
      submenu: [
        { label: '游戏基本设置', handle: 'systemConfig', type: 'openWindow', disabled: true },
        { label: '游戏显示设置', handle: 'displayConfig', type: 'openWindow', disabled: true },
        { label: '游戏部署', handle: 'gameGenerate', type: 'openWindow', disabled: true },
        { label: '游戏测试', handle: 'gameTest', type: 'ctrl', disabled: true },
      ],
    },
    {
      label: '帮助',
      submenu: [
        { label: '说明手册', handle: 'manual', type: 'ctrl', disabled: false },
        { label: '关于', handle: 'about', type: 'ctrl', disabled: false },
      ],
    },
  ],
}
