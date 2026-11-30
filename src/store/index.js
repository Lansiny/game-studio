import { createStore } from 'vuex'
import settings from '@/settings'
const { dialog } = window.require('@electron/remote')
const { ipcRenderer } = window.require('electron')
const fs = window.require('fs')
const path = window.require('path')

export default createStore({
  state: {
    data: {
      scene: '[]',
      gameDB: '[]',
      storeDB: '[]',
      systemDB: '[]',
      commonEvent: '[]',
      tileset: '[]',
      systemConfig: '{}',
    },

    assetsPath: '{}',
    dataPath: '{}',
    prefixPath: '',
    projectStatus: {},
    isOpened: false,
  },
  getters: {
    scene: state => JSON.parse(state.data.scene),
    gameDB: state => JSON.parse(state.data.gameDB),
    storeDB: state => JSON.parse(state.data.storeDB),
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
    writeStoreDB: (state, storeDB = {}) => {
      state.data.storeDB = JSON.stringify(storeDB)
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
    exit(state) {
      window.close()
    },
    devTools(state) {
      ipcRenderer.send('open-devtools')
    },
    newProject(state) {
      // TODO 项目创建功能
      console.log('该功能未完成，目前仅能打开 /template 目录下的模板项目.')
    },
    openProject(state) {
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
      const tmpArr = projectPath.split('\\')
      tmpArr.pop()
      state.prefixPath = tmpArr.join('\\') + '\\'
      checkDir(files, state.prefixPath)
      const dataPath = {
        'StoreDB.json': files.Data['StoreDB.json'],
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
          }
        }
      }
      state.projectStatus = JSON.parse(fs.readFileSync(files['game.project'], 'utf-8'))
      state.data.scene = JSON.stringify(scene)
      state.data.gameDB = fs.readFileSync(dataPath['GameDB.json'], 'utf-8')
      state.data.storeDB = fs.readFileSync(dataPath['StoreDB.json'], 'utf-8')
      state.data.systemDB = fs.readFileSync(dataPath['SystemDB.json'], 'utf-8')
      state.data.commonEvent = fs.readFileSync(dataPath['CommonEvent.json'], 'utf-8')
      state.data.tileset = fs.readFileSync(dataPath['Tileset.json'], 'utf-8')
      state.data.systemConfig = fs.readFileSync(dataPath['SystemConfig.json'], 'utf-8')
      state.assetsPath = files.Assets
      state.dataPath = dataPath
      state.isOpened = true
      document.title = JSON.parse(state.data.systemConfig).gameTitle + ' - ' + settings.defaultTitle
    },
    readProject(state, projectPath = '') {},
    closeProject: state => {
      if (!state.isOpened) {
        return false
      }
      state.data.scene = '[]'
      state.data.gameDB = '[]'
      state.data.storeDB = '[]'
      state.data.systemDB = '[]'
      state.data.commonEvent = '[]'
      state.data.tileset = '[]'
      state.data.systemConfig = '{}'
      state.assetsPath = ''
      state.dataPath = ''
      state.isOpened = false
      state.prefixPath = ''
      state.projectStatus = {}
      document.title = settings.defaultTitle
    },
    saveProject: state => {
      fs.writeFileSync(path.join(state.prefixPath, '/game.project'), JSON.stringify(state.projectStatus))
      fs.writeFileSync(state.dataPath['GameDB.json'], state.data.gameDB)
      fs.writeFileSync(state.dataPath['StoreDB.json'], state.data.storeDB)
      fs.writeFileSync(state.dataPath['SystemDB.json'], state.data.systemDB)
      fs.writeFileSync(state.dataPath['Tileset.json'], state.data.tileset)
      fs.writeFileSync(state.dataPath['CommonEvent.json'], state.data.commonEvent)
      fs.writeFileSync(state.dataPath['SystemConfig.json'], state.data.systemConfig)
      const scene = JSON.parse(state.data.scene)
      for (let i = 0; i < scene.length; i++) {
        scene[i].id = i
        fs.writeFileSync(
          path.join(state.prefixPath, '/Scene', 'Map_' + String(i).padStart(4, '0') + '.json'),
          JSON.stringify(scene[i])
        )
      }
      state.data.scene = JSON.stringify(scene)
      // 清单里已不存在的场景文件一并删除，避免下次打开时被重新读入
      const sceneDir = path.join(state.prefixPath, '/Scene')
      if (fs.existsSync(sceneDir)) {
        for (const file of fs.readdirSync(sceneDir)) {
          const match = /^Map_(\d+)\.json$/.exec(file)
          if (match && Number(match[1]) >= scene.length) {
            fs.unlinkSync(path.join(sceneDir, file))
          }
        }
      }
    },
  },
})
