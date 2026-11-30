// 渲染进程开着 nodeIntegration，可以直接用 window.require 取 Node 内置模块。
export {}

declare global {
  interface Window {
    require: NodeRequire
  }
}
