// import { getUserInfo, login, logout } from '@/api/user'
// import { setToken } from '@/utils/token'

const state = {
  // email: '',
  // username: '',
  // isLogin: false
};

const mutations = {
  // SET_USER: (state, data) => {
  //   state.username = data.username
  //   state.email = data.email
  // },
  // SET_LOGIN_STATUS: (state, data) => {
  //   state.isLogin = data
  // }
};

const actions = {
  // async getInfo({ commit }) {
  //   return new Promise((resolve, reject) => {
  //     getUserInfo().then(({ data, msg, status, code }) => {
  //       if (!status) {
  //         reject({ msg, code })
  //       } else {
  //         commit('SET_USER', data)
  //         commit('SET_LOGIN_STATUS', true)
  //         resolve({ msg, data })
  //       }
  //     }).catch(error => {
  //       reject(error)
  //     })
  //   })
  // },
  // async login({ commit }, playload) {
  //   return new Promise((resolve, reject) => {
  //     login(playload).then(({ data, msg, status, token, code }) => {
  //       if (!status) {
  //         reject({ msg, code })
  //       } else {
  //         commit('SET_USER', data)
  //         commit('SET_LOGIN_STATUS', true)
  //         setToken(token)
  //         resolve({ msg })
  //       }
  //     }).catch(error => {
  //       reject(error)
  //     })
  //   })
  // },
  // logout({ commit }) {
  //   logout()
  //   commit('SET_LOGIN_STATUS', false)
  // }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
