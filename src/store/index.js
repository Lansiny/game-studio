import { createStore } from 'vuex'
import settings from '@/settings'

export default createStore({
  state: {
    sceneList: '',
    gameDB: '',
    activeDB: '',
    systemDB: '',
    commonEventList: '',
    tilesetList: '',
    systemConfig: '',
    displayConfig: '',
    editorStatus: '',
    editorConfig: '',
    resourceList: '',
    editorTitle: '',
    prefixPath: '',
    files: '',
    isAlreadyOpenProject: false,
  },
  getters: {
    sceneList: state => JSON.parse(state.sceneList),
    gameDB: state => JSON.parse(state.gameDB),
    activeDB: state => JSON.parse(state.activeDB),
    systemDB: state => JSON.parse(state.systemDB),
    commonEventList: state => JSON.parse(state.commonEventList),
    tilesetList: state => JSON.parse(state.tilesetList),
    systemConfig: state => JSON.parse(state.systemConfig),
    displayConfig: state => JSON.parse(state.displayConfig),
    editorStatus: state => JSON.parse(state.editorStatus),
    editorConfig: state => JSON.parse(state.editorConfig),
    resourceList: state => JSON.parse(state.resourceList),
    editorTitle: state => JSON.parse(state.systemConfig).gameTitle + ' - ' + settings.defaultTitle,
    prefixPath: state => state.prefixPath,
    files: state => JSON.parse(state.files),
    isAlreadyOpenProject: state => state.isAlreadyOpenProject,
  },
  mutations: {
    writeSceneList: (state, sceneList = []) => {
      state.sceneList = JSON.stringify(sceneList)
    },
    writeGameDB: (state, gameDB = {}) => {
      state.gameDB = JSON.stringify(gameDB)
    },
    writeActiveDB: (state, activeDB = {}) => {
      state.activeDB = JSON.stringify(activeDB)
    },
    writeSystemDB: (state, systemDB = {}) => {
      state.systemDB = JSON.stringify(systemDB)
    },
    writeCommonEventList: (state, commonEventList = {}) => {
      state.commonEventList = JSON.stringify(commonEventList)
    },
    writeTilesetList: (state, tilesetList = {}) => {
      state.tilesetList = JSON.stringify(tilesetList)
    },
    writeSystemConfig: (state, systemConfig = {}) => {
      state.systemConfig = JSON.stringify(systemConfig)
    },
    writeDisplayConfig: (state, displayConfig = {}) => {
      state.displayConfig = JSON.stringify(displayConfig)
    },
    writeEditorStatus: (state, editorStatus = {}) => {
      state.editorStatus = JSON.stringify(editorStatus)
    },
    writeEditorConfig: (state, editorConfig = {}) => {
      state.editorConfig = JSON.stringify(editorConfig)
    },
    writeResourceList: (state, resourceList = {}) => {
      state.resourceList = JSON.stringify(resourceList)
    },
    setProjectOpenStatus: state => {
      state.isAlreadyOpenProject = true
    },
    setPrefixPath: (state, prefixPath = '') => {
      state.prefixPath = prefixPath
    },
    setFiles: (state, files = {}) => {
      state.files = JSON.stringify(files)
    },
    close: state => {
      state.sceneList = ''
      state.gameDB = ''
      state.activeDB = ''
      state.systemDB = ''
      state.commonEventList = ''
      state.systemConfig = ''
      state.displayConfig = ''
      state.editorStatus = ''
      state.editorConfig = ''
      state.resourceList = ''
      state.files = ''
      state.isAlreadyOpenProject = false
      state.prefixPath = ''
    },
  },
})
