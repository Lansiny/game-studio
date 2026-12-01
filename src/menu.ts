import type { MenuItemConstructorOptions } from 'electron'

export interface MenuActions {
  isOpened: boolean
  sendAction: (handle: string) => void
  toggleDevTools: () => void
  reload: () => void
  quit: () => void
}

// 主进程的原生菜单模板。这里只拼数据，具体行为由调用方注入，方便单独测试。
export function buildMenuTemplate({ isOpened, sendAction, toggleDevTools, reload, quit }: MenuActions): MenuItemConstructorOptions[] {
  const viewItem = (label: string, handle: string): MenuItemConstructorOptions => ({
    label,
    enabled: isOpened,
    click: () => sendAction(handle),
  })

  return [
    {
      label: '项目',
      submenu: [
        { label: '新建项目', click: () => sendAction('newProject') },
        { label: '打开项目', accelerator: 'CmdOrCtrl+O', click: () => sendAction('openProject') },
        {
          label: '全部保存',
          accelerator: 'CmdOrCtrl+S',
          enabled: isOpened,
          click: () => sendAction('saveAll'),
        },
        { label: '关闭项目', enabled: isOpened, click: () => sendAction('closeProject') },
        { type: 'separator' },
        { label: '编辑器选项', enabled: false },
        { type: 'separator' },
        { label: '退出', click: () => quit() },
      ],
    },
    {
      label: '窗口',
      submenu: [
        viewItem('场景编辑器', 'toScene'),
        viewItem('游戏数据库', 'toGameDB'),
        viewItem('储存数据库', 'toStoreDB'),
        viewItem('系统数据库', 'toSystemDB'),
        viewItem('公共事件编辑器', 'toCommonEvent'),
        viewItem('地图元件编辑器', 'toTileset'),
        viewItem('游戏基本设置', 'toSettings'),
      ],
    },
    {
      label: '游戏',
      submenu: [
        { label: '游戏测试', accelerator: 'F5', enabled: isOpened, click: () => sendAction('gameTest') },
        { type: 'separator' },
        { label: '游戏基本设置', enabled: isOpened, click: () => sendAction('toSettings') },
        { label: '游戏部署', enabled: false },
      ],
    },
    {
      label: '帮助',
      submenu: [
        { label: '说明手册', enabled: false },
        { label: '关于', click: () => sendAction('toAbout') },
        { type: 'separator' },
        { label: '重新加载页面', accelerator: 'CmdOrCtrl+R', click: () => reload() },
        { label: '开发者工具', accelerator: 'F12', click: () => toggleDevTools() },
      ],
    },
  ]
}
