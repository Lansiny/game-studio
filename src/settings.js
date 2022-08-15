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
    relationClass: 0,
    attr: [
      { label: '', note: '', type: 0, defaultValue: null, constraintDir: '', quoteClass: 0, options: [{ label: '', value: 0 }] },
    ],
    itemList: [{ label: '', note: '', value: [null] }],
  },
}
