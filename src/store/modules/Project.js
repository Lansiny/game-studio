export default {
  namespaced: true,
  state: {
    isAlreadyOpenProject: false,
    prefixPath: '',
  },
  mutations: {
    setPrefixPath: (state, prefixPath) => {
      state.prefixPath = prefixPath
    },
    setProjectOpenStatus: state => {
      state.isAlreadyOpenProject = true
    },
    setProjectCloseStatus: state => {
      state.isAlreadyOpenProject = false
    },
  },
}
