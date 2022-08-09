export default {
  // 全局配置
  defaultTitle: 'Game Studio',

  // 数据类空模板
  // TIPS 条目命名方式 0 custom(手动取名), 1 relation(关联类型)
  // TIPS 枚举类型 0 custom(自定义), 1 item(条目), 2 assets(资源)，3 bool(开关)
  // TIPS 属性值的类型 0 number, 1 string, 2 enum
  dataTypeTemplate: {
    typeName: '',
    typeDesc: '',
    naming: 0,
    relationTypeIndex: 0,
    attr: [
      {
        name: '',
        note: '',
        valueType: 0,
        defaultValue: 0,
        enumType: 0,
        enumAssetsType: '',
        enumAssetsDirPath: '',
        enumQuoteTypeIndex: 0,
        enumCustomOption: [{ label: '', value: 0 }],
      },
    ],
    itemList: [{ name: '', note: '', value: [0] }],
  },
}
