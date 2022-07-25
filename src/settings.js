const path = window.require('path')

// database test
let dataPath = path.join(process.cwd(), '/resources/extraResources', 'template/data/database.json')
if (process.env.NODE_ENV === 'development') {
  dataPath = path.join(process.cwd(), '/extraResources', 'template/data/database.json')
}
export default {
  // 全局配置
  title: 'Game Studio',
  dataPath,
  // XXX: 重写-数据类空模板
  dataTypeTemplate: {
    typeName: '',
    typeDesc: '',
    namingType: 'Manual',
    creationMethodQuoteFrom: 0,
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
            assetsPath: '',
            typeIndex: 0,
            optionDefaultIndex: 0,
            options: [],
          },
        },
      },
    ],
    itemList: [
      {
        itemName: '',
        value: [],
      },
    ],
  },
}
