export default {
  // 全局配置
  defaultTitle: 'Game Studio',

  MaxDataClassQuantity: 1000,
  MaxDataItemQuantity: 10000,
  MaxDataAttrQuantity: 200,
  MaxDataAttrOptionQuantity: 100,
  
  // 数据类空模板
  // settingMode 条目设置方式: 0手动, 1关联指定类,
  // attr.type 属性类型: 0数值, 1字符串-手动, 2字符串-资源路径, 3选项-开关-, 4选项-条目-, 5选项-自定义
  dataClassTemplate: {
    label: '',
    note: '',
    settingMode: 0,
    relationClass: 0,
    attr: [
      {
        label: '',
        note: '',
        type: 0,
        defaultValue: 0,
        constraintDir: '',
        quoteClass: 0,
        options: [''],
      },
    ],
    itemList: [{ label: '', note: '', value: [0] }],
  },
}
