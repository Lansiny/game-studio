// const path = window.require('path')

// database test
// const dataPath = path.join(__dirname, '../project/database.json')

export default {
  // 全局配置
  title: 'Game Studio',
  language: '简体中文',
  assetsPath: '',
  dataPath: 'C:\\Users\\Lansiny\\Desktop\\project\\database.json',
  // 数据类空模板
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
