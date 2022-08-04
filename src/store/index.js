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
    editorStatus: '',
    editorConfig: '',
    resourceList: '',
    editorTitle: '',
    prefixPath: '',
    files: '',
    isOpened: false,
    currentPage: '/Project',
  },
  getters: {
    sceneList: state => JSON.parse(state.sceneList),
    gameDB: state => JSON.parse(state.gameDB),
    activeDB: state => JSON.parse(state.activeDB),
    systemDB: state => JSON.parse(state.systemDB),
    commonEventList: state => JSON.parse(state.commonEventList),
    tilesetList: state => JSON.parse(state.tilesetList),
    systemConfig: state => JSON.parse(state.systemConfig),
    editorStatus: state => JSON.parse(state.editorStatus),
    editorConfig: state => JSON.parse(state.editorConfig),
    resourceList: state => JSON.parse(state.resourceList),
    files: state => JSON.parse(state.files),
    editorTitle: state =>
      (state.isOpened ? JSON.parse(state.systemConfig).gameTitle + ' - ' : '') + settings.defaultTitle,
  },
  mutations: {
    setCurrentPage: (state, path = '') => {
      state.currentPage = path
    },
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
      state.isOpened = true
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
      state.editorStatus = ''
      state.editorConfig = ''
      state.resourceList = ''
      state.files = ''
      state.isOpened = false
      state.prefixPath = ''
    },
  },
})
