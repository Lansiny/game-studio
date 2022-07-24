// const path = window.require('path')

// database test
// const dataPath = path.join(__dirname, '../project/database.json')

export default {
  // 全局配置
  title: 'Game Studio',
  dataPath: 'C:\\Users\\Lansiny\\Desktop\\project\\Data\\Database.json',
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

// BUG-这有大问题
// HACK-这里不明确
// FIXME-这里需要修复
// TODO-这里要写新功能
// INFO-这是没用的信息
// NOTE-这是一些笔记
// TAG-这是定位用的
// XXX-这是临时写的