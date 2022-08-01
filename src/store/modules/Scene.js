export default {
  namespaced: true,
  state: {
    sceneList: '',
  },
  mutations: {
    write: (state, sceneList = []) => {
      state.sceneList = JSON.parse(JSON.stringify(sceneList))
    },
    clear: state => {
      state.sceneList = ''
    },
  },
  actions: {},
}
