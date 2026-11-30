import { createStore } from 'vuex'
import settings from '@/settings'

const { ipcRenderer } = window.require('electron')
const fs = window.require('fs')
const path = window.require('path')

/** 先写临时文件再改名，避免中途失败留下半个文件 */
function writeFileAtomic(file, content) {
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, content)
  fs.renameSync(tmp, file)
}

/** 递归扫描目录，返回「名字 -> 绝对路径」或「名字 -> 子树」 */
function scanDir(dir) {
  const result = {}
  for (const name of fs.readdirSync(dir, 'utf-8')) {
    const target = path.join(dir, name)
    if (fs.lstatSync(target).isDirectory()) {
      result[name] = scanDir(target)
    } else {
      result[name] = target
    }
  }
  return result
}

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

    assetsPath: {},
    dataPath: {},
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
    loadProject(state, { prefixPath, assetsPath, dataPath, projectStatus, data }) {
      state.prefixPath = prefixPath
      state.assetsPath = assetsPath
      state.dataPath = dataPath
      state.projectStatus = projectStatus
      Object.assign(state.data, data)
      state.isOpened = true
      document.title = JSON.parse(state.data.systemConfig).gameTitle + ' - ' + settings.defaultTitle
    },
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
      state.assetsPath = {}
      state.dataPath = {}
      state.isOpened = false
      state.prefixPath = ''
      state.projectStatus = {}
      document.title = settings.defaultTitle
    },
    saveProject: state => {
      if (!state.isOpened) {
        return false
      }
      writeFileAtomic(path.join(state.prefixPath, 'game.project'), JSON.stringify(state.projectStatus))
      writeFileAtomic(state.dataPath['GameDB.json'], state.data.gameDB)
      writeFileAtomic(state.dataPath['StoreDB.json'], state.data.storeDB)
      writeFileAtomic(state.dataPath['SystemDB.json'], state.data.systemDB)
      writeFileAtomic(state.dataPath['Tileset.json'], state.data.tileset)
      writeFileAtomic(state.dataPath['CommonEvent.json'], state.data.commonEvent)
      writeFileAtomic(state.dataPath['SystemConfig.json'], state.data.systemConfig)
      const scene = JSON.parse(state.data.scene)
      for (let i = 0; i < scene.length; i++) {
        scene[i].id = i
        writeFileAtomic(
          path.join(state.prefixPath, 'Scene', 'Map_' + String(i).padStart(4, '0') + '.json'),
          JSON.stringify(scene[i])
        )
      }
      state.data.scene = JSON.stringify(scene)
      // 清单里已不存在的场景文件一并删除，避免下次打开时被重新读入
      const sceneDir = path.join(state.prefixPath, 'Scene')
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
  actions: {
    async openProject({ commit }) {
      let picked = []
      try {
        picked = await ipcRenderer.invoke('dialog:open', {
          title: '打开项目',
          defaultPath: 'game.project',
          filters: [{ name: 'Project', extensions: ['project'] }],
        })
      } catch (err) {
        console.error('打开项目失败：', err)
        return false
      }
      if (!picked || !picked.length) {
        return false
      }
      try {
        const prefixPath = path.dirname(picked[0]) + path.sep
        const files = scanDir(prefixPath)
        const readData = name => fs.readFileSync(files.Data[name], 'utf-8')
        const scene = []
        for (const name of Object.keys(files.Scene || {})) {
          const match = /^Map_(\d+)\.json$/.exec(name)
          if (!match) {
            continue
          }
          scene[Number(match[1])] = JSON.parse(fs.readFileSync(files.Scene[name], 'utf-8'))
        }
        commit('loadProject', {
          prefixPath,
          assetsPath: files.Assets,
          dataPath: {
            'StoreDB.json': files.Data['StoreDB.json'],
            'GameDB.json': files.Data['GameDB.json'],
            'SystemDB.json': files.Data['SystemDB.json'],
            'Tileset.json': files.Data['Tileset.json'],
            'SystemConfig.json': files.Data['SystemConfig.json'],
            'CommonEvent.json': files.Data['CommonEvent.json'],
          },
          projectStatus: JSON.parse(fs.readFileSync(files['game.project'], 'utf-8')),
          data: {
            scene: JSON.stringify(scene),
            gameDB: readData('GameDB.json'),
            storeDB: readData('StoreDB.json'),
            systemDB: readData('SystemDB.json'),
            commonEvent: readData('CommonEvent.json'),
            tileset: readData('Tileset.json'),
            systemConfig: readData('SystemConfig.json'),
          },
        })
        return true
      } catch (err) {
        console.error('读取项目文件失败：', err)
        return false
      }
    },
  },
})
