import { createI18n } from 'vue-i18n'

import zh_CN from '@/language/zh_CN' // 中文
import zh_TW from '@/language/zh_TW' // 繁體中文
import en from '@/language/en' // English
import ja from '@/language/ja' // 日本語

const languageList = { zh_CN, zh_TW, en, ja }

const i18n = createI18n({
  fallbackLocale: 'en',
  globalInjection: true,
  legacy: false,
  locale: 'zh_CN',
  messages: languageList,
})

export default i18n
