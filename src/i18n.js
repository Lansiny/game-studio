import { createI18n } from 'vue-i18n'

import zh_CN from '@/language/zh_CN'
import zh_TW from '@/language/zh_TW'
import en_US from '@/language/en_US'
import ja_JP from '@/language/ja_JP'

const i18n = createI18n({
  fallbackLocale: 'en_US',
  globalInjection: true,
  legacy: false,
  locale: 'en_US',
  messages: { zh_CN, zh_TW, en_US, ja_JP },
})

export default i18n
