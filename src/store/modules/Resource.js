export default {
  namespaced: true,
  state: {
    resourceList: '',
  },
  mutations: {
    write: (state, resourceList = {}) => {
      state.resourceList = JSON.parse(JSON.stringify(resourceList))
    },
    clear: state => {
      state.resourceList = ''
    },
  },
}
