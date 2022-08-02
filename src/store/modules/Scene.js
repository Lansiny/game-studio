export default {
  namespaced: true,
  state: {
    sceneList: '',
  },
  mutations: {
    write: (state, sceneList = []) => {
      state.sceneList = JSON.stringify(sceneList)
    },
    clear: state => {
      state.sceneList = ''
    },
  },
}
