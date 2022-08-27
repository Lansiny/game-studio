import { createI18n } from 'vue-i18n'
const fs = window.require('fs')
const path = window.require('path')

const languageList = {}
const dir = path.join(process.cwd(), '/language')
const fileList = fs.readdirSync(dir, 'utf-8')

for (var i = 0; i < fileList.length; i++) {
  const filePath = path.join(dir, fileList[i])
  const stat = fs.lstatSync(filePath)
  if (!stat.isDirectory()) {
    languageList[fileList[i].split('.')[0]] = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  }
}

export default createI18n({
  fallbackLocale: 'en',
  globalInjection: true,
  legacy: false,
  locale: 'zh_CN',
  messages: languageList,
})
