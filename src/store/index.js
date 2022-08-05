import { createStore } from 'vuex'
import settings from '@/settings'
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

    editorStatus: '',
    editorConfig: '',

    assetsPath: '',
    dataPath: '',
    prefixPath: '',

    isOpened: false,
    currentPage: '/Project',
  },
  getters: {
    scene: state => JSON.parse(state.data.scene),
    gameDB: state => JSON.parse(state.data.gameDB),
    activeDB: state => JSON.parse(state.data.activeDB),
    systemDB: state => JSON.parse(state.data.systemDB),
    commonEvent: state => JSON.parse(state.data.commonEvent),
    tileset: state => JSON.parse(state.data.tileset),
    systemConfig: state => JSON.parse(state.data.systemConfig),
    editorStatus: state => JSON.parse(state.editorStatus),
    editorConfig: state => JSON.parse(state.editorConfig),
    editorTitle: state => (state.isOpened ? JSON.parse(state.data.systemConfig).gameTitle + ' - ' : '') + settings.defaultTitle,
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
    writeEditorStatus: (state, editorStatus = {}) => {
      state.editorStatus = JSON.stringify(editorStatus)
    },
    writeEditorConfig: (state, editorConfig = {}) => {
      state.editorConfig = JSON.stringify(editorConfig)
    },
    setCurrentPage: (state, path = '') => {
      state.currentPage = path
    },

    newProject(state) {
      // TODO 项目创建功能
    },
    openProject: (state, files) => {
      const tmpArr = files['game.project'].split('\\')
      tmpArr.pop()
      const prefixPath = tmpArr.join('\\') + '\\'

      const dataPath = {
        'ActiveDB.json': files.Data['ActiveDB.json'],
        'GameDB.json': files.Data['GameDB.json'],
        'SystemDB.json': files.Data['SystemDB.json'],
        'Tileset.json': files.Data['Tileset.json'],
        'SystemConfig.json': files.Data['SystemConfig.json'],
        'CommonEvent.json': files.Data['CommonEvent.json'],
        'EditorStatus.json': files['EditorStatus.json'],
        'EditorConfig.json': files['EditorConfig.json'],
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

      state.data.scene = JSON.stringify(scene)
      state.data.gameDB = fs.readFileSync(dataPath['GameDB.json'], 'utf-8')
      state.data.activeDB = fs.readFileSync(dataPath['ActiveDB.json'], 'utf-8')
      state.data.systemDB = fs.readFileSync(dataPath['SystemDB.json'], 'utf-8')
      state.data.commonEvent = fs.readFileSync(dataPath['CommonEvent.json'], 'utf-8')
      state.data.tileset = fs.readFileSync(dataPath['Tileset.json'], 'utf-8')
      state.data.systemConfig = fs.readFileSync(dataPath['SystemConfig.json'], 'utf-8')
      state.editorStatus = fs.readFileSync(dataPath['EditorStatus.json'], 'utf-8')
      state.editorConfig = fs.readFileSync(dataPath['EditorConfig.json'], 'utf-8')
      state.assetsPath = {
        Audio: files.Audio,
        Graphic: files.Graphic,
        Video: files.Video,
      }
      state.dataPath = dataPath
      state.prefixPath = prefixPath
      state.isOpened = true
      document.title = JSON.parse(state.data.systemConfig).gameTitle + ' - ' + settings.defaultTitle
    },
    closeProject: state => {
      state.data.scene = ''
      state.data.gameDB = ''
      state.data.activeDB = ''
      state.data.systemDB = ''
      state.data.commonEvent = ''
      state.data.tileset = ''
      state.data.systemConfig = ''
      state.editorStatus = ''
      state.editorConfig = ''
      state.assetsPath = ''
      state.dataPath = ''
      state.isOpened = false
      state.prefixPath = ''
      state.currentPage = '/Project'

      document.title = settings.defaultTitle
    },
    saveProject: state => {
      fs.writeFileSync(state.dataPath['GameDB.json'], state.data.gameDB)
      fs.writeFileSync(state.dataPath['ActiveDB.json'], state.data.activeDB)
      fs.writeFileSync(state.dataPath['SystemDB.json'], state.data.systemDB)
      fs.writeFileSync(state.dataPath['Tileset.json'], state.data.tileset)
      fs.writeFileSync(state.dataPath['CommonEvent.json'], state.data.commonEvent)
      fs.writeFileSync(state.dataPath['SystemConfig.json'], state.data.systemConfig)
      fs.writeFileSync(state.dataPath['EditorStatus.json'], state.editorStatus)
      fs.writeFileSync(state.dataPath['EditorConfig.json'], state.editorConfig)
      const scene = JSON.parse(state.data.scene)
      const getSceneFileName = function (num) {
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
    },
  },
})
