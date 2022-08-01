export default {
  namespaced: true,
  state: {
    displayConfig: '',
  },
  mutations: {
    write: (state, displayConfig = {}) => {
      state.displayConfig = JSON.stringify(displayConfig)
    },
    clear: state => {
      state.displayConfig = ''
    },
  },
  actions: {},
}
