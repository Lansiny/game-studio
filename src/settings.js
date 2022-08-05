export default {
  // 全局配置
  defaultTitle: 'Game Studio',

  // 数据类空模板
  // TIPS 条目命名方式 0 custom(手动取名), 1 relation(关联类型)
  // TIPS 枚举类型 0 custom(自定义选项), 1 item(条目选择), 2 assets(资源选择)
  // TIPS 属性值的类型 0 number, 1 string, 2 boolean, 3 enum
  dataTypeTemplate: {
    typeName: '',
    typeDesc: '',
    naming: 'custom',
    relationTypeIndex: 0,
    attr: [
      {
        attrName: '',
        attrDesc: '',
        valueType: 'number',
        defaultValue: 0,
        enumType: 0,
        enumAssetsType: '',
        enumAssetsDirPath: '',
        enumQuoteTypeIndex: 0,
        enumCustomOptions: [{ label: '', value: 0 }],
      },
    ],
    itemList: [{ itemName: '', itemDesc: '', value: [0] }],
  },
}
