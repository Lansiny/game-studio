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
        { label: '新建项目', handle: 'newProject', type: 'ctrl',disabled:false },
        { label: '打开项目', handle: 'openProject', type: 'ctrl', disabled: false },
        { label: '全部保存', handle: 'saveAll', type: 'ctrl', disabled: true },
        { label: '关闭项目', handle: 'closeProject', type: 'ctrl', disabled: true },
        { type: 'divider' },
        { label: '游戏部署', handle: 'gameGenerate', type: 'openWindow', disabled: true },
        { label: '首选项', handle: 'settings', type: 'openWindow', disabled: false },
        { type: 'divider' },
        // location.reload()
        { label: '重新载入', handle: 'reload', type: 'ctrl', disabled: false },
        // ipcRenderer.send('open-devtools')
        { label: '开发者工具', handle: 'devTools', type: 'ctrl', disabled: false },
        { label: '退出', handle: 'exit', type: 'ctrl', disabled: false },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { label: '剪切事件', handle: 'cutEvent', type: 'ctrl', disabled: true },
        { label: '复制事件', handle: 'copyEvent', type: 'ctrl', disabled: true },
        { label: '粘贴事件', handle: 'pasteEvent', type: 'ctrl', disabled: true },
        { label: '删除事件', handle: 'delEvent', type: 'ctrl', disabled: true },
      ],
    },
    {
      label: '图层',
      submenu: [
        { label: '切换到 事件图层', handle: 'toScemeEvent', type: 'ctrl', disabled: true },
        { label: '切换到 图层 1', handle: 'toLayer1', type: 'ctrl', disabled: true },
        { label: '切换到 图层 2', handle: 'toLayer2', type: 'ctrl', disabled: true },
        { label: '切换到 图层 3', handle: 'toLayer3', type: 'ctrl', disabled: true },
        { label: '切换到 图层 4', handle: 'toLayer4', type: 'ctrl', disabled: true },
        { label: '切换到 图层 5', handle: 'toLayer5', type: 'ctrl', disabled: true },
      ],
    },
    {
      label: '工具',
      submenu: [
        { label: '铅笔', handle: 'toLayer5', type: 'ctrl', disabled: true },
        { label: '油漆桶', handle: 'toLayer5', type: 'ctrl', disabled: true },
        { label: '选区', handle: 'toLayer5', type: 'ctrl', disabled: true },
      ],
    },
    {
      label: '视图',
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
      label: '系统',
      submenu: [
        { label: '游戏基本设置', handle: 'systemConfig', type: 'openWindow', disabled: true },
        { label: '游戏显示设置', handle: 'displayConfig', type: 'openWindow', disabled: true },
        { label: '当前场景设置', handle: 'sceneConfig', type: 'openWindow', disabled: true },
        { type: 'divider' },
        { label: '游戏测试', handle: 'gameTest', type: 'ctrl', disabled: true },
      ],
    },
    {
      label: '帮助',
      submenu: [
        { label: '使用说明手册', handle: 'manual', type: 'ctrl', disabled: false },
        { label: '关于', handle: 'about', type: 'ctrl', disabled: false },
      ],
    },
  ],
}
