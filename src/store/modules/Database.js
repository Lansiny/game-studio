export default {
  namespaced: true,
  state: {
    gameDB: '',
    activeDB: '',
    systemDB: '',
  },
  mutations: {
    writeGameDB: (state, gameDB = {}) => {
      state.gameDB = JSON.stringify(gameDB)
    },
    writeActiveDB: (state, activeDB = {}) => {
      state.activeDB = JSON.stringify(activeDB)
    },
    writeSystemDB: (state, systemDB = {}) => {
      state.systemDB = JSON.stringify(systemDB)
    },
    clear: (state) => {
      state.gameDB = ''
      state.activeDB = ''
      state.systemDB = ''
    },
  },
  actions: {},
}
