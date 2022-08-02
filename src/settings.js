export default {
  // 全局配置
  defaultTitle: 'Game Studio',

  // 数据类空模板
  dataTypeTemplate: {
    typeName: '',
    typeDesc: '',
    namingType: 'Manual',
    namingQuoteFrom: 0,
    attrList: [
      {
        attrName: '',
        attrDesc: '',
        valueType: 'Number',
        default: {
          valueQuote: {
            typeIndex: 0,
            itemIndex: 0,
          },
          valueNumber: 0,
          valueString: '',
          valueSwitch: false,
          valueSelect: {
            selectType: 'Manual',
            assetsType: '',
            assetsDir: '',
            assetsDefaultPath: '',
            typeIndex: 0,
            itemDefaultIndex: 0,
            optionDefaultIndex: 0,
            options: [],
          },
        },
      },
    ],
    itemList: [
      {
        itemName: '',
        itemDesc: '',
        value: [
          {
            attrName: '',
            attrDesc: '',
            valueType: 'Number',
            default: {
              valueQuote: { typeIndex: 0, itemIndex: 0 },
              valueNumber: 0,
              valueString: '',
              valueSwitch: false,
              valueSelect: {
                selectType: 'Manual',
                assetsType: '',
                assetsDir: '',
                assetsDefaultPath: '',
                typeIndex: 0,
                itemDefaultIndex: 0,
                optionDefaultIndex: 0,
                options: [],
              },
            },
          },
        ],
      },
    ],
  },
}
