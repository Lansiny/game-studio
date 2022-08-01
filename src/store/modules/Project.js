export default {
  namespaced: true,
  state: {
    isAlreadyOpenProject: false,
  },
  mutations: {
    setProjectOpenStatus: state => {
      state.isAlreadyOpenProject = true
    },
    setProjectCloseStatus: state => {
      state.isAlreadyOpenProject = false
    },
  },
  actions: {},
}
