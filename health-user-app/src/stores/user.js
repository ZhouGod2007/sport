import { defineStore } from 'pinia'
import { getInfo, login as loginApi, logout as logoutApi } from '@/api/auth'
import { getToken, removeToken, setToken } from '@/utils/auth'

export const useUserStore = defineStore('health-user', {
  state: () => ({
    token: getToken(),
    user: null,
    roles: [],
    permissions: []
  }),
  getters: {
    nickname: state => state.user?.nickName || state.user?.userName || '用户'
  },
  actions: {
    async login(form) {
      const result = await loginApi(form)
      this.token = result.token
      setToken(result.token)
      try {
        await this.fetchInfo()
      } catch (error) {
        this.reset()
        throw error
      }
    },
    // 微信登录：后端已签发 token，前端只需保存并拉取用户信息
    async loginWithToken(token) {
      this.token = token
      setToken(token)
      try {
        await this.fetchInfo()
      } catch (error) {
        this.reset()
        throw error
      }
    },
    async fetchInfo() {
      const result = await getInfo()
      this.user = result.user
      this.roles = result.roles || []
      this.permissions = result.permissions || []
      return result
    },
    reset() {
      this.token = ''
      this.user = null
      this.roles = []
      this.permissions = []
      removeToken()
    },
    async logout() {
      try {
        await logoutApi()
      } finally {
        this.reset()
      }
    }
  }
})