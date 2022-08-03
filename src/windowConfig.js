// 窗口参数配置

module.exports = {
  // 渲染进程主窗口
  main: {
    // icon: './assets/logo.png',
    resizable: true,
    backgroundColor: '#eaedf1',
    center: true,
    width: 1280,
    height: 720,
    minWidth: 1280,
    minHeight: 720,
    webPreferences: {
      webSecurity: false,
      nodeIntegration: true,
      contextIsolation: false,
    },
  },
  test: {
    backgroundColor: '#eaedf1',
    center: true,
    resizable: false,
    width: 600,
    height: 450,
    webPreferences: {
      webSecurity: false,
      nodeIntegration: true,
      contextIsolation: false,
    },
    autoHideMenuBar: true,
  },
}
