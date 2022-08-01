export default {
  namespaced: true,
  state: {
    systemConfig: '',
  },
  mutations: {
    write: (state, systemConfig = {}) => {
      state.systemConfig = JSON.stringify(systemConfig)
    },
    clear: state => {
      state.systemConfig = ''
    },
  },
  actions: {},
}
