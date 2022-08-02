export default {
  namespaced: true,
  state: {
    isAlreadyOpenProject: false,
    files: '',
    prefixPath: ''
  },
  mutations: {
    setPrefixPath: (state, prefixPath = '') => {
      state.prefixPath = prefixPath
    },
    setFiles: (state, files = {}) => {
      state.files = JSON.stringify(files)
    },
    setProjectOpenStatus: state => {
      state.isAlreadyOpenProject = true
    },
    setProjectCloseStatus: state => {
      state.isAlreadyOpenProject = false
    },
  },
}
