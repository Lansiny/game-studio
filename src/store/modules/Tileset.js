export default {
  namespaced: true,
  state: {
    tilesetList: '',
  },
  mutations: {
    write: (state, tilesetList = {}) => {
      state.tilesetList = JSON.stringify(tilesetList)
    },
    clear: state => {
      state.tilesetList = ''
    },
  },
  actions: {},
}
