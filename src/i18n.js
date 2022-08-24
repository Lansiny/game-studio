import { createI18n } from 'vue-i18n'
const fs = window.require('fs')
const path = window.require('path')

const isDevelopment = process.env.NODE_ENV !== 'production'
const languageList = {}
let dir = ''

if (isDevelopment) {
  dir = path.join(process.cwd(), '/language')
} else {
  dir = path.join(process.cwd(), '/resources/language')
}
const fileList = fs.readdirSync(dir, 'utf-8')
for (var i = 0; i < fileList.length; i++) {
  const filePath = path.join(dir.toString(), fileList[i])
  const stat = fs.lstatSync(filePath)
  console.log(filePath)
  if (!stat.isDirectory()) {
    languageList[fileList[i].split('.')[0]] = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  }
}

const i18n = createI18n({
  fallbackLocale: 'en',
  globalInjection: true,
  legacy: false,
  locale: 'zh_CN',
  messages: languageList,
})

export default i18n
