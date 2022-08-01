export default {
  namespaced: true,
  state: {
    status: {},
    config: {},
  },
  mutations: {
    writeStatus: (state, status = {}) => {
      state.status = JSON.parse(JSON.stringify(status))
    },
    writeConfig: (state, config = {}) => {
      state.config = JSON.parse(JSON.stringify(config))
    },
    clear: state => {
      state.config = ''
      state.status = ''
    },
  },
  actions: {},
}
