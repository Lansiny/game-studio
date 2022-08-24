const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath: process.env.NODE_ENV === 'production' ? './' : '/',
  productionSourceMap: true,

  configureWebpack: config => {
    config.devtool = 'source-map'
  },
  chainWebpack(config) {
    config.devtool(process.env.NODE_ENV === 'production' ? false : 'source-map')
    config.resolve.alias.set('vue-i18n', 'vue-i18n/dist/vue-i18n.cjs.js')
  },
  pluginOptions: {
    electronBuilder: {
      externals: ['@electron/remote'],
      builderOptions: {
        productName: 'game_studio',
        asar: true,
        extraResources: [
          { from: './template', to: 'template' },
          { from: './language', to: 'language' },
        ],
        nsis: {
          allowElevation: true,
          allowToChangeInstallationDirectory: true,
          oneClick: false,
          createDesktopShortcut: true,
          menuCategory: false,
          installerIcon: './icon.ico',
          installerHeaderIcon: './icon.ico',
          shortcutName: 'Game Studio',
        },
        win: {
          icon: './icon.ico',
          target: [
            {
              target: 'nsis',
              arch: ['x64', 'ia32'],
            },
          ],
        },
      },
    },
  },
})
