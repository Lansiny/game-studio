import settings from '@/settings'

const getters = {
  sceneList: state => JSON.parse(state.Scene.sceneList),
  gameDB: state => JSON.parse(state.Database.gameDB),
  activeDB: state => JSON.parse(state.Database.activeDB),
  systemDB: state => JSON.parse(state.Database.systemDB),
  commonEventList: state => JSON.parse(state.CommonEvent.commonEventList),
  tilesetList: state => JSON.parse(state.Tileset.tilesetList),
  systemConfig: state => JSON.parse(state.SystemConfig.systemConfig),
  displayConfig: state => JSON.parse(state.DisplayConfig.displayConfig),
  editorStatus: state => JSON.parse(state.Editor.status),
  editorConfig: state => JSON.parse(state.Editor.config),
  resource: state => state.Resource.resourceList,
  files: state => JSON.parse(state.Project.files),
  editorTitle: state => JSON.parse(state.SystemConfig.systemConfig).gameTitle + ' - ' + settings.defaultTitle,
  isAlreadyOpenProject: state => state.Project.isAlreadyOpenProject,
  prefixPath: state => state.Project.prefixPath,
}
export default getters
