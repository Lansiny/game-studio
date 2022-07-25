const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath: process.env.NODE_ENV === 'production' ? './' : '/',
  productionSourceMap: true,
  configureWebpack: config => {
    config.devtool = 'source-map'
  },
  chainWebpack(config) {
    // config.devtool('source-map') 这样写会不生效
    // 正确写法以下方形式为准，判断一下环境
    config.devtool(process.env.NODE_ENV === 'production' ? false : 'source-map')
    // 或者
    // config.devtool(config.mode === 'production' ? false : 'source-map')
  },
  pluginOptions: {
    electronBuilder: {
      // outputDir: 'electron-builder-output-dir',
    },
  },
})
