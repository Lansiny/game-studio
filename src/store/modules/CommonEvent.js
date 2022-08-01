export default {
  namespaced: true,
  state: {
    commonEventList: '',
  },
  mutations: {
    write: (state, commonEventList = {}) => {
      state.commonEventList = JSON.stringify(commonEventList)
    },
    clear: state => {
      state.commonEventList = ''
    },
  },
  actions: {},
}
