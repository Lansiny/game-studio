import { createStore } from 'vuex'
import settings from '@/settings'
import { ElMessage, ElLoading } from 'element-plus'
const { dialog } = window.require('@electron/remote')
const { ipcRenderer } = window.require('electron')
const fs = window.require('fs')
const path = window.require('path')

export default createStore({
  state: {
    data: {
      scene: '',
      gameDB: '',
      activeDB: '',
      systemDB: '',
      commonEvent: '',
      tileset: '',
      systemConfig: '',
    },

    assetsPath: '',
    dataPath: '',
    prefixPath: '',
    projectStatus: {},
    isOpened: false,
  },
  getters: {
    scene: state => JSON.parse(state.data.scene),
    gameDB: state => JSON.parse(state.data.gameDB),
    activeDB: state => JSON.parse(state.data.activeDB),
    systemDB: state => JSON.parse(state.data.systemDB),
    commonEvent: state => JSON.parse(state.data.commonEvent),
    tileset: state => JSON.parse(state.data.tileset),
    systemConfig: state => JSON.parse(state.data.systemConfig),
  },
  mutations: {
    writeScene: (state, scene = []) => {
      state.data.scene = JSON.stringify(scene)
    },
    writeGameDB: (state, gameDB = {}) => {
      state.data.gameDB = JSON.stringify(gameDB)
    },
    writeActiveDB: (state, activeDB = {}) => {
      state.data.activeDB = JSON.stringify(activeDB)
    },
    writeSystemDB: (state, systemDB = {}) => {
      state.data.systemDB = JSON.stringify(systemDB)
    },
    writeCommonEvent: (state, commonEvent = {}) => {
      state.data.commonEvent = JSON.stringify(commonEvent)
    },
    writeTileset: (state, tileset = {}) => {
      state.data.tileset = JSON.stringify(tileset)
    },
    writeSystemConfig: (state, systemConfig = {}) => {
      state.data.systemConfig = JSON.stringify(systemConfig)
    },
    setCurrentPage: (state, path = '') => {
      state.currentPage = path
    },

    newProject(state) {
      if (!state.isOpened) {
        return false
      }
      // TODO 项目创建功能
      ElMessage('该功能未完成，目前仅能打开 /extraResources/template 目录下的模板项目.')
    },
    openProject(state) {
      if (state.isOpened) {
        return false
      }
      function checkDir(assets, dir) {
        const assetList = fs.readdirSync(dir, 'utf-8')
        for (var i = 0; i < assetList.length; i++) {
          const asset = path.join(dir.toString(), assetList[i])
          const stat = fs.lstatSync(asset)
          if (stat.isDirectory()) {
            assets[assetList[i]] = {}
            checkDir(assets[assetList[i]], path.join(asset, '/'))
          } else {
            assets[assetList[i]] = asset.toString()
          }
        }
      }

      const files = []
      let projectPath = ''
      try {
        projectPath = dialog.showOpenDialogSync({
          title: '打开项目',
          defaultPath: 'game.project',
          filters: [{ name: 'Project', extensions: ['project'] }],
        })[0]
      } catch (err) {
        return false
      }
      const loading = ElLoading.service({ lock: true, text: '正在读取...' })
      const tmpArr = projectPath.split('\\')
      tmpArr.pop()
      state.prefixPath = tmpArr.join('\\') + '\\'
      checkDir(files, state.prefixPath)
      const dataPath = {
        'ActiveDB.json': files.Data['ActiveDB.json'],
        'GameDB.json': files.Data['GameDB.json'],
        'SystemDB.json': files.Data['SystemDB.json'],
        'Tileset.json': files.Data['Tileset.json'],
        'SystemConfig.json': files.Data['SystemConfig.json'],
        'CommonEvent.json': files.Data['CommonEvent.json'],
      }
      const scene = []
      for (let key in files.Scene) {
        if (key) {
          const stat = fs.lstatSync(files.Scene[key])
          if (!stat.isDirectory()) {
            const index = parseInt(key.split('_')[1].split('.')[0])
            scene[index] = JSON.parse(fs.readFileSync(files.Scene[key], 'utf-8'))
            scene[index].id = index
          }
        }
      }
      state.projectStatus = JSON.parse(fs.readFileSync(files['game.project'], 'utf-8'))
      state.data.scene = JSON.stringify(scene)
      state.data.gameDB = fs.readFileSync(dataPath['GameDB.json'], 'utf-8')
      state.data.activeDB = fs.readFileSync(dataPath['ActiveDB.json'], 'utf-8')
      state.data.systemDB = fs.readFileSync(dataPath['SystemDB.json'], 'utf-8')
      state.data.commonEvent = fs.readFileSync(dataPath['CommonEvent.json'], 'utf-8')
      state.data.tileset = fs.readFileSync(dataPath['Tileset.json'], 'utf-8')
      state.data.systemConfig = fs.readFileSync(dataPath['SystemConfig.json'], 'utf-8')
      state.assetsPath = {
        Audio: files.Audio,
        Graphic: files.Graphic,
        Video: files.Video,
      }
      state.dataPath = dataPath
      state.isOpened = true
      document.title = JSON.parse(state.data.systemConfig).gameTitle + ' - ' + settings.defaultTitle
      ipcRenderer.sendSync('project-ctl-result', 'open')
      loading.close()
    },
    closeProject: state => {
      if (!state.isOpened) {
        return false
      }
      const loading = ElLoading.service({ lock: true, text: '正在关闭...' })
      state.data.scene = ''
      state.data.gameDB = ''
      state.data.activeDB = ''
      state.data.systemDB = ''
      state.data.commonEvent = ''
      state.data.tileset = ''
      state.data.systemConfig = ''
      state.assetsPath = ''
      state.dataPath = ''
      state.isOpened = false
      state.prefixPath = ''
      state.projectStatus = {}
      document.title = settings.defaultTitle
      console.log(2)
      ipcRenderer.sendSync('project-ctl-result', 'close')
      loading.close()
    },
    saveProject: state => {
      if (!state.isOpened) {
        return false
      }
      const loading = ElLoading.service({ lock: true, text: '正在保存...' })
      fs.writeFileSync(path.join(state.prefixPath, '/game.project'), JSON.stringify(state.projectStatus))
      fs.writeFileSync(state.dataPath['GameDB.json'], state.data.gameDB)
      fs.writeFileSync(state.dataPath['ActiveDB.json'], state.data.activeDB)
      fs.writeFileSync(state.dataPath['SystemDB.json'], state.data.systemDB)
      fs.writeFileSync(state.dataPath['Tileset.json'], state.data.tileset)
      fs.writeFileSync(state.dataPath['CommonEvent.json'], state.data.commonEvent)
      fs.writeFileSync(state.dataPath['SystemConfig.json'], state.data.systemConfig)
      const scene = JSON.parse(state.data.scene)
      function getSceneFileName(num) {
        if (num <= 9999 && num > 999) {
          return num
        } else if (num <= 999 && num > 99) {
          return '0' + num
        } else if (num <= 99 && num > 9) {
          return '00' + num
        } else if (num <= 9 && num >= 0) {
          return '000' + num
        }
      }
      for (let i = 0; i < scene.length; i++) {
        fs.writeFileSync(
          path.join(state.prefixPath, '/Scene', '/Map_' + getSceneFileName(scene[i].id) + '.json'),
          JSON.stringify(scene[i])
        )
      }
      loading.close()
    },
  },
})
